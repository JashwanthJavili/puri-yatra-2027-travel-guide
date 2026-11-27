// ─────────────────────────────────────────────────────────────
// English / Telugu text for the whole site.
// English pages live at "/…", Telugu pages at "/te/…".
// Train names, train numbers, station codes and volunteer names are kept
// exactly as on IRCTC / the sheets (in English) so they match tickets.
// ─────────────────────────────────────────────────────────────

export type Lang = "en" | "te";
export const LANGS: Lang[] = ["en", "te"];

/** Telugu is on by default; a build with NEXT_PUBLIC_TELUGU=0 hides it (no language menu, /te/ pages not linked). */
export const TELUGU_ENABLED = process.env.NEXT_PUBLIC_TELUGU !== "0";

/** Path inside the site for a language: lp("te", "/faq/") → "/te/faq/". */
export const lp = (lang: Lang, path: string) => (lang === "te" ? `/te${path}` : path);

/** Language of a pathname ("/te/…" → te). */
export const langOf = (pathname: string | null | undefined): Lang =>
  pathname === "/te" || pathname?.startsWith("/te/") ? "te" : "en";

/** Same page in the other language. */
export const switchPath = (pathname: string, to: Lang) => {
  const bare = langOf(pathname) === "te" ? pathname.replace(/^\/te(?=\/|$)/, "") || "/" : pathname;
  return lp(to, bare);
};

/** Pathname without the "/te" prefix. */
export const barePath = (pathname: string) => pathname.replace(/^\/te(?=\/|$)/, "") || "/";

/* ───────────── dates, days, durations ───────────── */

const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_TE = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"];
const WEEKDAYS_TE_SHORT = ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_TE = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];
const SHORT_EN = WEEKDAYS_EN.map((d) => d.slice(0, 3));

const utc = (iso: string) => new Date(iso + "T00:00:00Z");

/** "Fri, 22 Jan" / "శుక్ర, 22 జనవరి" */
export function fmtDate(iso: string, lang: Lang) {
  const d = utc(iso);
  return lang === "te"
    ? `${WEEKDAYS_TE_SHORT[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS_TE[d.getUTCMonth()]}`
    : `${SHORT_EN[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS_EN[d.getUTCMonth()]}`;
}

