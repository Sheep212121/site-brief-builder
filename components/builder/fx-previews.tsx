"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { cx } from "@/components/ui";

/**
 * Live previews for the special effects library, one small component each. They restart when remounted (the
 * library changes their key for "Play again"). Ideas come from the GSAP and Motion showcases and from Lenis, Lottie,
 * React Spring, Aceternity UI and Magic UI. CSS keyframes live in globals.css under "Effects library previews".
 */

const photo = (id: number, w = 240, h = 320) => `url(https://picsum.photos/id/${id}/${w}/${h})`;
const PHOTOS = [1015, 1025, 1035, 1043, 1050, 1062, 1069, 1074, 1080, 1084, 106, 110];
const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Whether the visitor asked for less motion: script-driven previews then show their end state. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/* ---------- Text ---------- */

export function SplitPreview() {
  const text = "Grow with us";
  return (
    <div className="grid h-full w-full place-content-center bg-[#0f1115] text-center">
      <div className="overflow-hidden pb-1 text-[30px] font-semibold leading-tight tracking-tight text-white">
        {text.split("").map((c, i) => (
          <span key={i} className="fx-letter inline-block" style={{ animationDelay: `${i * 45}ms` }}>
            {c === " " ? " " : c}
          </span>
        ))}
      </div>
      <div className="fx-fadeup text-[11px] text-white/60" style={{ animationDelay: "700ms" }}>
        Websites for Malaysian businesses
      </div>
    </div>
  );
}

const TYPED = "We build websites that sell.";
export function TypewriterPreview() {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced || n >= TYPED.length) return;
    const t = window.setTimeout(() => setN(n + 1), n === 0 ? 400 : 55);
    return () => window.clearTimeout(t);
  }, [n, reduced]);
  return (
    <div className="grid h-full w-full place-content-center bg-[#f6f3ec] px-6">
      <div className="font-mono text-[18px] text-[#1d1b16]">
        {reduced ? TYPED : TYPED.slice(0, n)}
        <span className="fx-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-[#1d1b16]" />
      </div>
    </div>
  );
}

const TARGET = "BUILT IN MALAYSIA";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*0123456789";
export function ScramblePreview() {
  const reduced = useReducedMotion();
  const [text, setText] = useState(TARGET);
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1500);
      setText(
        TARGET.split("")
          .map((c, i) => (c === " " || i / TARGET.length < p ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
  return (
    <div className="grid h-full w-full place-content-center bg-[#111827] text-center">
      <div className="font-mono text-[22px] font-semibold tracking-[0.12em] text-[#7ee7b8]">{text}</div>
      <div className="mt-1 text-[11px] text-white/50">Since 2009</div>
    </div>
  );
}

/* ---------- Scroll ---------- */

export function RevealPreview() {
  return (
    <div className="grid h-full w-full grid-cols-[1fr_1.2fr] items-center gap-4 bg-[#f4f1ea] p-4">
      <div className="flex flex-col gap-1.5">
        <span className="fx-fadeup h-3 w-[80%] rounded-sm bg-[#1d1b16]" />
        <span className="fx-fadeup h-1.5 w-full rounded-sm bg-[#1d1b16]/30" style={{ animationDelay: "120ms" }} />
        <span className="fx-fadeup h-1.5 w-[70%] rounded-sm bg-[#1d1b16]/30" style={{ animationDelay: "200ms" }} />
      </div>
      <div className="fx-wipe h-full overflow-hidden rounded-lg">
        <div className="fx-unzoom h-full w-full bg-cover bg-center" style={{ backgroundImage: photo(1080, 400, 300) }} />
      </div>
    </div>
  );
}

export function ParallaxPreview() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#ffd7a8] to-[#ff9f7a]">
      <div className="fx-par absolute left-[62%] top-[18%] size-[18cqw] rounded-full bg-[#fff3d6]" style={v({ "--d": "-6%" })} />
      <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="none" className="fx-par absolute bottom-[-10%] h-[70%] w-full" style={v({ "--d": "-10%" })}>
        <path d="M0 60 L60 30 L120 55 L190 15 L260 50 L330 25 L400 45 V120 H0Z" fill="#c4607a" />
      </svg>
      <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="none" className="fx-par absolute bottom-[-20%] h-[60%] w-full" style={v({ "--d": "-26%" })}>
        <path d="M0 70 Q80 30 160 65 T320 55 T400 60 V120 H0Z" fill="#5b2a4a" />
      </svg>
      <div className="fx-par absolute inset-x-0 top-[30%] text-center text-[22px] font-semibold text-white drop-shadow" style={v({ "--d": "-40%" })}>
        Langkawi Retreats
      </div>
    </div>
  );
}

