import { CalendarDays, IdCard, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { Volunteer } from "@/data/types";
import { areaName, dict, firstLetter, volunteerName, type Lang } from "@/lib/i18n";

/* ───────────── Layout pieces ───────────── */

export function PageHero({ title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="page-hero light">
      <div className="container page-hero-inner">
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  center,
}: {
  eyebrow?: string;
  title: string;
  text?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`section-heading${center ? " center" : ""}`}>
      {eyebrow && <p className="kicker">{eyebrow}</p>}
      <h2>{title}</h2>
      {text && <p className="section-sub">{text}</p>}
    </div>
  );
}

/* ───────────── Information blocks ───────────── */

const ICONS = [MapPin, CalendarDays, ShieldCheck, IdCard];

export function TravelInstructions({ lang, compact }: { lang: Lang; compact?: boolean }) {
  const t = dict[lang];
  return (
    <div className={`instructions${compact ? " compact" : ""}`}>
      {t.instructions.map(([title, text], i) => {
        const Icon = ICONS[i];
        return (
          <div key={title} className="instruction">
            <span className="instruction-icon">
              <Icon size={20} />
            </span>
            <div>
              <strong>{title}</strong>
              {!compact && <p>{text}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────── Volunteers ───────────── */

const initials = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

const prettyPhone = (p: string) => p.replace(/(\d{5})(\d{5})/, "$1 $2");

export function VolunteerCard({ v, showArea, lang }: { v: Volunteer; showArea?: boolean; lang: Lang }) {
  const t = dict[lang].vol;
  const name = volunteerName(v.name, lang);
  return (
    <div className="vol-card">
      <span className="avatar" aria-hidden>
        {lang === "te" ? firstLetter(name) : initials(v.name)}
      </span>
      <div className="vol-info">
        <strong>{name}</strong>
        {showArea && <span>{areaName(v.area, lang)}</span>}
        {v.phone ? <span className="vol-phone">{prettyPhone(v.phone)}</span> : <span>{t.noPhone}</span>}
      </div>
      {v.phone && (
        <a className="call-btn" href={`tel:+91${v.phone}`} aria-label={t.call(name)}>
          <Phone size={18} />
        </a>
      )}
    </div>
  );
}

export function VolunteerList({ list, showArea, lang }: { list: Volunteer[]; showArea?: boolean; lang: Lang }) {
  return (
    <div className="vol-list">
      {list.map((v) => (
        <VolunteerCard key={v.name + v.phone} v={v} showArea={showArea} lang={lang} />
      ))}
    </div>
  );
}
