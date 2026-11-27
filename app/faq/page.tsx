import type { Metadata } from "next";
import FaqView, { FAQ_TITLE } from "@/components/pages/FaqView";

export const metadata: Metadata = { title: FAQ_TITLE.en };

export default function Page() {
  return <FaqView lang="en" />;
}
