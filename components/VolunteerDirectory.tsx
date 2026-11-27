"use client";

import { useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";
import type { Volunteer } from "@/data/types";
import { VolunteerCard } from "./ui";
import Select from "./Select";
import { dict, volunteerName, type Lang } from "@/lib/i18n";

export default function VolunteerDirectory({ groups, lang }: { groups: [string, Volunteer[]][]; lang: Lang }) {
  const t = dict[lang].vol;
  const [q, setQ] = useState("");
  const [area, setArea] = useState("All");

  const cityOptions = useMemo(
    () => [
      { value: "All", label: t.allCities, meta: String(groups.reduce((n, [, l]) => n + l.length, 0)) },
      ...groups.map(([a, l]) => ({ value: a, label: a, meta: String(l.length) })),
    ],
    [groups, t],
  );

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return groups
      .filter(([a]) => area === "All" || a === area)
      .map(([a, list]) => [a, list.filter((v) => !needle || `${v.name} ${volunteerName(v.name, lang)} ${a} ${v.phone}`.toLowerCase().includes(needle))] as const)
      .filter(([, list]) => list.length > 0);
  }, [groups, q, area, lang]);

  return (
    <>
      <div className="dir-bar">
        <label className="dir-search">
          <Search size={18} aria-hidden />
          <input type="search" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t.searchLabel} />
        </label>
        <Select
          className="dir-city"
          value={area}
          onChange={setArea}
          options={cityOptions}
          ariaLabel={t.filter}
          icon={<MapPin size={17} className="sel-icon" aria-hidden />}
        />
      </div>

      {shown.length === 0 && <p className="empty-text">{t.none}</p>}

      {shown.map(([a, list]) => (
        <section key={a} className="dir-group">
          <h3>
            {a} <span className="count">{list.length}</span>
          </h3>
          <div className="vol-grid">
            {list.map((v) => (
              <VolunteerCard key={v.name + v.phone} v={v} lang={lang} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
