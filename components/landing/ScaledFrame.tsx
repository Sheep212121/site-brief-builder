"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Lays content out at a real desktop width, then scales it to fit its column. */
export function ScaledFrame({ width = 1280, maxHeight, children }: { width?: number; maxHeight?: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ scale: 0.45, height: 360 });

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const scale = o.clientWidth / width;
      const h = i.offsetHeight * scale;
      setBox({ scale, height: maxHeight ? Math.min(h, maxHeight) : h });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [width, maxHeight]);

  return (
    <div ref={outer} className="relative w-full min-w-0 overflow-hidden" style={{ height: box.height }}>
      {/* Absolute so the 1280px layout never widens the column it sits in. */}
      <div ref={inner} style={{ width, transform: `scale(${box.scale})`, transformOrigin: "top left" }} className="pointer-events-none absolute left-0 top-0 select-none" aria-hidden>
        {children}
      </div>
    </div>
  );
}
