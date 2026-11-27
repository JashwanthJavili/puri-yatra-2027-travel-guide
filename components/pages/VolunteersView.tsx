import { Plane, ShieldAlert } from "lucide-react";
import { locations, locText, volunteers, volunteersFor } from "@/data/locations";
import { site } from "@/data/site";
import { PageHero, VolunteerCard } from "@/components/ui";
import VolunteerDirectory from "@/components/VolunteerDirectory";
import type { Volunteer } from "@/data/types";
import { areaName, type Lang } from "@/lib/i18n";

export const VOLUNTEERS_TITLE = { en: "Volunteer Assistance", te: "వాలంటీర్ల సహాయం" };

const TEXT = {
  en: {
    title: "Volunteer contacts",
    lead: "Find your city and tap the green button to call.",
    warn: "Volunteers never ask for your IRCTC password, OTP or bank details.",
    flight: "Travelling by flight?",
  },
  te: {
    title: "వాలంటీర్ల ఫోన్ నంబర్లు",
    lead: "మీ ప్రాంతాన్ని వెతికి, ఆకుపచ్చ బటన్ నొక్కి ఫోన్ చేయండి.",
    warn: "వాలంటీర్లు మీ IRCTC పాస్‌వర్డ్, OTP లేదా బ్యాంక్ వివరాలు ఎప్పుడూ అడగరు.",
    flight: "విమానంలో వెళ్తున్నారా?",
  },
};

// Group volunteers under the same city names used everywhere on the site.
function buildGroups(lang: Lang): [string, Volunteer[]][] {
  const train = volunteers.filter((v) => v.mode === "train");
  const mappedAreas = new Set(locations.flatMap((l) => l.volunteerAreas));
  const groups: [string, Volunteer[]][] = locations
    .map((l) => [locText(l, lang).name, volunteersFor(l)] as [string, Volunteer[]])
    .filter(([, list]) => list.length > 0);

  // areas in the sheet that are not one of our locations (e.g. Siddipet)
  const extra = new Map<string, Volunteer[]>();
  for (const v of train) {
    if (mappedAreas.has(v.area) || v.area === "Any location") continue;
    const name = areaName(v.area, lang);
    extra.set(name, [...(extra.get(name) ?? []), v]);
  }
  groups.push(...extra.entries());

  const any = train.filter((v) => v.area === "Any location");
  if (any.length) groups.push([areaName("Any location", lang), any]);
  return groups;
}

export default function VolunteersView({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const groups = buildGroups(lang);
  const flight = volunteers.filter((v) => v.mode !== "train");

  return (
    <>
      <PageHero title={t.title}>
        <p className="page-lead">{t.lead}</p>
      </PageHero>

      <div className="container page-body">
        <p className="mini-warn">
          <ShieldAlert size={16} aria-hidden /> {t.warn}
        </p>

        <VolunteerDirectory groups={groups} lang={lang} />

        {flight.length > 0 && (
          <section className="dir-group">
            <h3>
              <Plane size={18} /> {t.flight}
            </h3>
            <div className="vol-grid">
              {flight.map((v) => (
                <VolunteerCard key={v.name + v.phone} v={v} showArea lang={lang} />
              ))}
            </div>
          </section>
        )}

        {site.helpline.phone && (
          <p className="mini-warn">
            <strong>{site.helpline.name}:</strong> <a href={`tel:+91${site.helpline.phone}`}>{site.helpline.phone}</a>
          </p>
        )}
      </div>
    </>
  );
}
