"use client";

import { useEffect, useState } from "react";
import { House, TrainFront } from "lucide-react";
import LocationPicker, { type PickerOption } from "./LocationPicker";
import { dict, type Lang } from "@/lib/i18n";

type Mode = "onward" | "return";

/** Two buttons — Onward (to Puri) / Return (from Puri) — then the city dropdown for that journey. */
export default function JourneyFinder({
  onward,
  ret,
  lang,
}: {
  onward: PickerOption[];
  ret: PickerOption[];
  lang: Lang;
}) {
  const T = dict[lang].journey;
  const [mode, setMode] = useState<Mode>("onward");
  const [opens, setOpens] = useState(0); // bump → the dropdown re-mounts already open

  const show = (m: Mode) => {
    setMode(m);
    setOpens((n) => n + 1);
  };

  // "/#locations" and "/#return" links, and the header menu items while on this page
  useEffect(() => {
    const h = window.location.hash;
    if (h === "#locations" || h === "#return") {
      history.replaceState(null, "", window.location.pathname);
      show(h === "#return" ? "return" : "onward");
    }
    const onOnward = () => show("onward");
    const onReturn = () => show("return");
    window.addEventListener("open-locations", onOnward);
    window.addEventListener("open-return", onReturn);
    return () => {
      window.removeEventListener("open-locations", onOnward);
      window.removeEventListener("open-return", onReturn);
    };
  }, []);

  return (
    <div className="journey">
      <div className="journey-tabs" role="tablist" aria-label={T.label}>
        {(
          [
            ["onward", TrainFront, T.onward, T.onwardSub],
            ["return", House, T.ret, T.retSub],
          ] as const
        ).map(([m, Icon, title, sub]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={mode === m ? "on" : undefined}
            onClick={() => mode !== m && show(m)}
          >
            <Icon size={20} aria-hidden />
            <span>
              <strong>{title}</strong>
              <small>{sub}</small>
            </span>
          </button>
        ))}
      </div>
      <LocationPicker
        key={`${mode}-${opens}`}
        options={mode === "onward" ? onward : ret}
        lang={lang}
        placeholder={mode === "onward" ? undefined : T.retPlaceholder}
        autoOpen={opens > 0}
      />
    </div>
  );
}
