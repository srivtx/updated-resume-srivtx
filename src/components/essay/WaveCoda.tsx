"use client";

// The end of a staged essay: the cover's wave mark, seven squares, which
// settles into a flat line once it comes into view, one square after
// another, and leaves only its middle square in ink.

import { useEffect, useRef } from "react";

const WAVE_Y = [3, 1, 1, 3, 5, 5, 3];

export function WaveCoda() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-flat");
          io.disconnect();
        }
      },
      { threshold: 1, rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className="essay-coda">
      {WAVE_Y.map((y, i) => (
        <span key={i} style={{ ["--x" as string]: i, ["--y" as string]: y - 3 }} className={i === 3 ? "is-mid" : undefined} />
      ))}
    </div>
  );
}
