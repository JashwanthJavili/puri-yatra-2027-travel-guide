import Link from "next/link";
import { PageHero } from "@/components/ui";
import ReturnCard from "@/components/ReturnTrains";
import { returnDate, returnOptionsTo, returnStations } from "@/data/returns";
import { dict, fmtDate, lp, stationName, trainsCount, type Lang } from "@/lib/i18n";

type Station = (typeof returnStations)[number];

export const returnTitle = (st: Station, lang: Lang) => dict[lang].ret.title(stationName(st.code, st.name, lang));

export default function ReturnView({ st, lang }: { st: Station; lang: Lang }) {
  const T = dict[lang].ret;
  const options = returnOptionsTo(st.code);

  return (
    <>
      <PageHero title={returnTitle(st, lang)}>
        <p className="loc-meta">
          <code>{st.code}</code>
          <span aria-hidden> · </span>
          {fmtDate(returnDate, lang)}
          <span aria-hidden> · </span>
          {trainsCount(options.length, lang)}
          <span aria-hidden> · </span>
          <Link href={lp(lang, "/#return")}>{T.change}</Link>
        </p>
      </PageHero>

      <div className="container page-body narrow">
        <div className="train-list">
          {options.map((o) => (
            <ReturnCard key={o.train.number} opt={o} lang={lang} />
          ))}
        </div>
        <p className="rt-note">{T.note}</p>
      </div>
    </>
  );
}