export function StackPreview() {
  const cards = [
    { t: "Plan", c: "#1f3a5f" },
    { t: "Build", c: "#2f6b5e" },
    { t: "Launch", c: "#b5523b" },
  ];
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#ece8df]">
      {cards.map((c, i) => (
        <div
          key={c.t}
          className="fx-stack absolute inset-x-[18%] top-[16%] flex h-[62%] items-end rounded-xl p-3 text-[15px] font-semibold text-white shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.45)]"
          style={v({ background: c.c, "--y": `${i * 16}px`, "--s": 0.9 + i * 0.05, animationDelay: `${i * 550}ms`, zIndex: i })}
        >
          {i + 1}. {c.t}
        </div>
      ))}
    </div>
  );
}

export function HorizontalPreview() {
  return (
    <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#141414] py-3">
      <div className="px-4 text-[12px] font-medium uppercase tracking-wide text-white/60">Our projects</div>
      <div className="fx-hscroll mt-2 flex gap-3 px-4">
        {PHOTOS.slice(0, 7).map((id) => (
          <div key={id} className="aspect-[3/4] w-[24cqw] shrink-0 rounded-lg bg-cover bg-center" style={{ backgroundImage: photo(id) }} />
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-3 h-[3px] rounded-full bg-white/15">
        <div className="fx-progress h-full rounded-full bg-white" />
      </div>
    </div>
  );
}

export function SmoothPreview() {
  const col = (smooth: boolean) => (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="mb-1 text-center text-[11px] font-medium text-[#1d1b16]">{smooth ? "Smooth" : "Normal"}</div>
      <div className="relative flex-1 overflow-hidden rounded-md border border-black/10 bg-white">
        <div className={cx("flex flex-col gap-1.5 p-2", smooth ? "fx-scroll-smooth" : "fx-scroll-steps")}>
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} className={cx("block rounded-sm", i % 3 === 0 ? "h-8 bg-[#cdd8c4]" : "h-1.5 bg-black/15")} />
          ))}
        </div>
      </div>
    </div>
  );
  return (
    <div className="flex h-full w-full gap-3 bg-[#f4f1ea] p-3">
      {col(false)}
      {col(true)}
    </div>
  );
}

