"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useMiniScrollbar } from "./useMiniScrollbar";

export type SelectOption = { value: string; label: string; meta?: string };

/** Styled dropdown used across the site (replaces the browser's plain <select>). */
export default function Select({
  value,
  onChange,
  options,
  ariaLabel,
  icon,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const current = options.find((o) => o.value === value) ?? options[0];
  const thumbTop = useMiniScrollbar(listRef, open);

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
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
  }, [open, options, value]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const pick = (o: SelectOption) => {
    onChange(o.value);
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={`sel${open ? " open" : ""} ${className}`}
      onKeyDown={(e) => {
        if (!open && ["ArrowDown", "Enter", " "].includes(e.key)) {
          e.preventDefault();
          setOpen(true);
        } else if (open && e.key === "ArrowDown") {
          e.preventDefault();
          setActive((a) => Math.min(a + 1, options.length - 1));
        } else if (open && e.key === "ArrowUp") {
          e.preventDefault();
          setActive((a) => Math.max(a - 1, 0));
        } else if (open && e.key === "Enter") {
          e.preventDefault();
          if (options[active]) pick(options[active]);
        }
      }}
    >
      <button type="button" className="sel-trigger" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel} onClick={() => setOpen((o) => !o)}>
        {icon}
        <span className="sel-value">{current?.label}</span>
        <ChevronDown size={18} className="sel-chev" aria-hidden />
      </button>
      <ul className="sel-list" role="listbox" ref={listRef} aria-label={ariaLabel}>
        {options.map((o, i) => (
          <li
            key={o.value}
            role="option"
            aria-selected={o.value === value}
            data-i={i}
            className={`sel-option${i === active ? " active" : ""}${o.value === value ? " selected" : ""}`}
            onMouseEnter={() => setActive(i)}
            onClick={() => pick(o)}
          >
            <span className="sel-label">{o.label}</span>
            {o.meta && <span className="sel-meta">{o.meta}</span>}
            {o.value === value && <Check size={16} className="sel-check" />}
          </li>
        ))}
      </ul>
      {thumbTop !== null && <span className="mini-thumb" style={{ top: thumbTop }} aria-hidden />}
    </div>
  );
}
