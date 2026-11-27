import type { Metadata } from "next";
import FaqView, { FAQ_TITLE } from "@/components/pages/FaqView";

export const metadata: Metadata = { title: FAQ_TITLE.te };

export default function Page() {
  return <FaqView lang="te" />;
}
