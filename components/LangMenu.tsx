"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { switchPath, type Lang } from "@/lib/i18n";

const LANG_KEY = "puri-lang";

/**
 * Set just before a language switch. A switch replaces the current history entry (it is the
 * same page), so Back never goes to the page in the language the visitor just left.
 */
export const langNav = { replacing: false };

/** The language the visitor last chose (null if never chosen). */
export function preferredLang(): Lang | null {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === "te" || v === "en" ? v : null;
  } catch {
    return null;
  }
}

// each language is written in its own script
const OPTIONS: { lang: Lang; label: string }[] = [
  { lang: "en", label: "English" },
  { lang: "te", label: "తెలుగు" },
];

const HEADING: Record<Lang, string> = { en: "Choose a language", te: "భాషను ఎంచుకోండి" };

/** Pill in the header: shows the current language and opens a small list to choose. */
export default function LangMenu({ lang, pathname }: { lang: Lang; pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = OPTIONS.find((o) => o.lang === lang)!;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const remember = (l: Lang) => {
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {}
    if (l !== lang) langNav.replacing = true;
    setOpen(false);
  };

  return (
    <div className={`lang-menu${open ? " open" : ""}`} ref={ref}>
      <button
        type="button"
        className="lang-pill"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={HEADING[lang]}
        title={HEADING[lang]}
        onClick={() => setOpen((o) => !o)}
      >
        <Languages size={15} aria-hidden className="lang-ic" />
        <span lang={current.lang} className="lang-full">
          {current.label}
        </span>
        <ChevronDown size={15} aria-hidden className="lang-chev" />
      </button>
      <ul className="lang-list" role="listbox" aria-label={HEADING[lang]}>
        <li className="lang-head" role="presentation" lang={lang}>
          {HEADING[lang]}
        </li>
        {OPTIONS.map((o) => (
          <li key={o.lang} role="option" aria-selected={o.lang === lang}>
            <Link
              href={switchPath(pathname, o.lang)}
              lang={o.lang}
              hrefLang={o.lang}
              replace
              scroll={false}
              tabIndex={open ? 0 : -1}
              className={o.lang === lang ? "selected" : undefined}
              onClick={() => remember(o.lang)}
            >
              {o.label}
              {o.lang === lang && <Check size={15} aria-hidden />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { LANG_KEY };
