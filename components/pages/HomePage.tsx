import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { locations, locText, stationPlaces, stationSlug, stationsFor, trainOptions, trainOptionsFor } from "@/data/locations";
import { SectionHeading, TravelInstructions } from "@/components/ui";
import JourneyFinder from "@/components/JourneyFinder";
import { returnOptionsTo, returnStations } from "@/data/returns";
import { lp, stationName, type Lang } from "@/lib/i18n";
import type { PickerOption } from "@/components/LocationPicker";

const TEXT = {
  en: {
    h1: (
      <>
        Your train journey
        <br />
        to <em>Puri</em>, made simple.
      </>
    ),
    lead: "Going to Puri or coming back? Choose your journey and city to see trains, where to board and where to get down.",
    kicker: "Before you book",
    title: "Important travel instructions",
    ctaTitle: "Not comfortable booking online?",
    ctaText: "Our Yatra volunteers will help you choose the right train and book your ticket.",
    cta: "Find a volunteer",
  },
  te: {
    h1: (
      <>
        <em>పూరీకి</em> మీ రైలు ప్రయాణం
        <br />
        ఇక సులభం.
      </>
    ),
    lead: "పూరీకి వెళ్తున్నారా, తిరిగి వస్తున్నారా? మీ ప్రయాణం, ఊరు ఎంచుకోండి — రైళ్లు, ఎక్కాల్సిన, దిగాల్సిన స్టేషన్లు చూడండి.",
    kicker: "బుక్ చేసే ముందు",
    title: "ముఖ్యమైన ప్రయాణ సూచనలు",
    ctaTitle: "ఆన్‌లైన్‌లో బుక్ చేయడం కష్టంగా ఉందా?",
    ctaText: "సరైన రైలును ఎంచుకోవడంలో, టికెట్ బుక్ చేయడంలో మా యాత్ర వాలంటీర్లు మీకు సహాయం చేస్తారు.",
    cta: "వాలంటీర్‌ను సంప్రదించండి",
  },
};

export default function HomePage({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  // main locations + every in-between station, in alphabetical order
  const options: PickerOption[] = [
    ...locations.map((l) => ({
      key: `loc-${l.slug}`,
      href: lp(lang, `/location/${l.slug}/`),
      name: locText(l, lang).name,
      search: `${l.name} ${stationsFor(l).map((s) => `${s.name} ${s.code}`).join(" ")}`,
      count: trainOptions(l).length,
      main: true,
    })),
    ...stationPlaces.map((st) => ({
      key: `st-${st.code}`,
      href: lp(lang, `/station/${stationSlug(st.code)}/`),
      name: stationName(st.code, st.name, lang),
      search: `${st.name} ${st.code}`,
      code: st.code,
      count: trainOptionsFor([st.code]).length,
      main: false,
    })),
  ].sort((a, b) => a.name.localeCompare(b.name, lang === "te" ? "te" : "en"));
  // return journey: the stations the return trains stop at (Secunderabad, Charlapalli, Vijayawada …)
  const ret: PickerOption[] = returnStations
    .map((s) => ({
      key: `ret-${s.code}`,
      href: lp(lang, `/return/${s.code.toLowerCase()}/`),
      name: stationName(s.code, s.name, lang),
      search: `${s.name} ${s.code} ${s.alias}`,
      code: s.code,
      count: returnOptionsTo(s.code).length,
      main: false,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, lang === "te" ? "te" : "en"));

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero" id="locations">
        <div className="hero-bg" aria-hidden />
        <div className="container hero-inner">
          <h1>{t.h1}</h1>
          <p className="hero-lead">{t.lead}</p>
          <JourneyFinder onward={options} ret={ret} lang={lang} />
        </div>
      </section>

      {/* ── Instructions ── */}
      <section className="section section-tint">
        <div className="container">
          <SectionHeading eyebrow={t.kicker} title={t.title} />
          <TravelInstructions lang={lang} />
        </div>
      </section>

      {/* ── Help ── */}
      <section className="cta-band">
        <div className="container cta-inner">
          <div>
            <h2>{t.ctaTitle}</h2>
            <p>{t.ctaText}</p>
          </div>
          <Link href={lp(lang, "/volunteers/")} className="btn btn-light btn-lg">
            <ShieldCheck size={18} /> {t.cta}
          </Link>
        </div>
      </section>
    </>
  );
}
