"use client";

import { useEffect, useRef, useState } from "react";

// Alignment guides drawn over the site preview, like the rulers in a design tool: the content
// edges of every section, the padding above and below each one, and the gap between stacked
// items. Anything that does not line up with the rest is drawn in red.

const BLUE = "#0a84ff";
const RED = "#e5484d";

type Edge = { top: number; h: number; left: number; right: number; bad: boolean };
type Band = { top: number; h: number; left: number; w: number; label: number };
type Gap = { x: number; top: number; h: number; label: number; odd: boolean };
type Side = { top: number; left: number; right: number; width: number };
type Result = { k: number; edges: Edge[]; bands: Band[]; gaps: Gap[]; side: Side | null; sections: number; badSections: number; gapValues: number[] };

const empty: Result = { k: 1, edges: [], bands: [], gaps: [], side: null, sections: 0, badSections: 0, gapValues: [] };

const mode = (xs: number[]) => {
  const n = new Map<number, number>();
  xs.forEach((x) => n.set(x, (n.get(x) ?? 0) + 1));
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
};

function measure(root: HTMLElement): Result {
  const R = root.getBoundingClientRect();
  const k = R.width / (root.offsetWidth || 1) || 1;
  const box = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { left: (r.left - R.left) / k, top: (r.top - R.top) / k, right: (r.right - R.left) / k, bottom: (r.bottom - R.top) / k };
  };
  const win = root.ownerDocument.defaultView ?? window;
  const px = (v: string) => Math.round(parseFloat(v) || 0);

  const edges: Edge[] = [];
  const bands: Band[] = [];
  const cols = [...root.querySelectorAll<HTMLElement>("[data-col]")].filter((c) => c.offsetParent !== null);
  for (const col of cols) {
    const section = col.parentElement!;
    const s = box(section);
    const c = box(col);
    const cs = win.getComputedStyle(col);
    const left = Math.round(c.left + px(cs.paddingLeft));
    const right = Math.round(c.right - px(cs.paddingRight));
    edges.push({ top: s.top, h: s.bottom - s.top, left, right, bad: false });
    const ss = win.getComputedStyle(section);
    const pt = px(ss.paddingTop);
    const pb = px(ss.paddingBottom);
    if (pt > 0) bands.push({ top: s.top, h: pt, left: s.left, w: s.right - s.left, label: pt });
    if (pb > 0) bands.push({ top: s.bottom - pb, h: pb, left: s.left, w: s.right - s.left, label: pb });
  }
  const L = mode(edges.map((e) => e.left));
  const Rr = mode(edges.map((e) => e.right));
  edges.forEach((e) => (e.bad = Math.abs(e.left - (L ?? e.left)) > 1 || Math.abs(e.right - (Rr ?? e.right)) > 1));

  const gaps: Gap[] = [];
  for (const stack of root.querySelectorAll<HTMLElement>("[data-stack]")) {
    if (stack.offsetParent === null) continue;
    const st = box(stack);
    const kids = [...stack.children].filter((k) => (k as HTMLElement).offsetHeight > 0).map(box);
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1];
      const b = kids[i];
      const h = Math.round(b.top - a.bottom);
      if (h > 0) gaps.push({ x: st.left - 14, top: a.bottom, h, label: h, odd: false });
    }
  }
  const usual = mode(gaps.map((g) => g.label));
  gaps.forEach((g) => (g.odd = usual !== undefined && g.label !== usual));

  const first = edges[0];
  const side = first ? { top: first.top + 28, left: first.left, right: first.right, width: R.width / k } : null;
  return { k, edges, bands, gaps, side, sections: edges.length, badSections: edges.filter((e) => e.bad).length, gapValues: [...new Set(gaps.map((g) => g.label))].sort((a, b) => a - b) };
}

// The preview is often scaled down; labels and lines are sized back up so they stay readable.
const tag = (color: string, k: number) =>
  ({ background: color, color: "#fff", font: `600 ${11 / k}px/${15 / k}px ui-sans-serif, system-ui, sans-serif`, padding: `0 ${4 / k}px`, borderRadius: 3 / k, whiteSpace: "nowrap" }) as const;

