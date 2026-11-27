import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReturnStation, returnStations } from "@/data/returns";
import ReturnView, { returnTitle } from "@/components/pages/ReturnView";

type Props = { params: Promise<{ code: string }> };

export function generateStaticParams() {
  return returnStations.map((s) => ({ code: s.code.toLowerCase() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const st = getReturnStation((await params).code);
  return { title: st ? returnTitle(st, "en") : "Station not found" };
}

export default async function ReturnPage({ params }: Props) {
  const st = getReturnStation((await params).code);
  if (!st) notFound();
  return <ReturnView st={st} lang="en" />;
}
