import Link from "next/link";
import { ArrowRight, ExternalLink, Info, MapPin, Plane, TrainFront } from "lucide-react";
import {
  anyLocationVolunteers,
  flightVolunteers,
  locText,
  trainOptions,
  locations,
  trainOptionsFor,
  volunteersFor,
  type Location,
  type StationPlace,
} from "@/data/locations";
import { site } from "@/data/site";
import { PageHero, VolunteerList } from "@/components/ui";
import TrainCard from "@/components/TrainCard";
import { fmtLongDate, lp, stationName, trainsCount, type Lang } from "@/lib/i18n";

const TEXT = {
  en: {
    title: (n: string) => `${n} to Puri`,
    noTrain: "No direct train",
    updated: "Updated",
    change: "Change location",
    trainsFrom: (n: string) => `Trains from ${n}`,
    tap: "Tap a train for details",
    emptyTitle: (n: string) => `No verified train from ${n} yet`,
    emptyText: (
      <>
        Please call a volunteer — they will suggest the best route. You can also search trains to Khurda Road (
        <code>KUR</code>) on IRCTC.
      </>
    ),
    search: "Search on IRCTC",
    helpTitle: "Need help booking?",
    helpText: "Call a volunteer — they will help you choose a train and book.",
    seeAll: (n: number) => `See all ${n} volunteers`,
    any: "Any location",
    ours: "Our volunteers",
    flight: "Travelling by flight?",
    station: (code: string) => `Station ${code}`,
    allFrom: (n: string) => `All trains from ${n}`,
    startsHere: (nos: string[]) => (nos.length > 1 ? `Trains ${nos.join(", ")} start here` : `Train ${nos[0]} starts here`),
  },
  te: {
    title: (n: string) => `${n} నుండి పూరీకి`,
    noTrain: "నేరుగా రైలు లేదు",
    updated: "నవీకరణ:",
    change: "ప్రాంతం మార్చండి",
    trainsFrom: (n: string) => `${n} నుండి రైళ్లు`,
    tap: "వివరాల కోసం రైలుపై నొక్కండి",
    emptyTitle: (n: string) => `${n} నుండి ధృవీకరించిన రైలు ఇంకా లేదు`,
    emptyText: (
      <>
        దయచేసి వాలంటీర్‌కు ఫోన్ చేయండి — వారు సరైన మార్గం సూచిస్తారు. IRCTCలో ఖుర్దా రోడ్ (<code>KUR</code>)కు వెళ్లే
        రైళ్లను కూడా వెతకవచ్చు.
      </>
    ),
    search: "IRCTCలో వెతకండి",
    helpTitle: "బుకింగ్‌లో సహాయం కావాలా?",
    helpText: "వాలంటీర్‌కు ఫోన్ చేయండి — రైలు ఎంచుకోవడంలో, బుక్ చేయడంలో సహాయం చేస్తారు.",
    seeAll: (n: number) => `మొత్తం ${n} మంది వాలంటీర్లను చూడండి`,
    any: "ఏ ప్రాంతం వారికైనా",
    ours: "మా వాలంటీర్లు",
    flight: "విమానంలో వెళ్తున్నారా?",
    station: (code: string) => `స్టేషన్ ${code}`,
    allFrom: (n: string) => `${n} నుండి అన్ని రైళ్లు`,
    startsHere: (nos: string[]) =>
      nos.length > 1 ? `${nos.join(", ")} రైళ్లు ఇక్కడి నుండి బయలుదేరుతాయి` : `${nos[0]} రైలు ఇక్కడి నుండి బయలుదేరుతుంది`,
  },
};

export const locationTitle = (loc: Location, lang: Lang) => TEXT[lang].title(locText(loc, lang).name);
export const stationTitle = (st: StationPlace, lang: Lang) => TEXT[lang].title(stationName(st.code, st.name, lang));

/** A main location (may cover several stations). */
export default function LocationView({ loc, lang }: { loc: Location; lang: Lang }) {
  const { name, note } = locText(loc, lang);
  return (
    <PlaceView
      lang={lang}
      name={name}
      note={note}
      lastUpdated={loc.lastUpdated}
      options={trainOptions(loc)}
      homeCodes={loc.stationCodes}
      local={volunteersFor(loc)}
      showFlight={loc.slug === "bangalore"}
    />
  );
}

