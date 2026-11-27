import Link from "next/link";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { site } from "@/data/site";
import { PageHero } from "@/components/ui";
import { lp, type Lang } from "@/lib/i18n";

export const BOOKING_TITLE = { en: "Ticket Booking Guidelines", te: "టికెట్ బుకింగ్ సూచనలు" };

const CLASSES: { code: string; en: string; te: string }[] = [
  { code: "SL", en: "Sleeper", te: "స్లీపర్" },
  { code: "3E", en: "AC 3 Economy", te: "AC 3 ఎకానమీ" },
  { code: "3A", en: "AC 3 Tier", te: "AC 3 టైర్" },
  { code: "2A", en: "AC 2 Tier", te: "AC 2 టైర్" },
  { code: "1A", en: "AC First", te: "AC ఫస్ట్ క్లాస్" },
];

export default function BookingView({ lang }: { lang: Lang }) {
  const te = lang === "te";
  const irctc = (
    <a href={site.links.irctcApp} target="_blank" rel="noopener noreferrer">
      {te ? "IRCTC వెబ్‌సైట్‌" : "IRCTC website"}
    </a>
  );
  const locLink = <Link href={lp(lang, "/#locations")}>{te ? "ప్రాంతం పేజీ" : "location page"}</Link>;

  return (
    <>
      <PageHero title={te ? "మీ టికెట్ ఎలా బుక్ చేసుకోవాలి" : "How to book your ticket"}>
        <p className="page-lead">{te ? "IRCTCలో 7 సులభమైన దశలు." : "7 simple steps on IRCTC."}</p>
      </PageHero>

      <div className="container page-body narrow">
        <ol className="stepper">
          <li>
            <h2>{te ? "IRCTC ఖాతా తెరవండి" : "Create an IRCTC account"}</h2>
            {te ? (
              <p>
                {irctc}లో లేదా IRCTC Rail Connect యాప్‌లో నమోదు చేసుకోండి. మీ మొబైల్ నంబర్‌ను, ఈమెయిల్‌ను ధృవీకరించండి.
              </p>
            ) : (
              <p>
                Register on the {irctc} or the IRCTC Rail Connect app. Verify your mobile number and email.
              </p>
            )}
          </li>

          <li>
            <h2>{te ? "మీ రైలును వెతకండి" : "Search for your train"}</h2>
            <dl className="kv">
              <dt>{te ? "నుండి" : "From"}</dt>
              <dd>{te ? "మీరు ఎక్కే స్టేషన్ కోడ్" : "Your boarding station code"}</dd>
              <dt>{te ? "వరకు" : "To"}</dt>
              <dd>
                <code>PURI</code>, <code>KUR</code> {te ? "లేదా" : "or"} <code>BBS</code> —{" "}
                {te ? <>మీ {locLink}లో చూపినట్లు</> : <>as shown on your {locLink}</>}
              </dd>
              <dt>{te ? "తేదీ" : "Date"}</dt>
              <dd>{te ? "యాత్ర రిపోర్టింగ్ తేదీ కంటే ముందే చేరేలా" : "Arrive before the Yatra reporting date"}</dd>
            </dl>
          </li>

          <li>
            <h2>{te ? "క్లాస్ ఎంచుకోండి" : "Choose a class"}</h2>
            <div className="chip-row">
              {CLASSES.map((c) => (
                <span key={c.code} className="class-chip">
                  <code>{c.code}</code> {c[lang]}
                </span>
              ))}
            </div>
            <p className="hint">
              {te
                ? "సీనియర్ సిటిజన్లు బుక్ చేసేటప్పుడు లోయర్ బెర్త్ కావాలని ఎంచుకోవచ్చు."
                : "Senior citizens can ask for a lower berth while booking."}
            </p>
          </li>

          <li>
            <h2>{te ? "ప్రయాణికుల వివరాలు ఇవ్వండి" : "Add passengers"}</h2>
            <p>
              {te
                ? "పేర్లు ఫోటో ఐడీలో ఉన్నట్లుగానే, సరైన వయస్సు, జెండర్‌తో ఇవ్వండి. ఒక టికెట్‌పై గరిష్ఠంగా 6 మంది ప్రయాణికులు."
                : "Names exactly as on photo ID, with correct age and gender. Up to 6 passengers per ticket."}
            </p>
          </li>

          <li>
            <h2>{te ? "చెల్లించే ముందు స్టేటస్ చూడండి" : "Check status before paying"}</h2>
            <ul className="status-pills">
              <li>
                <span className="sp ok">CNF / AVL</span> {te ? "బెర్త్ కన్ఫర్మ్" : "Confirmed berth"}
              </li>
              <li>
                <span className="sp warn">RAC</span>{" "}
                {te ? "బెర్త్ పంచుకోవాలి — ప్రయాణించవచ్చు" : "Shared berth — you can travel"}
              </li>
              <li>
                <span className="sp bad">WL</span>{" "}
                {te ? "వెయిటింగ్ లిస్ట్ — కన్ఫర్మ్ కాకపోతే రైలు ఎక్కలేరు" : "Waiting list — can’t board unless confirmed"}
              </li>
            </ul>
          </li>

          <li>
            <h2>{te ? "చెల్లించి, PNR నంబర్ దాచుకోండి" : "Pay and save your PNR"}</h2>
            <p>
              {te
                ? "IRCTCలో మాత్రమే చెల్లించండి. 10 అంకెల PNR నంబర్‌ను దాచుకుని, మీ వాలంటీర్‌కు పంపండి."
                : "Pay on IRCTC only. Save the 10-digit PNR and share it with your volunteer."}
            </p>
          </li>

          <li>
            <h2>{te ? "PNR స్టేటస్ చూస్తూ ఉండండి" : "Track your PNR"}</h2>
            <p>
              {te
                ? "తరచుగా చూస్తూ ఉండండి, ప్రయాణానికి ముందు రోజు మళ్లీ చూడండి."
                : "Check it regularly, and again the day before travel."}
            </p>
            <div className="btn-row">
              <a className="btn btn-primary btn-sm-wide" href={site.links.pnr} target="_blank" rel="noopener noreferrer">
                {te ? "PNR స్టేటస్" : "PNR status"} <ExternalLink size={15} />
              </a>
              <a className="btn btn-ghost btn-sm-wide" href={site.links.runningStatus} target="_blank" rel="noopener noreferrer">
                {te ? "రన్నింగ్ స్టేటస్" : "Running status"} <ExternalLink size={15} />
              </a>
            </div>
          </li>
        </ol>

        <p className="mini-warn">
          <ShieldAlert size={16} aria-hidden />{" "}
          {te
            ? "మీ IRCTC పాస్‌వర్డ్‌ను గానీ, OTPని గానీ ఎవరితోనూ పంచుకోవద్దు."
            : "Never share your IRCTC password or OTP with anyone."}
        </p>
      </div>
    </>
  );
}
