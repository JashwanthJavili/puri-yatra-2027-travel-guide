import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/noto-sans-telugu/telugu-400.css";
import "@fontsource/noto-sans-telugu/telugu-500.css";
import "@fontsource/noto-sans-telugu/telugu-600.css";
import "@fontsource/noto-sans-telugu/telugu-700.css";
import "@fontsource/noto-sans-telugu/telugu-800.css";
import Header from "@/components/Header";
import UpdateChecker from "@/components/UpdateChecker";
import { Footer } from "@/components/SiteFooter";
import { site } from "@/data/site";
import { TELUGU_ENABLED } from "@/lib/i18n";
import "./globals.css";
import "./components.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://puri-yatra-2027-travel-guide.web.app"),
  title: { default: `${site.title} – ${site.subtitle}`, template: `%s | ${site.title}` },
  openGraph: {
    title: `${site.title} – ${site.subtitle}`,
    description: "Trains to Puri from your city, where to board and get down, and volunteers to help you book.",
    type: "website",
    siteName: site.title,
  },
  ...(TELUGU_ENABLED ? { alternates: { languages: { en: "/", te: "/te/" } } } : {}),
  description:
    "Step-by-step train travel guide for devotees travelling to Puri: trains, stations, booking help and volunteer contacts.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1, // no pinch / auto zoom (requested)
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#fffaf3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <UpdateChecker />
      </body>
    </html>
  );
}
