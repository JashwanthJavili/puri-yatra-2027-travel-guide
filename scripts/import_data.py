"""
Generates data/trains.ts and data/volunteers.ts from the Excel files in DetailedData/.

    python scripts/import_data.py

TRAINS
  Timings are read ONLY from the per-train timetable sheets (station-by-station).
  The "Abstract Train List" sheet is NOT used for timings: it contains several
  errors (see VALIDATION REPORT printed by this script).
  Running days / train names come from TRAIN_META below because the timetable
  sheets do not state them reliably (copied "MON TUE ... SUN" headers lose the
  highlighting that marks the actual running days).

VOLUNTEERS
  Names are cleaned (internal notes removed) via NAME_FIXES.
  Merged phone cells (one number covering two rows) are treated as shared.
"""
import datetime, json, re, sys
from pathlib import Path
import openpyxl

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
# Use the most recently saved train workbook in DetailedData/ (e.g. "Puri Yatra Train Details 20.11.2026.xlsx")
TRAIN_XLSX = max((ROOT / "DetailedData").glob("*Train Details*.xlsx"), key=lambda p: p.stat().st_mtime)
VOL_XLSX = ROOT / "DetailedData" / "Puri Yatra Volunteer List.xlsx"

# Stations we show (boarding points for our locations + Odisha arrival points).
STATION_NAMES = {
    "SC": "Secunderabad Jn", "CHZ": "Charlapalli", "KZJ": "Kazipet Jn", "WL": "Warangal",
    "KMT": "Khammam", "GNT": "Guntur Jn", "BZA": "Vijayawada Jn", "RJY": "Rajahmundry",
    "DVD": "Duvvada", "VSKP": "Visakhapatnam", "VZM": "Vizianagaram Jn", "CHE": "Srikakulam Road",
    "OGL": "Ongole", "TPTY": "Tirupati", "RU": "Renigunta Jn", "SMVB": "SMVT Bengaluru",
    "KJM": "Krishnarajapuram", "MAS": "MGR Chennai Central", "MS": "Chennai Egmore",
    "PER": "Perambur", "TBM": "Tambaram", "KUR": "Khurda Road Jn", "BBS": "Bhubaneswar",
    "PURI": "Puri", "YPR": "Yesvantpur Jn", "ATP": "Anantapur", "DMM": "Dharmavaram Jn",
    "GY": "Gooty Jn", "DHNE": "Dhone Jn", "NDL": "Nandyal Jn",
}
ARRIVAL_CODES = {"KUR", "BBS", "PURI"}

# daysConfirmed=True only when both the summary sheet AND the timetable sheet agree.
TRAIN_META = {
    "07046": dict(name="Secunderabad – Naharlagun Special", runningDays="Friday", daysConfirmed=False,
                  special=True, remarks="Special train – runs only on dates notified by Railways. Confirm it is running on your travel date before booking."),
    "12704": dict(name="Falaknuma SF Express", runningDays="Daily", daysConfirmed=True),
    "17016": dict(name="Visakha Express", runningDays="Daily", daysConfirmed=True),
    "18046": dict(name="East Coast Express", runningDays="Daily", daysConfirmed=True),
    "20854": dict(name="Chennai Central – Bhubaneswar SF Express", runningDays="Friday", daysConfirmed=False),
    "16107": dict(name="Tambaram – Santragachi Amrit Bharat Express", runningDays="Friday", daysConfirmed=False),
    "12503": dict(name="SMVT Bengaluru – Agartala Humsafar Express", runningDays="Friday", daysConfirmed=False),
    "12864": dict(name="SMVT Bengaluru – Howrah Express", runningDays="Daily", daysConfirmed=False),
    "12246": dict(name="SMVT Bengaluru – Howrah Duronto Express", runningDays="5 days a week", daysConfirmed=False,
                  remarks="Duronto has very few stops. Check which days it runs on IRCTC."),
    "12840": dict(name="Chennai Central – Howrah Mail", runningDays="Friday", daysConfirmed=False),
    "17480": dict(name="Tirupati – Puri Express", runningDays="Mon, Tue, Wed, Fri, Sat", daysConfirmed=False,
                  remarks="This train goes directly to Puri station."),
    "22832": dict(name="Yesvantpur – Howrah SF Express", runningDays="Friday", daysConfirmed=False),
    "22503": dict(name="Kanniyakumari – Dibrugarh Vivek Express", runningDays="", daysConfirmed=False,
                  remarks="Long-distance train from Kanniyakumari. It reaches Andhra Pradesh on the 2nd day of its run, so the running day at your station differs from the IRCTC 'runs on' day. Check carefully on IRCTC."),
}


