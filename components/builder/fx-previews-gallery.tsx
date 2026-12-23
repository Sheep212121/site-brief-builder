"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useReducedMotion } from "./fx-previews";

/**
 * Gallery previews written for this project: album rail, bend gallery, circle gallery and concave carousel. They
 * follow the idea of four React Bits Pro components (paid, code not used), built our own way with CSS 3D transforms.
 */

const photo = (id: number, w = 240, h = 240) => `url(https://picsum.photos/id/${id}/${w}/${h})`;
const PHOTOS = [1015, 1025, 1035, 1043, 1050, 1062, 1069, 1074, 1080, 1084, 106, 110];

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

/** Drag to spin, with inertia: returns pointer handlers and a ref holding the angle (degrees) and its speed. */
function useSpin(autoSpeed: number, perPx: number) {
  const state = useRef({ angle: 0, vel: autoSpeed, dragging: false, lastX: 0 });
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    state.current.dragging = true;
    state.current.lastX = e.clientX;
    state.current.vel = 0;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (!s.dragging) return;
    const d = (e.clientX - s.lastX) * perPx;
    s.lastX = e.clientX;
    s.angle += d;
    s.vel = d * 60; // degrees per second, from this frame's movement
  };
  const up = () => {
    state.current.dragging = false;
  };
  const step = (dt: number) => {
    const s = state.current;
    if (s.dragging) return;
    // Let go: the spin glides and eases back to a slow drift.
    s.vel += (autoSpeed - s.vel) * Math.min(1, dt * 1.5);
    s.angle += s.vel * dt;
  };
  return { state, step, handlers: { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up } };
}

/* ---------------------------------------------------------------- Album rail */

/** A fanned row of album sleeves; the one in focus lifts and its record slides out. Hover a sleeve to pick it. */
export function AlbumRailPreview() {
  const ids = PHOTOS.slice(0, 6);
  const [active, setActive] = useState(2);
  const [hovering, setHovering] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (hovering || reduced) return;
    const t = setInterval(() => setActive((a) => (a + 1) % ids.length), 1600);
    return () => clearInterval(t);
  }, [hovering, reduced, ids.length]);
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#14110f]" onPointerLeave={() => setHovering(false)}>
      <div className="relative flex items-center" style={{ perspective: "700px" }}>
        {ids.map((id, i) => {
          const on = i === active;
          const off = i - active;
          return (
            <div
              key={id}
              onPointerEnter={() => {
                setHovering(true);
                setActive(i);
              }}
              className="relative -ml-[7cqw] first:ml-0"
              style={{
                zIndex: on ? 20 : 10 - Math.abs(off),
                transform: `translateY(${on ? -6 : 0}%) rotateY(${on ? 0 : off < 0 ? 28 : -28}deg) scale(${on ? 1.08 : 0.92})`,
                transition: "transform 500ms cubic-bezier(.2,.8,.2,1)",
              }}
            >
              {/* The record slides out to the right of its sleeve. */}
              <div
                aria-hidden
                className="absolute inset-y-[4%] left-0 aspect-square rounded-full"
                style={{
                  background: "repeating-radial-gradient(circle, #111 0 2px, #1c1c1c 2px 4px)",
                  transform: `translateX(${on ? 52 : 4}%) rotate(${on ? 200 : 0}deg)`,
                  transition: "transform 700ms cubic-bezier(.2,.8,.2,1)",
                }}
              >
                <div className="absolute inset-[34%] rounded-full bg-cover bg-center" style={{ backgroundImage: photo(id, 80, 80) }} />
              </div>
              <div className="relative aspect-square w-[20cqw] rounded-[4px] bg-cover bg-center shadow-[0_10px_30px_rgba(0,0,0,.6)]" style={{ backgroundImage: photo(id) }} />
            </div>
          );
        })}
      </div>
      <div className="absolute bottom-3 left-0 right-0 text-center text-[11px] font-medium text-white/55">Point at a sleeve</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Bend gallery */

