"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Clock, Info, MapPin, Sparkles, Ticket, X } from "lucide-react";
import { KM_FROM_PURI, minutesBetween, returnDay, runsOnReturnDate, seatsAsOn, tidyName, type ReturnOption } from "@/data/returns";
import { dict, fmtDate, fmtDuration, fmtLongDate, stationName, type Lang } from "@/lib/i18n";

const CLASS_NAME: Record<string, { en: string; te: string }> = {
  SL: { en: "Sleeper", te: "స్లీపర్" },
  "3E": { en: "AC 3 Economy", te: "AC 3 ఎకానమీ" },
  "3A": { en: "AC 3 Tier", te: "AC 3 టైర్" },
  "2A": { en: "AC 2 Tier", te: "AC 2 టైర్" },
  "1A": { en: "AC First", te: "AC ఫస్ట్ క్లాస్" },
};

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const VIA_STEP = 5;

type Stn = { code: string; name: string };

/**
 * Route map: the train comes from the earlier station, you get on at your station, it goes home.
 * Two bars under it show the idea: your ticket starts earlier, but you travel only from your station.
 */
/** A yellow Indian-railway station board on two legs. */
function Board({ x, code, on }: { x: number; code: string; on?: boolean }) {
  return (
    <g className={`rt-sc-board${on ? " on" : ""}`}>
      <line x1={x - 13} y1={36} x2={x - 13} y2={84} />
      <line x1={x + 13} y1={36} x2={x + 13} y2={84} />
      <rect x={x - 21} y={22} width={42} height={15} rx={2.5} />
      <text x={x} y={32.6}>
        {code}
      </text>
    </g>
  );
}

/** One coach: body, window row, saffron stripe, wheels. */
function Coach({ x, door }: { x: number; door?: boolean }) {
  return (
    <g>
      <rect className="rt-sc-body" x={x} y={52} width={38} height={22} rx={4} />
      {[4, 12, 20, 28].map((w) => (door && w === 20 ? null : <rect key={w} className="rt-sc-win" x={x + w} y={56} width={6} height={6} rx={1.2} />))}
      {door && (
        <>
          <rect className="rt-sc-door" x={x + 20} y={55} width={7} height={16} rx={1.2} />
          <rect className="rt-sc-door-lit" x={x + 20} y={55} width={7} height={16} rx={1.2} />
          {/* the devotee, now inside, at the window */}
          <g className="rt-sc-inside">
            <circle cx={x + 7} cy={58.2} r={1.8} />
            <rect x={x + 5.4} y={60} width={3.2} height={2.4} rx={1} />
          </g>
        </>
      )}
      <rect className="rt-sc-stripe" x={x} y={66} width={38} height={2} />
      <circle className="rt-sc-wheel" cx={x + 8} cy={75} r={2.6} />
      <circle className="rt-sc-wheel" cx={x + 30} cy={75} r={2.6} />
    </g>
  );
}

/**
 * Animated scene (one 9s loop): the train comes in from the earlier station, slows down and stops
 * at your station, the devotee on the platform walks in through the open door, then the train
 * leaves for home. Station names sit under the scene.
 */
