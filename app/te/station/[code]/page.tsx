import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStation, stationPlaces, stationSlug } from "@/data/locations";
import { StationView, stationTitle } from "@/components/pages/LocationView";

type Props = { params: Promise<{ code: string }> };

export function generateStaticParams() {
  return stationPlaces.map((s) => ({ code: stationSlug(s.code) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const st = getStation((await params).code);
  return { title: st ? stationTitle(st, "te") : "పేజీ కనబడలేదు" };
}

export default async function TeluguStationPage({ params }: Props) {
  const st = getStation((await params).code);
  if (!st) notFound();
  return <StationView st={st} lang="te" />;
}
