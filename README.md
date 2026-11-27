# Puri Yatra 2027 – Train Travel Guide

A step-by-step train travel guide for devotees travelling to Puri, built with Next.js.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000 (for editing; each page compiles on first visit)
```

`npm run dev` uses its own `.next-dev` folder, so running a build at the same time cannot break it.

## Build & host

```bash
npm run build      # creates the finished static site in ./out
npm start          # preview the finished site exactly as visitors will see it
```

Upload the `out/` folder to any static host (Netlify, Vercel, GitHub Pages, cPanel, etc.).
The live site is on Firebase Hosting:

```bash
firebase deploy --only hosting:puri-yatra-2027-travel-guide --project sadhanatracker-92f04
```

## English and Telugu

Every page exists in English (`/…`) and Telugu (`/te/…`); the language menu in the header switches to the same page
in the other language (without adding a step to Back), and the choice is remembered.

- Telugu is on by default. To hide it, build with `NEXT_PUBLIC_TELUGU=0`
  (PowerShell: `$env:NEXT_PUBLIC_TELUGU = "0"; npm run build`): no language menu and no links to `/te/`.
- Shared text (menu, footer, train cards, station names, days and dates) is in `lib/i18n.ts`;
  page text is in `components/pages/*` (each page has an `en` and a `te` version side by side).
- Train names, train numbers and station codes stay in English so they match IRCTC and tickets.
  Volunteer names are shown in Telugu script on Telugu pages (`VOLUNTEER_TE` in `lib/i18n.ts`; add new volunteers there).

## Pages

| Page | Path |
|---|---|
| Home – select departure location | `/` |
| Location-wise trains + station info + volunteer | `/location/<city>/` |
| One in-between station (only the trains that stop there) | `/station/<station code>/` |
| Ticket booking guidelines | `/booking-guide/` |
| Reaching Puri | `/reaching-puri/` |
| Volunteer assistance | `/volunteers/` |
| FAQ | `/faq/` |

## Updating information

Train and volunteer data come from the Excel files in `DetailedData/`:

1. Save the train workbook in `DetailedData/` with "Train Details" in its file name (the newest one is used,
   e.g. `Puri Yatra Train Details 20.11.2026.xlsx`). Each train needs a station-by-station timetable sheet whose
   name contains the train number. Volunteers are updated in `DetailedData/Puri Yatra Volunteer List.xlsx`.
2. For a new train, add one line to `TRAIN_META` in `scripts/import_data.py` (name + running days).
3. Run `python scripts/import_data.py` (needs `pip install openpyxl`). It regenerates
   `data/trains.generated.ts` and `data/volunteers.generated.ts` and prints a validation report.
4. Update `lastUpdated` (YYYY-MM-DD) in `data/locations.ts`, then `npm run build`.
5. A new station or location also needs its Telugu name: stations in `STATION_TE` (`lib/i18n.ts`),
   locations in the `te:` field in `data/locations.ts`, train remarks in `REMARKS_TE` (`lib/i18n.ts`).

How the data is checked:

- Timings are taken only from the timetable sheets, never from the "Abstract Train List" sheet
  (that summary sheet has errors).
- Journey durations are calculated automatically from the timetable.
- Running days are shown with "please confirm on IRCTC" unless both sheets agree.
- A train listed in the summary sheet without a timetable sheet is not published.
- Volunteer numbers must be valid 10-digit mobile numbers, or they are hidden.
- The "Stations covered" remark column is shown as "stops on the way" in each train card; every station in it
  must also be in that train's timetable sheet (the report lists any that are not).
- Trains are listed by arrival time at the get-down station, latest first, so early-morning arrivals come last.
- In-between stations: every station in a timetable sheet that has a departure time and comes before
  Khurda Road / Bhubaneswar / Puri gets its own page and appears in the home-page dropdown (alphabetical, with search).
  Times come only from the timetable sheet of each train. A station is not listed separately when a main location
  of the same name already shows the same trains (e.g. Vijayawada Jn → Vijayawada). New stations also need a Telugu
  name in `STATION_TE` (`lib/i18n.ts`).

| Section | Who manages it | Where |
|---|---|---|
| Location list, boarding stations per location | Yatra team | `data/locations.ts` |
| Train timetables | Location-wise volunteers | newest `DetailedData/*Train Details*.xlsx` |
| Volunteer contacts | Yatra coordination team | `DetailedData/Puri Yatra Volunteer List.xlsx` |
| Booking links, Yatra date | Yatra website team | `data/site.ts` |
| Onward transport from KUR / BBS | Yatra team | `components/pages/ReachingView.tsx` → `TRANSPORT` (en + te) |