function RouteScene({ early, board, down, lang }: { early: Stn; board: Stn; down: Stn; lang: Lang }) {
  const T = dict[lang].ret;
  return (
    <div className="rt-scene" aria-hidden>
      <svg viewBox="0 0 360 100" className="rt-sc">
        {/* journey line under the track: dashed before your station, saffron after */}
        <line className="rt-sc-pre" x1={30} y1={93} x2={180} y2={93} />
        <line className="rt-sc-ride" x1={180} y1={93} x2={330} y2={93} />
        <circle className="rt-sc-pin a" cx={30} cy={93} r={3.5} />
        <circle className="rt-sc-pin b" cx={180} cy={93} r={4.5} />
        <circle className="rt-sc-pin c" cx={330} cy={93} r={3.5} />

        {/* platforms */}
        <rect className="rt-sc-plat" x={6} y={80} width={48} height={5} rx={1.5} />
        <rect className="rt-sc-plat on" x={150} y={80} width={70} height={5} rx={1.5} />
        <rect className="rt-sc-plat" x={306} y={80} width={48} height={5} rx={1.5} />

        <Board x={30} code={early.code} />
        <Board x={180} code={board.code} on />
        <Board x={330} code={down.code} />

        {/* track: sleepers + two rails */}
        <line className="rt-sc-sleepers" x1={0} y1={79} x2={360} y2={79} />
        <line className="rt-sc-rail" x1={0} y1={77.5} x2={360} y2={77.5} />

        {/* ripple on your platform when the train stops */}
        <ellipse className="rt-sc-ripple" cx={196} cy={81} rx={16} ry={3.5} />

        {/* the devotee waiting on your platform */}
        <g className="rt-sc-person">
          <g className="rt-sc-walk">
            <line className="leg l" x1={202} y1={73} x2={201} y2={80} />
            <line className="leg r" x1={204} y1={73} x2={205} y2={80} />
            <rect className="torso" x={199.6} y={63.5} width={7} height={11} rx={3} />
            <circle className="head" cx={203.1} cy={60} r={3} />
            <rect className="bag" x={206} y={66} width={3.4} height={4.6} rx={0.8} />
          </g>
        </g>

        {/* the train: two coaches + engine, moving right */}
        <g className="rt-sc-train">
          <Coach x={0} />
          <Coach x={41} door />
          <path className="rt-sc-body" d="M82 52 h28 q10 0 12 10 l2 8 q0.6 4 -3.4 4 h-38.6 z" />
          <rect className="rt-sc-win" x={108} y={56} width={9} height={6} rx={1.5} />
          <rect className="rt-sc-win" x={88} y={56} width={6} height={6} rx={1.2} />
          <rect className="rt-sc-stripe" x={82} y={66} width={41} height={2} />
          <circle className="rt-sc-lamp" cx={121.5} cy={70} r={1.4} />
          <circle className="rt-sc-wheel" cx={90} cy={75} r={2.6} />
          <circle className="rt-sc-wheel" cx={112} cy={75} r={2.6} />
        </g>
      </svg>
      <div className="rt-sc-names">
        <span>
          <b>{early.name}</b>
          <small className="g">{T.lblEarly}</small>
        </span>
        <span className="mid">
          <b>{board.name}</b>
          <small className="s">{T.lblBoard}</small>
        </span>
        <span className="end">
          <b>{down.name}</b>
          <small>{T.lblDown}</small>
        </span>
      </div>
    </div>
  );
}

type Seat = { seats: number | null; fare: number | null };

/** Popup: book from the earlier station, still get on here. */
function MorePopup(props: {
  early: Stn;
  board: Stn;
  down: Stn;
  rows: { c: string; here: Seat; there: Seat }[];
  lang: Lang;
  onClose: () => void;
}) {
  const { early, board, down, rows, lang, onClose } = props;
  const T = dict[lang].ret;
  const titleId = useId();
  const sub = T.popSub(board.name);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="rt-pop-bg" onClick={onClose} lang={lang}>
      <div className="rt-pop" role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="rt-pop-x" onClick={onClose} aria-label={T.close} autoFocus>
          <X size={18} />
        </button>
        <div className="rt-pop-head">
          <span className="rt-pop-ic">
            <Ticket size={20} aria-hidden />
          </span>
          <div>
            <h3 id={titleId} className="rt-pop-title">
              {T.popTitle(early.name)}
            </h3>
            <p className="rt-pop-sub">
              {sub[0]}
              <strong>{sub[1]}</strong>
              {sub[2]}
            </p>
          </div>
        </div>

        <RouteScene early={early} board={board} down={down} lang={lang} />

        <div className="rt-tbl" role="table">
          <div className="rt-tbl-row head" role="row">
            <span role="columnheader" />
            <span role="columnheader">
              <small>{T.bookFrom}</small>
              <b>{board.name}</b>
            </span>
            <span role="columnheader" className="best">
              <small>
                <CheckCircle2 size={12} aria-hidden /> {T.bookFrom}
              </small>
              <b>{early.name}</b>
            </span>
          </div>
          {rows.map(({ c, here, there }) => {
            const extra = here.fare !== null && there.fare !== null ? there.fare - here.fare : null;
            return (
              <div key={c} className="rt-tbl-row" role="row">
                <span role="cell" className="cls">
                  {CLASS_NAME[c][lang]}
                </span>
                <span role="cell">
                  <b>{here.seats}</b> <i>{T.seats}</i>
                  {here.fare !== null && <small>{rupees(here.fare)}</small>}
                </span>
                <span role="cell" className="best">
                  <b>{there.seats}</b> <i>{T.seats}</i>
                  {there.fare !== null && <small>{rupees(there.fare)}</small>}
                  {extra !== null && extra > 0 && <span className="rt-tbl-more">{T.plus(extra)}</span>}
                </span>
              </div>
            );
          })}
        </div>

        <div className="rt-how-box">
          <p className="rt-how">{T.howTitle}</p>
          <ol className="rt-steps">
            <li>{T.step1(early.name, down.name)}</li>
            <li>{T.step2(board.name)}</li>
          </ol>
        </div>

        <p className="rt-asof">
          <Info size={13} aria-hidden /> {T.asOn(fmtLongDate(seatsAsOn, lang))}
        </p>
        <button type="button" className="btn btn-primary rt-pop-ok" onClick={onClose}>
          {T.gotIt}
        </button>
      </div>
    </div>,
    document.body,
  );
}

