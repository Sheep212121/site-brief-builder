"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./fx-previews";
import { useCanvasLoop } from "./fx-previews-canvas";

/**
 * Image effect previews written for this project: before/after slider, ember reveal, particle image, pixel reveal,
 * pixel sculpt, liquid reveal, scroll mask, scroll portal and tile reveal. They follow the idea of React Bits Pro
 * components (paid, code not used), built our own way with CSS and the 2D canvas.
 */

const src = (id: number, w = 480, h = 270) => `https://picsum.photos/id/${id}/${w}/${h}`;
const bg = (id: number, w?: number, h?: number) => `url(${src(id, w, h)})`;
const A = 1015;
const B = 1043;

/** Loads a picture for drawing on a canvas; `ready` says whether it can be drawn yet. */
function loadImage(url: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  return { img, ready: () => img.complete && img.naturalWidth > 0 };
}

/** Draws `img` to cover a w×h area, like CSS background-size: cover. */
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * k;
  const dh = img.naturalHeight * k;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/** Calls `tick(dt)` every frame while mounted, unless the visitor asked for less motion. */
function useFrame(tick: (dt: number) => void) {
  const reduced = useReducedMotion();
  const cb = useRef(tick);
  useEffect(() => {
    cb.current = tick;
  });
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      cb.current(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);
}

/* ---------------------------------------------------------------- Before / after slider */

/** Two versions of one photo split by a handle; it sways on its own and follows the pointer. */
export function CompareSliderPreview() {
  const [pos, setPos] = useState(50);
  const pointer = useRef(false);
  const t = useRef(0);
  useFrame((dt) => {
    if (pointer.current) return;
    t.current += dt;
    setPos(50 + Math.sin(t.current * 1.1) * 30);
  });
  return (
    <div
      className="relative h-full w-full cursor-ew-resize select-none overflow-hidden"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointer.current = true;
        setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
      }}
      onPointerLeave={() => (pointer.current = false)}
    >
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: bg(A) }} />
      <div className="absolute inset-0 bg-cover bg-center grayscale sepia-[.35] contrast-75" style={{ backgroundImage: bg(A), clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <div className="absolute inset-y-0 w-0.5 bg-white shadow" style={{ left: `${pos}%` }}>
        <div className="absolute left-1/2 top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[11px] font-bold text-black shadow-md">↔</div>
      </div>
      <span className="absolute left-2 top-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white">Before</span>
      <span className="absolute right-2 top-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white">After</span>
    </div>
  );
}

/* ---------------------------------------------------------------- Ember reveal */

/** The top photo burns away from a point, a glowing ragged edge spreading outwards to show the next photo. */
export function EmberRevealPreview() {
  const ref = useCanvasLoop(() => {
    const pics = [loadImage(src(A)), loadImage(src(B)), loadImage(src(1062))];
    const rough = Array.from({ length: 48 }, () => 0.75 + Math.random() * 0.5);
    let idx = 0;
    let r = 0;
    let cx = 0.5;
    let cy = 0.5;
    return (ctx, w, h, _t, dt) => {
      const top = pics[idx % 3];
      const under = pics[(idx + 1) % 3];
      ctx.fillStyle = "#120a06";
      ctx.fillRect(0, 0, w, h);
      if (under.ready()) cover(ctx, under.img, w, h);
      const max = Math.hypot(w, h);
      r += dt * max * (0.12 + (r / max) * 0.6); // starts slow, then catches
      if (r > max * 1.1) {
        idx++;
        r = 0;
        cx = 0.3 + Math.random() * 0.4;
        cy = 0.3 + Math.random() * 0.4;
      }
      // The ragged hole, with a little flicker on its edge.
      const hole = new Path2D();
      const N = rough.length;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const k = rough[i % N] + Math.sin(a * 7 + r * 0.05) * 0.06;
        const x = cx * w + Math.cos(a) * r * k;
        const y = cy * h + Math.sin(a) * r * k;
        if (i) hole.lineTo(x, y);
        else hole.moveTo(x, y);
      }
      // Top photo everywhere except the hole.
      ctx.save();
      const outside = new Path2D();
      outside.rect(0, 0, w, h);
      outside.addPath(hole);
      ctx.clip(outside, "evenodd");
      if (top.ready()) cover(ctx, top.img, w, h);
      ctx.restore();
      // Charred rim and glowing embers.
      if (r > 2) {
        ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(30,10,0,0.8)";
        ctx.lineWidth = 9;
        ctx.stroke(hole);
        ctx.strokeStyle = "rgba(255,120,30,0.95)";
        ctx.lineWidth = 3;
        ctx.shadowColor = "rgba(255,150,40,1)";
        ctx.shadowBlur = 12;
        ctx.stroke(hole);
        ctx.strokeStyle = "rgba(255,230,150,0.9)";
        ctx.lineWidth = 1;
        ctx.stroke(hole);
        ctx.shadowBlur = 0;
      }
    };
  });
  return <canvas ref={ref} aria-hidden className="h-full w-full bg-[#120a06]" />;
}

