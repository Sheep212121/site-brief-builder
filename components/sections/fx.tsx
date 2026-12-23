"use client";

import { useEffect, useRef } from "react";

// Scroll effects for the preview: pinned columns, a sideways photo row, a slow background photo and
// numbers that count up. All of it runs from the scroll position, so it never adds waiting, and
// all of it switches off when the visitor asks for reduced motion.
//
// The preview is a scaled copy of the page inside a box that clips, so CSS sticky and scroll
// timelines would measure against the wrong box. This reads the real scroll container and the
// scale instead, and works the same on a normal page.

const reduced = (w: Window) => w.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollParent(el: HTMLElement): HTMLElement | null {
  let n = el.parentElement;
  while (n) {
    const o = getComputedStyle(n).overflowY;
    if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight) return n;
    n = n.parentElement;
  }
  return null;
}

/** Width of the site, in its own pixels; the effects are for tablets and computers only. */
const siteWidth = (el: HTMLElement) => (el.closest<HTMLElement>(".site-root") ?? el.ownerDocument.documentElement).offsetWidth;

/**
 * Put on the element that holds the effect. Inside it:
 * - [data-pin] stays at the top of the screen while the holder scrolls past;
 * - [data-slide] moves sideways as the holder scrolls (with a [data-pin] around it);
 * - [data-parallax] moves slower than the page.
 */
export function useScrollFx<T extends HTMLElement>(dep?: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const area = ref.current;
    if (!area) return;
    const win = area.ownerDocument.defaultView ?? window;
    const mq = win.matchMedia("(prefers-reduced-motion: reduce)");
    let scroller = scrollParent(area);
    let raf = 0;

    const run = () => {
      raf = 0;
      const pin = area.querySelector<HTMLElement>("[data-pin]");
      const slide = area.querySelector<HTMLElement>("[data-slide]");
      const para = area.querySelector<HTMLElement>("[data-parallax]");
      const r = area.getBoundingClientRect();
      const scale = r.width / (area.offsetWidth || 1) || 1;
      const off = reduced(win) || siteWidth(area) < 768;
      const view = scroller ? scroller.getBoundingClientRect() : { top: 0, height: win.innerHeight };

      if (pin) {
        if (off) {
          pin.style.transform = "";
          if (slide) slide.style.transform = "";
        } else {
          const travel = Math.max(0, r.height - pin.offsetHeight * scale);
          const y = Math.min(Math.max(view.top - r.top, 0), travel);
          pin.style.transform = y ? `translateY(${y / scale}px)` : "";
          if (slide) {
            const dist = Math.max(0, slide.scrollWidth - (slide.parentElement?.clientWidth ?? 0));
            slide.style.transform = travel ? `translateX(${-(y / travel) * dist}px)` : "";
          }
        }
      }
      if (para) {
        if (off) para.style.transform = "";
        else {
          const p = Math.min(Math.max((view.top + view.height - r.top) / (view.height + r.height), 0), 1);
          para.style.transform = `translateY(${((p - 0.5) * 0.18 * r.height) / scale}px) scale(1.2)`;
        }
      }
    };
    const kick = () => {
      if (!raf) raf = win.requestAnimationFrame(run);
    };
    // The scroll container can appear later (the page grows taller than the preview).
    const target = () => (scroller ?? win) as HTMLElement | Window;
    let bound = target();
    bound.addEventListener("scroll", kick, { passive: true });
    const ro = new ResizeObserver(() => {
      const next = scrollParent(area);
      if (next !== scroller) {
        bound.removeEventListener("scroll", kick);
        scroller = next;
        bound = target();
        bound.addEventListener("scroll", kick, { passive: true });
      }
      kick();
    });
    ro.observe(area);
    win.addEventListener("resize", kick);
    mq.addEventListener("change", kick);
    kick();
    return () => {
      win.cancelAnimationFrame(raf);
      bound.removeEventListener("scroll", kick);
      win.removeEventListener("resize", kick);
      mq.removeEventListener("change", kick);
      ro.disconnect();
    };
  }, [dep]);
  return ref;
}

