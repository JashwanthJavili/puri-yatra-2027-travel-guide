import Link from "next/link";
import { ChevronDown, Phone } from "lucide-react";
import { PageHero } from "@/components/ui";
import { site } from "@/data/site";
import { lp, type Lang } from "@/lib/i18n";

export const FAQ_TITLE = { en: "Frequently Asked Questions", te: "తరచుగా అడిగే ప్రశ్నలు" };

function faqs(lang: Lang): { q: string; a: React.ReactNode }[] {
  const L = (path: string, text: string) => <Link href={lp(lang, path)}>{text}</Link>;
  const pnr = (text: string) => (
    <a href={site.links.pnr} target="_blank" rel="noopener noreferrer">
      {text}
    </a>
  );

  if (lang === "te") {
    return [
      {
        q: "ఏ స్టేషన్‌లో రైలు ఎక్కాలి?",
        a: (
          <>
            మీ టికెట్‌పై ముద్రించిన స్టేషన్‌లోనే ఎక్కండి. చాలా నగరాల్లో (హైదరాబాద్, బెంగళూరు, చెన్నై) ఒకటి కంటే ఎక్కువ
            స్టేషన్లు ఉంటాయి, అవి ఒకదానికొకటి దూరంగా ఉండవచ్చు. మీ {L("/#locations", "ప్రాంతం పేజీ")}లో ఎక్కే ప్రతి స్టేషన్
            దాని కోడ్‌తో సహా ఉంటుంది.
          </>
        ),
      },
      {
        q: "ఏ రైలును ఎంచుకోవాలి?",
        a: "యాత్ర రిపోర్టింగ్ తేదీ కంటే బాగా ముందే పూరీ, ఖుర్దా రోడ్ (KUR) లేదా భువనేశ్వర్ (BBS) చేరుకునే, మీకు అనుకూలమైన రోజున నడిచే, కన్ఫర్మ్ సీట్లు ఉన్న రైలును ఎంచుకోండి. మీ ప్రాంతం పేజీలో ఉన్న రైళ్లు మా వాలంటీర్లు సూచించినవి.",
      },
      {
        q: "పూరీ స్టేషన్‌కు నేరుగా వెళ్లే రైలు ఉందా?",
        a: "ఉంది – తిరుపతి–పూరీ ఎక్స్‌ప్రెస్ (17480) నేరుగా పూరీ (PURI)కి వెళ్తుంది. ఇది తిరుపతి, రేణిగుంట, ఒంగోలు, విజయవాడ, రాజమండ్రి, విశాఖపట్నం మొదలైన స్టేషన్లలో ఆగుతుంది. ఇతర రైళ్లు పూరీకి దగ్గరి స్టాప్ అయిన ఖుర్దా రోడ్ (KUR)లో లేదా భువనేశ్వర్ (BBS)లో ఆగుతాయి; అక్కడి నుండి లోకల్ రైలు, బస్సు లేదా ట్యాక్సీలో పూరీ వెళ్లాలి.",
      },
      {
        q: "టికెట్ వెయిటింగ్ లిస్ట్‌లో ఉంటే ఏం చేయాలి?",
        a: "జాబితాలోని మరో రైలులో గానీ, దగ్గరి తేదీలో గానీ సీట్లు ఉన్నాయేమో చూడండి. పాక్షికంగా కన్ఫర్మ్ అయిన / RAC టికెట్‌తో ప్రయాణించవచ్చు. పూర్తిగా వెయిటింగ్ లిస్ట్‌లో ఉన్న ఇ-టికెట్ చార్ట్ తయారయ్యేటప్పుడు దానంతట అదే రద్దవుతుంది, దానితో రైలు ఎక్కలేరు — ప్రత్యామ్నాయాల కోసం ముందుగానే మీ వాలంటీర్‌ను సంప్రదించండి.",
      },
      {
        q: "ఖుర్దా రోడ్ లేదా భువనేశ్వర్ నుండి పూరీకి ఎలా వెళ్లాలి?",
        a: <>రెండు స్టేషన్ల నుండి పూరీకి లోకల్ రైళ్లు, బస్సులు, ట్యాక్సీలు ఉంటాయి. {L("/reaching-puri/", "పూరీ చేరుకోవడం")} పేజీ చూడండి.</>,
      },
      {
        q: "రైల్వే స్టేషన్ కౌంటర్‌లో టికెట్ బుక్ చేసుకోవచ్చా?",
        a: "చేసుకోవచ్చు. ఏ రైల్వే రిజర్వేషన్ (PRS) కౌంటర్‌లోనైనా బుక్ చేసుకోవచ్చు. రైలు నంబర్, తేదీ, ఎక్కే స్టేషన్ కోడ్, ప్రయాణికుల వివరాలు తీసుకెళ్లండి.",
      },
      {
        q: "నా PNR స్టేటస్ ఎలా చూడాలి?",
        a: <>మీ 10 అంకెల PNR నంబర్‌తో {pnr("భారతీయ రైల్వే PNR ఎంక్వైరీ")}లో లేదా IRCTC యాప్‌లో చూడవచ్చు.</>,
      },
      {
        q: "సహాయం కోసం ఎవరిని సంప్రదించాలి?",
        a: <>{L("/volunteers/", "వాలంటీర్ల పేజీ")}లో ఉన్న మీ ప్రాంత వాలంటీర్‌ను సంప్రదించండి.</>,
      },
    ];
  }

  return [
    {
      q: "Which station should I board from?",
      a: (
        <>
          Board from the exact station printed on your ticket. Many cities (Hyderabad, Bengaluru, Chennai) have more
          than one station, and they can be far apart. Your {L("/#locations", "location page")} lists every boarding
          station with its code.
        </>
      ),
    },
    {
      q: "Which train should I prefer?",
      a: "Prefer a train that reaches Puri, Khurda Road (KUR) or Bhubaneswar (BBS) well before the Yatra reporting date, runs on a day convenient for you, and has confirmed availability. Trains listed on your location page are the ones listed by our volunteers.",
    },
    {
      q: "Does any train go directly to Puri station?",
      a: "Yes – the Tirupati–Puri Express (17480) goes directly to Puri (PURI). It stops at Tirupati, Renigunta, Ongole, Vijayawada, Rajahmundry, Visakhapatnam and more. Other trains stop at Khurda Road Jn (KUR) – the nearest stop to Puri – or Bhubaneswar (BBS), from where you continue to Puri by local train, bus or taxi.",
    },
    {
      q: "What if tickets are waitlisted?",
      a: "Check if another listed train or a nearby date has availability. A partially confirmed / RAC ticket allows travel. A fully waitlisted e-ticket is cancelled automatically at chart preparation and you cannot board with it — contact your volunteer early for alternatives.",
    },
    {
      q: "How do I get from Khurda Road or Bhubaneswar to Puri?",
      a: <>Local trains, buses and taxis connect both stations to Puri. See {L("/reaching-puri/", "Reaching Puri")}.</>,
    },
    {
      q: "Can I book tickets at the railway station counter?",
      a: "Yes. You can book at any Passenger Reservation System (PRS) counter. Carry the train number, date, boarding station code and passenger details.",
    },
    {
      q: "How do I check my PNR status?",
      a: <>Use the {pnr("Indian Railways PNR enquiry")} or the IRCTC app with your 10-digit PNR number.</>,
    },
    {
      q: "Whom should I contact for assistance?",
      a: <>Contact the volunteer for your location listed on the {L("/volunteers/", "Volunteers page")}.</>,
    },
  ];
}

export default function FaqView({ lang }: { lang: Lang }) {
  const te = lang === "te";
  return (
    <>
      <PageHero title={te ? "తరచుగా అడిగే ప్రశ్నలు" : "Frequently asked questions"}>
        <p className="page-lead">
          {te ? "భక్తులు ఎక్కువగా అడిగే ప్రశ్నలకు సులభమైన సమాధానాలు." : "Quick answers to the questions devotees ask most often."}
        </p>
      </PageHero>
      <div className="container page-body narrow">
        <div className="faq">
          {faqs(lang).map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                {f.q}
                <ChevronDown size={20} className="faq-chev" aria-hidden />
              </summary>
              <div className="faq-a">{f.a}</div>
            </details>
          ))}
        </div>
        <div className="cta-inline">
          <p>{te ? "ఇంకా ఏమైనా సందేహం ఉందా?" : "Still have a question?"}</p>
          <Link href={lp(lang, "/volunteers/")} className="btn btn-primary">
            <Phone size={16} /> {te ? "వాలంటీర్‌ను అడగండి" : "Ask a volunteer"}
          </Link>
        </div>
      </div>
    </>
  );
}
