import Link from "next/link";
import { Building2, Bus, Car, Phone } from "lucide-react";
import { PageHero } from "@/components/ui";
import { lp, type Lang } from "@/lib/i18n";

export const REACHING_TITLE = { en: "Reaching Puri", te: "పూరీ చేరుకోవడం" };

// Yatra team: update these once onward transport is finalised (both languages).
const TRANSPORT = {
  en: {
    accommodation: "Address to be announced.",
    pickup: "Pick-up details will be shared before the Yatra.",
    helpDesk: "Yatra help desk near the station exit — to be confirmed.",
  },
  te: {
    accommodation: "చిరునామా త్వరలో ప్రకటిస్తాం.",
    pickup: "పికప్ వివరాలను యాత్రకు ముందు తెలియజేస్తాం.",
    helpDesk: "స్టేషన్ బయటకు వెళ్లే దారి దగ్గర యాత్ర సహాయ కేంద్రం — ఇంకా నిర్ధారించాల్సి ఉంది.",
  },
};

const TEXT = {
  en: {
    lead: "What to do after you get down from the train.",
    tiles: [
      ["PURI", "Puri", "Only 17480 Tirupati–Puri Express"],
      ["KUR", "Khurda Road", "Nearest stop for most trains"],
      ["BBS", "Bhubaneswar", "Further, more transport options"],
    ],
    onArrival: "On arrival",
    steps: [
      ["Get down at your station", "Puri, Khurda Road or Bhubaneswar — as on your ticket."],
      ["Check your group and luggage", "Make sure everyone and every bag is with you before leaving the coach."],
      ["Meet the Yatra volunteers", "{helpDesk}"],
      ["Inform your volunteer", "Tell your location volunteer that you have arrived safely."],
    ],
    venue: "Getting to the Yatra venue",
    accommodation: "Accommodation / pandal",
    pickup: "Station pick-up",
    local: "Local transport",
    localText: "Local trains, buses, autos and taxis run to Puri. Agree on the fare first.",
    help: "Need help on arrival?",
    call: "Call a volunteer",
  },
  te: {
    lead: "రైలు దిగిన తర్వాత ఏం చేయాలి.",
    tiles: [
      ["PURI", "పూరీ", "17480 తిరుపతి–పూరీ ఎక్స్‌ప్రెస్ మాత్రమే"],
      ["KUR", "ఖుర్దా రోడ్", "చాలా రైళ్లకు పూరీకి దగ్గరి స్టాప్"],
      ["BBS", "భువనేశ్వర్", "కొంచెం దూరం, రవాణా సౌకర్యాలు ఎక్కువ"],
    ],
    onArrival: "చేరుకున్న తర్వాత",
    steps: [
      ["మీ స్టేషన్‌లో దిగండి", "పూరీ, ఖుర్దా రోడ్ లేదా భువనేశ్వర్ — మీ టికెట్‌పై ఉన్నట్లు."],
      ["మీ బృందాన్ని, సామాన్లను చూసుకోండి", "బోగీ దిగే ముందు అందరూ, అన్ని బ్యాగులూ మీతో ఉన్నాయో లేదో చూసుకోండి."],
      ["యాత్ర వాలంటీర్లను కలవండి", "{helpDesk}"],
      ["మీ వాలంటీర్‌కు తెలియజేయండి", "మీరు క్షేమంగా చేరుకున్నారని మీ ప్రాంత వాలంటీర్‌కు చెప్పండి."],
    ],
    venue: "యాత్ర స్థలానికి చేరుకోవడం",
    accommodation: "వసతి / పందిరి",
    pickup: "స్టేషన్ నుండి పికప్",
    local: "స్థానిక రవాణా",
    localText: "పూరీకి లోకల్ రైళ్లు, బస్సులు, ఆటోలు, ట్యాక్సీలు ఉంటాయి. ఎక్కే ముందే ఛార్జీ మాట్లాడుకోండి.",
    help: "చేరుకున్నాక సహాయం కావాలా?",
    call: "వాలంటీర్‌కు ఫోన్ చేయండి",
  },
};

export default function ReachingView({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const tr = TRANSPORT[lang];

  return (
    <>
      <PageHero title={REACHING_TITLE[lang]}>
        <p className="page-lead">{t.lead}</p>
      </PageHero>

      <div className="container page-body narrow">
        <section className="stations3">
          {t.tiles.map(([code, name, text], i) => (
            <div key={code} className={`st3${i === 0 ? " best" : ""}`}>
              <code>{code}</code>
              <strong>{name}</strong>
              <span>{text}</span>
            </div>
          ))}
        </section>

        <h2 className="block-title">{t.onArrival}</h2>
        <ol className="stepper">
          {t.steps.map(([title, text]) => (
            <li key={title}>
              <h2>{title}</h2>
              <p>{text.replace("{helpDesk}", tr.helpDesk)}</p>
            </li>
          ))}
        </ol>

        <h2 className="block-title">{t.venue}</h2>
        <ul className="info-rows">
          <li>
            <Building2 size={18} aria-hidden />
            <span>
              <b>{t.accommodation}</b>
              {tr.accommodation}
            </span>
          </li>
          <li>
            <Bus size={18} aria-hidden />
            <span>
              <b>{t.pickup}</b>
              {tr.pickup}
            </span>
          </li>
          <li>
            <Car size={18} aria-hidden />
            <span>
              <b>{t.local}</b>
              {t.localText}
            </span>
          </li>
        </ul>

        <div className="cta-inline">
          <p>{t.help}</p>
          <Link href={lp(lang, "/volunteers/")} className="btn btn-primary">
            <Phone size={16} /> {t.call}
          </Link>
        </div>
      </div>
    </>
  );
}
