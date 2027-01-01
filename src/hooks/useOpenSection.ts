"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A section opened inside a page, kept in the address as ?open=…
 * Opening starts at the top, and the browser's Back button returns to the list where you left it.
 */
export function useOpenSection() {
  const [open, setOpen] = useState<string | null>(null);
  const listScroll = useRef(0);

  useEffect(() => {
    const read = () => setOpen(new URLSearchParams(window.location.search).get("open"));
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: open ? 0 : listScroll.current, behavior: "instant" });
  }, [open]);

  const show = (id: string) => {
    listScroll.current = window.scrollY;
    window.history.pushState(null, "", `?open=${id}`);
    setOpen(id);
  };
  const close = () => {
    window.history.pushState(null, "", window.location.pathname);
    setOpen(null);
  };
  return { open, show, close };
}
