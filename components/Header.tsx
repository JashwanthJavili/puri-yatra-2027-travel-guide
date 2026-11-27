"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Menu, X } from "lucide-react";
import LangMenu, { langNav, preferredLang } from "./LangMenu";
import { barePath, dict, langOf, lp, switchPath, TELUGU_ENABLED } from "@/lib/i18n";

const NAV = [
  { href: "/#locations", match: "/location", key: "findTrains" },
  { href: "/booking-guide/", match: "/booking-guide", key: "booking" },
  { href: "/reaching-puri/", match: "/reaching-puri", key: "reaching" },
  { href: "/#return", match: "/return", key: "returns" },
  { href: "/volunteers/", match: "/volunteers", key: "volunteers" },
  { href: "/faq/", match: "/faq", key: "faq" },
] as const;


export default function Header() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const lang = langOf(pathname);
  const t = dict[lang];
  const bare = barePath(pathname);
  const isHome = bare === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  // how many in-site pages are behind the current one (so Back returns to the previous page, not Home)
  const depth = useRef(0);
  const popped = useRef(false);
  const firstPath = useRef(true);
  const toTopAfterBack = useRef(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onPop = () => (popped.current = true);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // close menu on navigation + track in-site history depth
  useEffect(() => {
    setOpen(false);
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    if (langNav.replacing) {
      // language switch on the same page: not a new step in history
      langNav.replacing = false;
    } else if (popped.current) {
      depth.current = Math.max(0, depth.current - 1);
      popped.current = false;
      // Back / Forward: show that page in the language the visitor is using now
      const want = TELUGU_ENABLED ? preferredLang() : null;
      if (want && want !== langOf(pathname)) {
        langNav.replacing = true;
        router.replace(switchPath(pathname, want), { scroll: false });
      }
    } else {
      depth.current += 1;
    }
    // Back arrow: open the previous page at the top (override restored scroll position)
    if (toTopAfterBack.current) {
      toTopAfterBack.current = false;
      const top = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      top();
      requestAnimationFrame(() => requestAnimationFrame(top));
      setTimeout(top, 60);
    }
  }, [pathname]);

  const goBack = () => {
    toTopAfterBack.current = true;
    if (depth.current > 0) router.back();
    else router.push(lp(lang, "/"));
  };

  // a visitor who chose Telugu before and opens the English home page gets the Telugu home page
  useEffect(() => {
    try {
      if (TELUGU_ENABLED && pathname === "/" && preferredLang() === "te") {
        langNav.replacing = true;
        router.replace("/te/");
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // close on Escape / outside tap
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !toggleRef.current?.contains(t)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const isActive = (m: string) => bare.startsWith(m);
  const solid = scrolled || !isHome;

  // "Find Trains" / "Return Trains" open the city popup (directly when already on the home page)
  const onNavClick = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    if ((href === "/#locations" || href === "/#return") && isHome) {
      e.preventDefault();
      window.dispatchEvent(new Event(href === "/#return" ? "open-return" : "open-locations"));
    }
  };

  return (
    <>
    <a href="#main" className="skip-link">
      {t.skip}
    </a>
    <header className={`site-header${solid ? " is-solid" : ""}`} lang={lang}>
      <div className="container header-inner">
        <div className="header-left">
          {!isHome && (
            <button
              type="button"
              className="hdr-back"
              aria-label={t.back}
              onClick={goBack}
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <Link href={lp(lang, "/")} className="wordmark">
            {t.siteTitle}
          </Link>
        </div>

        <nav className="nav-desktop" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={lp(lang, n.href)}
              className={isActive(n.match) ? "active" : undefined}
              onClick={onNavClick(n.href)}
            >
              {t.nav[n.key]}
            </Link>
          ))}
        </nav>

        {TELUGU_ENABLED && <LangMenu lang={lang} pathname={pathname} />}

        <div className="nav-mobile-wrap">
          <button
            ref={toggleRef}
            className={`nav-toggle${open ? " open" : ""}`}
            aria-label={open ? t.closeMenu : t.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div id="mobile-menu" ref={menuRef} className={`nav-pop${open ? " open" : ""}`} aria-hidden={!open}>
            <nav aria-label="Mobile">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={lp(lang, n.href)}
                  className={isActive(n.match) ? "active" : undefined}
                  onClick={onNavClick(n.href)}
                  tabIndex={open ? 0 : -1}
                >
                  {t.nav[n.key]}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
    </>
  );
}