const LAYERS = [
  { t: "Bun", c: "#d9963f", h: "26%", r: "999px 999px 14px 14px" },
  { t: "Cheese", c: "#f6c445", h: "7%", r: "4px" },
  { t: "Tomato", c: "#e0473a", h: "7%", r: "999px" },
  { t: "Patty", c: "#5a3020", h: "15%", r: "999px" },
  { t: "Base", c: "#c98536", h: "14%", r: "10px 10px 999px 999px" },
];
/** A product split into named layers that spread apart and stack again, like a scroll-driven build-up. */
export function LayersPreview() {
  return (
    <div className="relative grid h-full w-full grid-cols-[1fr_1.1fr] items-center bg-[#f7f1e6] px-4">
      <ol className="flex flex-col gap-1">
        {LAYERS.map((l, i) => (
          <li key={l.t} className="fx-layer-label text-[11.5px] font-medium text-[#3b2a1a]" style={v({ "--i": i })}>
            0{i + 1} · {l.t}
          </li>
        ))}
      </ol>
      <div className="relative h-[86%]">
        {LAYERS.map((l, i) => (
          <div
            key={l.t}
            className="fx-layer absolute left-[8%] right-[8%]"
            style={v({ height: l.h, top: `${18 + i * 14}%`, background: l.c, borderRadius: l.r, "--spread": `${(i - 2) * 26}%`, boxShadow: "0 6px 12px -8px rgba(0,0,0,.5)" })}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- Drawing ---------- */

export function DrawPreview() {
  return (
    <div className="relative h-full w-full bg-[#eef4f8]">
      <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden>
        <path d="M30 140 C80 60 120 150 170 90 S260 40 290 50" fill="none" stroke="#1b4b72" strokeWidth="3" strokeLinecap="round" pathLength={1} className="fx-draw" strokeDasharray="1" />
        {[
          [30, 140, "Johor"],
          [170, 90, "Kuala Lumpur"],
          [290, 50, "Penang"],
        ].map(([x, y, t], i) => (
          <g key={t as string} className="fx-pop" style={{ animationDelay: `${300 + i * 600}ms`, transformOrigin: `${x}px ${y}px` }}>
            <circle cx={x} cy={y} r="6" fill="#e94f37" />
            <text x={x as number} y={(y as number) - 12} textAnchor="middle" fontSize="11" fill="#1b4b72" fontWeight="600">
              {t}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function MorphPreview() {
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#fbf7f2]">
      <div className="fx-morph absolute size-[42cqw]" />
      <div className="relative text-center">
        <div className="text-[20px] font-semibold text-[#1d1b16]">Fresh ideas</div>
        <div className="text-[11px] text-[#1d1b16]/60">The shape keeps changing</div>
      </div>
    </div>
  );
}

export function LottiePreview() {
  return (
    <div className="grid h-full w-full place-content-center justify-items-center gap-2 bg-[#f2f7f2]">
      <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden>
        <circle cx="40" cy="40" r="32" fill="none" stroke="#2f855a" strokeWidth="4" pathLength={1} strokeDasharray="1" className="fx-draw" />
        <path d="M26 41 L36 51 L55 30" fill="none" stroke="#2f855a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" className="fx-draw" style={{ animationDelay: "700ms", animationDuration: "500ms" }} />
        {[
          [10, 12],
          [70, 10],
          [72, 66],
          [8, 64],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="#f2c14e" className="fx-pop" style={{ animationDelay: `${1100 + i * 80}ms`, transformOrigin: `${x}px ${y}px` }} />
        ))}
      </svg>
      <div className="fx-fadeup text-[13px] font-semibold text-[#1d3b2a]" style={{ animationDelay: "1200ms" }}>
        Booking received
      </div>
    </div>
  );
}

/* ---------- 3D ---------- */

export function RingPreview() {
  const [mode, setMode] = useState<"ring" | "helix">("ring");
  const n = 12;
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141316] [perspective:700px]">
      <div className="absolute inset-0 [transform-style:preserve-3d] [transform:rotateX(-8deg)]">
        <div className="fx-spin absolute inset-0 [transform-style:preserve-3d]">
          {PHOTOS.slice(0, n).map((id, i) => {
            const turn = mode === "ring" ? 360 / n : 40;
            const y = mode === "ring" ? 0 : (i - n / 2) * 3.2;
            return (
              <div
                key={id}
                className="absolute left-1/2 top-1/2 -ml-[9cqw] -mt-[12cqw] aspect-[3/4] w-[18cqw] rounded-md bg-cover bg-center transition-transform duration-700"
                style={{ backgroundImage: photo(id), transform: `rotateY(${i * turn}deg) translateZ(36cqw) translateY(${y}cqw)` }}
              />
            );
          })}
        </div>
      </div>
      <div className="absolute bottom-2 left-2 flex gap-1">
        {(["ring", "helix"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cx("h-6 rounded px-2 text-[10.5px] font-semibold uppercase tracking-wide", mode === m ? "bg-white text-black" : "bg-white/10 text-white/70 hover:bg-white/20")}
          >
            {m === "ring" ? "Ring" : "Spiral"}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TiltPreview() {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.transform = `rotateY(${x * 24}deg) rotateX(${-y * 24}deg) scale(1.04)`;
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => (e.currentTarget.style.transform = "");
  return (
    <div className="grid h-full w-full grid-cols-3 items-center gap-3 bg-[#e9edf2] px-4 [perspective:600px]">
      {PHOTOS.slice(3, 6).map((id, i) => (
        <div key={id} className="fx-tiltin" style={{ animationDelay: `${i * 120}ms` }}>
          <div onPointerMove={move} onPointerLeave={leave} className="aspect-[3/4] rounded-lg bg-cover bg-center shadow-[0_14px_28px_-14px_rgba(0,0,0,0.5)] transition-transform duration-150 ease-out" style={{ backgroundImage: photo(id) }} />
        </div>
      ))}
    </div>
  );
}

/* ---------- Interactive ---------- */

export function CarouselPreview() {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; from: number } | null>(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const limits = () => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 12 : 100;
    const min = el ? Math.min(0, el.parentElement!.clientWidth - el.scrollWidth - 16) : 0;
    return { step, min };
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: e.clientX, from: x };
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const { min } = limits();
    const next = drag.current.from + e.clientX - drag.current.start;
    // Past either end it pulls with resistance, then springs back.
    setX(next > 0 ? next / 3 : next < min ? min + (next - min) / 3 : next);
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    const { step, min } = limits();
    setX(Math.max(min, Math.min(0, Math.round(x / step) * step)));
  };
  return (
    <div className="relative flex h-full w-full touch-pan-y select-none flex-col justify-center overflow-hidden bg-[#faf7f1] px-4" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="mb-2 text-[11px] font-medium text-[#1d1b16]/60">Drag or swipe ← →</div>
      <div
        ref={track}
        className={cx("flex cursor-grab gap-3", dragging && "cursor-grabbing")}
        style={{ transform: `translateX(${x}px)`, transition: dragging ? "none" : "transform 500ms linear(0, 0.6 18%, 1.05 40%, 0.99 60%, 1)" }}
      >
        {PHOTOS.slice(4, 11).map((id) => (
          <div key={id} className="aspect-[4/5] w-[26cqw] shrink-0 rounded-lg bg-cover bg-center" style={{ backgroundImage: photo(id) }} />
        ))}
      </div>
    </div>
  );
}

export function MagneticPreview() {
  const btn = useRef<HTMLButtonElement>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    setOff(Math.hypot(dx, dy) < 130 ? { x: dx * 0.35, y: dy * 0.35 } : { x: 0, y: 0 });
  };
  return (
    <div onPointerMove={move} onPointerLeave={() => setOff({ x: 0, y: 0 })} className="grid h-full w-full place-content-center justify-items-center gap-3 bg-[#101010]">
      <button
        ref={btn}
        type="button"
        tabIndex={-1}
        className="h-11 rounded-full bg-[#f2c14e] px-6 text-[14px] font-semibold text-black"
        style={{ transform: `translate(${off.x}px, ${off.y}px)`, transition: "transform 350ms cubic-bezier(.2,.8,.2,1)" }}
      >
        Get a quote
      </button>
      <div className="text-[11px] text-white/50">Move your mouse near the button</div>
    </div>
  );
}

const TILES = [
  { id: "a", t: "Nasi lemak", c: "Food", bg: "#e9c46a" },
  { id: "b", t: "Batik shirt", c: "Retail", bg: "#2a9d8f" },
  { id: "c", t: "Aircon service", c: "Services", bg: "#264653" },
  { id: "d", t: "Teh tarik", c: "Food", bg: "#f4a261" },
  { id: "e", t: "Songket", c: "Retail", bg: "#8d5a97" },
  { id: "f", t: "Plumbing", c: "Services", bg: "#457b9d" },
  { id: "g", t: "Kuih", c: "Food", bg: "#e76f51" },
  { id: "h", t: "Rattan bag", c: "Retail", bg: "#6a994e" },
];
const FILTERS = ["All", "Food", "Retail", "Services"];
export function LayoutPreview() {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState(0);
  const [auto, setAuto] = useState(true);
  const els = useRef(new Map<string, HTMLElement>());
  const prev = useRef(new Map<string, DOMRect>());

  // Change the filter on its own until the client clicks one.
  useEffect(() => {
    if (!auto || reduced) return;
    const t = window.setTimeout(() => setFilter((f) => (f + 1) % FILTERS.length), 1700);
    return () => window.clearTimeout(t);
  }, [filter, auto, reduced]);

  // FLIP: each card starts where it was, then slides to its new place.
  useLayoutEffect(() => {
    const now = new Map<string, DOMRect>();
    els.current.forEach((el, k) => {
      const r = el.getBoundingClientRect();
      now.set(k, r);
      if (reduced) return;
      const p = prev.current.get(k);
      if (p) {
        const dx = p.left - r.left;
        const dy = p.top - r.top;
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" });
      } else el.animate([{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "ease-out" });
    });
    prev.current = now;
  }, [filter, reduced]);

  const shown = TILES.filter((x) => filter === 0 || x.c === FILTERS[filter]);
  return (
    <div className="flex h-full w-full flex-col gap-2 bg-[#f7f5f0] p-3">
      <div className="flex gap-1">
        {FILTERS.map((f, i) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setAuto(false);
              setFilter(i);
            }}
            className={cx("h-6 rounded-full px-2.5 text-[11px] font-medium", filter === i ? "bg-[#1d1b16] text-white" : "bg-black/5 text-[#1d1b16]")}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-4 content-start gap-1.5">
        {shown.map((x) => (
          <div
            key={x.id}
            ref={(el) => {
              if (el) els.current.set(x.id, el);
              else els.current.delete(x.id);
            }}
            className="flex aspect-[4/3] items-end rounded-md p-1.5 text-[10px] font-medium leading-tight text-white"
            style={{ background: x.bg }}
          >
            {x.t}
          </div>
        ))}
      </div>
    </div>
  );
}

export function MarqueePreview() {
  const row = ["Kedai Aminah", "Lim & Sons", "Studio Kita", "Hijau Farm", "Teknik Jaya", "Mutiara Co", "Roti Pagi", "Batu Tiga"];
  const strip = (reverse: boolean) => (
    <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div className={cx("flex shrink-0 gap-8 pr-8", reverse ? "fx-marquee-rev" : "fx-marquee")}>
        {[...row, ...row].map((t, i) => (
          <span key={i} className="whitespace-nowrap text-[17px] font-semibold tracking-tight text-[#1d1b16]/70">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
  return (
    <div className="flex h-full w-full flex-col justify-center gap-4 bg-[#f4f1ea]">
      <div className="text-center text-[11px] uppercase tracking-[0.2em] text-[#1d1b16]/50">Trusted by</div>
      {strip(false)}
      {strip(true)}
    </div>
  );
}

export function SpringPreview() {
  return (
    <div className="grid h-full w-full grid-cols-3 items-center gap-3 bg-[#eef0fb] px-5">
      {["#5b5bd6", "#e5484d", "#30a46c"].map((c, i) => (
        <button
          key={c}
          type="button"
          tabIndex={-1}
          className="fx-spring aspect-square rounded-2xl text-[12px] font-semibold text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)] transition-transform duration-500 [transition-timing-function:linear(0,1.25_30%,0.92_55%,1.03_75%,1)] active:scale-[0.85] active:duration-100"
          style={{ background: c, animationDelay: `${i * 140}ms` }}
        >
          Press me
        </button>
      ))}
    </div>
  );
}

/* ---------- Showpiece ---------- */

const COLORS = ["#f2c14e", "#e94f37", "#3d9970", "#5b5bd6", "#ff7eb6", "#2ec4b6"];
type Piece = { dx: number; dy: number; r: number; c: string; w: number };
const burst = (): Piece[] =>
  Array.from({ length: 44 }, () => {
    const a = Math.random() * Math.PI * 2;
    const d = 60 + Math.random() * 110;
    return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 40, r: Math.random() * 720 - 360, c: COLORS[Math.floor(Math.random() * COLORS.length)], w: 5 + Math.random() * 5 };
  });
export function ConfettiPreview() {
  const [round, setRound] = useState<{ n: number; pieces: Piece[] }>({ n: 0, pieces: [] });
  useEffect(() => {
    const t = window.setTimeout(() => setRound({ n: 1, pieces: burst() }), 500);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#fffaf0]">
      <div key={round.n} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
        {round.pieces.map((p, i) => (
          <span key={i} className="fx-confetti absolute block h-[6px]" style={v({ width: p.w, background: p.c, "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--r": `${p.r}deg` })} />
        ))}
      </div>
      <button type="button" onClick={() => setRound((r) => ({ n: r.n + 1, pieces: burst() }))} className="relative h-10 rounded-full bg-[#1d1b16] px-5 text-[13px] font-semibold text-white">
        Book now
      </button>
    </div>
  );
}

export function SpotlightPreview() {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setAt({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerLeave={() => setAt(null)}
      className="relative grid h-full w-full grid-cols-3 items-center gap-2.5 overflow-hidden bg-[#0a0a0c] px-4"
    >
      {["Design", "Build", "Grow"].map((t) => (
        <div key={t} className="relative z-10 flex aspect-[4/5] flex-col justify-end rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
          <div className="text-[13px] font-semibold text-white">{t}</div>
          <div className="mt-0.5 h-1 w-3/4 rounded-sm bg-white/20" />
        </div>
      ))}
      <div
        aria-hidden
        className={cx("pointer-events-none absolute size-[200px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(140,180,255,0.35),transparent_65%)]", !at && "fx-roam")}
        style={at ? { left: at.x, top: at.y } : undefined}
      />
    </div>
  );
}

export function AuroraPreview() {
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#06070d]">
      <div className="fx-aurora absolute left-[5%] top-[10%] size-[45cqw] rounded-full bg-[#4f46e5] opacity-70 blur-[30px]" />
      <div className="fx-aurora absolute right-[0%] top-[20%] size-[40cqw] rounded-full bg-[#06b6d4] opacity-60 blur-[30px]" style={{ animationDelay: "-3s", animationDuration: "9s" }} />
      <div className="fx-aurora absolute bottom-[-20%] left-[30%] size-[45cqw] rounded-full bg-[#db2777] opacity-50 blur-[34px]" style={{ animationDelay: "-5s", animationDuration: "11s" }} />
      <div className="relative text-center">
        <div className="text-[22px] font-semibold text-white">Your banner</div>
        <div className="text-[11px] text-white/60">Glowing colours drift behind it</div>
      </div>
    </div>
  );
}

export function BeamPreview() {
  return (
    <div className="grid h-full w-full place-items-center bg-[#0b0d12]">
      <div className="relative overflow-hidden rounded-2xl p-[1.5px]">
        <div aria-hidden className="fx-spin-fast absolute inset-[-60%] bg-[conic-gradient(from_0deg,transparent_0_70%,#60a5fa_82%,#fff_88%,transparent_94%)]" />
        <div className="relative rounded-[15px] bg-[#11141b] px-6 py-4 text-center">
          <div className="text-[11px] uppercase tracking-wide text-white/50">Business package</div>
          <div className="mt-0.5 text-[22px] font-semibold text-white">RM 5,500</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Neon reveal: a neon tube on the top edge flickers on from the centre, then pours violet light down that reveals the
 * heading. Our own CSS version of the idea (the React Bits Pro original is paid). Replays every 5 seconds.
 */
export function NeonPreview() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setN((x) => x + 1), 5000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div key={n} className="fx-neon relative grid h-full w-full place-items-center overflow-hidden bg-[#0a0a0a]">
      <div className="fx-neon-light pointer-events-none absolute inset-x-0 top-0 h-full" />
      <div className="fx-neon-tube absolute left-[5%] right-[5%] top-[8%] h-[3px] rounded-full bg-[#ffd6fe]" />
      <div className="fx-neon-text relative text-center">
        <div className="text-[24px] font-black tracking-tight text-[#fdf0ff] [text-shadow:0_0_18px_#ff9ffc88]">Your banner</div>
        <div className="mt-1 text-[11px] font-medium text-[#f3d9ff]/80">Lit up by a neon tube</div>
      </div>
    </div>
  );
}
