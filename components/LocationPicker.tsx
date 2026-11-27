"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, MapPin, Search } from "lucide-react";
import { useMiniScrollbar } from "./useMiniScrollbar";
import { dict, trainsCount, type Lang } from "@/lib/i18n";

export type PickerOption = {
  key: string;
  href: string;
  /** name in the page language */
  name: string;
  /** English name and station code(s) – so typing in English also works on Telugu pages */
  search: string;
  /** station code shown next to an in-between station */
  code?: string;
  count: number;
  /** main locations are prefetched for instant navigation */
  main: boolean;
};

const norm = (s: string) => s.toLowerCase().replace(/[.\s]+/g, " ").trim();

export default function LocationPicker({
  options,
  lang,
  placeholder,
  autoOpen,
}: {
  options: PickerOption[];
  lang: Lang;
  placeholder?: string;
  /** open the list as soon as it appears (menu item / journey switch) */
  autoOpen?: boolean;
}) {
  const t = dict[lang].picker;
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<PickerOption | null>(null);
  const [active, setActive] = useState(-1);

  const shown = useMemo(() => {
    const needle = norm(q);
    if (!needle) return options;
    return options.filter((o) => norm(`${o.name} ${o.search}`).includes(needle));
  }, [options, q]);

  const thumbTop = useMiniScrollbar(listRef, open, shown.length);

  // Keep the page still: size the list to the space on screen. If there is very little
  // room below the field, open upwards.
  const [up, setUp] = useState(false);
  useEffect(() => {
    if (!open) return;
    const fit = () => {
      const root = rootRef.current;
      const list = listRef.current;
      if (!root || !list) return;
      const headerH = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 64;
      const r = root.getBoundingClientRect();
      const vh = window.visualViewport?.height ?? window.innerHeight; // smaller while the keyboard is open
      const below = vh - r.bottom - 16;
      const above = r.top - headerH - 16;
      // open downwards whenever a usable list fits; only flip up when almost no room is left below
      const openUp = below < 140 && above > below;
      setUp(openUp);
      list.style.maxHeight = `${Math.max(72, Math.min(320, openUp ? above : below))}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", fit, { passive: true });
    window.visualViewport?.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", fit);
      window.visualViewport?.removeEventListener("resize", fit);
    };
  }, [open]);

  // the menu items / journey switch open this dropdown (see JourneyFinder)
  useEffect(() => {
    if (autoOpen) setOpen(true);
  }, [autoOpen]);

  // close on outside tap / Escape; the search box starts empty each time
  useEffect(() => {
    if (!open) {
      setQ("");
      return;
    }
    // on a computer, type straight away; on phones the keyboard only opens when the box is tapped
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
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

  // nothing highlighted until the user hovers or uses the arrow keys
  useEffect(() => {
    if (open) setActive(q ? 0 : selected ? shown.findIndex((o) => o.key === selected.key) : -1);
    if (listRef.current && !q) listRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, q]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (o: PickerOption) => {
    setSelected(o);
    setOpen(false);
    router.prefetch(o.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      e.preventDefault();
      setOpen(true);
    } else if (open && e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (open && e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (open && e.key === "Enter") {
      e.preventDefault();
      if (shown[active]) choose(shown[active]);
    }
  };

  return (
    <form
      className="finder"
      onSubmit={(e) => {
        e.preventDefault();
        if (selected) router.push(selected.href);
        else setOpen(true);
      }}
    >
      <div className={`dd${open ? " open" : ""}${up ? " up" : ""}`} ref={rootRef} onKeyDown={onKeyDown}>
        <div className="dd-trigger" onClick={() => !open && setOpen(true)}>
          {open ? <Search size={19} className="dd-pin" aria-hidden /> : <MapPin size={20} className="dd-pin" aria-hidden />}
          {open ? (
            <input
              ref={inputRef}
              className="dd-input"
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.search}
              aria-label={t.search}
              role="combobox"
              aria-expanded={open}
              aria-controls="dd-places"
            />
          ) : (
            <button type="button" className="dd-label" aria-haspopup="listbox" aria-expanded={false}>
              <span className={selected ? "dd-value" : "dd-placeholder"}>{selected ? selected.name : placeholder ?? t.placeholder}</span>
            </button>
          )}
          <button
            type="button"
            className="dd-chev-btn"
            tabIndex={-1}
            aria-hidden
            onClick={(e) => {
              e.stopPropagation();
              setOpen((o) => !o);
            }}
          >
            <ChevronDown size={20} className="dd-chev" />
          </button>
        </div>

        <ul className="dd-list" id="dd-places" role="listbox" ref={listRef} aria-label={t.listLabel}>
          {shown.map((o, i) => {
            const isSel = selected?.key === o.key;
            return (
              <li
                key={o.key}
                role="option"
                aria-selected={isSel}
                data-i={i}
                className={`dd-option${i === active ? " active" : ""}${isSel ? " selected" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(o)}
              >
                <span className="dd-name">{o.name}</span>
                <span className="dd-meta">
                  {o.code && <code>{o.code}</code>}
                  {o.count ? trainsCount(o.count, lang) : t.ask}
                </span>
                {isSel && <Check size={16} className="dd-check" />}
              </li>
            );
          })}
          {shown.length === 0 && <li className="dd-empty">{t.none}</li>}
        </ul>
        {thumbTop !== null && <span className="mini-thumb" style={{ top: thumbTop }} aria-hidden />}
      </div>

      <button type="submit" className="btn btn-primary finder-go">
        {t.go} <ArrowRight size={18} />
      </button>

      {/* hidden links so the main location pages are prefetched for instant navigation */}
      <div hidden>
        {options
          .filter((o) => o.main)
          .map((o) => (
            <Link key={o.key} href={o.href} tabIndex={-1} aria-hidden>
              {o.name}
            </Link>
          ))}
      </div>
    </form>
  );
}