/** A column of photos scrolling up; each one tilts back as it moves away from the middle, so the column bends. */
export function BendGalleryPreview() {
  const ids = [...PHOTOS.slice(0, 8), ...PHOTOS.slice(0, 8)];
  const box = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const place = () => {
    const el = box.current;
    if (!el) return;
    const h = el.clientHeight;
    const cards = [...el.children] as HTMLElement[];
    const gap = h * 0.4;
    const loop = gap * (ids.length / 2);
    cards.forEach((c, i) => {
      let y = (i * gap - offset.current) % (loop * 2);
      if (y < -gap) y += loop * 2;
      const fromMid = (y - h / 2 + gap / 2) / h; // -1 above … 1 below
      c.style.transform = `translateY(${y}px) rotateX(${Math.max(-80, Math.min(80, fromMid * -150))}deg) scale(${1 - Math.abs(fromMid) * 0.25})`;
      c.style.opacity = String(Math.max(0, 1 - Math.abs(fromMid) * 0.8));
    });
  };
  useEffect(place);
  useFrame((dt) => {
    offset.current += dt * 40;
    place();
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0d0f14]">
      <div ref={box} className="absolute inset-0" style={{ perspective: "400px" }}>
        {ids.map((id, i) => (
          <div
            key={i}
            className="absolute left-1/2 top-0 aspect-[16/9] w-[32cqw] -ml-[16cqw] rounded-lg bg-cover bg-center shadow-[0_10px_30px_rgba(0,0,0,.5)]"
            style={{ backgroundImage: photo(id, 320, 180), transformOrigin: "50% 50%" }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Circle gallery */

/** Photos on a flat ring that drifts round; drag it to spin, and it glides to a stop with inertia. */
export function CircleGalleryPreview() {
  const ids = PHOTOS.slice(0, 10);
  const ring = useRef<HTMLDivElement>(null);
  const { state, step, handlers } = useSpin(12, 0.5);
  const paint = () => {
    if (ring.current) ring.current.style.transform = `rotate(${state.current.angle}deg)`;
  };
  useFrame((dt) => {
    step(dt);
    paint();
  });
  return (
    <div className="relative grid h-full w-full touch-pan-y cursor-grab select-none place-items-center overflow-hidden bg-[#f4f0e8] active:cursor-grabbing" {...handlers}>
      <div ref={ring} className="absolute left-1/2 top-[108%] aspect-square w-[120cqw] -translate-x-1/2 -translate-y-1/2">
        {ids.map((id, i) => (
          <div key={id} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${(i * 360) / ids.length}deg) translateY(-46cqw)` }}>
            <div className="-ml-[8cqw] -mt-[10cqw] aspect-[4/5] w-[16cqw] rounded-lg bg-cover bg-center shadow-md" style={{ backgroundImage: photo(id, 200, 250) }} />
          </div>
        ))}
      </div>
      <div className="absolute bottom-3 text-[11px] font-medium text-[#1d1b16]/60">Drag to spin ← →</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Concave carousel */

/** A gallery wall curving round the viewer, like standing inside a ring of pictures. Drifts slowly; drag to turn it. */
export function ConcaveCarouselPreview() {
  const ids = PHOTOS.slice(0, 12);
  const ring = useRef<HTMLDivElement>(null);
  const { state, step, handlers } = useSpin(-8, 0.25);
  useFrame((dt) => {
    step(dt);
    if (ring.current) ring.current.style.transform = `translateZ(30cqw) rotateY(${state.current.angle}deg)`;
  });
  return (
    <div className="relative h-full w-full touch-pan-y cursor-grab select-none overflow-hidden bg-[#0b0b10] active:cursor-grabbing" style={{ perspective: "260px" }} {...handlers}>
      <div ref={ring} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d", transform: "translateZ(30cqw)" }}>
        {ids.map((id, i) => (
          <div
            key={id}
            className="absolute -ml-[12cqw] -mt-[9cqw] aspect-[4/3] w-[24cqw] rounded-md bg-cover bg-center"
            // Each picture faces the middle of the ring, so the wall curves towards the viewer.
            style={{ backgroundImage: photo(id, 240, 180), transform: `rotateY(${(i * 360) / ids.length}deg) translateZ(-60cqw)`, backfaceVisibility: "hidden" }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,.7))]" />
      <div className="absolute bottom-3 left-0 right-0 text-center text-[11px] font-medium text-white/55">Drag to turn ← →</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Constellation gallery */

type Shape = (i: number, n: number) => [number, number, number];
const SHAPES: Shape[] = [
  // Ring
  (i, n) => {
    const a = (i / n) * Math.PI * 2;
    return [Math.cos(a) * 34, 0, Math.sin(a) * 34];
  },
  // Spiral
  (i, n) => {
    const a = (i / n) * Math.PI * 5;
    const r = 8 + (i / n) * 30;
    return [Math.cos(a) * r, (i / n - 0.5) * 40, Math.sin(a) * r];
  },
  // Globe
  (i, n) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    return [Math.cos(a) * r * 26, y * 26, Math.sin(a) * r * 26];
  },
];

/** Small photo cards that glide between a ring, a spiral and a globe while the whole group turns. */
export function ConstellationPreview() {
  const ids = Array.from({ length: 24 }, (_, i) => PHOTOS[i % PHOTOS.length]);
  const [shape, setShape] = useState(0);
  const reduced = useReducedMotion();
  const group = useRef<HTMLDivElement>(null);
  const spin = useRef(0);
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setShape((s) => (s + 1) % SHAPES.length), 2600);
    return () => clearInterval(t);
  }, [reduced]);
  useFrame((dt) => {
    spin.current += dt * 18;
    if (group.current) group.current.style.transform = `rotateX(-12deg) rotateY(${spin.current}deg)`;
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07080f]" style={{ perspective: "600px" }}>
      <div ref={group} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d", transform: "rotateX(-12deg)" }}>
        {ids.map((id, i) => {
          const [x, y, z] = SHAPES[shape](i, ids.length);
          return (
            <div
              key={i}
              className="absolute -ml-[4cqw] -mt-[3cqw] aspect-[4/3] w-[8cqw] rounded-[3px] bg-cover bg-center"
              style={{
                backgroundImage: photo(id, 120, 90),
                transform: `translate3d(${x}cqw, ${y}cqw, ${z}cqw)`,
                transition: `transform 1200ms cubic-bezier(.6,0,.2,1) ${i * 18}ms`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Depth ribbon */

/** A ribbon of photos winding towards the viewer through 3D space, like a road of pictures. */
export function DepthRibbonPreview() {
  const ids = PHOTOS.slice(0, 12);
  const box = useRef<HTMLDivElement>(null);
  const travel = useRef(0);
  const place = () => {
    const cards = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    const n = cards.length;
    cards.forEach((c, i) => {
      // s runs 0 (far) to 1 (near) and wraps, so the ribbon never ends.
      const s = (((i / n + travel.current) % 1) + 1) % 1;
      const p = s * Math.PI * 3;
      const x = Math.sin(p) * 30;
      const y = Math.cos(p * 0.7) * 10;
      const z = -220 + s * 240;
      const turn = Math.cos(p) * 35;
      c.style.transform = `translate3d(${x}cqw, ${y}cqw, ${z}cqw) rotateY(${turn}deg)`;
      c.style.opacity = String(Math.min(1, s * 4) * Math.min(1, (1 - s) * 6));
      c.style.zIndex = String(Math.round(s * 100));
    });
  };
  useEffect(place);
  useFrame((dt) => {
    travel.current += dt * 0.06;
    place();
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_center,#1b1630,#07060c)]" style={{ perspective: "300px" }}>
      <div ref={box} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
        {ids.map((id) => (
          <div key={id} className="absolute -ml-[11cqw] -mt-[7cqw] aspect-[16/10] w-[22cqw] rounded-md bg-cover bg-center shadow-[0_8px_24px_rgba(0,0,0,.6)]" style={{ backgroundImage: photo(id, 220, 140) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Dolly gallery */

/** Photos hang one behind another; the camera flies forward through them, each fading as it passes. */
export function DollyGalleryPreview() {
  const ids = PHOTOS.slice(0, 8);
  const box = useRef<HTMLDivElement>(null);
  const travel = useRef(0);
  const place = () => {
    const cards = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    const n = cards.length;
    const GAP = 32; // cqw between pictures
    cards.forEach((c, i) => {
      const z = ((((i * GAP - travel.current) % (n * GAP)) + n * GAP) % (n * GAP)); // 0 = at the camera
      const side = i % 2 ? 1 : -1;
      c.style.transform = `translate3d(${side * 17}cqw, ${((i % 3) - 1) * 7}cqw, ${-z + 40}cqw)`;
      c.style.opacity = String(Math.min(1, z / 30) * Math.min(1, (n * GAP - z) / 60));
      c.style.zIndex = String(1000 - Math.round(z));
    });
  };
  useEffect(place);
  useFrame((dt) => {
    travel.current += dt * 45;
    place();
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f3efe7]" style={{ perspective: "320px" }}>
      <div ref={box} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
        {ids.map((id) => (
          <div key={id} className="absolute -ml-[13cqw] -mt-[9cqw] aspect-[4/3] w-[26cqw] rounded-md bg-cover bg-center shadow-[0_10px_30px_rgba(0,0,0,.25)]" style={{ backgroundImage: photo(id, 260, 195) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Elastic reel */

/** A row of thin photo slices; the one under the pointer swells open into the full picture with a springy stretch. */
export function ElasticReelPreview() {
  const ids = PHOTOS.slice(0, 9);
  const [open, setOpen] = useState(4);
  const [hovering, setHovering] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (hovering || reduced) return;
    const t = setInterval(() => setOpen((o) => (o + 1) % ids.length), 1500);
    return () => clearInterval(t);
  }, [hovering, reduced, ids.length]);
  return (
    <div className="flex h-full w-full items-center bg-[#101012] px-[4cqw]" onPointerLeave={() => setHovering(false)}>
      <div className="flex h-[62%] w-full gap-[1cqw]">
        {ids.map((id, i) => {
          const d = Math.abs(i - open);
          return (
            <div
              key={id}
              onPointerEnter={() => {
                setHovering(true);
                setOpen(i);
              }}
              className="min-w-0 rounded-md bg-cover bg-center"
              style={{
                backgroundImage: photo(id, 320, 240),
                // Neighbours open a little too, so the row bulges around the pointer.
                flexGrow: d === 0 ? 8 : d === 1 ? 2 : 1,
                transition: "flex-grow 650ms linear(0, 0.7 20%, 1.08 42%, 0.98 62%, 1.01 80%, 1)",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Lenticular carousel */

/** Cards cut into thin vertical strips that turn over one after another, swapping to the next photo like a lenticular print. */
export function LenticularPreview() {
  const STRIPS = 10;
  const pairs = [
    [PHOTOS[0], PHOTOS[5]],
    [PHOTOS[1], PHOTOS[6]],
    [PHOTOS[2], PHOTOS[7]],
  ];
  const [flipped, setFlipped] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setFlipped((f) => !f), 2200);
    return () => clearInterval(t);
  }, [reduced]);
  return (
    <div className="flex h-full w-full items-center justify-center gap-[3cqw] bg-[#0e0e12]" style={{ perspective: "700px" }}>
      {pairs.map(([a, b], card) => (
        <div key={card} className="flex aspect-[3/4] w-[24cqw]" style={{ transform: `rotateY(${(card - 1) * -14}deg)` }}>
          {Array.from({ length: STRIPS }, (_, s) => {
            const pos = `${(s / (STRIPS - 1)) * 100}% 50%`;
            const face = "absolute inset-0 bg-cover [backface-visibility:hidden]";
            return (
              <div
                key={s}
                className="relative h-full flex-1"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${flipped ? 180 : 0}deg)`,
                  transition: `transform 700ms cubic-bezier(.5,0,.2,1) ${(card * STRIPS + s) * 22}ms`,
                }}
              >
                <div className={face} style={{ backgroundImage: photo(a, 240, 320), backgroundSize: `${STRIPS * 100}% 100%`, backgroundPosition: pos }} />
                <div className={face} style={{ backgroundImage: photo(b, 240, 320), backgroundSize: `${STRIPS * 100}% 100%`, backgroundPosition: pos, transform: "rotateY(180deg)" }} />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Gradient carousel */

/** A 3D card carousel; the background takes its colour from the card in front. */
export function GradientCarouselPreview() {
  const cards = [
    { id: PHOTOS[0], tint: "#2f6f8f" },
    { id: PHOTOS[1], tint: "#7a6a3a" },
    { id: PHOTOS[3], tint: "#3d6b4a" },
    { id: PHOTOS[6], tint: "#6b4a7a" },
    { id: PHOTOS[8], tint: "#8a4b3b" },
  ];
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setActive((a) => (a + 1) % cards.length), 1800);
    return () => clearInterval(t);
  }, [reduced, cards.length]);
  const n = cards.length;
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ background: `radial-gradient(ellipse at 50% 40%, ${cards[active].tint}, #0a0a0c 75%)`, transition: "background 900ms ease" }}
    >
      <div className="absolute inset-0" style={{ perspective: "600px" }}>
        {cards.map((c, i) => {
          let off = i - active;
          if (off > n / 2) off -= n;
          if (off < -n / 2) off += n;
          return (
            <div
              key={c.id}
              className="absolute left-1/2 top-1/2 -ml-[14cqw] -mt-[18cqw] aspect-[4/5] w-[28cqw] rounded-xl bg-cover bg-center shadow-[0_20px_40px_rgba(0,0,0,.5)]"
              style={{
                backgroundImage: photo(c.id, 240, 300),
                transform: `translateX(${off * 22}cqw) translateZ(${-Math.abs(off) * 90}px) rotateY(${off * -30}deg)`,
                zIndex: 10 - Math.abs(off),
                opacity: Math.abs(off) > 2 ? 0 : 1,
                transition: "transform 700ms cubic-bezier(.2,.8,.2,1), opacity 500ms",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Momentum ring */

/** A drum of photos that spins in bursts, blurring with speed, then clicks into place on the nearest one. */
export function MomentumRingPreview() {
  const ids = PHOTOS.slice(0, 10);
  const n = ids.length;
  const STEP = 360 / n;
  const drum = useRef<HTMLDivElement>(null);
  const s = useRef({ angle: 0, vel: 0, wait: 0.6 });
  useFrame((dt) => {
    const st = s.current;
    st.wait -= dt;
    if (st.wait <= 0) {
      st.vel = 500 + Math.random() * 400; // a flick
      st.wait = 2.6;
    }
    st.vel *= Math.exp(-dt * 2.2);
    if (Math.abs(st.vel) < 40) {
      // Slow enough: spring onto the nearest photo.
      const target = Math.round(st.angle / STEP) * STEP;
      st.vel = 0;
      st.angle += (target - st.angle) * Math.min(1, dt * 10);
    } else st.angle += st.vel * dt;
    if (drum.current) {
      drum.current.style.transform = `translateZ(-34cqw) rotateX(${-st.angle}deg)`;
      drum.current.style.filter = `blur(${Math.min(4, Math.abs(st.vel) / 160)}px)`;
    }
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0c10]" style={{ perspective: "500px" }}>
      <div ref={drum} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d", transform: "translateZ(-34cqw)" }}>
        {ids.map((id, i) => (
          <div
            key={id}
            className="absolute -ml-[20cqw] -mt-[10cqw] aspect-[2/1] w-[40cqw] rounded-lg bg-cover bg-center [backface-visibility:hidden]"
            style={{ backgroundImage: photo(id, 320, 160), transform: `rotateX(${i * STEP}deg) translateZ(34cqw)` }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(#0c0c10,transparent_30%,transparent_70%,#0c0c10)]" />
    </div>
  );
}

/* ---------------------------------------------------------------- Orbit reel */

/** A turning wheel of cards that gathers into a sweeping arc, then opens back into a full wheel. */
export function OrbitReelPreview() {
  const ids = PHOTOS.slice(0, 12);
  const n = ids.length;
  const box = useRef<HTMLDivElement>(null);
  const s = useRef({ spin: 0, t: 0, spread: 360 });
  useFrame((dt) => {
    const st = s.current;
    st.t += dt;
    st.spin += dt * 20;
    // Breathes between a full wheel (360°) and an arc (140°) every few seconds.
    const goal = Math.sin(st.t * 0.9) > 0 ? 140 : 360;
    st.spread += (goal - st.spread) * Math.min(1, dt * 2.5);
    const cards = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    cards.forEach((c, i) => {
      const a = st.spin * (st.spread / 360) + (i / (n - (st.spread < 359 ? 1 : 0))) * st.spread - st.spread / 2;
      c.style.transform = `rotate(${a}deg) translateY(-34cqw) rotate(${-a * 0.3}deg)`;
    });
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f1ede4]">
      <div ref={box} className="absolute left-1/2 top-[72%] h-0 w-0">
        {ids.map((id) => (
          <div key={id} className="absolute -ml-[6cqw] -mt-[8cqw] aspect-[3/4] w-[12cqw] rounded-md bg-cover bg-center shadow-md" style={{ backgroundImage: photo(id, 150, 200) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Parallax carousel */

/** A drag carousel where each photo slides inside its frame slower than the frame, giving a sense of depth. */
export function ParallaxCarouselPreview() {
  const ids = [...PHOTOS.slice(0, 8), ...PHOTOS.slice(0, 8)];
  const track = useRef<HTMLDivElement>(null);
  const s = useRef({ x: 0, vel: -40, dragging: false, lastX: 0 });
  const place = () => {
    const el = track.current;
    if (!el) return;
    const frames = [...el.children] as HTMLElement[];
    const W = el.parentElement!.clientWidth;
    const cardW = W * 0.4;
    const gap = W * 0.03;
    const loop = (cardW + gap) * (ids.length / 2);
    frames.forEach((f, i) => {
      let x = (i * (cardW + gap) + s.current.x) % (loop * 2);
      if (x < -cardW) x += loop * 2;
      f.style.transform = `translateX(${x}px)`;
      // How far the frame is from the middle of the view, -1 … 1: the picture inside moves the other way.
      const off = (x + cardW / 2 - W / 2) / W;
      (f.firstElementChild as HTMLElement).style.transform = `translateX(${off * -30}%)`;
    });
  };
  useEffect(place);
  useFrame((dt) => {
    const st = s.current;
    if (!st.dragging) {
      st.vel += (-40 - st.vel) * Math.min(1, dt * 1.2);
      st.x += st.vel * dt;
    }
    place();
  });
  const handlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      Object.assign(s.current, { dragging: true, lastX: e.clientX, vel: 0 });
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const st = s.current;
      if (!st.dragging) return;
      const d = e.clientX - st.lastX;
      st.lastX = e.clientX;
      st.x += d;
      st.vel = d * 60;
    },
    onPointerUp: () => {
      s.current.dragging = false;
    },
  };
  return (
    <div className="relative h-full w-full touch-pan-y cursor-grab select-none overflow-hidden bg-[#111] active:cursor-grabbing" {...handlers} onPointerCancel={handlers.onPointerUp}>
      <div ref={track} className="absolute inset-y-[14%] left-0 right-0">
        {ids.map((id, i) => (
          <div key={i} className="absolute inset-y-0 left-0 w-[40%] overflow-hidden rounded-lg">
            <div className="absolute inset-y-0 -left-[25%] -right-[25%] bg-cover bg-center" style={{ backgroundImage: photo(id, 420, 260) }} />
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute bottom-[3%] left-0 right-0 text-center text-[11px] font-medium text-white/55">Drag ← →</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Passage gallery */

/** A tunnel lined with photos on its walls, floor and ceiling, gliding past as the viewer moves through. */
export function PassagePreview() {
  const ids = PHOTOS.slice(0, 12);
  const box = useRef<HTMLDivElement>(null);
  const travel = useRef(0);
  const DEPTH = 6; // photos per wall
  const SPAN = 30; // cqw between photos along the tunnel
  const walls = [
    { t: "translateX(-30cqw) rotateY(90deg)" },
    { t: "translateX(30cqw) rotateY(-90deg)" },
    { t: "translateY(-18cqw) rotateX(-90deg)" },
    { t: "translateY(18cqw) rotateX(90deg)" },
  ];
  const place = () => {
    const cards = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    cards.forEach((c, k) => {
      const wall = walls[k % 4];
      const slot = Math.floor(k / 4);
      const z = (((slot * SPAN - travel.current) % (DEPTH * SPAN)) + DEPTH * SPAN) % (DEPTH * SPAN);
      c.style.transform = `translateZ(${20 - z}cqw) ${wall.t}`;
      c.style.opacity = String(Math.min(1, (DEPTH * SPAN - z) / 50));
    });
  };
  useEffect(place);
  useFrame((dt) => {
    travel.current += dt * 22;
    place();
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050507]" style={{ perspective: "180px" }}>
      <div ref={box} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
        {Array.from({ length: DEPTH * 4 }, (_, k) => (
          <div key={k} className="absolute -ml-[13cqw] -mt-[9cqw] aspect-[3/2] w-[26cqw] rounded-sm bg-cover bg-center" style={{ backgroundImage: photo(ids[k % ids.length], 240, 160) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Prism carousel */

/** A coverflow of grey photos; as each one reaches the front, colour sweeps across it. */
export function PrismCarouselPreview() {
  const ids = PHOTOS.slice(0, 7);
  const n = ids.length;
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setActive((a) => (a + 1) % n), 2000);
    return () => clearInterval(t);
  }, [reduced, n]);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0d0d11]" style={{ perspective: "600px" }}>
      {ids.map((id, i) => {
        let off = i - active;
        if (off > n / 2) off -= n;
        if (off < -n / 2) off += n;
        const on = off === 0;
        return (
          <div
            key={id}
            className="absolute left-1/2 top-1/2 -ml-[15cqw] -mt-[13cqw] aspect-[6/5] w-[30cqw] overflow-hidden rounded-lg shadow-[0_16px_40px_rgba(0,0,0,.6)]"
            style={{
              transform: `translateX(${off * 19}cqw) translateZ(${on ? 0 : -120}px) rotateY(${on ? 0 : off < 0 ? 50 : -50}deg)`,
              zIndex: 10 - Math.abs(off),
              opacity: Math.abs(off) > 3 ? 0 : 1,
              transition: "transform 700ms cubic-bezier(.2,.8,.2,1), opacity 400ms",
            }}
          >
            <div className="absolute inset-0 bg-cover bg-center grayscale" style={{ backgroundImage: photo(id, 300, 250) }} />
            {/* The colour copy is uncovered left to right, led by a thin rainbow edge. */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: photo(id, 300, 250), clipPath: `inset(0 ${on ? 0 : 100}% 0 0)`, transition: on ? "clip-path 900ms ease 300ms" : "clip-path 200ms" }}
            />
            <div
              aria-hidden
              className="absolute inset-y-0 w-[12%] bg-[linear-gradient(90deg,transparent,#f0f,#0ff,#ff0,transparent)] opacity-70 mix-blend-screen"
              style={{ left: on ? "100%" : "-12%", transition: on ? "left 900ms ease 300ms" : "none" }}
            />
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- Rotating cards */

/** A ring of cards facing outwards that turns in 3D; drag to spin it, and it glides to a stop. */
export function RotatingCardsPreview() {
  const ids = PHOTOS.slice(0, 9);
  const ring = useRef<HTMLDivElement>(null);
  const { state, step, handlers } = useSpin(14, 0.4);
  useFrame((dt) => {
    step(dt);
    if (ring.current) ring.current.style.transform = `rotateX(-10deg) rotateY(${state.current.angle}deg)`;
  });
  return (
    <div className="relative h-full w-full touch-pan-y cursor-grab select-none overflow-hidden bg-[radial-gradient(ellipse_at_center,#232035,#0a0a0f)] active:cursor-grabbing" style={{ perspective: "700px" }} {...handlers}>
      <div ref={ring} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: "preserve-3d", transform: "rotateX(-10deg)" }}>
        {ids.map((id, i) => (
          <div
            key={id}
            className="absolute -ml-[8cqw] -mt-[10.5cqw] aspect-[3/4] w-[16cqw] rounded-lg bg-cover bg-center shadow-[0_10px_30px_rgba(0,0,0,.5)]"
            style={{ backgroundImage: photo(id, 180, 240), transform: `rotateY(${(i * 360) / ids.length}deg) translateZ(30cqw)` }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute bottom-[3%] left-0 right-0 text-center text-[11px] font-medium text-white/55">Drag to spin ← →</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Skewed carousel */

/** A row of cards that slides a step at a time, leaning into the move and straightening as it stops. */
export function SkewedCarouselPreview() {
  const ids = [...PHOTOS.slice(0, 8), ...PHOTOS.slice(0, 8)];
  const track = useRef<HTMLDivElement>(null);
  const s = useRef({ x: 0, target: 0, wait: 0.8 });
  useFrame((dt) => {
    const st = s.current;
    st.wait -= dt;
    if (st.wait <= 0) {
      st.target -= 1;
      st.wait = 1.6;
    }
    const before = st.x;
    st.x += (st.target - st.x) * Math.min(1, dt * 4);
    const speed = (st.x - before) / Math.max(dt, 0.001); // cards per second
    const el = track.current;
    if (!el) return;
    const W = el.parentElement!.clientWidth;
    const step = W * 0.34;
    const loop = step * (ids.length / 2);
    ([...el.children] as HTMLElement[]).forEach((c, i) => {
      let x = (i * step + st.x * step) % (loop * 2);
      if (x < -step) x += loop * 2;
      c.style.transform = `translateX(${x}px) skewX(${Math.max(-18, Math.min(18, speed * 9))}deg)`;
    });
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#121214]">
      <div ref={track} className="absolute inset-y-[16%] left-[6%] right-0">
        {ids.map((id, i) => (
          <div key={i} className="absolute inset-y-0 left-0 w-[30%] rounded-lg bg-cover bg-center" style={{ backgroundImage: photo(id, 220, 280) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Scroll bend */

/** A strip of photos that bows out when the scroll speeds up one way and pinches in when it goes the other. */
export function ScrollBendPreview() {
  const ids = [...PHOTOS.slice(0, 7), ...PHOTOS.slice(0, 7)];
  const track = useRef<HTMLDivElement>(null);
  const s = useRef({ x: 0, t: 0 });
  useFrame((dt) => {
    const st = s.current;
    st.t += dt;
    // A pretend scroll that surges forward, then back.
    const speed = Math.sin(st.t * 0.8) * 160;
    st.x -= speed * dt;
    const el = track.current;
    if (!el) return;
    const W = el.parentElement!.clientWidth;
    const step = W * 0.27;
    const loop = step * (ids.length / 2);
    ([...el.children] as HTMLElement[]).forEach((c, i) => {
      let x = ((i * step + st.x) % (loop * 2) + loop * 2) % (loop * 2);
      if (x > W + step) x -= loop * 2;
      const u = (x + step / 2) / W - 0.5; // -0.5 … 0.5 across the view
      const bow = speed / 160; // -1 pinch … 1 bulge
      const lift = bow * (1 - 4 * u * u) * 18; // % of card height
      c.style.transform = `translateX(${x}px) translateY(${-lift}%) rotate(${bow * u * 24}deg) scaleY(${1 + bow * (1 - 4 * u * u) * 0.12})`;
    });
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f2eee6]">
      <div ref={track} className="absolute inset-y-[28%] left-0 right-0">
        {ids.map((id, i) => (
          <div key={i} className="absolute inset-y-0 left-0 w-[24%] rounded-md bg-cover bg-center shadow-md" style={{ backgroundImage: photo(id, 200, 200) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Reel gallery */

/** Three tilted reels of photos gliding in opposite directions, like film strips. */
export function ReelGalleryPreview() {
  const cols = [PHOTOS.slice(0, 5), PHOTOS.slice(4, 9), PHOTOS.slice(7, 12)];
  const box = useRef<HTMLDivElement>(null);
  const t = useRef(0);
  useFrame((dt) => {
    t.current += dt;
    const reels = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    reels.forEach((r, k) => {
      const dir = k % 2 ? 1 : -1;
      const h = r.scrollHeight / 2;
      const y = ((t.current * 30 * dir) % h + h) % h;
      (r.firstElementChild as HTMLElement).style.transform = `translateY(${-y}px)`;
    });
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0f0f12]">
      <div ref={box} className="absolute -inset-[20%] flex justify-center gap-[3cqw]" style={{ transform: "rotate(-14deg)" }}>
        {cols.map((ids, k) => (
          <div key={k} className="h-full w-[22cqw] overflow-hidden">
            <div className="flex flex-col gap-[3cqw]">
              {[...ids, ...ids].map((id, i) => (
                <div key={i} className="aspect-[4/5] w-full rounded-md bg-cover bg-center" style={{ backgroundImage: photo(id, 200, 250) }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Spin shutter */

/** Photos fan out from the middle like a camera shutter opening, spin round, and the one nearest the pointer comes into focus. */
export function SpinShutterPreview() {
  const ids = PHOTOS.slice(0, 8);
  const n = ids.length;
  const box = useRef<HTMLDivElement>(null);
  const s = useRef({ t: 0, open: 0, px: 0.5, py: 0.5, pointer: false });
  useFrame((dt) => {
    const st = s.current;
    st.t += dt;
    // Opens and closes in a slow cycle.
    const goal = Math.sin(st.t * 0.7) > -0.6 ? 1 : 0;
    st.open += (goal - st.open) * Math.min(1, dt * 3);
    const el = box.current;
    if (!el) return;
    const spin = st.t * 20 + (1 - st.open) * 120;
    const fx = st.pointer ? st.px : 0.5 + Math.cos(st.t * 0.8) * 0.3;
    const fy = st.pointer ? st.py : 0.5 + Math.sin(st.t * 0.8) * 0.3;
    ([...el.children] as HTMLElement[]).forEach((c, i) => {
      const a = ((i / n) * 360 + spin) * (Math.PI / 180);
      const r = 30 * st.open; // cqw
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r * 0.62;
      // Distance to the focus point (both in 0…1 of the box).
      const d = Math.hypot(0.5 + x / 100 - fx, 0.5 + (y / 100) * 1.78 - fy);
      const focus = Math.max(0, 1 - d * 3);
      c.style.transform = `translate(${x}cqw, ${y}cqw) rotate(${(a * 180) / Math.PI + 90}deg) scale(${0.85 + focus * 0.35})`;
      c.style.filter = `blur(${(1 - focus) * 2.5}px) brightness(${0.6 + focus * 0.4})`;
      c.style.zIndex = String(Math.round(focus * 10));
    });
  });
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#0b0b0e]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        Object.assign(s.current, { px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height, pointer: true });
      }}
      onPointerLeave={() => (s.current.pointer = false)}
    >
      <div ref={box} className="absolute left-1/2 top-1/2 h-0 w-0">
        {ids.map((id) => (
          <div key={id} className="absolute -ml-[8cqw] -mt-[10cqw] aspect-[4/5] w-[16cqw] rounded-md bg-cover bg-center" style={{ backgroundImage: photo(id, 160, 200) }} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Tilted tiles */

/** A wall of photo columns tipped back in 3D, each column scrolling past at its own pace. */
export function TiltedTilesPreview() {
  const cols = Array.from({ length: 5 }, (_, k) => PHOTOS.slice(k, k + 5));
  const box = useRef<HTMLDivElement>(null);
  const t = useRef(0);
  useFrame((dt) => {
    t.current += dt;
    const columns = box.current ? ([...box.current.children] as HTMLElement[]) : [];
    columns.forEach((c, k) => {
      const h = c.scrollHeight / 2;
      const y = ((t.current * (18 + k * 6) * (k % 2 ? -1 : 1)) % h + h) % h;
      (c.firstElementChild as HTMLElement).style.transform = `translateY(${-y}px)`;
    });
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e9e5dc]" style={{ perspective: "500px" }}>
      <div ref={box} className="absolute -inset-[30%] flex justify-center gap-[2cqw]" style={{ transform: "rotateX(38deg) rotateZ(-22deg)" }}>
        {cols.map((ids, k) => (
          <div key={k} className="h-full w-[16cqw] overflow-hidden">
            <div className="flex flex-col gap-[2cqw]">
              {[...ids, ...ids].map((id, i) => (
                <div key={i} className="aspect-[3/4] w-full rounded bg-cover bg-center shadow" style={{ backgroundImage: photo(id, 150, 200) }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Tumble carousel */

/** A row of cards that turns end over end each time the carousel moves on a step. */
export function TumbleCarouselPreview() {
  const ids = PHOTOS.slice(0, 7);
  const n = ids.length;
  const [step, setStep] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setStep((s) => s + 1), 1900);
    return () => clearInterval(t);
  }, [reduced]);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141318]" style={{ perspective: "700px" }}>
      {ids.map((id, i) => {
        let off = (i - step) % n;
        if (off < -n / 2) off += n;
        if (off > n / 2) off -= n;
        return (
          <div
            key={id}
            className="absolute left-1/2 top-1/2 -ml-[11cqw] -mt-[14cqw] aspect-[4/5] w-[22cqw] rounded-lg bg-cover bg-center shadow-[0_12px_30px_rgba(0,0,0,.5)]"
            style={{
              backgroundImage: photo(id, 220, 275),
              // Each step adds a full turn, so the card flips over once as it slides.
              transform: `translateX(${off * 26}cqw) rotateX(${step * 360}deg) scale(${off === 0 ? 1.1 : 0.88})`,
              opacity: Math.abs(off) > 2 ? 0 : 1,
              transition: `transform 900ms cubic-bezier(.6,0,.2,1) ${(off + 3) * 60}ms, opacity 300ms`,
            }}
          />
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- Twisting gallery */

/** A column of photos scrolling up that twist and sway as they pass the middle. */
export function TwistingGalleryPreview() {
  const ids = [...PHOTOS.slice(2, 9), ...PHOTOS.slice(2, 9)];
  const box = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  useFrame((dt) => {
    offset.current += dt * 32;
    const el = box.current;
    if (!el) return;
    const h = el.clientHeight;
    const gap = h * 0.45;
    const loop = gap * (ids.length / 2);
    ([...el.children] as HTMLElement[]).forEach((c, i) => {
      let y = (i * gap - offset.current) % (loop * 2);
      if (y < -gap) y += loop * 2;
      const u = (y + gap / 2 - h / 2) / h; // -0.5 top … 0.5 bottom
      c.style.transform = `translateY(${y}px) translateX(${Math.sin(u * 5) * 18}cqw) rotateY(${u * 120}deg) rotateZ(${Math.sin(u * 4) * 12}deg)`;
    });
  });
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0e1013]">
      <div ref={box} className="absolute inset-0" style={{ perspective: "500px" }}>
        {ids.map((id, i) => (
          <div key={i} className="absolute left-1/2 top-0 -ml-[15cqw] aspect-[16/10] w-[30cqw] rounded-md bg-cover bg-center" style={{ backgroundImage: photo(id, 240, 150) }} />
        ))}
      </div>
    </div>
  );
}