/* ---------------------------------------------------------------- Particle image */

/** A photo made of small squares that swirl apart into a cloud, then fly back to rebuild the picture. */
export function ParticleImagePreview() {
  const ref = useCanvasLoop(() => {
    const pic = loadImage(src(1069, 240, 135));
    const COLS = 60;
    const ROWS = 34;
    const seeds = Array.from({ length: COLS * ROWS }, () => ({ a: Math.random() * Math.PI * 2, d: 0.2 + Math.random() * 0.8, s: Math.random() }));
    return (ctx, w, h, t) => {
      ctx.fillStyle = "#08080b";
      ctx.fillRect(0, 0, w, h);
      if (!pic.ready()) return;
      // 0 = picture, 1 = fully scattered; holds on the picture for a moment each cycle.
      const c = (Math.sin(t * 0.9) + 1) / 2;
      const spread = Math.max(0, (c - 0.25) / 0.75) ** 2;
      const img = pic.img;
      const cw = w / COLS;
      const ch = h / ROWS;
      const sw = img.naturalWidth / COLS;
      const sh = img.naturalHeight / ROWS;
      for (let j = 0; j < ROWS; j++)
        for (let i = 0; i < COLS; i++) {
          const p = seeds[j * COLS + i];
          const hx = i * cw;
          const hy = j * ch;
          // Swirl: push out from the middle and turn around it.
          const dx = hx - w / 2;
          const dy = hy - h / 2;
          const turn = spread * (1.5 + p.s * 2);
          const out = 1 + spread * p.d * 0.8;
          const x = w / 2 + (dx * Math.cos(turn) - dy * Math.sin(turn)) * out + Math.cos(p.a) * spread * w * 0.15;
          const y = h / 2 + (dx * Math.sin(turn) + dy * Math.cos(turn)) * out + Math.sin(p.a) * spread * h * 0.15;
          const size = 1 - spread * 0.5;
          ctx.drawImage(img, i * sw, j * sh, sw, sh, x, y, cw * size + 0.4, ch * size + 0.4);
        }
    };
  });
  return <canvas ref={ref} aria-hidden className="h-full w-full bg-[#08080b]" />;
}

/* ---------------------------------------------------------------- Pixel reveal */

