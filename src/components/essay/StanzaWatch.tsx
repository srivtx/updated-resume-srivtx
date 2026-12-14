"use client";

// Stanzas arrive the way they were written: as one comes into view its
// lines rise in one after another, and any stretched word ("itttt")
// breathes out once. Without script, or with reduced motion, the stanzas
// simply sit there, whole.

import { useEffect, useRef } from "react";

export function StanzaWatch() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const article = ref.current?.closest("article");
    if (!article || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stanzas = Array.from(article.querySelectorAll<HTMLElement>(".essay-verse"));
    if (!stanzas.length) return;
    stanzas.forEach((s) =>
      s.querySelectorAll<HTMLElement>(".essay-verse-line").forEach((l, i) => l.style.setProperty("--i", String(i))),
    );
    article.classList.add("verse-js");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-read");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.35 },
    );
    stanzas.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return <span ref={ref} hidden />;
}
