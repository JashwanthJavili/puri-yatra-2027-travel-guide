"use client";

import { useEffect, useState, type RefObject } from "react";

const THUMB = 28; // px – fixed, short scroll indicator
const PAD = 6;

/**
 * A small custom scroll indicator for dropdown lists (the native scrollbar thumb
 * becomes a long bar on phones). Returns the indicator's top position (relative to the
 * list's positioned parent), or null when the list doesn't need scrolling.
 */
export function useMiniScrollbar(listRef: RefObject<HTMLElement | null>, open: boolean, items?: number) {
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!open || !list) {
      setTop(null);
      return;
    }
    const update = () => {
      const max = list.scrollHeight - list.clientHeight;
      if (max <= 1) return setTop(null);
      const track = list.clientHeight - PAD * 2 - THUMB;
      setTop(list.offsetTop + PAD + (list.scrollTop / max) * track);
    };
    update();
    const later = window.setTimeout(update, 400); // after the open animation / height fit
    list.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.clearTimeout(later);
      list.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [listRef, open, items]);

  return top;
}
