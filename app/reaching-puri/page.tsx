import type { Metadata } from "next";
import ReachingView, { REACHING_TITLE } from "@/components/pages/ReachingView";

export const metadata: Metadata = { title: REACHING_TITLE.en };

export default function Page() {
  return <ReachingView lang="en" />;
}