def to_hhmm(v):
    if isinstance(v, datetime.time):
        return v.strftime("%H:%M")
    if isinstance(v, datetime.datetime):
        return v.strftime("%H:%M")
    if isinstance(v, float) and 0 <= v < 1:  # Excel day-fraction
        m = round(v * 24 * 60)
        return f"{m // 60:02d}:{m % 60:02d}"
    return None


MONTHS = {m: i + 1 for i, m in enumerate(["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}
HEADER_DATE = re.compile(r"\|\s*([^|]+?)\s*\|\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s*(\d{1,2})\s+([A-Za-z]+)", re.I)


def resolve_date(weekday, day, month):
    """Pick the Yatra-season year (2026/2027) in which this date falls on the given weekday."""
    m = MONTHS.get(month[:3].lower())
    if not m:
        return None
    for year in (2026, 2027):
        try:
            d = datetime.date(year, m, int(day))
        except ValueError:
            continue
        if d.strftime("%a").lower() == weekday[:3].lower():
            return d
    return None


def header_dates(ws):
    """[(station name, date or None, raw text)] from the sheet's header lines."""
    out = []
    for r in ws.iter_rows(max_row=8, max_col=1, values_only=True):
        if isinstance(r[0], str):
            m = HEADER_DATE.search(r[0].replace("\xa0", " "))
            if m:
                out.append((m.group(1).strip(), resolve_date(m.group(2), m.group(3), m.group(4)), r[0].strip()))
    return out


def parse_timetables():
    wb = openpyxl.load_workbook(TRAIN_XLSX, data_only=True)
    trains, problems = {}, []
    for ws in wb.worksheets[1:]:
        m = re.search(r"\d{4,5}", ws.title)
        if not m:
            problems.append(f"Sheet '{ws.title}': no train number in title – skipped")
            continue
        number = m.group(0).zfill(5)
        rows, in_table, layout = [], False, None
        for r in ws.iter_rows(max_col=9, values_only=True):
            if not in_table:
                head = str(r[0]).strip() if r[0] is not None else ""
                if head.startswith("S.N"):
                    in_table, layout = True, "A"   # S.N | Code | Name | Route | Arr | Dep | Halt | Km | Day
                elif head.startswith("S. No") and "Code" in str(r[1]):
                    in_table, layout = True, "B"   # S. No | "Name - CODE" | Arr | Dep | Halt | Km | Delay | Day
                continue
            if isinstance(r[0], (int, float)) and r[1]:
                rows.append(r)
        stops = []
        for r in rows:
            if layout == "A":
                code, name, arr, dep, day = str(r[1]).strip(), str(r[2]).strip(), r[4], r[5], r[8]
            else:
                name, _, code = str(r[1]).rpartition(" - ")
                code, name, arr, dep, day = code.strip(), name.strip(), r[2], r[3], r[7]
            stops.append(dict(code=code, name=name, arr=to_hhmm(arr), dep=to_hhmm(dep), day=int(day)))
        if number in trains:
            same = trains[number]["all"] == stops
            problems.append(f"{number}: appears in two sheets ('{ws.title}') – {'identical, de-duplicated' if same else 'DIFFERENT – check!'}")
            continue
        trains[number] = dict(all=stops, sheet=ws.title, header=header_dates(ws))
    return trains, problems


def parse_abstract():
    wb = openpyxl.load_workbook(TRAIN_XLSX, data_only=True)
    ws = wb.worksheets[0]
    out = {"__header__": [c.value for c in ws[1]]}
    for r in ws.iter_rows(min_row=2, values_only=True):
        if r[0]:
            out[str(r[0]).strip().zfill(5)] = r
    return out


ROUTE_ITEM = [re.compile(r"^(.*?)\s*\(([A-Z]{1,5})\)\s*$"), re.compile(r"^(.*?)\s+-\s+([A-Z]{1,5})\s*$")]


# truncated / differently spelt names in the sheets (same station code everywhere)
ROUTE_NAME_FIX = {
    "TVC": "Thiruvananthapuram Central",
    "SSPN": "Sri Sathya Sai Prasanthi Nilayam",
    "TCR": "Thrissur",
    "CPP": "Chipurupalli",
    "IPM": "Ichchapuram",
    "KIT": "Khallikota",
    "MAS": "MGR Chennai Central",
}


def tidy_name(n):
    n = re.sub(r"\s+", " ", n.strip().rstrip("."))
    n = " ".join(w.capitalize() for w in n.split(" "))
    return re.sub(r"Jn\.?", "Jn", n).replace("Ctl", "Central")


def station_name(code, raw):
    """One name per station code, whichever sheet it came from."""
    return STATION_NAMES.get(code) or ROUTE_NAME_FIX.get(code) or tidy_name(raw)


def parse_route(row, header):
    """'Remarks – Stations covered up to Bhubaneswar' column → [{code, name}]."""
    col = next((i for i, h in enumerate(header) if h and "stations covered" in str(h).lower()), None)
    if col is None or not row[col]:
        return []
    route = []
    text, _, note = str(row[col]).partition("|")  # "A → B → C | where to get down" (note is only reported)
    if note.strip():
        print(f"   route note: {note.strip()}")
    for part in text.split("→"):
        part = part.strip()
        if not part:
            continue
        m = next((m for rx in ROUTE_ITEM if (m := rx.match(part))), None)
        if not m:
            raise SystemExit(f"Cannot read route item {part!r}")
        code = m.group(2)
        route.append(dict(code=code, name=station_name(code, m.group(1))))
    return route


def mins(day, hhmm):
    h, m = map(int, hhmm.split(":"))
    return (day - 1) * 1440 + h * 60 + m


def build_trains():
    tts, problems = parse_timetables()
    abstract = parse_abstract()
    header = abstract.pop("__header__")
    for no in abstract:
        if no not in tts:
            problems.append(f"{no}: listed in Abstract sheet but has NO timetable sheet – NOT published")
    out = []
    for no, t in tts.items():
        meta = TRAIN_META.get(no)
        if not meta:
            problems.append(f"{no}: no TRAIN_META entry – NOT published")
            continue
        allstops = t["all"]
        # every stop from the origin up to the last Odisha get-down station (KUR / BBS / PURI);
        # in-between stations are offered as boarding places on the website
        last_arr = max((i for i, s in enumerate(allstops) if s["code"] in ARRIVAL_CODES), default=-1)
        stops = [dict(code=s["code"], name=station_name(s["code"], s["name"]), arr=s["arr"], dep=s["dep"], day=s["day"])
                 for s in allstops[: last_arr + 1]]
        last = None
        for s in allstops:
            t_ = s["dep"] or s["arr"]
            if t_:
                cur = mins(s["day"], t_)
                if last is not None and cur < last:
                    problems.append(f"{no}: time goes backwards at {s['code']} – check sheet")
                last = cur
        if not any(s["code"] in ARRIVAL_CODES for s in stops):
            problems.append(f"{no}: does not stop at KUR/BBS/PURI – NOT published")
            continue
        origin_date = None
        hd = t.get("header") or []
        if len(hd) >= 2:
            (dep_name, dep_date, dep_raw), (arr_name, arr_date, arr_raw) = hd[0], hd[1]
            find = lambda n: next((s for s in allstops if s["name"].rstrip(".").upper() == n.rstrip(".").upper()), None)
            ds, as_ = find(dep_name), find(arr_name)
            if not (dep_date and arr_date and ds and as_):
                problems.append(f"{no}: sheet dates not valid ({dep_raw!r} / {arr_raw!r}) – dates NOT shown")
            elif (arr_date - dep_date).days != as_["day"] - ds["day"]:
                problems.append(f"{no}: sheet dates {dep_date:%a %d %b} -> {arr_date:%a %d %b} do not match the timetable "
                                f"({as_['day'] - ds['day']} day(s)) – dates NOT shown")
            else:
                origin_date = (dep_date - datetime.timedelta(days=ds["day"] - 1)).isoformat()
                problems.append(f"{no}: dates from sheet OK – {dep_date:%a %d %b %Y} -> {arr_date:%a %d %b %Y}")
        route = parse_route(abstract[no], header) if no in abstract else []
        if route:
            tt_codes = {s["code"] for s in allstops}
            missing = [r["code"] for r in route if r["code"] not in tt_codes]
            if missing:
                problems.append(f"{no}: route remark lists stations not in the timetable sheet: {', '.join(missing)}")
            problems.append(f"{no}: route remark – {len(route)} stations, {route[0]['code']} → {route[-1]['code']}")
        out.append(dict(number=no, **{k: v for k, v in meta.items()}, **({"originDate": origin_date} if origin_date else {}),
                        origin=allstops[0]["name"].title(), terminus=allstops[-1]["name"].title(),
                        **({"route": route} if route else {}), stops=stops))
    return out, problems, abstract, tts


# contacts taken off the website at the Yatra team's request (still in the Excel sheet)
REMOVED_PHONES = {
    "9177775312",  # Gajula Jyoshna, Hyderabad
}


def build_volunteers():
    NAME_FIXES = {
        "Adilakshmi mtj hus": "Adilakshmi",
        "Varalakshmi mtj satyas mom": "Varalakshmi",
        "Mallak sujana": "Mallak Sujana",
        "Navaneetam sowmya": "Navaneetam Sowmya",
        "Desu Sunitha": "Desu Sunitha",
        "Ravi kumar": "Ravi Kumar",
        "Beereddy Laxmi": "Beereddy Laxmi",
        # renamed at the Yatra team's request (same volunteer, same number)
        "Garige Kanksha": "Mithin",
    }
    wb = openpyxl.load_workbook(VOL_XLSX, data_only=True)
    ws = wb.active
    # resolve merged cells (e.g. one phone number covering two rows)
    merged = {}
    for rng in ws.merged_cells.ranges:
        val = ws.cell(rng.min_row, rng.min_col).value
        for row in range(rng.min_row, rng.max_row + 1):
            for col in range(rng.min_col, rng.max_col + 1):
                merged[(row, col)] = (val, rng.max_row - rng.min_row + 1)
    vols, problems, mode = [], [], "train"
    for row in range(2, ws.max_row + 1):
        sl, name, phone, area = (ws.cell(row, c).value for c in range(1, 5))
        if name and not sl and not phone and not area:
            mode = name.strip().lower()  # e.g. "Flight" section header
            continue
        if not name:
            continue
        shared = False
        if (row, 3) in merged:
            phone, nrows = merged[(row, 3)]
            shared = nrows > 1
        name = str(name).strip()
        clean = NAME_FIXES.get(name, name)
        if clean.isupper():
            clean = clean.title()
        if clean != name:
            problems.append(f"Name cleaned: '{name}' -> '{clean}'")
        phone = str(phone).strip() if phone else ""
        if phone and not re.fullmatch(r"[6-9]\d{9}", phone):
            problems.append(f"{clean}: invalid phone '{phone}' – hidden")
            phone = ""
        if shared:
            problems.append(f"{clean}: phone {phone} is a merged cell shared with another volunteer")
        if phone in REMOVED_PHONES:
            problems.append(f"{clean} ({phone}): removed from the website at the Yatra team's request")
            continue
        vols.append(dict(name=clean, phone=phone, area=str(area).strip(), mode=mode))
    return vols, problems


def main():
    trains, tproblems, abstract, tts = build_trains()
    vols, vproblems = build_volunteers()

    header = "// AUTO-GENERATED by scripts/import_data.py from DetailedData/*.xlsx – do not edit by hand.\n"
    (ROOT / "data" / "trains.generated.ts").write_text(
        header + "import type { Train } from './types';\n\nexport const trains: Train[] = "
        + json.dumps(trains, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")
    (ROOT / "data" / "volunteers.generated.ts").write_text(
        header + "import type { Volunteer } from './types';\n\nexport const volunteers: Volunteer[] = "
        + json.dumps(vols, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")

    print("=== VALIDATION REPORT ===")
    for p in tproblems + vproblems:
        print(" -", p)
    print("\n=== Abstract sheet vs timetable (origin departure / KUR / BBS) ===")
    for no, r in abstract.items():
        t = tts.get(no)
        if not t:
            continue
        s = {x["code"]: x for x in t["all"]}
        print(f" {no}: abstract from={r[3]!r} dep={to_hhmm(r[4]) or r[4]!r} to={r[5]!r} arr={to_hhmm(r[7]) or r[7]!r}"
              f" | timetable first={t['all'][0]['code']} {t['all'][0]['dep']}"
              f" KUR={s.get('KUR', {}).get('arr')} BBS={s.get('BBS', {}).get('arr')}")
    print("\n=== Summary-sheet journey time vs timetable (origin/first listed station -> last Odisha stop) ===")
    for t in trains:
        st = t["stops"]
        first = next(s for s in st if s["dep"])
        last = [s for s in st if s["code"] in ARRIVAL_CODES][-1]
        d = mins(last["day"], last["arr"]) - mins(first["day"], first["dep"])
        print(f" {t['number']}: {first['code']} {first['dep']} -> {last['code']} {last['arr']} = {d // 60}h{d % 60:02d}m")
    print(f"\nSource: {TRAIN_XLSX.name}")
    print(f"Wrote {len(trains)} trains, {len(vols)} volunteers.")


if __name__ == "__main__":
    main()
