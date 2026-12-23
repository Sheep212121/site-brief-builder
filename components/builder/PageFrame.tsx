"use client";

import { Render } from "@puckeditor/core";
import { useEffect, useRef, useState } from "react";
// Keep this first: the store, the templates and puck-config import each other, and a page that reaches
// puck-config before the store (the home page does) crashes on load.
import "@/lib/store";
import { BriefOverride, GuidesAllowed, config } from "@/lib/puck-config";
import type { Brief } from "@/lib/brief";
import type { SitePage } from "@/lib/store";

/** Renders a page at its real width, scaled down to fit the column. */
/** `animated`: shrink with CSS zoom instead of a transform, so scroll animations see where
 *  sections really are on screen (a transform hides that, and lower sections never appear). */
export function PageFrame({ page, width, frameRef, brief, guides = false, animated = false }: { page: SitePage; width: number; frameRef?: (el: HTMLDivElement | null) => void; brief?: Brief; guides?: boolean; animated?: boolean }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  // 0 until measured, so the page never flashes at full size first.
  const [scale, setScale] = useState(0);
  const [height, setHeight] = useState(800);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      const s = Math.min(1, o.clientWidth / width);
      setScale(s);
      setHeight(i.offsetHeight * s);
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [width]);

  return (
    // overflow: clip (not hidden) so this box is not a scroll container: the scroll animations
    // must follow the box the client actually scrolls, or lower sections never appear.
    <div ref={outer} className="w-full overflow-clip" style={{ height }}>
      <div style={animated ? { width, zoom: scale || 1, visibility: scale ? undefined : "hidden" } : { width, transform: `scale(${scale})`, transformOrigin: "top left" }} className={width < 600 ? "mx-auto" : ""}>
        <div
          ref={(el) => {
            inner.current = el;
            frameRef?.(el);
          }}
          data-page-frame
          // A "full screen" section is one device screen tall: a laptop, an upright tablet or a phone.
          style={{ width, ["--vh" as string]: `${width >= 1000 ? 800 : width >= 700 ? 1024 : 760}px` }}
        >
          <GuidesAllowed.Provider value={guides}>
            <BriefOverride.Provider value={brief ?? null}>
              <Render config={config} data={page.data} />
            </BriefOverride.Provider>
          </GuidesAllowed.Provider>
        </div>
      </div>
    </div>
  );
}
