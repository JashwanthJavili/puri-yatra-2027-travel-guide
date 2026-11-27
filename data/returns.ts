// ─────────────────────────────────────────────────────────────
// Return journey (Odisha → home), listed by the STATION where devotees get down.
//   DetailedData/Puri Return  Train Bookings *.xlsx → scripts/import_returns.py → data/returns.generated.ts
// Rule from the Yatra team: the 3 Hyderabad trains are shown ONLY at their Hyderabad station
// (Secunderabad / Charlapalli) — Hyderabad has no other option. Every other train is listed at
// each station after boarding, up to its "To Station" in the summary sheet.
// ─────────────────────────────────────────────────────────────
import { returnDate, returnTrains } from "./returns.generated";
import type { ReturnTrain, Stop } from "./types";

export { returnDate };

/** The day the seats left and fares in the sheet were checked — update with every new sheet. */
export const seatsAsOn = "2026-11-26";

type Booking = ReturnTrain["options"][number];

export type ReturnOption = {
  train: ReturnTrain;
  board: Stop;
  down: Stop;
  /** seats/fares when booking from the boarding station (if the sheet has them) */
  local?: Booking;
  /** earlier stations on the route the sheet has seats for (e.g. Baleshwar) */
  earlier: Booking[];
};

/** Rail distance from Puri to the station where devotees get on (from the train sheets). */
export const KM_FROM_PURI: Record<string, number> = { PURI: 0, KUR: 44, BBS: 63 };
const ODISHA_BOARDING = ["PURI", "KUR", "BBS"];

/** City names people may type instead of the station name. */
const ALIASES: Record<string, string> = {
  SC: "Hyderabad", CHZ: "Hyderabad", VSKP: "Vizag", DVD: "Vizag", SMVB: "Bangalore Bengaluru",
  YNK: "Bangalore Bengaluru", MAS: "Chennai", PER: "Chennai", RJY: "Rajamahendravaram", TPTY: "Tirumala",
};

const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Does the train run on the return date? true / false / null (days not known → ask to confirm on IRCTC). */
export function runsOnReturnDate(t: ReturnTrain): boolean | null {
  if (!t.runs) return null;
  if (t.runs === "Daily") return true;
  const wd = WEEK[new Date(returnDate + "T00:00:00Z").getUTCDay()];
  return t.runs.split(",").some((d) => d.trim().slice(0, 3) === wd);
}

/** ISO date `n` days after the return date. */
export const returnDay = (n: number) => {
  const d = new Date(returnDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

const mins = (s: Stop, t: string) => (s.day - 1) * 1440 + Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export const minutesBetween = (a: Stop, b: Stop) => mins(b, b.arr!) - mins(a, a.dep!);

export const tidyName = (n: string) =>
  n.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/\bJn\b\.?/g, "Jn").replace(/\bCtl\b/g, "Central").replace(/\.$/, "");

/** Per train: where devotees get on, and the stations they can get down at. */
const plans = returnTrains
  .filter((t) => runsOnReturnDate(t) !== false)
  .flatMap((t) => {
    const idx = (code: string) => t.stops.findIndex((s) => s.code === code);
    const opts = [...t.options].sort((a, b) => idx(b.code) - idx(a.code)); // nearest to home first
    // board where the sheet has seats; otherwise the Odisha station nearest to Puri
    const bi = opts.length ? idx(opts[0].code) : (ODISHA_BOARDING.map(idx).find((i) => i >= 0) ?? -1);
    const di = idx(t.downCode ?? "");
    if (bi < 0 || di <= bi) return [];
    const downs = (t.hyd ? [t.stops[di]] : t.stops.slice(bi + 1, di + 1)).filter((s) => s.arr && !ODISHA_BOARDING.includes(s.code));
    return [{ train: t, board: t.stops[bi], local: opts[0], earlier: opts.slice(1), downs }];
  });

/** Every station a return train in our list can drop devotees at. */
export const returnStations = (() => {
  const seen = new Map<string, string>();
  for (const p of plans) for (const s of p.downs) if (!seen.has(s.code)) seen.set(s.code, tidyName(s.name));
  return [...seen].map(([code, name]) => ({ code, name, alias: ALIASES[code] ?? "" }));
})();

export const getReturnStation = (slug: string) => returnStations.find((s) => s.code.toLowerCase() === slug);

/** Trains that drop devotees at this station, earliest departure first. */
export function returnOptionsTo(code: string): ReturnOption[] {
  return plans
    .flatMap((p) => {
      const down = p.downs.find((s) => s.code === code);
      return down ? [{ train: p.train, board: p.board, down, local: p.local, earlier: p.earlier }] : [];
    })
    .sort((a, b) => a.board.dep!.localeCompare(b.board.dep!));
}
