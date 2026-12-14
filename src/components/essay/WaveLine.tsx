"use client";

// The reading line of a staged essay. Like the plain one it runs across
// the top of the screen as far as you have read, but it is a wave while
// you are moving and a particle when you stop: scroll and the line
// ripples, harder the faster you go; rest and it lies flat, with one
// square at its tip where you are.

import { useEffect, useRef } from "react";

export function WaveLine() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const article = cv?.closest("article");
    const body = article?.querySelector<HTMLElement>(".essay-body");
    const ctx = cv?.getContext("2d");
    if (!cv || !article || !body || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0,
      ink = "#8a4fd8",
      raf = 0,
      lastY = window.scrollY,
      lastT = performance.now(),
      energy = 0, // eased scroll speed, 0..1
      phase = 0;
    const H = 14;

    const readInk = () => {
      ink = getComputedStyle(article).getPropertyValue("--ink").trim() || ink;
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const progress = () => {
      const r = body.getBoundingClientRect();
      return Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.max(1, now - lastT);
      const y = window.scrollY;
      const speed = Math.abs(y - lastY) / dt; // px per ms
      lastY = y;
      lastT = now;
      const want = still ? 0 : Math.min(1, speed / 2.2);
      energy += (want - energy) * (want > energy ? 0.35 : 0.06);
      phase += dt * 0.012 * (0.4 + energy);
      const end = progress() * w;
      ctx.clearRect(0, 0, w, H);
      ctx.fillStyle = ink;
      // the line, drawn in 2px squares; its swing dies away toward the tip
      const amp = 5 * energy;
      for (let x = 0; x < end - 4; x += 3) {
        const fade = Math.min(1, (end - x) / 60);
        const yy = 3 + amp * fade * (0.5 + 0.5 * Math.sin(x * 0.07 - phase));
        ctx.globalAlpha = 0.55 + 0.45 * fade;
        ctx.fillRect(x, Math.round(yy), 2, 2);
      }
      // the particle at the tip
      ctx.globalAlpha = 1;
      if (end > 2) ctx.fillRect(Math.round(end - 3), 1, 6, 6);
      if (energy > 0.004) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    readInk();
    size();
    kick();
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
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="fixed top-0 left-0 z-50 pointer-events-none"
      style={{ width: "100vw", height: 14 }}
    />
  );
}
