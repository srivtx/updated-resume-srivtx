"use client";

// Pull quotes in a staged essay light up one word at a time as you scroll
// through them, the newest word in the essay's ink. Scroll back and they
// dim again. Without script, or with reduced motion, they are simply there.

import { useEffect, useRef } from "react";

export function PullScrub() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const article = ref.current?.closest("article");
    if (!article || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pulls = Array.from(article.querySelectorAll<HTMLElement>(".essay-pull")).map((el) => ({
      el,
      words: Array.from(el.querySelectorAll<HTMLElement>(".pw")),
      lit: -1,
    }));
    if (!pulls.length) return;
    article.classList.add("stage-js");
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const p of pulls) {
        const r = p.el.getBoundingClientRect();
        // from its top reaching 85% of the screen to its bottom reaching 45%
        const t = (vh * 0.85 - r.top) / (r.height + vh * 0.4);
        const n = Math.round(Math.min(1, Math.max(0, t)) * p.words.length);
        if (n === p.lit) continue;
        p.lit = n;
        p.words.forEach((w, i) => {
          w.classList.toggle("is-lit", i < n);
          w.classList.toggle("is-head", i === n - 1 && n < p.words.length);
        });
      }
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

  return <span ref={ref} hidden />;
}