/**
 * Scroll values for CSS. Put the ref on the holder; it gets:
 * - data-motion="on" on tablets and computers without reduced motion, "off" otherwise
 *   (unset until the page has loaded, so a saved picture shows the still layout);
 * - --p, 0 to 1 as a [data-pin] inside it is held at the top while the holder scrolls past;
 * - --e, 0 to 1 from when the holder enters the screen at the bottom to when it leaves at the top.
 * The layouts then do the moving with calc() on these, so each frame is one write per holder.
 */
export function useScrollVars<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const area = ref.current;
    if (!area) return;
    const win = area.ownerDocument.defaultView ?? window;
    const mq = win.matchMedia("(prefers-reduced-motion: reduce)");
    let scroller = scrollParent(area);
    let raf = 0;
    const clamp = (n: number) => Math.min(Math.max(n, 0), 1);

    const run = () => {
      raf = 0;
      const off = reduced(win) || siteWidth(area) < 768;
      const mode = off ? "off" : "on";
      if (area.dataset.motion !== mode) area.dataset.motion = mode;
      const pin = area.querySelector<HTMLElement>("[data-pin]");
      const r = area.getBoundingClientRect();
      const scale = r.width / (area.offsetWidth || 1) || 1;
      const view = scroller ? scroller.getBoundingClientRect() : { top: 0, height: win.innerHeight };
      area.style.setProperty("--e", clamp((view.top + view.height - r.top) / (view.height + r.height)).toFixed(4));
      if (!pin) return;
      if (off) {
        pin.style.transform = "";
        area.style.setProperty("--p", "0");
        return;
      }
      const travel = Math.max(0, r.height - pin.offsetHeight * scale);
      const y = Math.min(Math.max(view.top - r.top, 0), travel);
      pin.style.transform = y ? `translateY(${y / scale}px)` : "";
      area.style.setProperty("--p", travel ? (y / travel).toFixed(4) : "0");
    };
    const kick = () => {
      if (!raf) raf = win.requestAnimationFrame(run);
    };
    const target = () => (scroller ?? win) as HTMLElement | Window;
    let bound = target();
    bound.addEventListener("scroll", kick, { passive: true });
    const ro = new ResizeObserver(() => {
      const next = scrollParent(area);
      if (next !== scroller) {
        bound.removeEventListener("scroll", kick);
        scroller = next;
        bound = target();
        bound.addEventListener("scroll", kick, { passive: true });
      }
      kick();
    });
    ro.observe(area);
    win.addEventListener("resize", kick);
    mq.addEventListener("change", kick);
    kick();
    return () => {
      win.cancelAnimationFrame(raf);
      bound.removeEventListener("scroll", kick);
      win.removeEventListener("resize", kick);
      mq.removeEventListener("change", kick);
      ro.disconnect();
    };
  }, []);
  return ref;
}

/**
 * A number that counts up from zero the first time it scrolls into view. Until then, and with
 * reduced motion, it shows the real value, so a saved picture of the page is always right.
 */
export function CountUp({ value, on }: { value: string; on: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    const win = el.ownerDocument.defaultView ?? window;
    const m = value.match(/-?\d[\d,]*(\.\d+)?/);
    // Change React's own text node, so React can still update it later.
    const node = el.firstChild;
    if (!m || !node || node.nodeType !== 3 || reduced(win)) return;
    const target = Number(m[0].replace(/,/g, ""));
    const decimals = m[1] ? m[1].length - 1 : 0;
    const commas = m[0].includes(",");
    const fmt = (n: number) => {
      const s = n.toFixed(decimals);
      return commas ? Number(s).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : s;
    };
    const before = value.slice(0, m.index);
    const after = value.slice((m.index ?? 0) + m[0].length);
    let raf = 0;
    let seen = false;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        // Already on screen when the page opens: leave it as it is.
        if (first) {
          first = false;
          if (e.isIntersecting) {
            seen = true;
            io.disconnect();
            return;
          }
        }
        if (!e.isIntersecting || seen) return;
        seen = true;
        io.disconnect();
        const t0 = win.performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / 1100);
          const eased = 1 - Math.pow(1 - k, 3);
          node.nodeValue = `${before}${fmt(target * eased)}${after}`;
          if (k < 1) raf = win.requestAnimationFrame(tick);
        };
        raf = win.requestAnimationFrame(tick);
      },
      { root: scrollParent(el), threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      win.cancelAnimationFrame(raf);
      node.nodeValue = value;
    };
  }, [value, on]);
  return <span ref={ref}>{value}</span>;
}
