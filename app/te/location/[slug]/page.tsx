import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocation, locations } from "@/data/locations";
import LocationView, { locationTitle } from "@/components/pages/LocationView";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return locations.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loc = getLocation((await params).slug);
  return { title: loc ? locationTitle(loc, "te") : "పేజీ కనబడలేదు" };
}

export default async function TeluguLocationPage({ params }: Props) {
  const loc = getLocation((await params).slug);
  if (!loc) notFound();
  return <LocationView loc={loc} lang="te" />;
}