/** One in-between station: only the trains that stop there, at that station's time. */
export function StationView({ st, lang }: { st: StationPlace; lang: Lang }) {
  const loc = st.location;
  const locName = loc ? locText(loc, lang).name : undefined;
  const options = trainOptionsFor([st.code]);
  // volunteers of the area each train starts from (e.g. Gudur Jn → Chennai, Bangalore, Rayalaseema)
  const origins: OriginGroup[] = [];
  for (const o of options) {
    const from = locations.find((l) => l.stationCodes.includes(o.train.stops[0].code));
    if (!from || from === loc) continue;
    const g = origins.find((x) => x.slug === from.slug);
    if (g) g.trains.push(o.train.number);
    else origins.push({ slug: from.slug, name: locText(from, lang).name, trains: [o.train.number], list: volunteersFor(from) });
  }
  return (
    <PlaceView
      lang={lang}
      name={stationName(st.code, st.name, lang)}
      code={st.code}
      lastUpdated={loc?.lastUpdated ?? UPDATED}
      options={options}
      homeCodes={[st.code]}
      origins={origins.filter((g) => g.list.length > 0)}
      local={loc ? volunteersFor(loc) : []}
      localHeading={locName}
      parent={loc && locName ? { href: lp(lang, `/location/${loc.slug}/`), name: locName } : undefined}
      showFlight={loc?.slug === "bangalore"}
    />
  );
}

const UPDATED = "2026-11-20";

type OriginGroup = { slug: string; name: string; trains: string[]; list: ReturnType<typeof volunteersFor> };

function PlaceView({
  lang,
  name,
  code,
  note,
  lastUpdated,
  options,
  homeCodes,
  local,
  localHeading,
  parent,
  showFlight,
  origins = [],
}: {
  lang: Lang;
  name: string;
  code?: string;
  note?: string;
  lastUpdated: string;
  options: ReturnType<typeof trainOptions>;
  homeCodes: string[];
  local: ReturnType<typeof volunteersFor>;
  localHeading?: string;
  parent?: { href: string; name: string };
  showFlight?: boolean;
  origins?: OriginGroup[];
}) {
  const t = TEXT[lang];

  return (
    <>
      <PageHero title={t.title(name)}>
        <p className="loc-meta">
          {code && (
            <>
              {t.station(code)}
              <span aria-hidden> · </span>
            </>
          )}
          {options.length ? trainsCount(options.length, lang) : t.noTrain}
          <span aria-hidden> · </span>
          {t.updated} {fmtLongDate(lastUpdated, lang)}
          <span aria-hidden> · </span>
          <Link href={lp(lang, "/#locations")}>{t.change}</Link>
        </p>
      </PageHero>

      <div className="container page-body">
        <div className="with-sidebar">
          <div className="main-col">
            <section>
              <div className="list-head">
                <h2>{t.trainsFrom(name)}</h2>
                {options.length > 0 && <span className="muted">{t.tap}</span>}
              </div>

              {options.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">
                    <TrainFront size={28} />
                  </span>
                  <h3>{t.emptyTitle(name)}</h3>
                  <p>{t.emptyText}</p>
                  <a className="btn btn-primary" href={site.links.irctc} target="_blank" rel="noopener noreferrer">
                    {t.search} <ExternalLink size={16} />
                  </a>
                </div>
              ) : (
                <div className="train-list">
                  {options.map((o) => (
                    <TrainCard key={o.train.number} opt={o} lang={lang} homeCodes={homeCodes} />
                  ))}
                </div>
              )}
            </section>

            {parent && (
              <Link href={parent.href} className="see-all">
                {t.allFrom(parent.name)} <ArrowRight size={15} />
              </Link>
            )}

            {note && (
              <div className="notice notice-warn">
                <Info size={20} aria-hidden />
                <p>{note}</p>
              </div>
            )}
          </div>

          <aside className="side-col">
            <div className="side-card help-card">
              <h2>{t.helpTitle}</h2>
              <p>{t.helpText}</p>
              {local.length > 0 && (
                <>
                  <h3>
                    <MapPin size={14} /> {localHeading ?? name}
                  </h3>
                  <VolunteerList list={local.slice(0, 5)} lang={lang} />
                  {local.length > 5 && (
                    <Link href={lp(lang, "/volunteers/")} className="see-all">
                      {t.seeAll(local.length)} <ArrowRight size={15} />
                    </Link>
                  )}
                </>
              )}
              {origins.map((g) => (
                <div key={g.slug} className="origin-group">
                  <h3>
                    <MapPin size={14} /> {g.name}
                  </h3>
                  <p className="origin-note">{t.startsHere(g.trains)}</p>
                  <VolunteerList list={g.list.slice(0, 5)} lang={lang} />
                  {g.list.length > 5 && (
                    <Link href={lp(lang, "/volunteers/")} className="see-all">
                      {t.seeAll(g.list.length)} <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              ))}
              <h3>{local.length > 0 || origins.length > 0 ? t.any : t.ours}</h3>
              <VolunteerList list={anyLocationVolunteers} lang={lang} />
              {showFlight && flightVolunteers.length > 0 && (
                <>
                  <h3>
                    <Plane size={14} /> {t.flight}
                  </h3>
                  <VolunteerList list={flightVolunteers} lang={lang} />
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
