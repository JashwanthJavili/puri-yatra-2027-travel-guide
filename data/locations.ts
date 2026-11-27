// ─────────────────────────────────────────────────────────────
// Departure locations — managed by the Yatra team.
//
// Train timings are NOT typed here. They come from
//   DetailedData/Train Details.xlsx  →  scripts/import_data.py  →  data/trains.generated.ts
// Volunteers come from
//   DetailedData/Puri Yatra Volunteer List.xlsx  →  data/volunteers.generated.ts
//
// For each location:
//   stationCodes   – boarding stations; any train stopping at these is listed
//   volunteerAreas – values of the "Location" column in the volunteer sheet
// ─────────────────────────────────────────────────────────────
import { trains } from "./trains.generated";
import { volunteers } from "./volunteers.generated";
import type { Stop, Train, Volunteer } from "./types";

export type Location = {
  slug: string;
  name: string;
  region: string;
  stationCodes: string[];
  volunteerAreas: string[];
  note?: string;
  /** Telugu */
  te: { name: string; region: string; note?: string };
  /** YYYY-MM-DD */
  lastUpdated: string;
};

const UPDATED = "2026-11-20";

export const locations: Location[] = [
  {
    slug: "hyderabad", name: "Hyderabad", region: "Telangana",
    stationCodes: ["SC", "CHZ"],
    volunteerAreas: ["Hyderabad", "Hyderabad & Vijayawada"],
    note: "Hyderabad has several stations. Trains in this guide leave from Secunderabad (SC) or Charlapalli (CHZ) — check the station printed on your ticket.",
    te: { name: "హైదరాబాద్", region: "తెలంగాణ", note: "హైదరాబాద్‌లో చాలా స్టేషన్లు ఉన్నాయి. ఈ గైడ్‌లోని రైళ్లు సికింద్రాబాద్ (SC) లేదా చర్లపల్లి (CHZ) నుండి బయలుదేరుతాయి — మీ టికెట్‌పై ఉన్న స్టేషన్‌ను సరిచూసుకోండి." }, lastUpdated: UPDATED,
  },
  {
    slug: "warangal", name: "Warangal", region: "Telangana",
    stationCodes: ["WL", "KZJ"],
    volunteerAreas: ["Warangal", "Warangal, Karimnagar"],
    note: "Warangal (WL) and Kazipet (KZJ) are different stations about 10 km apart.",
    te: { name: "వరంగల్", region: "తెలంగాణ", note: "వరంగల్ (WL), కాజీపేట (KZJ) వేర్వేరు స్టేషన్లు — వీటి మధ్య దూరం సుమారు 10 కి.మీ." }, lastUpdated: UPDATED,
  },
  {
    slug: "khammam", name: "Khammam", region: "Telangana",
    stationCodes: ["KMT"], volunteerAreas: [], te: { name: "ఖమ్మం", region: "తెలంగాణ" }, lastUpdated: UPDATED,
  },
  {
    slug: "adilabad", name: "Adilabad", region: "Telangana",
    stationCodes: [], volunteerAreas: [], te: { name: "ఆదిలాబాద్", region: "తెలంగాణ", note: "ఆదిలాబాద్ నుండి నేరుగా వెళ్లే రైలు మా ధృవీకరించిన జాబితాలో ఇంకా లేదు. సరైన మార్గం కోసం దయచేసి వాలంటీర్‌ను సంప్రదించండి (ఉదాహరణకు హైదరాబాద్ లేదా వరంగల్ మీదుగా)." }, lastUpdated: UPDATED,
    note: "No direct train from Adilabad is in our verified list yet. Please contact a volunteer for the best route (for example via Hyderabad or Warangal).",
  },
  {
    slug: "guntur", name: "Guntur", region: "Andhra Pradesh",
    stationCodes: ["GNT"], volunteerAreas: ["Guntur"], te: { name: "గుంటూరు", region: "ఆంధ్రప్రదేశ్" }, lastUpdated: UPDATED,
  },
  {
    slug: "ongole", name: "Ongole", region: "Andhra Pradesh",
    stationCodes: ["OGL"], volunteerAreas: [], te: { name: "ఒంగోలు", region: "ఆంధ్రప్రదేశ్" }, lastUpdated: UPDATED,
  },
  {
    slug: "vijayawada", name: "Vijayawada", region: "Andhra Pradesh",
    stationCodes: ["BZA"], volunteerAreas: ["Vijayawada", "Hyderabad & Vijayawada"], te: { name: "విజయవాడ", region: "ఆంధ్రప్రదేశ్" }, lastUpdated: UPDATED,
  },
  {
    slug: "rajahmundry", name: "Rajahmundry", region: "Andhra Pradesh",
    stationCodes: ["RJY"], volunteerAreas: ["Rajamundry"], te: { name: "రాజమండ్రి", region: "ఆంధ్రప్రదేశ్" }, lastUpdated: UPDATED,
  },
  {
    slug: "visakhapatnam", name: "Visakhapatnam", region: "Vizag · Vizianagaram · Srikakulam",
    stationCodes: ["VSKP", "DVD", "VZM", "CHE"],
    volunteerAreas: ["Vishakhapatnam", "Vizag", "Srikakulam, Vizianagaram,Vizag"],
    note: "Some trains stop at Duvvada (DVD) instead of Visakhapatnam (VSKP). Devotees from Vizianagaram and Srikakulam can board at Vizianagaram Jn (VZM) or Srikakulam Road (CHE).",
    te: { name: "విశాఖపట్నం", region: "వైజాగ్ · విజయనగరం · శ్రీకాకుళం", note: "కొన్ని రైళ్లు విశాఖపట్నం (VSKP)లో కాకుండా దువ్వాడ (DVD)లో ఆగుతాయి. విజయనగరం, శ్రీకాకుళం భక్తులు విజయనగరం (VZM) లేదా శ్రీకాకుళం రోడ్ (CHE)లో ఎక్కవచ్చు." }, lastUpdated: UPDATED,
  },
  {
    slug: "rayalaseema", name: "Rayalaseema", region: "Tirupati · Anantapur · Kurnool · Kadapa",
    stationCodes: ["TPTY", "RU", "ATP", "DMM", "GY", "DHNE", "NDL"],
    volunteerAreas: ["Renigunta ,Tirupati", "Kadapa"],
    note: "Rayalaseema is a large area. Choose the station nearest to you: Tirupati / Renigunta, or Anantapur, Dharmavaram, Gooty, Dhone, Nandyal. No train in our list stops at Kadapa — please call a volunteer.",
    te: { name: "రాయలసీమ", region: "తిరుపతి · అనంతపురం · కర్నూలు · కడప", note: "రాయలసీమ పెద్ద ప్రాంతం. మీకు దగ్గరలోని స్టేషన్‌ను ఎంచుకోండి: తిరుపతి / రేణిగుంట, లేదా అనంతపురం, ధర్మవరం, గుత్తి, డోన్, నంద్యాల. మా జాబితాలోని ఏ రైలూ కడపలో ఆగదు — దయచేసి వాలంటీర్‌కు ఫోన్ చేయండి." }, lastUpdated: UPDATED,
  },
  {
    slug: "bangalore", name: "Bangalore", region: "Karnataka",
    stationCodes: ["SMVB", "YPR", "KJM"], volunteerAreas: ["Bangalore"],
    note: "Bengaluru trains leave from SMVT Bengaluru (SMVB) or Yesvantpur (YPR) — not KSR Bengaluru City (SBC). Check the station on your ticket.",
    te: { name: "బెంగళూరు", region: "కర్ణాటక", note: "బెంగళూరు రైళ్లు SMVT బెంగళూరు (SMVB) లేదా యశ్వంతపూర్ (YPR) నుండి బయలుదేరుతాయి — KSR బెంగళూరు సిటీ (SBC) నుండి కాదు. మీ టికెట్‌పై ఉన్న స్టేషన్‌ను సరిచూసుకోండి." }, lastUpdated: UPDATED,
  },
  {
    slug: "chennai", name: "Chennai", region: "Tamil Nadu",
    stationCodes: ["MAS", "MS", "PER", "TBM"], volunteerAreas: ["Chennai"],
    note: "Chennai trains leave from different stations: Chennai Central (MAS), Chennai Egmore (MS), Perambur (PER) or Tambaram (TBM). Check your ticket carefully.",
    te: { name: "చెన్నై", region: "తమిళనాడు", note: "చెన్నై రైళ్లు వేర్వేరు స్టేషన్ల నుండి బయలుదేరుతాయి: చెన్నై సెంట్రల్ (MAS), చెన్నై ఎగ్మోర్ (MS), పెరంబూర్ (PER) లేదా తాంబరం (TBM). మీ టికెట్‌ను జాగ్రత్తగా చూసుకోండి." }, lastUpdated: UPDATED,
  },
  {
    slug: "pune", name: "Pune", region: "Maharashtra",
    stationCodes: [], volunteerAreas: ["Pune"], te: { name: "పుణె", region: "మహారాష్ట్ర", note: "పుణె నుండి వెళ్లే రైలు మా ధృవీకరించిన జాబితాలో ఇంకా లేదు. మార్గదర్శనం కోసం దయచేసి పుణె వాలంటీర్‌ను సంప్రదించండి." }, lastUpdated: UPDATED,
    note: "No train from Pune is in our verified list yet. Please contact the Pune volunteer for guidance.",
  },
];