/** Square blocks cover the photo, then clear away in a ragged diagonal sweep; then they come back. */
export function PixelRevealPreview() {
  const COLS = 16;
  const ROWS = 9;
  const [shownState, setShown] = useState(false);
  const [jitter] = useState(() => Array.from({ length: COLS * ROWS }, () => Math.random()));
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setShown((s) => !s), 2400);
    const first = setTimeout(() => setShown(true), 300);
    return () => {
      clearInterval(t);
      clearTimeout(first);
    };
  }, [reduced]);
  const shown = reduced || shownState;
  return (
    <div className="relative h-full w-full overflow-hidden bg-cover bg-center" style={{ backgroundImage: bg(1050) }}>
      <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {jitter.map((j, k) => {
          const x = k % COLS;
          const y = Math.floor(k / COLS);
          const delay = ((x + y) / (COLS + ROWS)) * 900 + j * 250;
          return <div key={k} className="bg-[#16161a]" style={{ opacity: shown ? 0 : 1, transition: `opacity 120ms steps(2) ${delay}ms` }} />;
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Pixel sculpt */

/** The photo rebuilt as raised 3D tiles; a ripple lifts the tiles around the pointer (or a wandering point). */
export function PixelSculptPreview() {
  const COLS = 16;
  const ROWS = 9;
  const box = useRef<HTMLDivElement>(null);
  const s = useRef({ t: 0, px: 0.5, py: 0.5, pointer: false });
  useFrame((dt) => {
    const st = s.current;
    st.t += dt;
    const fx = st.pointer ? st.px : 0.5 + Math.cos(st.t * 0.9) * 0.35;
    const fy = st.pointer ? st.py : 0.5 + Math.sin(st.t * 1.3) * 0.3;
    const tiles = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    tiles.forEach((c, k) => {
      const x = (k % COLS + 0.5) / COLS;
      const y = (Math.floor(k / COLS) + 0.5) / ROWS;
      const d = Math.hypot((x - fx) * 1.78, y - fy);
      const wave = Math.max(0, 1 - d * 3.2) * (0.7 + 0.3 * Math.sin(d * 30 - st.t * 8));
      c.style.transform = `translateZ(${wave * 26}px) rotateX(${(y - fy) * wave * -60}deg) rotateY(${(x - fx) * wave * 60}deg)`;
      c.style.filter = `brightness(${0.85 + wave * 0.4})`;
    });
  });
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#0c0c0f]"
      style={{ perspective: "500px" }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        Object.assign(s.current, { px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height, pointer: true });
      }}
      onPointerLeave={() => (s.current.pointer = false)}
    >
      <div ref={box} className="absolute inset-[6%] grid gap-px" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, transformStyle: "preserve-3d", transform: "rotateX(18deg)" }}>
        {Array.from({ length: COLS * ROWS }, (_, k) => (
          <div
            key={k}
            style={{
              backgroundImage: bg(1074),
              backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
              backgroundPosition: `${((k % COLS) / (COLS - 1)) * 100}% ${(Math.floor(k / COLS) / (ROWS - 1)) * 100}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Liquid reveal */

/** A soft, fading trail behind the pointer (or a wandering point) shows a second photo through the first. */
export function LiquidRevealPreview() {
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const ref = useCanvasLoop(() => {
    const top = loadImage(src(1080));
    const under = loadImage(src(1084));
    const mask = document.createElement("canvas");
    const m = mask.getContext("2d")!;
    let last: { x: number; y: number } | null = null;
    return (ctx, w, h, t) => {
      if (mask.width !== Math.round(w) || mask.height !== Math.round(h)) {
        mask.width = Math.round(w);
        mask.height = Math.round(h);
      }
      // Fade the old trail a little every frame.
      m.globalCompositeOperation = "destination-out";
      m.fillStyle = "rgba(0,0,0,0.05)";
      m.fillRect(0, 0, w, h);
      m.globalCompositeOperation = "source-over";
      const p = pointer.current
        ? { x: pointer.current.x * w, y: pointer.current.y * h }
        : { x: w / 2 + Math.cos(t * 1.1) * w * 0.32, y: h / 2 + Math.sin(t * 1.7) * h * 0.3 };
      const from = last ?? p;
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 4));
      for (let i = 1; i <= steps; i++) {
        const x = from.x + ((p.x - from.x) * i) / steps;
        const y = from.y + ((p.y - from.y) * i) / steps;
        const r = h * 0.2;
        const g = m.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(0,0,0,0.5)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        m.fillStyle = g;
        m.fillRect(x - r, y - r, r * 2, r * 2);
      }
      last = p;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, w, h);
      if (top.ready()) cover(ctx, top.img, w, h);
      if (!under.ready()) return;
      // Second photo, kept only where the trail is.
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(mask, 0, 0, w, h);
      ctx.globalCompositeOperation = "destination-over";
      cover(ctx, under.img, w, h);
      ctx.restore();
    };
  });
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="h-full w-full bg-[#111]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      }}
      onPointerLeave={() => (pointer.current = null)}
    />
  );
}

/* ---------------------------------------------------------------- Scroll mask */

/** A photo seen through a small rounded window that opens up to fill the frame as the visitor scrolls. */
export function ScrollMaskPreview() {
  const pic = useRef<HTMLDivElement>(null);
  const t = useRef(0);
  useFrame((dt) => {
    t.current += dt;
    // A pretend scroll: 0 → 1, a pause, then back.
    const p = Math.min(1, Math.max(0, (Math.sin(t.current * 0.8) + 1) / 2 * 1.3 - 0.15));
    const e = p * p * (3 - 2 * p);
    const el = pic.current;
    if (!el) return;
    const insetX = (1 - e) * 36;
    const insetY = (1 - e) * 30;
    el.style.clipPath = `inset(${insetY}% ${insetX}% round ${(1 - e) * 60 + 6}px)`;
    el.style.transform = `scale(${1.35 - e * 0.35})`;
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f1ede4]">
      <div ref={pic} className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: bg(1035) }} />
      <div className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[11px] font-medium text-[#1d1b16]/50">Scroll ↓</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Scroll portal */

/** Frames nested one inside the next; scrolling flies through each frame into the picture behind it. */
export function ScrollPortalPreview() {
  const ids = [1015, 1043, 1062, 1074, 1084];
  const n = ids.length;
  const box = useRef<HTMLDivElement>(null);
  const p = useRef(0);
  const RATIO = 2.6; // each frame is this much smaller than the one around it
  useFrame((dt) => {
    p.current = (p.current + dt * 0.35) % n;
    const frames = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    frames.forEach((f, i) => {
      // Depth of this frame behind the current one, wrapping so the flight never ends.
      const d = (((i - p.current) % n) + n) % n;
      f.style.transform = `scale(${RATIO ** -d * 1.15})`;
      f.style.zIndex = String(100 - Math.round(d * 10));
      f.style.opacity = d > n - 1 ? String(n - d) : "1";
    });
  });
  return (
    <div ref={box} className="relative h-full w-full overflow-hidden bg-[#0d0d10]">
      {ids.map((id) => (
        <div key={id} className="absolute inset-0 rounded-[10px] border-[6px] border-[#f5f1e8] bg-cover bg-center shadow-[0_0_40px_rgba(0,0,0,.6)]" style={{ backgroundImage: bg(id) }} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Tile reveal */

/** Photo tiles fly in from all sides and lock together, then a headline appears over them. */
export function TileRevealPreview() {
  const COLS = 6;
  const ROWS = 4;
  const [placed, setInPlace] = useState(false);
  const [from] = useState(() =>
    Array.from({ length: COLS * ROWS }, () => ({ x: (Math.random() - 0.5) * 300, y: (Math.random() - 0.5) * 300, r: (Math.random() - 0.5) * 120 })),
  );
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const first = setTimeout(() => setInPlace(true), 200);
    const t = setInterval(() => setInPlace((v) => !v), 3200);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [reduced]);
  const inPlace = reduced || placed;
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0f0f12]">
      <div className="absolute inset-[8%] grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
        {from.map((f, k) => (
          <div
            key={k}
            className="rounded-[2px]"
            style={{
              backgroundImage: bg(1025),
              backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
              backgroundPosition: `${((k % COLS) / (COLS - 1)) * 100}% ${(Math.floor(k / COLS) / (ROWS - 1)) * 100}%`,
              transform: inPlace ? "none" : `translate(${f.x}%, ${f.y}%) rotate(${f.r}deg) scale(.6)`,
              opacity: inPlace ? 1 : 0,
              transition: `transform 900ms cubic-bezier(.2,.8,.2,1) ${k * 25}ms, opacity 500ms ${k * 25}ms`,
            }}
          />
        ))}
      </div>
      <div
        className="absolute inset-0 grid place-items-center text-center text-[clamp(14px,7cqw,40px)] font-semibold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,.7)]"
        style={{ opacity: inPlace ? 1 : 0, transform: inPlace ? "none" : "translateY(10px)", transition: `all 600ms ease ${inPlace ? 1000 : 0}ms` }}
      >
        Your headline
      </div>
    </div>
  );
}
