"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUp, ArrowDown, CopySimple, Trash, MagnifyingGlass, DotsSixVertical, PencilSimple, ImageSquare, FrameCorners, CaretDoubleUp, CaretDoubleDown } from "@phosphor-icons/react";
import { sectionMeta, type SectionMeta } from "@/lib/sections-meta";
import { defaultFreeBox, elementKinds, kindMeta, type El, type ElKind } from "@/components/sections/elements";
import { Thumb } from "@/components/editor/fields";
import { cx } from "@/components/ui";

// The Figma and Canva layer over the live preview: hover to see what is what, click to edit it
// in the panel beside, and drag sections or single elements in from the bar on the left.

type Block = { type: string; props: Record<string, unknown> & { id: string } };
export type Box = { top: number; left: number; width: number; height: number };

/** What is being dragged: a new section or element from the bar, a section, or a free element already on the page. */
export type DragItem =
  | { kind: "section"; type: string }
  | { kind: "element"; el: ElKind }
  | { kind: "move"; from: number; label: string }
  | { kind: "move-el"; fromSectionId: string; fromIndex: number; elId: string; label: string };

/** Where a drop lands: between two sections, or inside a "Your own block" section (with optional X/Y on Free canvas). */
export type DropTarget = { kind: "gap"; index: number } | { kind: "into"; sectionId: string; index: number; x?: number; y?: number };

/** Finds the element that holds one child per section inside the rendered page. */
export function sectionNodes(frame: Element, count: number): Element[] {
  if (count === 1) {
    const single = frame.querySelector("section, header, footer");
    return single ? [single] : [];
  }
  const queue: Element[] = [frame];
  while (queue.length) {
    const el = queue.shift()!;
    if (el.children.length === count && count > 1) return [...el.children];
    queue.push(...el.children);
  }
  return [];
}

/** A section limited to some screens sits in a display: contents wrapper, which has no box. */
const boxOf = (n: Element) => {
  let el = n;
  while (el.getBoundingClientRect().height === 0 && el.firstElementChild) el = el.firstElementChild;
  return el;
};

const elLabel = (k: string) => kindMeta(k).label;

// ---------------------------------------------------------------------------------------------
// One drag system for mouse, pen and touch. Pointer events, not HTML drag and drop, because the
// browser's own drag does not run on touch screens. A mouse starts dragging after a small move;
// a finger holds still for a moment first, so a quick swipe still scrolls the bar.

type DragPhase = "move" | "drop" | "cancel";
type DragListener = (item: DragItem, x: number, y: number, phase: DragPhase) => void;
const dragListeners = new Set<DragListener>();
const HOLD_MS = 250;

function ghostLabel(item: DragItem) {
  if (item.kind === "move" || item.kind === "move-el") return item.label;
  if (item.kind === "element") return elLabel(item.el);
  return sectionMeta[item.type]?.label ?? item.type;
}

/**
 * Starts watching a press on a tile or handle. `immediate` skips the hold on touch, for handles
 * that already block scrolling with touch-action: none.
 */
export function startDrag(e: React.PointerEvent, item: DragItem, immediate = false) {
  if (e.button !== 0) return;
  const x0 = e.clientX;
  const y0 = e.clientY;
  const touchy = e.pointerType !== "mouse" && !immediate;
  const id = e.pointerId;
  let armed = false;
  let ghost: HTMLDivElement | null = null;
  let timer = 0;
  let last = { x: x0, y: y0 };

  const arm = () => {
    armed = true;
    ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden", "true");
    ghost.className = "pointer-events-none fixed left-0 top-0 z-[9999] whitespace-nowrap rounded-full bg-[var(--accent)] px-3 py-1.5 text-[12px] font-medium text-white shadow-[0_10px_28px_-10px_rgba(0,0,0,0.55)]";
    ghost.textContent = ghostLabel(item);
    document.body.appendChild(ghost);
    document.documentElement.style.cursor = "grabbing";
    document.documentElement.style.userSelect = "none";
    if (touchy && navigator.vibrate) navigator.vibrate(8);
    place(last.x, last.y);
  };
  const place = (x: number, y: number) => {
    last = { x, y };
    if (!ghost) return;
    ghost.style.transform = `translate(${x + 12}px, ${y - (e.pointerType === "mouse" ? 10 : 44)}px)`;
    dragListeners.forEach((l) => l(item, x, y, "move"));
  };
  const done = (phase: DragPhase) => {
    clearTimeout(timer);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onCancel);
    window.removeEventListener("touchmove", blockScroll);
    window.removeEventListener("contextmenu", blockMenu);
    window.removeEventListener("keydown", onKey);
    if (!armed) return;
    ghost?.remove();
    document.documentElement.style.cursor = "";
    document.documentElement.style.userSelect = "";
    dragListeners.forEach((l) => l(item, last.x, last.y, phase));
    // The press that ended a drag is not also a click on the tile.
    const eat = (ev: Event) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    window.addEventListener("click", eat, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", eat, { capture: true }), 0);
  };
  const onMove = (ev: PointerEvent) => {
    if (ev.pointerId !== id) return;
    const far = Math.hypot(ev.clientX - x0, ev.clientY - y0);
    if (!armed) {
      if (touchy) {
        // Moving before the hold ends means the finger wants to scroll the bar.
        if (far > 8) done("cancel");
        return;
      }
      if (far < 4) return;
      arm();
    }
    place(ev.clientX, ev.clientY);
  };
  const onUp = (ev: PointerEvent) => ev.pointerId === id && done("drop");
  const onCancel = (ev: PointerEvent) => ev.pointerId === id && done("cancel");
  const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && done("cancel");
  const blockScroll = (ev: TouchEvent) => armed && ev.cancelable && ev.preventDefault();
  const blockMenu = (ev: Event) => ev.preventDefault();

  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onCancel);
  window.addEventListener("touchmove", blockScroll, { passive: false });
  window.addEventListener("contextmenu", blockMenu);
  window.addEventListener("keydown", onKey);
  if (touchy) timer = window.setTimeout(arm, HOLD_MS);
  else if (immediate && e.pointerType !== "mouse") arm();
}