export function Guides() {
  const ref = useRef<HTMLDivElement>(null);
  const [res, setRes] = useState<Result>(empty);

  useEffect(() => {
    const overlay = ref.current;
    const root = overlay?.parentElement;
    if (!overlay || !root) return;
    const win = root.ownerDocument.defaultView ?? window;
    let frame = 0;
    const run = () => {
      win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(() => setRes(measure(root)));
    };
    const ro = new win.ResizeObserver(run);
    ro.observe(root);
    const mo = new win.MutationObserver((list) => list.some((m) => !overlay.contains(m.target)) && run());
    mo.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    root.ownerDocument.fonts?.ready.then(run);
    win.addEventListener("load", run);
    run();
    return () => {
      ro.disconnect();
      mo.disconnect();
      win.cancelAnimationFrame(frame);
      win.removeEventListener("load", run);
    };
  }, []);

  const ok = res.badSections === 0;
  const lw = Math.max(1, 1 / res.k);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-[60] overflow-hidden">
      {res.bands.map((b, i) => (
        <div key={`b${i}`} style={{ position: "absolute", top: b.top, left: b.left, width: b.w, height: b.h, background: `${BLUE}14` }}>
          <span style={{ ...tag(BLUE, res.k), position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)" }}>{b.label}</span>
        </div>
      ))}
      {res.edges.map((e, i) => (
        <div key={`e${i}`}>
          <div style={{ position: "absolute", top: e.top, height: e.h, left: e.left, borderLeft: `${lw}px dashed ${e.bad ? RED : BLUE}` }} />
          <div style={{ position: "absolute", top: e.top, height: e.h, left: e.right, borderLeft: `${lw}px dashed ${e.bad ? RED : BLUE}` }} />
          {e.bad ? <span style={{ ...tag(RED, res.k), position: "absolute", top: e.top + 6, left: e.left + 6 }}>Not lined up with the other sections</span> : null}
        </div>
      ))}
      {res.side ? (
        <>
          <div style={{ position: "absolute", top: res.side.top, left: 0, width: res.side.left, borderTop: `${lw}px solid ${BLUE}` }} />
          <span style={{ ...tag(BLUE, res.k), position: "absolute", top: res.side.top - 7, left: res.side.left / 2, transform: "translateX(-50%)" }}>{Math.round(res.side.left)}</span>
          <div style={{ position: "absolute", top: res.side.top, left: res.side.right, width: res.side.width - res.side.right, borderTop: `${lw}px solid ${BLUE}` }} />
          <span style={{ ...tag(BLUE, res.k), position: "absolute", top: res.side.top - 7, left: (res.side.right + res.side.width) / 2, transform: "translateX(-50%)" }}>{Math.round(res.side.width - res.side.right)}</span>
        </>
      ) : null}
      {res.gaps.map((g, i) => (
        <div key={`g${i}`} style={{ position: "absolute", top: g.top, left: g.x - 10 / res.k + 10, height: g.h, borderLeft: `${lw}px solid ${g.odd ? RED : BLUE}` }}>
          <div style={{ position: "absolute", top: 0, left: -3 / res.k, width: 7 / res.k, borderTop: `${lw}px solid ${g.odd ? RED : BLUE}` }} />
          <div style={{ position: "absolute", bottom: 0, left: -3 / res.k, width: 7 / res.k, borderTop: `${lw}px solid ${g.odd ? RED : BLUE}` }} />
          <span style={{ ...tag(g.odd ? RED : BLUE, res.k), position: "absolute", top: "50%", right: 6, transform: "translateY(-50%)" }}>{g.label}</span>
        </div>
      ))}
      <div style={{ position: "absolute", top: 8, right: 8, ...tag(ok ? BLUE : RED, res.k), font: `600 ${12 / res.k}px/${18 / res.k}px ui-sans-serif, system-ui, sans-serif`, padding: `${3 / res.k}px ${8 / res.k}px`, borderRadius: 6 / res.k }}>
        {ok ? `Edges line up in all ${res.sections} sections` : `${res.badSections} of ${res.sections} sections are off the edges`}
        {res.gapValues.length ? ` · gaps ${res.gapValues.join(", ")}px` : ""}
      </div>
    </div>
  );
}
