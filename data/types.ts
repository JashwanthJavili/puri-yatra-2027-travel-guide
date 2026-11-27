export type Stop = {
  code: string;
  name: string;
  arr: string | null; // "HH:MM" 24h
  dep: string | null;
  day: number; // day of the train's run (1 = day it leaves its origin)
};

export type Train = {
  number: string;
  name: string;
  /** As given in the summary sheet. Empty = unknown. */
  runningDays: string;
  /** true only when both Excel sheets agree on the running days. */
  daysConfirmed: boolean;
  special?: boolean;
  remarks?: string;
  origin: string;
  terminus: string;
  /** Date the train leaves its origin (YYYY-MM-DD) – only when the sheet gives a valid date. */
  originDate?: string;
  /** "Stations covered" remark from the summary sheet, in order. */
  route?: { code: string; name: string }[];
  stops: Stop[];
};

/** Return journey (Odisha → home), from the "Return Train Bookings" sheet. */
export type ReturnTrain = {
  number: string;
  name: string;
  /** "Daily", "Thursday" or "" (unknown → "Check IRCTC"). */
  runs: string;
  /** Only Hyderabad travellers are shown these trains. */
  hyd: boolean;
  /** Station code where the traveller gets down (SC/CHZ for Hyderabad trains, else the last stop). */
  downCode: string | null;
  stops: (Stop & { km: number | null })[];
  /** Booking-from stations that have seats/fares in the sheet. */
  options: { code: string; classes: Record<string, { seats: number | null; fare: number | null }> }[];
};

export type Volunteer = {
  name: string;
  phone: string; // 10 digits, may be "" if not available
  area: string; // exactly as written in the volunteer sheet
  mode: string; // "train" or "flight"
};
