import type { Metadata } from "next";
import { dict } from "@/lib/i18n";

const t = dict.te;

export const metadata: Metadata = {
  title: { default: `${t.siteTitle} – ${t.siteSubtitle}`, template: `%s | ${t.siteTitle}` },
  description: t.siteDescription,
  openGraph: {
    title: `${t.siteTitle} – ${t.siteSubtitle}`,
    description: t.ogDescription,
    type: "website",
    siteName: t.siteTitle,
    locale: "te_IN",
  },
};

export default function TeluguLayout({ children }: { children: React.ReactNode }) {
  return <div lang="te">{children}</div>;
}