// ---------------------------------------------------------------------------------------------
// The bar of things to drag in.

export function AddRail({ onAddSection, onAddElement, onAddFreeCanvas }: { onAddSection: (type: string) => void; onAddElement: (kind: ElKind) => void; onAddFreeCanvas?: () => void }) {
  const [tab, setTab] = useState<"elements" | "sections">("elements");
  const [query, setQuery] = useState("");
  const start = (item: DragItem) => (e: React.PointerEvent) => startDrag(e, item);
  const q = query.trim().toLowerCase();
  const sections = (Object.entries(sectionMeta) as [string, SectionMeta][]).filter(([, m]) => !q || `${m.label} ${m.purpose}`.toLowerCase().includes(q));

  return (
    <aside aria-label="Add to the page" className="hidden w-[84px] shrink-0 flex-col border-r border-line bg-canvas lg:flex xl:w-[188px]">
      <div role="tablist" aria-label="Add" className="m-2 mb-0 grid grid-cols-1 rounded-lg xl:grid-cols-2 bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] p-0.5">
        {(["elements", "sections"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cx("h-7 rounded-md text-[12px] capitalize transition-colors", tab === t ? "bg-panel font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line" : "text-muted hover:text-ink")}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="hidden px-3 pb-2 pt-2.5 text-[11.5px] leading-snug text-muted xl:block">Drag onto the page, or click to add. On a touch screen, hold a tile, then drag.</p>
      <div className="h-2 xl:hidden" />
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {tab === "elements" ? (
          <div className="flex flex-col gap-2">
            {onAddFreeCanvas ? (
              <button
                type="button"
                onClick={onAddFreeCanvas}
                title="Add a Canva/Figma-style free canvas where you can drag and resize elements anywhere"
                className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-accent/60 bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))] px-2 py-2 text-[11.5px] font-semibold text-accent transition-colors hover:bg-[color-mix(in_srgb,var(--accent)_12%,var(--app-panel))] active:scale-[0.98]"
              >
                <FrameCorners size={16} />
                <span className="hidden xl:inline">New free canvas</span>
                <span className="xl:hidden">Canvas</span>
              </button>
            ) : null}
            <div className="grid grid-cols-1 gap-1.5 xl:grid-cols-2">
              {elementKinds.map((k) => (
                <button
                  key={k.kind}
                  type="button"
                  onPointerDown={start({ kind: "element", el: k.kind })}
                  onClick={() => onAddElement(k.kind)}
                  title={`${k.label}: ${k.hint}`}
                  className="group flex cursor-grab select-none flex-col items-center gap-1 rounded-xl border border-line bg-panel px-1 py-2.5 text-[11px] font-medium [-webkit-touch-callout:none] xl:text-[11.5px] text-ink transition-[border-color,transform,color] duration-150 hover:border-accent hover:text-accent active:scale-[0.97] active:cursor-grabbing"
                >
                  <k.Icon size={20} />
                  {k.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label className="relative hidden xl:block">
              <span className="sr-only">Search sections</span>
              <MagnifyingGlass size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="h-8 w-full rounded-lg border border-line bg-panel pl-7 pr-2 text-[12px] text-ink outline-none placeholder:text-muted focus:border-accent" />
            </label>
            {sections.map(([type, m]) => (
              <button
                key={type}
                type="button"
                onPointerDown={start({ kind: "section", type })}
                onClick={() => onAddSection(type)}
                title={`${m.label}: ${m.purpose}`}
                aria-label={`Add ${m.label}`}
                className="group flex cursor-grab select-none flex-col items-stretch gap-1 [-webkit-touch-callout:none] xl:flex-row xl:items-center xl:gap-2 rounded-lg border border-line bg-panel p-1.5 text-left transition-[border-color,transform] duration-150 hover:border-accent active:scale-[0.98] active:cursor-grabbing"
              >
                <Thumb rects={m.variants[0].thumb} className="w-full shrink-0 ring-1 ring-line xl:!w-12" />
                <span className="min-w-0 flex-1 truncate text-center text-[10.5px] font-medium xl:text-left xl:text-[12px] text-ink group-hover:text-accent">{m.label}</span>
                <DotsSixVertical size={13} className="hidden shrink-0 text-muted opacity-0 xl:block transition-opacity group-hover:opacity-100" />
              </button>
            ))}
            {!sections.length ? <p className="py-3 text-center text-[12px] text-muted">No match.</p> : null}
          </div>
        )}
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------------------------------------
// The layer over the preview.

type Hit = { box: Box; label: string; freeAbs?: boolean };
type Indicator = { box: Box; label: string };
type SnapGuide = { xLine?: number; yLine?: number; holder: Box };
type ResizeDir = "move" | "nw" | "ne" | "sw" | "se" | "e" | "w" | "s";

export function CanvasLayer({
  scroller,
  blocks,
  selected,
  selectedEl,
  onPick,
  onDrop,
  onMove,
  onDuplicate,
  onRemove,
  onInlineOpen,
  onMoveEl,
  onDuplicateEl,
  onRemoveEl,
  onQuickImage,
  canQuickImage,
  onFreeTransform,
  onLayerEl,
  onConvertToFree,
}: {
  scroller: RefObject<HTMLDivElement | null>;
  blocks: Block[];
  selected: string | null;
  selectedEl: string | null;
  /** A click in the page: the section, the free element if any, and the words clicked. */
  onPick: (sectionId: string, elId: string | null, text: string, opts?: { isImage?: boolean }) => void;
  onDrop: (item: DragItem, at: DropTarget) => void;
  onMove: (i: number, d: -1 | 1) => void;
  onDuplicate: (i: number) => void;
  onRemove: (i: number) => void;
  onInlineOpen?: (sectionId: string, elId: string | null, text: string, anchor: Box) => void;
  onMoveEl?: (sectionId: string, elIndex: number, d: -1 | 1) => void;
  onDuplicateEl?: (sectionId: string, elIndex: number) => void;
  onRemoveEl?: (sectionId: string, elIndex: number) => void;
  onQuickImage?: (sectionId: string, elId: string | null) => void;
  canQuickImage?: (block: Block) => boolean;
  onFreeTransform?: (sectionId: string, elId: string, patch: Partial<El>) => void;
  onLayerEl?: (sectionId: string, elId: string, dir: 1 | -1) => void;
  onConvertToFree?: (sectionId: string) => void;
}) {
  const [hover, setHover] = useState<Hit | null>(null);
  const [sel, setSel] = useState<Hit | null>(null);
  const [drop, setDrop] = useState<Indicator | null>(null);
  const [snap, setSnap] = useState<SnapGuide | null>(null);
  const [badge, setBadge] = useState<string | null>(null);
  const target = useRef<DropTarget | null>(null);
  const latest = useRef(blocks);
  useEffect(() => {
    latest.current = blocks;
  });

  const cb = useRef({ onPick, onDrop, onInlineOpen, onFreeTransform });
  useEffect(() => {
    cb.current = { onPick, onDrop, onInlineOpen, onFreeTransform };
  });

  /** A box in the scroller's own content coordinates, so it scrolls with the page. */
  const toBox = (r: DOMRect): Box => {
    const s = scroller.current!;
    const o = s.getBoundingClientRect();
    return { top: r.top - o.top + s.scrollTop, left: r.left - o.left + s.scrollLeft, width: r.width, height: r.height };
  };
  const nodes = () => {
    const frame = scroller.current?.querySelector("[data-page-frame]");
    return frame ? sectionNodes(frame, latest.current.length) : [];
  };
  /** The section and the free element under a point in the page. */
  const hitAt = (t: Element | null) => {
    if (!t) return null;
    const list = nodes();
    const i = list.findIndex((n) => n.contains(t));
    if (i < 0) return null;
    const el = t.closest<HTMLElement>("[data-el]");
    return { i, node: boxOf(list[i]), el: el && list[i].contains(el) ? el : null };
  };
  const helpers = useRef({ toBox, nodes, hitAt });
  useEffect(() => {
    helpers.current = { toBox, nodes, hitAt };
  });

  // Keep the selected outline on its section while the page re-lays itself out.
  useEffect(() => {
    const s = scroller.current;
    const frame = s?.querySelector("[data-page-frame]");
    const measure = () => {
      const { nodes, toBox } = helpers.current;
      if (!s || !selected) return setSel(null);
      const list = nodes();
      const i = latest.current.findIndex((b) => b.props.id === selected);
      if (i < 0 || !list[i]) return setSel(null);
      const elNode = selectedEl ? list[i].querySelector(`[data-el="${selectedEl}"]`) : null;
      const node = elNode ?? boxOf(list[i]);
      const r = node.getBoundingClientRect();
      if (!r.height) return setSel(null);
      const b = latest.current[i];
      const elItem = elNode ? ((b.props.items as El[] | undefined) ?? []).find((x) => x.id === selectedEl) : undefined;
      const freeAbs = !!(elNode && b.props.variant === "free" && getComputedStyle(elNode).position === "absolute");
      setSel({ box: toBox(r), label: elItem ? elLabel(elItem.kind) : `${i + 1} · ${sectionMeta[b.type]?.label ?? b.type}`, freeAbs });
    };
    const raf = requestAnimationFrame(measure);
    if (!s || !frame) return () => cancelAnimationFrame(raf);
    const ro = new ResizeObserver(() => measure());
    ro.observe(frame);
    ro.observe(s);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [scroller, selected, selectedEl, blocks]);

  // Pointer and drag events on the preview.
  useEffect(() => {
    const s = scroller.current;
    if (!s) return;
    let raf = 0;
    const hitAt = (t: Element | null) => helpers.current.hitAt(t);
    const nodes = () => helpers.current.nodes();
    const toBox = (r: DOMRect) => helpers.current.toBox(r);
    const inUi = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-canvas-ui]");

    const move = (e: PointerEvent) => {
      if (inUi(e.target)) return;
      cancelAnimationFrame(raf);
      const t = e.target as Element;
      raf = requestAnimationFrame(() => {
        const h = hitAt(t);
        if (!h) return setHover(null);
        const b = latest.current[h.i];
        const item = h.el ? ((b.props.items as El[] | undefined) ?? []).find((x) => x.id === h.el!.dataset.el) : undefined;
        setHover({ box: toBox((h.el ?? h.node).getBoundingClientRect()), label: item ? elLabel(item.kind) : sectionMeta[b.type]?.label ?? b.type });
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      setHover(null);
    };
    const click = (e: MouseEvent) => {
      if (inUi(e.target)) return;
      const t = e.target as Element;
      const h = hitAt(t);
      // The preview is a picture of the site: its links and buttons do nothing here.
      if (t.closest("a, button, summary, label")) e.preventDefault();
      if (!h) return;
      const words = (t.closest("h1,h2,h3,h4,h5,h6,p,li,blockquote,a,button,span,label,figcaption,dt,dd") ?? t).textContent?.trim() ?? "";
      cb.current.onPick(latest.current[h.i].props.id, h.el?.dataset.el ?? null, words, { isImage: !!t.closest("img") });
    };
    const dblclick = (e: MouseEvent) => {
      if (inUi(e.target)) return;
      const t = e.target as Element;
      const h = hitAt(t);
      if (!h || t.closest("img, video, svg")) return;
      const textNode = t.closest("h1,h2,h3,h4,h5,h6,p,li,blockquote,a,button,span,label,figcaption,dt,dd") ?? t;
      const words = textNode.textContent?.trim() ?? "";
      const anchor = toBox((h.el ?? textNode ?? h.node).getBoundingClientRect());
      cb.current.onInlineOpen?.(latest.current[h.i].props.id, h.el?.dataset.el ?? null, words, anchor);
    };

    // Dropping: inside a free-element block when the pointer is over one, else between sections.
    const aim = (item: DragItem, x: number, y: number) => {
      const blocksNow = latest.current;
      const list = nodes();
      const sr = s.getBoundingClientRect();
      if (x < sr.left || x > sr.right || y < sr.top || y > sr.bottom) return clear();
      const t = document.elementFromPoint(x, y);
      if ((item.kind === "element" || item.kind === "move-el") && t) {
        const holder = t.closest<HTMLElement>("[data-elements]");
        const i = holder ? list.findIndex((n) => n.contains(holder)) : -1;
        if (holder && i >= 0) {
          const kids = [...holder.querySelectorAll<HTMLElement>(":scope > [data-el]")];
          const hr = holder.getBoundingClientRect();
          const secId = blocksNow[i].props.id;
          if (holder.dataset.elements === "free" && hr.width > 0 && hr.height > 0) {
            const px = Math.round(Math.max(0, Math.min(82, ((x - hr.left) / hr.width) * 100)) * 10) / 10;
            const py = Math.round(Math.max(0, Math.min(85, ((y - hr.top) / hr.height) * 100)) * 10) / 10;
            target.current = { kind: "into", sectionId: secId, index: kids.length, x: px, y: py };
            const lbl = item.kind === "move-el" ? `Move ${item.label} (${Math.round(px)}%, ${Math.round(py)}%)` : `Drop ${item.kind === "element" ? elLabel(item.el) : "here"} (${Math.round(px)}%, ${Math.round(py)}%)`;
            setDrop({ box: toBox(new DOMRect(x - 6, y - 6, 12, 12)), label: lbl });
            return;
          }
          const cs = getComputedStyle(holder);
          const multi = cs.display === "grid" || cs.flexDirection === "row";
          let at = kids.length;
          for (let k = 0; k < kids.length; k++) {
            const r = kids[k].getBoundingClientRect();
            if (multi ? y < r.top || (y < r.bottom && x < r.left + r.width / 2) : y < r.top + r.height / 2) {
              at = k;
              break;
            }
          }
          const ref = kids[at] ?? kids[kids.length - 1];
          const rr = ref?.getBoundingClientRect();
          const stays = item.kind === "move-el" && item.fromSectionId === secId && (at === item.fromIndex || at === item.fromIndex + 1);
          target.current = { kind: "into", sectionId: secId, index: at };
          const intoLabel =
            item.kind === "move-el"
              ? stays
                ? "Stays here"
                : `Move ${item.label} here`
              : `Into ${sectionMeta[blocksNow[i].type]?.label ?? "this block"}`;
          if (multi && rr) {
            const xx = kids[at] ? rr.left - 3 : rr.right + 3;
            setDrop({ box: toBox(new DOMRect(xx - 1.5, rr.top, 3, Math.max(24, rr.height))), label: intoLabel });
          } else {
            const yy = !rr ? hr.top + hr.height / 2 : kids[at] ? rr.top - 4 : rr.bottom + 4;
            setDrop({ box: toBox(new DOMRect(hr.left, yy - 1, hr.width, 2)), label: intoLabel });
          }
          return;
        }
      }
      const boxes = list.map((n) => boxOf(n).getBoundingClientRect());
      if (!boxes.length) return clear();
      let index = boxes.findIndex((r) => y < r.top + r.height / 2);
      if (index < 0) index = boxes.length;
      // Keep the menu bar first and the footer last.
      if (blocksNow[0]?.type === "Navbar") index = Math.max(1, index);
      if (blocksNow[blocksNow.length - 1]?.type === "Footer") index = Math.min(blocksNow.length - 1, index);
      const yy = index < boxes.length ? boxes[index].top : boxes[boxes.length - 1].bottom;
      const f = boxes[0];
      target.current = { kind: "gap", index };
      const label =
        item.kind === "move"
          ? index === item.from || index === item.from + 1
            ? "Stays here"
            : `Move ${item.label} here`
          : item.kind === "move-el"
            ? `Move ${item.label} to new block here`
            : item.kind === "section"
              ? `Add ${sectionMeta[item.type]?.label ?? "section"} here`
              : `Add ${elLabel(item.el)} here`;
      setDrop({ box: toBox(new DOMRect(f.left, yy - 2, f.width, 4)), label });
    };
    function clear() {
      target.current = null;
      setDrop(null);
    }

    // Near the top or bottom edge of the preview, scroll it so any spot can be reached.
    let pos: { item: DragItem; x: number; y: number } | null = null;
    let scrollRaf = 0;
    const edgeScroll = () => {
      scrollRaf = 0;
      if (!pos) return;
      const r = s.getBoundingClientRect();
      if (pos.x < r.left || pos.x > r.right) return;
      const edge = 56;
      const dy = pos.y < r.top + edge ? -Math.ceil((r.top + edge - pos.y) / 4) : pos.y > r.bottom - edge ? Math.ceil((pos.y - (r.bottom - edge)) / 4) : 0;
      if (!dy) return;
      const before = s.scrollTop;
      s.scrollTop += dy;
      if (s.scrollTop !== before) aim(pos.item, pos.x, pos.y);
      scrollRaf = requestAnimationFrame(edgeScroll);
    };
    const onDrag: DragListener = (item, x, y, phase) => {
      if (phase === "move") {
        pos = { item, x, y };
        setHover(null);
        aim(item, x, y);
        if (!scrollRaf) scrollRaf = requestAnimationFrame(edgeScroll);
        return;
      }
      pos = null;
      cancelAnimationFrame(scrollRaf);
      scrollRaf = 0;
      if (phase === "drop" && target.current) cb.current.onDrop(item, target.current);
      clear();
    };
    dragListeners.add(onDrag);

    s.addEventListener("pointermove", move);
    s.addEventListener("pointerleave", leave);
    s.addEventListener("click", click, true);
    s.addEventListener("dblclick", dblclick, true);
    return () => {
      cancelAnimationFrame(raf);
      s.removeEventListener("pointermove", move);
      s.removeEventListener("pointerleave", leave);
      s.removeEventListener("click", click, true);
      s.removeEventListener("dblclick", dblclick, true);
      cancelAnimationFrame(scrollRaf);
      dragListeners.delete(onDrag);
    };
  }, [scroller]);

  const selIndex = blocks.findIndex((b) => b.props.id === selected);
  const movable = selIndex >= 0 && blocks[selIndex].type !== "Navbar" && blocks[selIndex].type !== "Footer";
  const elList = selIndex >= 0 && Array.isArray(blocks[selIndex].props.items) ? (blocks[selIndex].props.items as El[]) : [];
  const elIndex = selectedEl ? elList.findIndex((x) => x.id === selectedEl) : -1;
  const elItem = elIndex >= 0 ? elList[elIndex] : undefined;
  const elTextEditable = elItem && ["heading", "text", "button", "icon", "map"].includes(elItem.kind);
  const isFreeBlock = selIndex >= 0 && blocks[selIndex].props.variant === "free";
  const showHover = hover && !drop && !(sel && hover.box.top === sel.box.top && hover.box.height === sel.box.height && hover.box.left === sel.box.left);
  const tool = "grid size-7 place-items-center rounded-md text-white/85 hover:bg-white/15 hover:text-white disabled:opacity-35";

  const startFreeDrag = (e: React.PointerEvent, mode: ResizeDir) => {
    if (e.button !== 0 || selIndex < 0 || !selectedEl || !elItem) return;
    e.stopPropagation();
    const secId = blocks[selIndex].props.id;
    const secNode = nodes()[selIndex];
    const holder = secNode?.querySelector<HTMLElement>('[data-elements="free"]');
    const elNode = holder?.querySelector<HTMLElement>(`[data-el="${selectedEl}"]`);
    if (!holder || !elNode) return;
    const hr = holder.getBoundingClientRect();
    const er = elNode.getBoundingClientRect();
    if (!hr.width || !hr.height) return;
    const def = defaultFreeBox(elItem, elIndex);
    const x0 = elItem.x ?? def.x;
    const y0 = elItem.y ?? def.y;
    const w0 = elItem.w ?? def.w;
    const scale = hr.width / (holder.offsetWidth || 1) || 1;
    const h0 = elItem.h ?? Math.round(er.height / scale);

    // Collect snap targets (% of canvas) from canvas center + sibling elements.
    const xSnaps = [50];
    const ySnaps = [50];
    for (const sib of holder.querySelectorAll<HTMLElement>(":scope > [data-el]")) {
      if (sib.dataset.el === selectedEl) continue;
      const sr = sib.getBoundingClientRect();
      const sx1 = ((sr.left - hr.left) / hr.width) * 100;
      const sx2 = ((sr.right - hr.left) / hr.width) * 100;
      const sy1 = ((sr.top - hr.top) / hr.height) * 100;
      const sy2 = ((sr.bottom - hr.top) / hr.height) * 100;
      xSnaps.push(sx1, (sx1 + sx2) / 2, sx2);
      ySnaps.push(sy1, (sy1 + sy2) / 2, sy2);
    }

    const px0 = e.clientX;
    const py0 = e.clientY;
    let moved = false;
    const holderBox = toBox(hr);

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - px0, ev.clientY - py0) < 3) return;
      moved = true;
      const dxPct = ((ev.clientX - px0) / hr.width) * 100;
      const dyPct = ((ev.clientY - py0) / hr.height) * 100;
      const dyPx = (ev.clientY - py0) / scale;
      const round1 = (v: number) => Math.round(v * 10) / 10;

      if (mode === "move") {
        let nx = Math.max(0, Math.min(100 - w0, x0 + dxPct));
        let ny = Math.max(0, Math.min(94, y0 + dyPct));
        const elHeightPct = (er.height / hr.height) * 100;
        let xLine: number | undefined;
        let yLine: number | undefined;
        for (const t of xSnaps) {
          if (Math.abs(nx - t) < 1.3) { nx = t; xLine = t; break; }
          if (Math.abs(nx + w0 / 2 - t) < 1.3) { nx = t - w0 / 2; xLine = t; break; }
          if (Math.abs(nx + w0 - t) < 1.3) { nx = t - w0; xLine = t; break; }
        }
        for (const t of ySnaps) {
          if (Math.abs(ny - t) < 1.3) { ny = t; yLine = t; break; }
          if (Math.abs(ny + elHeightPct / 2 - t) < 1.3) { ny = t - elHeightPct / 2; yLine = t; break; }
        }
        nx = round1(Math.max(0, Math.min(98, nx)));
        ny = round1(Math.max(0, Math.min(94, ny)));
        setSnap(xLine !== undefined || yLine !== undefined ? { xLine, yLine, holder: holderBox } : null);
        setBadge(`X ${Math.round(nx)}% · Y ${Math.round(ny)}%`);
        cb.current.onFreeTransform?.(secId, selectedEl, { x: nx, y: ny });
        return;
      }

      const patch: Partial<El> = {};
      if (mode.includes("e")) patch.w = round1(Math.max(10, Math.min(100 - x0, w0 + dxPct)));
      if (mode.includes("w")) {
        const nw = round1(Math.max(10, Math.min(x0 + w0, w0 - dxPct)));
        patch.w = nw;
        patch.x = round1(Math.max(0, x0 + (w0 - nw)));
      }
      if (mode.includes("s")) patch.h = Math.round(Math.max(40, Math.min(1000, h0 + dyPx)));
      if (mode.includes("n")) {
        const nh = Math.round(Math.max(40, Math.min(1000, h0 - dyPx)));
        patch.h = nh;
        patch.y = round1(Math.max(0, Math.min(94, y0 + dyPct)));
      }
      setBadge(`W ${Math.round(patch.w ?? w0)}%${patch.h ? ` · ${patch.h}px` : ""}`);
      cb.current.onFreeTransform?.(secId, selectedEl, patch);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      setSnap(null);
      setBadge(null);
      if (moved) {
        const eat = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
        window.addEventListener("click", eat, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", eat, { capture: true }), 0);
      }
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  return (
    <div className="pointer-events-none absolute left-0 top-0 z-10 w-full">
      {snap ? (
        <div className="pointer-events-none absolute" style={snap.holder}>
          {snap.xLine !== undefined ? <div className="absolute inset-y-0 w-px bg-rose-500" style={{ left: `${snap.xLine}%` }} /> : null}
          {snap.yLine !== undefined ? <div className="absolute inset-x-0 h-px bg-rose-500" style={{ top: `${snap.yLine}%` }} /> : null}
        </div>
      ) : null}
      {showHover ? (
        <div className="absolute rounded-[3px] outline outline-1 outline-[color-mix(in_srgb,var(--accent)_70%,transparent)]" style={hover.box}>
          <span className="absolute -top-5 left-0 whitespace-nowrap rounded-t-[4px] bg-[color-mix(in_srgb,var(--accent)_80%,black)] px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-white">{hover.label}</span>
        </div>
      ) : null}
      {sel && !drop ? (
        <div className="absolute rounded-[3px] outline outline-2 outline-[var(--accent)]" style={sel.box}>
          {sel.freeAbs && selectedEl ? (
            <>
              <div
                data-canvas-ui
                aria-label="Drag element on free canvas"
                onPointerDown={(e) => startFreeDrag(e, "move")}
                onDoubleClick={() => elTextEditable && onInlineOpen?.(blocks[selIndex].props.id, selectedEl, elItem?.text ?? "", sel.box)}
                className="pointer-events-auto absolute inset-0 cursor-move"
              />
              {(
                [
                  ["nw", "-left-1.5 -top-1.5 cursor-nwse-resize"],
                  ["ne", "-right-1.5 -top-1.5 cursor-nesw-resize"],
                  ["sw", "-bottom-1.5 -left-1.5 cursor-nesw-resize"],
                  ["se", "-bottom-1.5 -right-1.5 cursor-nwse-resize"],
                  ["w", "-left-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize"],
                  ["e", "-right-1.5 top-1/2 -translate-y-1/2 cursor-ew-resize"],
                  ["s", "-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize"],
                ] as const
              ).map(([dir, pos]) => (
                <span
                  key={dir}
                  data-canvas-ui
                  role="button"
                  tabIndex={-1}
                  aria-label={`Resize ${dir}`}
                  onPointerDown={(e) => startFreeDrag(e, dir)}
                  className={`pointer-events-auto absolute z-20 size-3 rounded-full border-2 border-[var(--accent)] bg-white shadow-sm ${pos}`}
                />
              ))}
              {badge ? (
                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10.5px] text-white shadow">
                  {badge}
                </span>
              ) : null}
            </>
          ) : null}
          <div data-canvas-ui className="pointer-events-auto absolute -top-8 left-0 z-20 flex items-center gap-0.5 rounded-lg bg-[color-mix(in_srgb,var(--accent)_82%,black)] py-0.5 pl-2 pr-0.5 text-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.5)]">
            {selectedEl && selIndex >= 0 && elItem ? (
              <>
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label="Drag to move this element"
                  title="Drag to move"
                  onPointerDown={(e) =>
                    sel.freeAbs
                      ? startFreeDrag(e, "move")
                      : startDrag(e, { kind: "move-el", fromSectionId: blocks[selIndex].props.id, fromIndex: elIndex, elId: selectedEl, label: sel.label }, true)
                  }
                  className="-ml-1.5 mr-1 flex h-7 cursor-grab touch-none select-none items-center gap-1 rounded-md pl-1 pr-1.5 hover:bg-white/15 active:cursor-grabbing"
                >
                  <DotsSixVertical size={14} weight="bold" />
                  <span className="whitespace-nowrap text-[11.5px] font-medium">{sel.label}</span>
                </span>
                {elTextEditable && onInlineOpen ? (
                  <button type="button" aria-label="Edit element text" title="Edit text" onClick={() => onInlineOpen(blocks[selIndex].props.id, selectedEl, elItem.text ?? "", sel.box)} className={tool}>
                    <PencilSimple size={14} />
                  </button>
                ) : null}
                {elItem.kind === "image" && onQuickImage ? (
                  <button type="button" aria-label="Replace image" title="Replace photo" onClick={() => onQuickImage(blocks[selIndex].props.id, selectedEl)} className={tool}>
                    <ImageSquare size={14} />
                  </button>
                ) : null}
                {isFreeBlock && onLayerEl ? (
                  <>
                    <button type="button" aria-label="Bring forward" title="Bring forward" onClick={() => onLayerEl(blocks[selIndex].props.id, selectedEl, 1)} className={tool}>
                      <CaretDoubleUp size={14} />
                    </button>
                    <button type="button" aria-label="Send backward" title="Send backward" onClick={() => onLayerEl(blocks[selIndex].props.id, selectedEl, -1)} className={tool}>
                      <CaretDoubleDown size={14} />
                    </button>
                  </>
                ) : onMoveEl ? (
                  <>
                    <button type="button" aria-label="Move element up" title="Move up" disabled={elIndex === 0} onClick={() => onMoveEl(blocks[selIndex].props.id, elIndex, -1)} className={tool}>
                      <ArrowUp size={14} />
                    </button>
                    <button type="button" aria-label="Move element down" title="Move down" disabled={elIndex === elList.length - 1} onClick={() => onMoveEl(blocks[selIndex].props.id, elIndex, 1)} className={tool}>
                      <ArrowDown size={14} />
                    </button>
                  </>
                ) : null}
                {onDuplicateEl ? (
                  <button type="button" aria-label="Duplicate element" title="Duplicate" onClick={() => onDuplicateEl(blocks[selIndex].props.id, elIndex)} className={tool}>
                    <CopySimple size={14} />
                  </button>
                ) : null}
                {onRemoveEl ? (
                  <button type="button" aria-label="Remove element" title="Remove" onClick={() => onRemoveEl(blocks[selIndex].props.id, elIndex)} className={tool}>
                    <Trash size={14} />
                  </button>
                ) : null}
              </>
            ) : (
              <>
                {selIndex >= 0 && movable ? (
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label="Drag to move this section"
                    title="Drag to move"
                    onPointerDown={(e) => startDrag(e, { kind: "move", from: selIndex, label: sectionMeta[blocks[selIndex].type]?.label ?? "section" }, true)}
                    className="-ml-1.5 mr-1 flex h-7 cursor-grab touch-none select-none items-center gap-1 rounded-md pl-1 pr-1.5 hover:bg-white/15 active:cursor-grabbing"
                  >
                    <DotsSixVertical size={14} weight="bold" />
                    <span className="whitespace-nowrap text-[11.5px] font-medium">{sel.label}</span>
                  </span>
                ) : (
                  <span className="mr-1 whitespace-nowrap text-[11.5px] font-medium">{sel.label}</span>
                )}
                {selIndex >= 0 ? (
                  <>
                    {onInlineOpen ? (
                      <button type="button" aria-label="Edit section text" title="Edit text here" onClick={() => onInlineOpen(blocks[selIndex].props.id, null, "", sel.box)} className={tool}>
                        <PencilSimple size={14} />
                      </button>
                    ) : null}
                    {onConvertToFree && movable && !isFreeBlock ? (
                      <button
                        type="button"
                        aria-label="Convert section to free drag canvas"
                        title="Free drag words & boxes (Canva)"
                        onClick={() => onConvertToFree(blocks[selIndex].props.id)}
                        className="inline-flex h-7 items-center gap-1 rounded-md px-1.5 text-[11px] font-medium hover:bg-white/15 active:scale-95"
                      >
                        <FrameCorners size={13} />
                        <span className="hidden sm:inline">Free drag</span>
                      </button>
                    ) : null}
                    {onQuickImage && canQuickImage?.(blocks[selIndex]) ? (
                      <button type="button" aria-label="Add or replace photo" title="Add or replace photo" onClick={() => onQuickImage(blocks[selIndex].props.id, null)} className={tool}>
                        <ImageSquare size={14} />
                      </button>
                    ) : null}
                    <button type="button" aria-label="Move section up" title="Move up" disabled={selIndex === 0} onClick={() => onMove(selIndex, -1)} className={tool}>
                      <ArrowUp size={14} />
                    </button>
                    <button type="button" aria-label="Move section down" title="Move down" disabled={selIndex === blocks.length - 1} onClick={() => onMove(selIndex, 1)} className={tool}>
                      <ArrowDown size={14} />
                    </button>
                    <button type="button" aria-label="Duplicate section" title="Duplicate" onClick={() => onDuplicate(selIndex)} className={tool}>
                      <CopySimple size={14} />
                    </button>
                    <button type="button" aria-label="Remove section" title="Remove" onClick={() => onRemove(selIndex)} className={tool}>
                      <Trash size={14} />
                    </button>
                  </>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : null}
      {drop ? (
        <div className="absolute" style={drop.box}>
          <div className="absolute inset-0 rounded-full bg-[var(--accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_22%,transparent)]" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11.5px] font-medium text-white shadow-[0_4px_14px_-6px_rgba(0,0,0,0.5)]">{drop.label}</span>
        </div>
      ) : null}
    </div>
  );
}
