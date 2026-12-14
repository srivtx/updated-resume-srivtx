"use client";

// Dusk falls over a staged essay as you read it: a violet light rises from
// the bottom of the screen, faint at the first stanza and deepest by the
// signature, the way the evening comes on while you are not looking.

import { useEffect, useRef } from "react";

export function DuskFall() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const body = el?.closest("article")?.querySelector<HTMLElement>(".essay-body");
    if (!el || !body) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = body.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height + window.innerHeight * 0.4)));
      // slow at first, gathering toward the end
      el.style.opacity = String(p * p);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} aria-hidden className="essay-dusk" style={{ opacity: 0 }} />;
}
