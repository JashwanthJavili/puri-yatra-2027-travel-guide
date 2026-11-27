import type { Metadata } from "next";
import VolunteersView, { VOLUNTEERS_TITLE } from "@/components/pages/VolunteersView";

export const metadata: Metadata = { title: VOLUNTEERS_TITLE.te };

export default function Page() {
  return <VolunteersView lang="te" />;
}