/** "20 Nov 2026" / "20 నవంబర్ 2026" */
export function fmtLongDate(iso: string, lang: Lang) {
  const d = utc(iso);
  return `${d.getUTCDate()} ${(lang === "te" ? MONTHS_TE : MONTHS_EN)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "26h 15m" / "26 గం 15 ని" */
export function fmtDuration(mins: number, lang: Lang) {
  const h = Math.floor(mins / 60);
  const m = String(mins % 60).padStart(2, "0");
  return lang === "te" ? `${h} గం ${m} ని` : `${h}h ${m}m`;
}

/**
 * Running days as written in the sheet ("Friday", "Daily", "Mon, Tue, Wed",
 * "5 days a week") in the chosen language. `short` gives "Fri" / "శుక్ర".
 */
export function fmtDays(days: string, lang: Lang, short = false) {
  if (!days) return "";
  const full = WEEKDAYS_EN.indexOf(days);
  if (full !== -1) {
    if (lang === "te") return short ? WEEKDAYS_TE_SHORT[full] : WEEKDAYS_TE[full];
    return short ? SHORT_EN[full] : days;
  }
  const parts = days.split(",").map((p) => SHORT_EN.indexOf(p.trim()));
  if (parts.length > 1 && parts.every((i) => i !== -1)) {
    return parts.map((i) => (lang === "te" ? WEEKDAYS_TE_SHORT[i] : SHORT_EN[i])).join(", ");
  }
  if (lang === "te") {
    if (days === "Daily") return "ప్రతిరోజు";
    const perWeek = days.match(/^(\d) days a week$/);
    if (perWeek) return `వారానికి ${perWeek[1]} రోజులు`;
  }
  return days;
}

/** True when the running days are named weekdays (not "Daily" / "5 days a week"). */
export const isWeekdayList = (days: string) => /^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)/.test(days);

/** "Mon, Tue, Fri" → [1, 2, 5] (Sunday = 0); null when it is not a list of two or more weekdays. */
export function weekdayList(days: string): number[] | null {
  const parts = days.split(",").map((p) => SHORT_EN.indexOf(p.trim()));
  return parts.length > 1 && parts.every((i) => i !== -1) ? parts : null;
}

/** One letter per weekday for the week strip (Sunday first). */
export const WEEK_LETTERS: Record<Lang, string[]> = {
  en: ["S", "M", "T", "W", "T", "F", "S"],
  te: ["ఆ", "సో", "మం", "బు", "గు", "శు", "శ"],
};

/** Arrival relative to departure: "Same day", "Next day", … */
export function dayLabel(n: number, lang: Lang) {
  if (lang === "te") {
    if (n === 0) return "అదే రోజు";
    if (n === 1) return "మరుసటి రోజు";
    if (n === -1) return "ముందు రోజు";
    return n > 0 ? `${n} రోజుల తర్వాత` : `${-n} రోజుల ముందు`;
  }
  return n === 0 ? "Same day" : n === 1 ? "Next day" : n === -1 ? "Previous day" : n > 0 ? `${n} days later` : `${-n} days earlier`;
}

export const trainsCount = (n: number, lang: Lang) =>
  lang === "te" ? (n === 1 ? "1 రైలు" : `${n} రైళ్లు`) : `${n} train${n === 1 ? "" : "s"}`;

/* ───────────── places ───────────── */

/** Station names in Telugu (codes stay in English as on tickets). */
const STATION_TE: Record<string, string> = {
  SC: "సికింద్రాబాద్",
  CHZ: "చర్లపల్లి",
  KZJ: "కాజీపేట",
  WL: "వరంగల్",
  KMT: "ఖమ్మం",
  GNT: "గుంటూరు",
  BZA: "విజయవాడ",
  RJY: "రాజమండ్రి",
  DVD: "దువ్వాడ",
  VSKP: "విశాఖపట్నం",
  VZM: "విజయనగరం",
  CHE: "శ్రీకాకుళం రోడ్",
  OGL: "ఒంగోలు",
  TPTY: "తిరుపతి",
  RU: "రేణిగుంట",
  ATP: "అనంతపురం",
  DMM: "ధర్మవరం",
  GY: "గుత్తి",
  DHNE: "డోన్",
  NDL: "నంద్యాల",
  SMVB: "SMVT బెంగళూరు",
  YPR: "యశ్వంతపూర్",
  KJM: "కృష్ణరాజపురం",
  MAS: "చెన్నై సెంట్రల్",
  MS: "చెన్నై ఎగ్మోర్",
  PER: "పెరంబూర్",
  TBM: "తాంబరం",
  KUR: "ఖుర్దా రోడ్",
  BBS: "భువనేశ్వర్",
  PURI: "పూరీ",
  // stations on the way (from the "Stations covered" remark)
  NLDA: "నల్గొండ", MRGA: "మిర్యాలగూడ", NDKD: "నడికుడి", SAP: "సత్తెనపల్లి", PGRL: "పిడుగురాళ్ల",
  BG: "భువనగిరి", ALER: "ఆలేరు", ZN: "జనగామ", MABD: "మహబూబాబాద్",
  EE: "ఏలూరు", TDD: "తాడేపల్లిగూడెం", NDD: "నిడదవోలు", KVR: "కొవ్వూరు", DWP: "ద్వారపూడి", APT: "అనపర్తి",
  SLO: "సామర్లకోట", PAP: "పిఠాపురం", ANV: "అన్నవరం", TUNI: "తుని", YLM: "యలమంచిలి", AKP: "అనకాపల్లి",
  PDT: "పెందుర్తి", SCM: "సింహాచలం", KTV: "కొత్తవలస", CPP: "చీపురుపల్లి", SGDM: "సిగడాం", PDU: "పొందూరు",
  TIU: "తిలారు", KBM: "కోటబొమ్మాళి", NWP: "నౌపడ", PSA: "పలాస", MMS: "మందస రోడ్", SPT: "సోంపేట", IPM: "ఇచ్ఛాపురం",
  GDV: "గుడివాడ", KKLR: "కైకలూరు", AKVD: "ఆకివీడు", BVRT: "భీమవరం టౌన్", AL: "అత్తిలి", TNKU: "తణుకు",
  TEL: "తెనాలి", TSR: "చుండూరు", NDO: "నిడుబ్రోలు", BPP: "బాపట్ల", CLX: "చీరాల", VTM: "వేటపాలెం",
  CJM: "చిన్నగంజాం", ANB: "అమ్మనబ్రోలు", TNR: "టంగుటూరు", SKM: "సింగరాయకొండ", KVZ: "కావలి", BTTR: "బిట్రగుంట",
  NLR: "నెల్లూరు", GDR: "గూడూరు", VKI: "వెంకటగిరి", KHT: "శ్రీకాళహస్తి", SPE: "సూళ్లూరుపేట",
  NRT: "నరసరావుపేట", MRK: "మార్కాపూర్ రోడ్", GID: "గిద్దలూరు", HUP: "హిందూపురం",
  SSPN: "శ్రీ సత్యసాయి ప్రశాంతి నిలయం", YNK: "యలహంక",
  BAM: "బ్రహ్మపూర్", CAP: "ఛత్రపూర్", KIT: "ఖల్లికోట", BALU: "బాలుగాం", KAPG: "కాలుపారా ఘాట్", NKP: "నిరాకార్‌పూర్",
  WFD: "వైట్‌ఫీల్డ్", BWT: "బంగారుపేట", KPN: "కుప్పం", JTJ: "జోలార్‌పేట", KPD: "కాట్పాడి",
  CAPE: "కన్యాకుమారి", NCJ: "నాగర్‌కోయిల్", TVC: "తిరువనంతపురం సెంట్రల్", QLN: "కొల్లం", CNGR: "చెంగన్నూర్",
  KTYM: "కొట్టాయం", ERN: "ఎర్నాకుళం టౌన్", AWY: "ఆలువా", TCR: "త్రిస్సూర్", PGT: "పాలక్కాడ్", CBE: "కోయంబత్తూరు",
  TUP: "తిరుప్పూర్", ED: "ఈరోడ్", SA: "సేలం",
  // return trains
  BLS: "బాలేశ్వర్", KGP: "ఖరగ్‌పూర్", CTC: "కటక్", HWH: "హౌరా", SHM: "షాలిమార్", SRC: "సంత్రాగాచి", BHC: "భద్రక్",
  JJKR: "జాజ్‌పూర్ కియోంఝర్", KYQ: "కామాఖ్య", NGP: "నాగ్‌పూర్", MAQ: "మంగళూరు సెంట్రల్", VM: "విల్లుపురం",
  CSMT: "ముంబై CSMT", ADI: "అహ్మదాబాద్",
};

export const stationName = (code: string, englishName: string, lang: Lang) =>
  lang === "te" ? STATION_TE[code] ?? englishName : englishName;

/** Volunteer-sheet area names in Telugu (used for group headings and flight volunteers). */
const AREA_TE: Record<string, string> = {
  Hyderabad: "హైదరాబాద్",
  Warangal: "వరంగల్",
  Khammam: "ఖమ్మం",
  Adilabad: "ఆదిలాబాద్",
  Guntur: "గుంటూరు",
  Ongole: "ఒంగోలు",
  Vijayawada: "విజయవాడ",
  Rajahmundry: "రాజమండ్రి",
  Visakhapatnam: "విశాఖపట్నం",
  Rayalaseema: "రాయలసీమ",
  Bangalore: "బెంగళూరు",
  Chennai: "చెన్నై",
  Pune: "పుణె",
  Siddipet: "సిద్దిపేట",
  "Any location": "ఏ ప్రాంతం వారికైనా",
};

/** Volunteer names in Telugu script (shown on Telugu pages; search still matches the English spelling). */
const VOLUNTEER_TE: Record<string, string> = {
  Apparao: "అప్పారావు",
  "Manohar S": "మనోహర్ ఎస్.",
  Vijendar: "విజేందర్",
  "Anandas Venkatesh": "ఆనందాస్ వెంకటేష్",
  "Subbu Gupta": "సుబ్బు గుప్తా",
  Bhargav: "భార్గవ్",
  "Mallak Sujana": "మల్లక్ సుజన",
  Anand: "ఆనంద్",
  Satyavani: "సత్యవాణి",
  Adilakshmi: "ఆదిలక్ష్మి",
  "Vijaya Kumar": "విజయ కుమార్",
  "Navaneetam Sowmya": "నవనీతం సౌమ్య",
  "Gayathry Kodeboina": "గాయత్రి కోడెబోయిన",
  Naresh: "నరేష్",
  "Desu Sunitha": "దేసు సునీత",
  "Suram Avinash": "సూరం అవినాష్",
  Tulasi: "తులసి",
  "Gangaraju Anil Varma": "గంగరాజు అనిల్ వర్మ",
  Vedaamsha: "వేదాంశ",
  Dhanalakshmi: "ధనలక్ష్మి",
  "Beereddy Laxmi": "బీరెడ్డి లక్ష్మి",
  Preetham: "ప్రీతమ్",
  Bhanu: "భాను",
  Akshitha: "అక్షిత",
  Sheshamma: "శేషమ్మ",
  "Praveen Kumar": "ప్రవీణ్ కుమార్",
  "Venkatesh Vaddadhi": "వెంకటేష్ వడ్డాది",
  "K Satyanarayana": "కె. సత్యనారాయణ",
  Varalakshmi: "వరలక్ష్మి",
  Sandhyaram: "సంధ్యారామ్",
  "Devarasetty Laxmi Pavani": "దేవరశెట్టి లక్ష్మి పావని",
  "Varshik Marapaka": "వర్షిక్ మారపాక",
  "Deepika Kathi": "దీపిక కాతి",
  Varsha: "వర్ష",
  Gayatri: "గాయత్రి",
  "Palthi Soumya": "పాల్తి సౌమ్య",
  "Y Lavanya": "వై. లావణ్య",
  "Ravi Kumar": "రవి కుమార్",
  Mithin: "మిథిన్",
  Goutham: "గౌతమ్",
  "K.Satyavathi": "కె. సత్యవతి",
  Hema: "హేమ",
  Bhavesh: "భవేష్",
  Aishwarya: "ఐశ్వర్య",
  "B Renuka": "బి. రేణుక",
  Radhika: "రాధిక",
  "Subhashini K": "సుభాషిణి కె.",
};

export const volunteerName = (name: string, lang: Lang) => (lang === "te" ? VOLUNTEER_TE[name] ?? name : name);

/** First letter for the avatar circle (a whole Telugu letter, e.g. "శ్రీ" → "శ్రీ"'s first cluster). */
export function firstLetter(text: string) {
  try {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return seg.segment(text)[Symbol.iterator]().next().value?.segment ?? text.charAt(0);
  } catch {
    return text.charAt(0);
  }
}

export const areaName = (area: string, lang: Lang) => (lang === "te" ? AREA_TE[area] ?? area : area);

/** Notes shown on some trains (by train number). */
const REMARKS_TE: Record<string, string> = {
  "07046":
    "ప్రత్యేక రైలు – రైల్వే ప్రకటించిన తేదీల్లో మాత్రమే నడుస్తుంది. బుక్ చేసే ముందు మీ ప్రయాణ తేదీన ఇది నడుస్తుందో లేదో నిర్ధారించుకోండి.",
  "12246": "దురంతో రైలుకు స్టాపులు చాలా తక్కువ. ఇది ఏ రోజుల్లో నడుస్తుందో IRCTCలో చూడండి.",
  "22503":
    "కన్యాకుమారి నుండి వచ్చే దూర ప్రయాణ రైలు. ఇది బయలుదేరిన 2వ రోజున ఆంధ్రప్రదేశ్ చేరుకుంటుంది, కాబట్టి మీ స్టేషన్‌లో ఇది నడిచే రోజు IRCTCలో చూపే 'runs on' రోజుకు భిన్నంగా ఉంటుంది. IRCTCలో జాగ్రత్తగా చూడండి.",
  "17480": "ఈ రైలు నేరుగా పూరీ స్టేషన్‌కు వెళ్తుంది.",
};

export const trainRemark = (number: string, english: string | undefined, lang: Lang) =>
  english ? (lang === "te" ? REMARKS_TE[number] ?? english : english) : undefined;

/* ───────────── common UI text ───────────── */

const en = {
  siteTitle: "Puri Yatra 2027",
  siteSubtitle: "Train Travel Guide",
  siteDescription:
    "Step-by-step train travel guide for devotees travelling to Puri: trains, stations, booking help and volunteer contacts.",
  ogDescription: "Trains to Puri from your city, where to board and get down, and volunteers to help you book.",
  skip: "Skip to content",
  back: "Go back",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  switchTo: "తెలుగు",
  switchLabel: "తెలుగులో చూడండి",
  nav: {
    findTrains: "Find Trains",
    booking: "Booking Guide",
    reaching: "Reaching Puri",
    volunteers: "Volunteers",
    returns: "Return Trains",
    faq: "FAQ",
  },
  footer: {
    about: "A simple train travel guide for devotees travelling to Puri in January 2027.",
    guide: "Guide",
    findTrains: "Find trains",
    booking: "Ticket booking guidelines",
    reaching: "Reaching Puri",
    volunteers: "Volunteer assistance",
    returns: "Return trains",
    faq: "FAQ",
    railway: "Railway links",
    irctc: "IRCTC – book tickets",
    pnr: "PNR status",
    running: "Live running status",
    note: "Train timings can change. Always confirm on IRCTC before booking.",
  },
  reportingDate: "To be announced",
  instructions: [
    ["Verify your station", "Many cities have more than one station. Check the boarding station code before booking."],
    ["Check running days and seats", "Some trains run only on certain days. Check the day and seat availability on IRCTC before paying."],
    ["Book only on authorised platforms", "Use the IRCTC website / app or a railway reservation counter."],
    ["Carry photo ID", "Every passenger must carry a valid original photo ID during the journey."],
  ] as [string, string][],
  vol: {
    noPhone: "Contact coming soon",
    call: (name: string) => `Call ${name}`,
    search: "Search name",
    searchLabel: "Search volunteers",
    allCities: "All cities",
    filter: "Filter by city",
    none: "No volunteers match your search.",
  },
  picker: {
    placeholder: "Select your departure location",
    listLabel: "Departure locations",
    ask: "Ask volunteer",
    go: "Find trains",
    search: "Type your town or station",
    none: "No match. Try another spelling, or ask a volunteer.",
  },
  train: {
    special: "Special",
    boardAt: "Board at",
    alsoFrom: (name: string, dep: string) => [`Also from ${name} `, ` at ${dep}`] as [string, string],
    journey: (d: string) => `${d} journey`,
    getDownAt: "Get down at",
    orGetDownAt: "Or get down at",
    nearest: "Nearest to Puri",
    direct: "Direct to Puri",
    dateNote: "Dates as given in the train sheet.",
    runs: "Runs",
    runsAt: (code: string) => `Runs (at ${code})`,
    checkIrctc: "Check IRCTC",
    checkOnIrctc: "check on IRCTC",
    confirmed: "Confirmed",
    confirmOnIrctc: "Confirm on IRCTC",
    book: "Check seats & book on IRCTC",
    viaShow: (n: number) => `${n} stops on the way`,
    viaMore: (left: number) => `Show all stops (+${left})`,
    comesFrom: ["Comes from ", ""] as [string, string],
  },
  journey: {
    label: "Choose your journey",
    onward: "Onward Journey",
    onwardSub: "To Puri",
    ret: "Return Journey",
    retSub: "From Puri",
    retPlaceholder: "Select the station you are going to",
  },
  ret: {
    title: (st: string) => `Return trains to ${st}`,
    change: "Change station",
    noTrain: "No train in our list",
    emptyTitle: (st: string) => `No return train to ${st} in our list yet`,
    emptyText: "Please call a volunteer — they will help you find the best way back.",
    callVolunteer: "Call a volunteer",
    getOn: "Get on",
    getDown: "Get down",
    inPuri: "Train leaves from Puri station itself",
    kmFromPuri: (st: string, km: number) => `${st} is ${km} km from Puri`,
    checkRuns: (d: string) => `Confirm on IRCTC that this train runs on ${d}.`,
    seatsLeft: "Seats left",
    seats: "seats",
    morePoss: "More chances of a confirmed ticket",
    moreBtn: "Need more chances of a confirmed ticket?",
    moreSub: (early: string) => `Book from ${early} · same train`,
    popTitle: (early: string) => `Book your ticket from ${early}`,
    popSub: (here: string) => ["Same train, ", "more chances of a confirmed ticket", `. You still get on at ${here}.`],
    plus: (n: number) => `₹${n} more`,
    lblEarly: "Ticket from here",
    lblDown: "You get down",
    bookFrom: "Book from",
    asOn: (d: string) => `Seats and fares as on ${d}`,
    gotIt: "Got it",
    close: "Close",
    extra: (n: number) => `Only ₹${n} extra`,
    lblBoard: "You get on",
    howTitle: "How to book",
    step1: (from: string, to: string) => `On IRCTC, search ${from} → ${to}`,
    step2: (here: string) => `On the booking page, choose Boarding Station: ${here}`,
    note: "Seats and fares change quickly. Confirm on IRCTC before paying.",
  },
  notFound: { title: "Page not found", back: "Back to Train Travel Guide" },
};

export type Dict = typeof en;

const te: Dict = {
  siteTitle: "పూరీ యాత్ర 2027",
  siteSubtitle: "రైలు ప్రయాణ మార్గదర్శి",
  siteDescription:
    "పూరీకి వెళ్లే భక్తుల కోసం దశలవారీ రైలు ప్రయాణ మార్గదర్శి: రైళ్లు, స్టేషన్లు, బుకింగ్ సహాయం, వాలంటీర్ల ఫోన్ నంబర్లు.",
  ogDescription: "మీ ప్రాంతం నుండి పూరీకి రైళ్లు, ఎక్కడ ఎక్కాలి, ఎక్కడ దిగాలి, బుకింగ్‌లో సహాయం చేసే వాలంటీర్లు.",
  skip: "ముఖ్య విషయానికి వెళ్లండి",
  back: "వెనక్కి",
  openMenu: "మెనూ తెరవండి",
  closeMenu: "మెనూ మూసివేయండి",
  switchTo: "English",
  switchLabel: "View in English",
  nav: {
    findTrains: "రైళ్లు చూడండి",
    booking: "బుకింగ్ గైడ్",
    reaching: "పూరీ చేరుకోవడం",
    volunteers: "వాలంటీర్లు",
    returns: "తిరుగు రైళ్లు",
    faq: "సందేహాలు",
  },
  footer: {
    about: "జనవరి 2027లో పూరీకి ప్రయాణించే భక్తుల కోసం సులభమైన రైలు ప్రయాణ మార్గదర్శి.",
    guide: "మార్గదర్శి",
    findTrains: "రైళ్లు చూడండి",
    booking: "టికెట్ బుకింగ్ సూచనలు",
    reaching: "పూరీ చేరుకోవడం",
    volunteers: "వాలంటీర్ల సహాయం",
    returns: "తిరుగు రైళ్లు",
    faq: "సందేహాలు",
    railway: "రైల్వే లింకులు",
    irctc: "IRCTC – టికెట్ బుకింగ్",
    pnr: "PNR స్టేటస్",
    running: "లైవ్ రన్నింగ్ స్టేటస్",
    note: "రైలు సమయాలు మారవచ్చు. బుక్ చేసే ముందు తప్పకుండా IRCTCలో నిర్ధారించుకోండి.",
  },
  reportingDate: "త్వరలో ప్రకటిస్తాం",
  instructions: [
    ["మీ స్టేషన్‌ను సరిచూసుకోండి", "చాలా నగరాల్లో ఒకటి కంటే ఎక్కువ స్టేషన్లు ఉంటాయి. బుక్ చేసే ముందు ఎక్కే స్టేషన్ కోడ్‌ను సరిచూసుకోండి."],
    ["రైలు నడిచే రోజులు, సీట్లు చూడండి", "కొన్ని రైళ్లు కొన్ని రోజుల్లో మాత్రమే నడుస్తాయి. డబ్బు చెల్లించే ముందు ఆ రోజును, సీట్లు ఉన్నాయో లేదో IRCTCలో చూడండి."],
    ["అధికారిక మార్గాల్లోనే బుక్ చేయండి", "IRCTC వెబ్‌సైట్ / యాప్ లేదా రైల్వే రిజర్వేషన్ కౌంటర్‌ను మాత్రమే ఉపయోగించండి."],
    ["ఫోటో ఐడీ తీసుకెళ్లండి", "ప్రయాణంలో ప్రతి ప్రయాణికుడి దగ్గర చెల్లుబాటయ్యే ఒరిజినల్ ఫోటో ఐడీ ఉండాలి."],
  ],
  vol: {
    noPhone: "నంబర్ త్వరలో",
    call: (name: string) => `${name}కు ఫోన్ చేయండి`,
    search: "పేరుతో వెతకండి",
    searchLabel: "వాలంటీర్లను వెతకండి",
    allCities: "అన్ని ప్రాంతాలు",
    filter: "ప్రాంతం ఎంచుకోండి",
    none: "మీరు వెతికిన పేరుతో వాలంటీర్లు ఎవరూ లేరు.",
  },
  picker: {
    placeholder: "మీ ప్రాంతాన్ని ఎంచుకోండి",
    listLabel: "బయలుదేరే ప్రాంతాలు",
    ask: "వాలంటీర్‌ను అడగండి",
    go: "రైళ్లు చూడండి",
    search: "మీ ఊరు లేదా స్టేషన్ పేరు టైప్ చేయండి",
    none: "సరిపోలే పేరు లేదు. మరో విధంగా టైప్ చేయండి, లేదా వాలంటీర్‌ను అడగండి.",
  },
  train: {
    special: "స్పెషల్",
    boardAt: "ఎక్కాల్సిన స్టేషన్",
    alsoFrom: (name: string, dep: string) => [`${name} `, ` నుండి కూడా ఎక్కవచ్చు – ${dep}`] as [string, string],
    journey: (d: string) => `${d} ప్రయాణం`,
    getDownAt: "దిగాల్సిన స్టేషన్",
    orGetDownAt: "లేదా ఇక్కడ దిగవచ్చు",
    nearest: "పూరీకి దగ్గర",
    direct: "నేరుగా పూరీకి",
    dateNote: "తేదీలు రైళ్ల వివరాల షీట్‌లో ఇచ్చినట్లుగా ఉన్నాయి.",
    runs: "నడిచే రోజులు",
    runsAt: (code: string) => `నడిచే రోజులు (${code} వద్ద)`,
    checkIrctc: "IRCTCలో చూడండి",
    checkOnIrctc: "IRCTCలో చూడండి",
    confirmed: "నిర్ధారించబడింది",
    confirmOnIrctc: "IRCTCలో నిర్ధారించుకోండి",
    book: "IRCTCలో సీట్లు చూసి బుక్ చేయండి",
    viaShow: (n: number) => `మధ్యలో ${n} స్టేషన్లు`,
    viaMore: (left: number) => `అన్నీ చూడండి (+${left})`,
    comesFrom: ["", " నుండి వస్తుంది"],
  },
  journey: {
    label: "మీ ప్రయాణాన్ని ఎంచుకోండి",
    onward: "పూరీకి ప్రయాణం",
    onwardSub: "పూరీకి వెళ్లడం",
    ret: "తిరుగు ప్రయాణం",
    retSub: "పూరీ నుండి ఇంటికి",
    retPlaceholder: "మీరు దిగాల్సిన స్టేషన్ ఎంచుకోండి",
  },
  ret: {
    title: (st: string) => `${st}కు తిరుగు రైళ్లు`,
    change: "స్టేషన్ మార్చండి",
    noTrain: "మా జాబితాలో రైలు లేదు",
    emptyTitle: (st: string) => `${st}కు తిరుగు రైలు మా జాబితాలో ఇంకా లేదు`,
    emptyText: "దయచేసి వాలంటీర్‌కు ఫోన్ చేయండి — తిరిగి రావడానికి సరైన మార్గం చూపిస్తారు.",
    callVolunteer: "వాలంటీర్‌కు ఫోన్ చేయండి",
    getOn: "ఎక్కేది",
    getDown: "దిగేది",
    inPuri: "రైలు పూరీ స్టేషన్ నుండే బయలుదేరుతుంది",
    kmFromPuri: (st: string, km: number) => `${st} పూరీ నుండి ${km} కి.మీ దూరం`,
    checkRuns: (d: string) => `ఈ రైలు ${d} నడుస్తుందో IRCTCలో నిర్ధారించుకోండి.`,
    seatsLeft: "మిగిలిన సీట్లు",
    seats: "సీట్లు",
    morePoss: "టికెట్ కన్ఫర్మ్ అయ్యే అవకాశాలు ఎక్కువ",
    moreBtn: "టికెట్ కన్ఫర్మ్ అయ్యే అవకాశాలు ఎక్కువ కావాలా?",
    moreSub: (early: string) => `${early} నుండి బుక్ చేయండి · అదే రైలు`,
    popTitle: (early: string) => `మీ టికెట్ ${early} నుండి బుక్ చేయండి`,
    popSub: (here: string) => ["అదే రైలు, ", "టికెట్ కన్ఫర్మ్ అయ్యే అవకాశాలు ఎక్కువ", `. మీరు ${here}లోనే ఎక్కుతారు.`],
    plus: (n: number) => `₹${n} ఎక్కువ`,
    lblEarly: "టికెట్ ఇక్కడ నుండి",
    lblDown: "మీరు దిగేది",
    bookFrom: "బుక్ చేసే స్టేషన్",
    asOn: (d: string) => `సీట్లు, ఛార్జీలు ${d} నాటివి`,
    gotIt: "సరే",
    close: "మూసివేయండి",
    extra: (n: number) => `కేవలం ₹${n} ఎక్కువ`,
    lblBoard: "మీరు ఎక్కేది",
    howTitle: "ఎలా బుక్ చేయాలి",
    step1: (from: string, to: string) => `IRCTCలో ${from} → ${to} అని వెతకండి`,
    step2: (here: string) => `బుకింగ్ పేజీలో Boarding Station: ${here} ఎంచుకోండి`,
    note: "సీట్లు, ఛార్జీలు త్వరగా మారతాయి. చెల్లించే ముందు IRCTCలో నిర్ధారించుకోండి.",
  },
  notFound: { title: "పేజీ కనబడలేదు", back: "మార్గదర్శికి తిరిగి వెళ్లండి" },
};

export const dict: Record<Lang, Dict> = { en, te };
