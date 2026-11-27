"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const CURRENT = process.env.NEXT_PUBLIC_BUILD_ID;
const EVERY = 5 * 60 * 1000; // check every 5 minutes while the page is open
const SCROLL_KEY = "puri-restore-scroll";
const TRIED_KEY = "puri-reloaded-for"; // never reload twice for the same version (no loops)

/**
 * Keeps visitors on the latest version.
 *  - When someone opens the link or comes back to the tab, a newer version is loaded
 *    straight away (before they start reading), so they always land on the latest page.
 *  - If they are already reading/scrolling, it is never reloaded under them: the update
 *    is applied on the next page change, or while the tab is in the background.
 */
export default function UpdateChecker() {
  const pathname = usePathname();
  const updateReady = useRef(false);
  const checking = useRef(false);
  const firstPath = useRef(true);
  const interacted = useRef(false); // has the visitor started using the page since it was shown?

  const remember = () => {
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ path: location.pathname, y: scrollY }));
    } catch {}
  };

  const reloadNow = (version: string) => {
    try {
      if (sessionStorage.getItem(TRIED_KEY) === version) return false; // already tried – don't loop
      sessionStorage.setItem(TRIED_KEY, version);
    } catch {}
    remember();
    location.reload();
    return true;
  };

  const check = async () => {
    if (!CURRENT || CURRENT === "dev" || checking.current || updateReady.current) return;
    checking.current = true;
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const { version } = await res.json();
        if (version && version !== CURRENT) {
          // just opened / just came back, or in the background: load the latest version now
          if ((!interacted.current || document.visibilityState === "hidden") && reloadNow(version)) return;
          updateReady.current = true; // reading: apply on the next page change
        }
      }
    } catch {
      // offline – try again later
    } finally {
      checking.current = false;
    }
  };

  useEffect(() => {
    // after an update: return to the same scroll position
    try {
      const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "null");
      sessionStorage.removeItem(SCROLL_KEY);
      if (saved && saved.path === location.pathname) requestAnimationFrame(() => scrollTo(0, saved.y));
    } catch {}

    const markUsed = () => (interacted.current = true);
    const used = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    used.forEach((e) => window.addEventListener(e, markUsed, { passive: true }));

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (updateReady.current) {
          remember();
          location.reload();
        }
      } else {
        interacted.current = false; // coming back to the tab counts as opening the site again
        check();
      }
    };

    // page restored from the browser's back/forward cache (e.g. link opened in an existing tab)
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        interacted.current = false;
        check();
      }
    };

    // internal links: when an update is waiting, open the page fresh (looks like a normal click)
    const onClick = (e: MouseEvent) => {
      if (!updateReady.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.origin !== location.origin) return;
      e.preventDefault();
      location.assign(a.href);
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("click", onClick, true);
    const timer = window.setInterval(check, EVERY);
    check();
    return () => {
      used.forEach((e) => window.removeEventListener(e, markUsed));
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("click", onClick, true);
      window.clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // page changed without a link (e.g. "Find trains", Back): load this page fresh if an update is waiting
  useEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    if (updateReady.current) location.reload();
    else check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