export const ARRIVAL_CODES = ["PURI", "KUR", "BBS"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type TrainOption = {
  train: Train;
  boarding: Stop;
  alsoBoarding: Stop[]; // other stations of the same location this train stops at
  arrivals: { stop: Stop; dayOffset: number; minutes: number; days: string; date?: string }[];
  boardingDate?: string; // YYYY-MM-DD – only when the sheet gives a date
  daysAtBoarding: string; // running day(s) at the boarding station
};

function minutes(day: number, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return (day - 1) * 1440 + h * 60 + m;
}

const SHORT = WEEKDAYS.map((d) => d.slice(0, 3));

/** Running day(s) shifted to a station the train reaches `by` days after leaving its origin. */
function shiftDays(runningDays: string, by: number) {
  if (by === 0 || !runningDays) return runningDays;
  const full = WEEKDAYS.indexOf(runningDays);
  if (full !== -1) return WEEKDAYS[(full + by) % 7];
  const parts = runningDays.split(",").map((p) => SHORT.indexOf(p.trim()));
  if (parts.length > 1 && parts.every((i) => i !== -1)) {
    return parts.map((i) => (i + by) % 7).sort((a, b) => a - b).map((i) => SHORT[i]).join(", ");
  }
  return runningDays; // "Daily", "5 days a week", …
}

/** Date (YYYY-MM-DD) for a given day of the train's run, if the sheet gave a date. */
function dateOn(train: Train, day: number) {
  if (!train.originDate) return undefined;
  const d = new Date(train.originDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + day - 1);
  return d.toISOString().slice(0, 10);
}

export function trainOptions(loc: Location): TrainOption[] {
  return trainOptionsFor(loc.stationCodes);
}

/** Trains that can be boarded at any of these stations (first code that the train stops at wins). */
export function trainOptionsFor(stationCodes: string[]): TrainOption[] {
  const opts: TrainOption[] = [];
  for (const train of trains) {
    const matches = train.stops
      .filter((s) => stationCodes.includes(s.code) && s.dep)
      .sort((a, b) => stationCodes.indexOf(a.code) - stationCodes.indexOf(b.code));
    if (matches.length === 0) continue;
    const boarding = matches[0];
    const depMins = minutes(boarding.day, boarding.dep!);
    const arrivals = train.stops
      .filter((s) => ARRIVAL_CODES.includes(s.code) && s.arr && minutes(s.day, s.arr) > depMins)
      .map((stop) => ({
        stop,
        dayOffset: stop.day - boarding.day,
        minutes: minutes(stop.day, stop.arr!) - depMins,
        days: shiftDays(train.runningDays, stop.day - 1), // running day(s) on arrival
        date: dateOn(train, stop.day),
      }))
      .sort((a, b) => ARRIVAL_CODES.indexOf(a.stop.code) - ARRIVAL_CODES.indexOf(b.stop.code));
    if (arrivals.length === 0) continue;
    opts.push({
      train,
      boarding,
      alsoBoarding: matches.slice(1).sort((a, b) => minutes(a.day, a.dep!) - minutes(b.day, b.dep!)),
      arrivals,
      daysAtBoarding: shiftDays(train.runningDays, boarding.day - 1),
      boardingDate: dateOn(train, boarding.day),
    });
  }
  // by arrival time at the get-down station, latest in the day first – so trains that
  // arrive in the early hours (e.g. 04:10) come last; same arrival time → earlier departure first
  const arr = (o: TrainOption) => minutes(1, o.arrivals[0].stop.arr!);
  const key = (o: TrainOption) => -arr(o) * 1440 + minutes(1, o.boarding.dep!);
  return opts.sort((a, b) => key(a) - key(b));
}

export function stationsFor(loc: Location) {
  const seen = new Map<string, string>();
  for (const t of trains) for (const s of t.stops) if (loc.stationCodes.includes(s.code)) seen.set(s.code, s.name);
  return loc.stationCodes.filter((c) => seen.has(c)).map((code) => ({ code, name: seen.get(code)! }));
}

export function volunteersFor(loc: Location): Volunteer[] {
  return volunteers.filter((v) => v.mode === "train" && loc.volunteerAreas.includes(v.area));
}

export const anyLocationVolunteers = volunteers.filter((v) => v.mode === "train" && v.area === "Any location");
export const flightVolunteers = volunteers.filter((v) => v.mode !== "train");
export { volunteers, trains };

export function getLocation(slug: string) {
  return locations.find((l) => l.slug === slug);
}

/** Name, region and note of a location in the chosen language. */
export function locText(loc: Location, lang: "en" | "te") {
  return lang === "te" ? { name: loc.te.name, region: loc.te.region, note: loc.te.note } : { name: loc.name, region: loc.region, note: loc.note };
}

/* ───────────── in-between stations ─────────────
 * Every station where one of the listed trains can be boarded (it has a departure time in the
 * timetable sheet and the train reaches Khurda Road / Bhubaneswar / Puri after it). Each gets its
 * own page with only the trains that stop there, at that station's own time.
 * A station is left out of the list only when a main location of the same name already covers it
 * (e.g. "Vijayawada Jn" → the Vijayawada page shows exactly the same trains).
 */
export type StationPlace = {
  code: string;
  name: string;
  /** main location this station belongs to (its volunteers are shown), if any */
  location?: Location;
};

const plain = (n: string) => n.replace(/\s+Jn$/, "").trim().toLowerCase();

export const stationPlaces: StationPlace[] = (() => {
  const names = new Map<string, string>();
  for (const t of trains) for (const s of t.stops) if (!ARRIVAL_CODES.includes(s.code) && s.dep) names.set(s.code, s.name);
  const locNames = new Set(locations.map((l) => l.name.toLowerCase()));
  return [...names]
    .filter(([code, name]) => trainOptionsFor([code]).length > 0 && !locNames.has(plain(name)))
    .map(([code, name]) => ({ code, name, location: locations.find((l) => l.stationCodes.includes(code)) }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
})();

export const stationSlug = (code: string) => code.toLowerCase();
export const getStation = (slug: string) => stationPlaces.find((s) => stationSlug(s.code) === slug);
