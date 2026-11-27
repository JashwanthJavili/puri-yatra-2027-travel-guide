"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { site } from "@/data/site";
import { dict, langOf, lp } from "@/lib/i18n";

export function Footer() {
  const lang = langOf(usePathname());
  const t = dict[lang].footer;

  // keep <html lang> in step with the page language (for screen readers and fonts)
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <footer className="site-footer light-footer" lang={lang}>
      <div className="container lf-grid">
        <div>
          <p className="lf-title">{dict[lang].siteTitle}</p>
          <p className="lf-text">{t.about}</p>
        </div>
        <div>
          <p className="lf-head">{t.guide}</p>
          <ul>
            <li><Link href={lp(lang, "/#locations")}>{t.findTrains}</Link></li>
            <li><Link href={lp(lang, "/booking-guide/")}>{t.booking}</Link></li>
            <li><Link href={lp(lang, "/reaching-puri/")}>{t.reaching}</Link></li>
            <li><Link href={lp(lang, "/#return")}>{t.returns}</Link></li>
            <li><Link href={lp(lang, "/volunteers/")}>{t.volunteers}</Link></li>
            <li><Link href={lp(lang, "/faq/")}>{t.faq}</Link></li>
          </ul>
        </div>
        <div>
          <p className="lf-head">{t.railway}</p>
          <ul>
            <li><a href={site.links.irctc} target="_blank" rel="noopener noreferrer">{t.irctc}</a></li>
            <li><a href={site.links.pnr} target="_blank" rel="noopener noreferrer">{t.pnr}</a></li>
            <li><a href={site.links.runningStatus} target="_blank" rel="noopener noreferrer">{t.running}</a></li>
          </ul>
        </div>
      </div>
      <p className="container lf-note">{t.note}</p>
    </footer>
  );
}
