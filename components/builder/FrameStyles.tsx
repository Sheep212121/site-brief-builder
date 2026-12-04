"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Keeps the Advanced editor's preview frame on the same stylesheets as the app. Puck copies the
 * page's styles into its frame once; when a stylesheet is swapped later (a reload of the styles
 * while the app is open), the frame lost it and every section fell apart. This copies any sheet
 * the frame is missing, whenever the app's head changes.
 */
export function FrameStyles({ children, document: frame }: { children: ReactNode; document?: Document }) {
  useEffect(() => {
    if (!frame) return;
    const sync = () => {
      const want = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href);
      const have = new Set([...frame.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href));
      for (const href of want) {
        if (have.has(href)) continue;
        const link = frame.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.bbSync = "";
        frame.head.appendChild(link);
      }
      // Drop copies of sheets the app no longer uses, so old rules cannot win over new ones.
      for (const l of frame.querySelectorAll<HTMLLinkElement>("link[data-bb-sync]")) if (!want.includes(l.href)) l.remove();
    };
    // Give Puck's own copy a moment first, then fill in only what is still missing.
    let t = 0;
    const later = () => {
      clearTimeout(t);
      t = window.setTimeout(sync, 400);
    };
    later();
    const mo = new MutationObserver(later);
    mo.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    return () => {
      clearTimeout(t);
      mo.disconnect();
    };
  }, [frame]);
  return <>{children}</>;
}
