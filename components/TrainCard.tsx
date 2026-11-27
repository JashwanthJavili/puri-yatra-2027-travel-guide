"use client";

import { useId, useState } from "react";
import { AlertTriangle, BadgeCheck, CalendarDays, ChevronDown, Clock, ExternalLink, TrainFront } from "lucide-react";
import { site } from "@/data/site";
import type { TrainOption } from "@/data/locations";
import {
  dayLabel,
  dict,
  fmtDate,
  fmtDays,
  fmtDuration,
  isWeekdayList,
  stationName,
  trainRemark,
  WEEK_LETTERS,
  weekdayList,
  type Lang,
} from "@/lib/i18n";

/** Running days as a one-line week strip: S M T W T F S with the running days highlighted. */
function WeekStrip({ days, lang }: { days: number[]; lang: Lang }) {
  return (
    <span className="wk" role="img" aria-label={fmtDays(days.map((d) => SHORT[d]).join(", "), lang)}>
      {WEEK_LETTERS[lang].map((l, i) => (
        <i key={i} className={days.includes(i) ? "on" : undefined} aria-hidden>
          {l}
        </i>
      ))}
    </span>
  );
}
const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const VIA_STEP = 10;

/** Collapsed: times, days and station codes. Tap to see the full journey. */
export default function TrainCard({ opt, lang, homeCodes }: { opt: TrainOption; lang: Lang; homeCodes: string[] }) {
  const { train: t, boarding, alsoBoarding, arrivals, daysAtBoarding, boardingDate } = opt;
  const T = dict[lang].train;
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(VIA_STEP); // stops on the way: 10 at a time
  const id = useId();
  const main = arrivals[0];
  const other = arrivals.slice(1);
  const st = (code: string, name: string) => stationName(code, name, lang);

  /** Under the departure time: weekday(s), "Daily", "5 days a week" or "Check IRCTC". */
  const depText = (days: string) => (days ? fmtDays(days, lang, isWeekdayList(days)) : T.checkIrctc);
  /** Under an arrival time: weekday(s) when known, otherwise "Same day" / "Next day". */
  const arrText = (days: string, offset: number) => (days && isWeekdayList(days) ? fmtDays(days, lang, true) : dayLabel(offset, lang));

  // a date when the sheet gives one; a week strip for several weekdays; otherwise text ("Fri", "Daily", "Next day")
  // several running days are shown once, as a week strip in their own row; under the times only
  // a date (when the sheet gives one), a single day / "Daily", or "Same day" / "Next day"
  const runList = weekdayList(daysAtBoarding);
  const when = (date: string | undefined, days: string, text: string, offset?: number) => {
    if (date) return fmtDate(date, lang);
    if (weekdayList(days)) return offset === undefined ? null : dayLabel(offset, lang);
    return text;
  };
  const depDay = when(boardingDate, daysAtBoarding, depText(daysAtBoarding));
  const arrDay = when(main.date, main.days, arrText(main.days, main.dayOffset), main.dayOffset);
  const duration = fmtDuration(main.minutes, lang);
  const remark = trainRemark(t.number, t.remarks, lang);
  const getDown = new Set(arrivals.map((a) => a.stop.code));
  const origin = t.stops[0]; // the station the train starts from

  // stations on the way, from the sheet's "Stations covered" remark: after the boarding
  // station, before the get-down station (stations already shown in the timeline are left out)
  const route = t.route ?? [];
  const from = route.findIndex((r) => r.code === boarding.code);
  const to = route.findIndex((r, i) => i > from && r.code === main.stop.code);
  const via = from < 0 ? [] : route.slice(from + 1, to < 0 ? route.length : to).filter((r) => !getDown.has(r.code));

  return (
    <article className={`tc${open ? " open" : ""}`}>
      <button type="button" className="tc-summary" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className="tc-top">
          <span className="tc-no">{t.number}</span>
          <span className="tc-name">{t.name}</span>
          {t.special && <span className="tc-flag">{T.special}</span>}
          <ChevronDown size={20} className="tc-chev" aria-hidden />
        </span>

        <span className="tc-route">
          <span className="tc-end">
            <span className="tc-time">
              <strong>{boarding.dep}</strong>
              <code>{boarding.code}</code>
            </span>
            {depDay && <span className="tc-when">{depDay}</span>}
          </span>
          <span className="tc-mid">
            <span>{duration}</span>
            <i aria-hidden />
          </span>
          <span className="tc-end to">
            <span className="tc-time">
              <strong>{main.stop.arr}</strong>
              <code className={main.stop.code === "PURI" ? "puri" : undefined}>{main.stop.code}</code>
            </span>
            <span className="tc-when arr">{arrDay}</span>
          </span>
        </span>
        {origin.code !== boarding.code && (
          <span className="tc-from">
            <TrainFront size={13} aria-hidden />
            <span>
              {T.comesFrom[0]}
              {st(origin.code, origin.name)} <code>{origin.code}</code>
              {T.comesFrom[1]}
            </span>
          </span>
        )}
        {runList && !boardingDate && (
          <span className="tc-days">
            <span>{T.runs}</span>
            <WeekStrip days={runList} lang={lang} />
          </span>
        )}
      </button>

      <div className="tc-collapse" id={id}>
        <div className="tc-inner">
          <ol className="tl">
            <li className="tl-start">
              <span className="tl-t">
                {boarding.dep}
                {depDay && <small>{depDay}</small>}
              </span>
              <span className="tl-dot" aria-hidden />
              <span className="tl-body">
                <span className="tl-label">{T.boardAt}</span>
                <b>
                  {st(boarding.code, boarding.name)} <code>{boarding.code}</code>
                </b>
                {alsoBoarding.map((s) => {
                  const [pre, post] = T.alsoFrom(st(s.code, s.name), s.dep!);
                  return (
                    <span key={s.code} className="tl-sub">
                      {pre}
                      <code>{s.code}</code>
                      {post}
                      {s.day !== boarding.day && ` (${dayLabel(s.day - boarding.day, lang).toLowerCase()})`}
                    </span>
                  );
                })}
              </span>
            </li>

            <li className="tl-gap">
              <span />
              <span className="tl-line" />
              <span className="tl-gap-body">
                <span className="tl-dur">
                  <Clock size={13} aria-hidden /> {T.journey(duration)}
                </span>
                {via.length > 0 && <span className="via-title">{T.viaShow(via.length)}</span>}
              </span>
              {via.length > 0 && (
                <div className="via">
                  <ol className="via-list">
                    {via.slice(0, shown).map((r, i) => (
                      <li
                        key={r.code + i}
                        className={`${homeCodes.includes(r.code) ? "home" : ""}${i >= VIA_STEP && i >= shown - VIA_STEP ? " new" : ""}`}
                      >
                        <span className="via-dot" aria-hidden />
                        <span className="via-name">{st(r.code, r.name)}</span>
                        <code>{r.code}</code>
                      </li>
                    ))}
                  </ol>
                  {shown < via.length && (
                    <button type="button" className="via-more" onClick={() => setShown(via.length)}>
                      {T.viaMore(via.length - shown)}
                      <ChevronDown size={15} aria-hidden />
                    </button>
                  )}
                </div>
              )}
            </li>

            <li className="tl-end">
              <span className="tl-t">
                {main.stop.arr}
                <small>{arrDay}</small>
              </span>
              <span className="tl-dot" aria-hidden />
              <span className="tl-body">
                <span className="tl-label">{T.getDownAt}</span>
                <b>
                  {st(main.stop.code, main.stop.name)}{" "}
                  <code className={main.stop.code === "PURI" ? "puri" : undefined}>{main.stop.code}</code>
                </b>
                {main.stop.code === "KUR" && <span className="tl-tag">{T.nearest}</span>}
                {main.stop.code === "PURI" && <span className="tl-tag">{T.direct}</span>}
              </span>
            </li>

            {other.map((a) => (
              <li key={a.stop.code} className="tl-alt">
                <span className="tl-t">
                  {a.stop.arr}
                  <small>{when(a.date, a.days, arrText(a.days, a.dayOffset), a.dayOffset)}</small>
                </span>
                <span className="tl-dot" aria-hidden />
                <span className="tl-body">
                  <span className="tl-label">{T.orGetDownAt}</span>
                  <b>
                    {st(a.stop.code, a.stop.name)} <code>{a.stop.code}</code>
                  </b>
                </span>
              </li>
            ))}
          </ol>

          {boardingDate && <p className="tc-datenote">{T.dateNote}</p>}

          <div className="tc-runs">
            <CalendarDays size={16} aria-hidden />
            <span>
              {boarding.day > 1 ? T.runsAt(boarding.code) : T.runs}:{" "}
              <b>{daysAtBoarding ? fmtDays(daysAtBoarding, lang) : T.checkOnIrctc}</b>
            </span>
            {t.daysConfirmed ? (
              <span className="ok">
                <BadgeCheck size={14} /> {T.confirmed}
              </span>
            ) : (
              daysAtBoarding && <span className="chk">{T.confirmOnIrctc}</span>
            )}
          </div>

          {remark && (
            <p className="tc-warn">
              <AlertTriangle size={15} aria-hidden /> {remark}
            </p>
          )}

          <a className="btn btn-primary tc-book" href={site.links.irctc} target="_blank" rel="noopener noreferrer">
            {T.book} <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}