/**
 * One return train.
 * Collapsed: get on / get down. Opened: seats left in every class (when the sheet has them),
 * a "more chances" popup when an earlier station has more seats, and the journey timeline.
 */
export default function ReturnCard({ opt, lang }: { opt: ReturnOption; lang: Lang }) {
  const T = dict[lang].ret;
  const TT = dict[lang].train;
  const { train: t, board, down, local, earlier } = opt;
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pop, setPop] = useState(false);
  const [shown, setShown] = useState(VIA_STEP);
  const name = (code: string, raw: string) => stationName(code, tidyName(raw), lang);
  const st = (code: string) => name(code, t.stops.find((s) => s.code === code)!.name);
  const km = KM_FROM_PURI[board.code];
  const onDate = fmtDate(returnDay(0), lang);
  const dateOf = (day: number) => fmtDate(returnDay(day - board.day), lang);
  const duration = fmtDuration(minutesBetween(board, down), lang);

  const classes = local ? Object.keys(local.classes) : [];
  // an earlier stop with more seats; compare only the classes where it really has more
  const better = local
    ? earlier.find((e) => Object.entries(e.classes).some(([c, v]) => v.seats !== null && v.seats > (local.classes[c]?.seats ?? 0)))
    : undefined;
  const rows =
    local && better
      ? classes.flatMap((c) => {
          const here = local.classes[c];
          const there = better.classes[c];
          return there && here.seats !== null && there.seats !== null && there.seats > here.seats ? [{ c, here, there }] : [];
        })
      : [];

  const bi = t.stops.findIndex((s) => s === board);
  const di = t.stops.findIndex((s) => s === down);
  const via = t.stops.slice(bi + 1, di);

  return (
    <article className={`tc rt${open ? " open" : ""}`}>
      <button type="button" className="tc-summary" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className="tc-top">
          <span className="tc-no">{t.number}</span>
          <span className="tc-name">{t.name}</span>
          <ChevronDown size={20} className="tc-chev" aria-hidden />
        </span>
        <span className="tc-route">
          <span className="tc-end">
            <span className="rt-lbl">{T.getOn}</span>
            <span className="tc-time">
              <strong>{board.dep}</strong>
              <code>{board.code}</code>
            </span>
            <span className="rt-stname">{st(board.code)}</span>
            <span className="tc-when">{onDate}</span>
          </span>
          <span className="tc-mid">
            <span>{duration}</span>
            <i aria-hidden />
          </span>
          <span className="tc-end to">
            <span className="rt-lbl">{T.getDown}</span>
            <span className="tc-time">
              <strong>{down.arr}</strong>
              <code>{down.code}</code>
            </span>
            <span className="rt-stname">{st(down.code)}</span>
            <span className="tc-when arr">{dateOf(down.day)}</span>
          </span>
        </span>
        {km !== undefined && (
          <span className="tc-from">
            <MapPin size={13} aria-hidden />
            <span>{km === 0 ? T.inPuri : T.kmFromPuri(st(board.code), km)}</span>
          </span>
        )}
        {runsOnReturnDate(t) === null && (
          <span className="rt-warn">
            <AlertTriangle size={13} aria-hidden /> {T.checkRuns(onDate)}
          </span>
        )}
      </button>

      <div className="tc-collapse" id={id}>
        <div className="tc-inner">
          <div className="rt-body">
            {/* ── seats left: every class in one list ── */}
            {local && (
              <section className="rt-seats">
                <p className="rt-seats-head">
                  <span>{T.seatsLeft}</span>
                  <small>
                    {st(local.code)} → {st(down.code)}
                  </small>
                </p>
                <ul>
                  {classes.map((c) => {
                    const v = local.classes[c];
                    return (
                      <li key={c}>
                        <span className="rt-seats-cls">{CLASS_NAME[c][lang]}</span>
                        <span className="rt-seats-n">
                          {v.seats !== null && (
                            <>
                              <b>{v.seats}</b> {T.seats}
                            </>
                          )}
                        </span>
                        <span className="rt-seats-fare">{v.fare !== null && rupees(v.fare)}</span>
                      </li>
                    );
                  })}
                </ul>
                <p className="rt-asof in-box">
                  <Info size={13} aria-hidden /> {T.asOn(fmtLongDate(seatsAsOn, lang))}
                </p>
                {better && rows.length > 0 && (
                  <button type="button" className="rt-more" onClick={() => setPop(true)}>
                    <span className="rt-more-ic">
                      <Sparkles size={18} aria-hidden />
                    </span>
                    <span className="rt-more-txt">
                      <b>{T.moreBtn}</b>
                      <small>{T.moreSub(st(better.code))}</small>
                    </span>
                    <ChevronRight size={18} aria-hidden />
                  </button>
                )}
              </section>
            )}

            {/* ── journey: get on → stops on the way → get down (like the onward cards) ── */}
            <ol className="tl rt-tl">
              <li className="tl-start">
                <span className="tl-t">
                  {board.dep}
                  <small>{onDate}</small>
                </span>
                <span className="tl-dot" aria-hidden />
                <span className="tl-body">
                  <span className="tl-label">{T.getOn}</span>
                  <b>
                    {st(board.code)} <code>{board.code}</code>
                  </b>
                </span>
              </li>

              <li className="tl-gap">
                <span />
                <span className="tl-line" />
                <span className="tl-gap-body">
                  <span className="tl-dur">
                    <Clock size={13} aria-hidden /> {TT.journey(duration)}
                  </span>
                  {via.length > 0 && <span className="via-title">{TT.viaShow(via.length)}</span>}
                </span>
                {via.length > 0 && (
                  <div className="via">
                    <ol className="via-list rt-via">
                      {via.slice(0, shown).map((s, i) => {
                        const newDay = s.day !== (i === 0 ? board.day : via[i - 1].day);
                        return (
                          <li key={s.code + i} className={i >= VIA_STEP && i >= shown - via.length ? "new" : undefined}>
                            <span className="via-dot" aria-hidden />
                            <span className="via-name">
                              {name(s.code, s.name)} <code>{s.code}</code>
                            </span>
                            <span className="rt-via-t">
                              {s.arr ?? s.dep}
                              {newDay && <small>{dateOf(s.day)}</small>}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                    {shown < via.length && (
                      <button type="button" className="via-more" onClick={() => setShown(via.length)}>
                        {TT.viaMore(via.length - shown)}
                        <ChevronDown size={15} aria-hidden />
                      </button>
                    )}
                  </div>
                )}
              </li>

              <li className="tl-end">
                <span className="tl-t">
                  {down.arr}
                  <small>{dateOf(down.day)}</small>
                </span>
                <span className="tl-dot" aria-hidden />
                <span className="tl-body">
                  <span className="tl-label">{T.getDown}</span>
                  <b>
                    {st(down.code)} <code>{down.code}</code>
                  </b>
                </span>
              </li>
            </ol>
          </div>
        </div>
      </div>

      {pop && better && (
        <MorePopup
          early={{ code: better.code, name: st(better.code) }}
          board={{ code: local!.code, name: st(local!.code) }}
          down={{ code: down.code, name: st(down.code) }}
          rows={rows}
          lang={lang}
          onClose={() => setPop(false)}
        />
      )}
    </article>
  );
}
