"use client";

// The head of a staged essay: a field of the cover's square pixels with a
// wave packet travelling through it, drawn in column by column. As you
// scroll down into the essay the wave loses its spread and collapses to a
// single square, the particle. A tap flips it between the two. With
// reduced motion it is one still frame of the wave.

import { useEffect, useRef } from "react";

export function WaveHero() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const article = cv?.closest("article");
    const ctx = cv?.getContext("2d");
    if (!cv || !article || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0,
      h = 0,
      cell = 12,
      cols = 0,
      rows = 0,
      ink = "#8a4fd8",
      raf = 0,
      visible = true,
      tapped = false,
      collapse = 0; // eased toward the target each frame
    const start = performance.now();

    const readInk = () => {
      ink = getComputedStyle(article).getPropertyValue("--ink").trim() || ink;
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = w < 520 ? 10 : 13;
      cols = Math.floor(w / cell);
      rows = Math.floor(h / cell);
    };

    const target = () => {
      // 0 at the top of the page, 1 by the time the field has scrolled
      // most of the way up, so the collapse happens while you can see it
      const r = cv.getBoundingClientRect();
      const y = window.scrollY;
      const s = Math.min(1, Math.max(0, y / (r.top + y + r.height * 0.55)));
      return tapped ? 1 - s : s;
    };

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      collapse += (target() - collapse) * (still ? 1 : 0.08);
      const spread = 1 - collapse;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ink;
      const gap = cell < 12 ? 2 : 3;
      const mid = (rows - 1) / 2;
      const amp = (rows / 2 - 1.2) * spread;
      // the packet's width: wide as a wave, one column as a particle
      const sigma = Math.max(0.6, cols * 0.22 * spread);
      const centre = (cols - 1) / 2;
      // columns arrive left to right, as if drawn
      const drawn = still ? cols : Math.min(cols, ((now - start) / 1300) * cols);
      for (let c = 0; c < drawn; c++) {
        const env = Math.exp(-((c - centre) ** 2) / (2 * sigma * sigma));
        const y = mid + amp * env * Math.sin(c * 0.42 - (still ? 0 : t * 1.6));
        for (let r = 0; r < rows; r++) {
          const d = Math.abs(r - y);
          let a = d < 0.6 ? 1 : d < 1.6 ? 0.32 : 0;
          a *= Math.min(1, env * 1.6 + (c === Math.round(centre) ? 1 : 0));
          // the faint paper of every other square
          const base = 0.07;
          ctx.globalAlpha = Math.max(base, a);
          if (ctx.globalAlpha === base) ctx.globalAlpha = (r + c) % 2 ? base : base * 0.5;
          ctx.fillRect(c * cell, r * cell, cell - gap, cell - gap);
        }
      }
      ctx.globalAlpha = 1;
      raf = visible && !still ? requestAnimationFrame(draw) : 0;
    };

    readInk();
    size();
    raf = requestAnimationFrame(draw);

    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(cv);
    // the ink switch and the dark toggle both change --ink
    const mo = new MutationObserver(() => {
      readInk();
      kick();
    });
    mo.observe(article, { attributes: true, attributeFilter: ["data-ink"] });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const onResize = () => {
      size();
      kick();
    };
    const onScroll = () => kick();
    const onTap = () => {
      tapped = !tapped;
      kick();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    cv.addEventListener("click", onTap);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      cv.removeEventListener("click", onTap);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="essay-wave" />;
}
