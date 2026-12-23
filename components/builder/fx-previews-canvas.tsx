"use client";

import { useEffect, useRef } from "react";

/**
 * Canvas effect previews written for this project: Neural flash, Glowing wave and Circuit flash. They follow the idea
 * of three React Bits Pro backgrounds (paid, code not used), drawn our own way with the 2D canvas.
 */

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number) => void;

/** Runs `draw` every frame on a canvas that fills its parent, sharp on high-density screens. One still frame for reduced motion. */
export function useCanvasLoop(make: () => Draw) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const draw = make();
    let w = 0;
    let h = 0;
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    const start = last;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(ctx, w, h, (now - start) / 1000, dt);
      if (!still) raf = requestAnimationFrame(frame);
    };
    if (still) draw(ctx, w, h, 2, 0.016);
    else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // `make` is a fresh closure each render; the loop is set up once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

function Banner({ title, sub, mono = false }: { title: string; sub: string; mono?: boolean }) {
  return (
    <div className="pointer-events-none relative text-center">
      <div className={mono ? "font-mono text-[18px] font-semibold tracking-widest text-white" : "text-[22px] font-semibold text-white"}>
        {title}
      </div>
      <div className="text-[11px] text-white/60">{sub}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Neural flash */

type Bolt = { pts: [number, number][]; life: number; hue: number };

/** Branching blue-violet filaments flash out from a moving centre and fade, like thoughts firing. */
export function NeuralPreview() {
  const ref = useCanvasLoop(() => {
    const bolts: Bolt[] = [];
    let wait = 0;
    const bolt = (w: number, h: number, t: number) => {
      const cx = w * (0.5 + 0.18 * Math.sin(t * 0.7));
      const cy = h * (0.5 + 0.16 * Math.cos(t * 0.9));
      const n = 3 + Math.floor(Math.random() * 3);
      for (let k = 0; k < n; k++) {
        let a = Math.random() * Math.PI * 2;
        let x = cx;
        let y = cy;
        const pts: [number, number][] = [[x, y]];
        const steps = 8 + Math.floor(Math.random() * 10);
        for (let i = 0; i < steps; i++) {
          a += (Math.random() - 0.5) * 0.9;
          const len = (6 + Math.random() * 14) * (w / 320);
          x += Math.cos(a) * len;
          y += Math.sin(a) * len;
          pts.push([x, y]);
        }
        bolts.push({ pts, life: 1, hue: 220 + Math.random() * 50 });
      }
    };
    return (ctx, w, h, t, dt) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(5,6,18,0.22)";
      ctx.fillRect(0, 0, w, h);
      wait -= dt;
      if (wait <= 0) {
        bolt(w, h, t);
        wait = 0.12 + Math.random() * 0.35;
      }
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        b.life -= dt * 1.6;
        if (b.life <= 0) {
          bolts.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        b.pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = `hsla(${b.hue},90%,65%,${0.18 * b.life})`;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = `hsla(${b.hue},100%,85%,${0.8 * b.life})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#05060f]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <Banner title="Your banner" sub="Glowing threads fire behind it" />
    </div>
  );
}

/* ---------------------------------------------------------------- Glowing wave */

/** One soft glowing wave rolls across the frame, its crest brightest, with a faint echo behind it. */
export function GlowWavePreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#07060d";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    const wave = (phase: number, amp: number, alpha: number) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, `rgba(56,189,248,0)`);
      grad.addColorStop(0.35, `rgba(56,189,248,${alpha})`);
      grad.addColorStop(0.65, `rgba(168,85,247,${alpha})`);
      grad.addColorStop(1, `rgba(168,85,247,0)`);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const u = x / w;
        const y =
          h * 0.6 +
          Math.sin(u * Math.PI * 2.2 - t * 1.4 + phase) * h * amp +
          Math.sin(u * Math.PI * 5 + t * 0.8) * h * amp * 0.18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = grad;
      for (const [width, a] of [
        [22, 0.08],
        [10, 0.18],
        [3, 0.7],
        [1.2, 1],
      ] as const) {
        ctx.globalAlpha = a;
        ctx.lineWidth = width;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    wave(0.9, 0.12, 0.35);
    wave(0, 0.16, 1);
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#07060d]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[22%]">
        <Banner title="Your banner" sub="A glowing wave rolls underneath" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Circuit flash */

type Target = { x: number; y: number; vx: number; vy: number; label?: string };

/** A dim dot-matrix with tracking boxes on moving points, rays to a hub, and live coordinates. */
export function CircuitPreview() {
  const ref = useCanvasLoop(() => {
    const targets: Target[] = [];
    const seeds = Array.from({ length: 4000 }, () => Math.random());
    const labels = ["ZONE A", "LOCK", "", ""];
    return (ctx, w, h, t, dt) => {
      if (!targets.length) {
        for (let i = 0; i < 4; i++)
          targets.push({
            x: w * (0.15 + Math.random() * 0.7),
            y: h * (0.2 + Math.random() * 0.6),
            vx: (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 20,
            label: labels[i],
          });
      }
      ctx.fillStyle = "#050807";
      ctx.fillRect(0, 0, w, h);
      // Dot matrix: brightness drifts as a slow wave, a few dots blink.
      const step = 6;
      let k = 0;
      for (let y = step / 2; y < h; y += step)
        for (let x = step / 2; x < w; x += step) {
          const s = seeds[k++ % seeds.length];
          const wave = 0.5 + 0.5 * Math.sin(x * 0.025 + y * 0.03 - t * 1.1 + s * 2);
          const blink = s > 0.985 && Math.sin(t * 6 + s * 99) > 0.6 ? 0.9 : 0;
          const a = Math.max(blink, 0.05 + wave * 0.22 * s);
          ctx.fillStyle = `rgba(94,234,212,${a})`;
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
      // Hub and rays.
      const hx = w * 0.2;
      const hy = h * 0.78;
      ctx.strokeStyle = "rgba(204,251,241,0.35)";
      ctx.lineWidth = 0.7;
      ctx.font = "8px ui-monospace, monospace";
      for (const p of targets) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < w * 0.08 || p.x > w * 0.92) p.vx *= -1;
        if (p.y < h * 0.12 || p.y > h * 0.88) p.vy *= -1;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(204,251,241,0.9)";
      ctx.fillStyle = "rgba(204,251,241,0.9)";
      ctx.strokeRect(hx - 6, hy - 6, 12, 12);
      for (const p of targets) {
        ctx.strokeRect(p.x - 7, p.y - 7, 14, 14);
        ctx.fillText(`X ${Math.round(p.x)} Y ${Math.round(p.y)}`, p.x + 10, p.y - 4);
        if (p.label) ctx.fillText(p.label, p.x + 10, p.y + 7);
      }
      ctx.fillText(`TRACKING ${targets.length} POINTS`, 8, 13);
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#050807]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <Banner title="YOUR BANNER" sub="A live, data-style backdrop" mono />
    </div>
  );
}

/* ---------------------------------------------------------------- Neural float */

type Wisp = { a: number; r: number; len: number; speed: number; hue: number; w: number; spin: number };

/** Soft magenta-violet streaks drift slowly outward from a glowing core, blurred like light through fog. */
export function NeuralFloatPreview() {
  const ref = useCanvasLoop(() => {
    const wisps: Wisp[] = [];
    const spawn = (r = Math.random()): Wisp => ({
      a: Math.random() * Math.PI * 2,
      r,
      len: 0.08 + Math.random() * 0.12,
      speed: 0.03 + Math.random() * 0.05,
      hue: 270 + Math.random() * 50,
      w: 3 + Math.random() * 5,
      spin: (Math.random() - 0.5) * 0.15,
    });
    for (let i = 0; i < 36; i++) wisps.push(spawn());
    return (ctx, w, h, t, dt) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.filter = "none";
      ctx.fillStyle = "#07030c";
      ctx.fillRect(0, 0, w, h);
      const cx = w * (0.5 + 0.04 * Math.sin(t * 0.3));
      const cy = h * (0.58 + 0.04 * Math.cos(t * 0.25));
      const size = Math.max(w, h) * 0.75;
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.35);
      core.addColorStop(0, "rgba(240,120,255,0.55)");
      core.addColorStop(0.4, "rgba(150,60,220,0.18)");
      core.addColorStop(1, "rgba(60,20,120,0)");
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.filter = `blur(${Math.max(2, w / 110)}px)`;
      ctx.lineCap = "round";
      for (let i = 0; i < wisps.length; i++) {
        const s = wisps[i];
        s.r += s.speed * dt;
        s.a += s.spin * dt;
        if (s.r > 1.05) wisps[i] = spawn(0);
        // Bright near the core, fading as it drifts out, and faded in at birth.
        const fade = Math.min(1, s.r * 8) * Math.max(0, 1 - s.r) ** 1.3;
        const r0 = s.r * size;
        const r1 = (s.r + s.len) * size;
        const g = ctx.createLinearGradient(
          cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0,
          cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1,
        );
        g.addColorStop(0, `hsla(${s.hue},95%,70%,0)`);
        g.addColorStop(0.5, `hsla(${s.hue},95%,72%,${0.75 * fade})`);
        g.addColorStop(1, `hsla(${s.hue},95%,70%,0)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = s.w * (0.6 + s.r);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0);
        ctx.lineTo(cx + Math.cos(s.a) * r1, cy + Math.sin(s.a) * r1);
        ctx.stroke();
      }
      ctx.filter = "none";
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#07030c]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[16%]">
        <Banner title="Your banner" sub="Soft light drifts behind it" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Rising lines */

type Riser = { x: number; y: number; len: number; speed: number; a: number };

/** Thin lines of light rise from a warm glowing horizon at the bottom and fade as they climb. */
export function RisingLinesPreview() {
  const ref = useCanvasLoop(() => {
    const risers: Riser[] = [];
    const spawn = (y?: number): Riser => ({
      x: Math.random(),
      y: y ?? 0,
      len: 0.08 + Math.random() * 0.22,
      speed: 0.12 + Math.random() * 0.25,
      a: 0.4 + Math.random() * 0.6,
    });
    for (let i = 0; i < 70; i++) risers.push(spawn(Math.random()));
    return (ctx, w, h, t, dt) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#06050a";
      ctx.fillRect(0, 0, w, h);
      const horizon = h * 0.86;
      // The horizon glow, breathing gently.
      const pulse = 0.85 + 0.15 * Math.sin(t * 1.2);
      const glow = ctx.createRadialGradient(w / 2, horizon + h * 0.1, 0, w / 2, horizon + h * 0.1, w * 0.7);
      glow.addColorStop(0, `rgba(255,170,90,${0.75 * pulse})`);
      glow.addColorStop(0.25, `rgba(244,90,120,${0.35 * pulse})`);
      glow.addColorStop(0.6, "rgba(120,40,160,0.12)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = `rgba(255,214,170,${0.9 * pulse})`;
      ctx.fillRect(0, horizon, w, 1.2);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = 0; i < risers.length; i++) {
        const r = risers[i];
        r.y += r.speed * dt;
        if (r.y - r.len > 1) risers[i] = spawn();
        // Denser and brighter towards the middle of the horizon.
        const centre = 1 - Math.abs(r.x - 0.5) * 1.6;
        if (centre <= 0) continue;
        const x = r.x * w;
        const yTop = horizon - r.y * horizon;
        const yBot = Math.min(horizon, yTop + r.len * horizon);
        const fade = (1 - r.y) * centre * r.a;
        const g = ctx.createLinearGradient(x, yTop, x, yBot);
        g.addColorStop(0, "rgba(255,200,150,0)");
        g.addColorStop(1, `rgba(255,190,140,${fade})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, yBot);
        ctx.lineTo(x, yTop);
        ctx.stroke();
      }
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#06050a]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[24%]">
        <Banner title="Your banner" sub="Light rises from a glowing horizon" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Falling rays */

type Pulse = { ray: number; p: number; speed: number; len: number };

/** Faint rays fan down from a light above the frame, and bright pulses of light slide down them. */
export function FallingRaysPreview() {
  const ref = useCanvasLoop(() => {
    const RAYS = 15;
    const pulses: Pulse[] = [];
    let wait = 0;
    return (ctx, w, h, t, dt) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#04060c";
      ctx.fillRect(0, 0, w, h);
      const sx = w / 2;
      const sy = -h * 0.35;
      const reach = h * 1.45;
      const angle = (i: number) => Math.PI / 2 + ((i / (RAYS - 1)) - 0.5) * 1.5;
      const end = (i: number, f: number) => [sx + Math.cos(angle(i)) * reach * f, sy + Math.sin(angle(i)) * reach * f] as const;
      // The source glow at the top.
      const src = ctx.createRadialGradient(sx, 0, 0, sx, 0, w * 0.45);
      src.addColorStop(0, "rgba(125,211,252,0.35)");
      src.addColorStop(1, "rgba(125,211,252,0)");
      ctx.fillStyle = src;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineWidth = 1;
      for (let i = 0; i < RAYS; i++) {
        const [x1, y1] = end(i, 1);
        const g = ctx.createLinearGradient(sx, sy, x1, y1);
        g.addColorStop(0.2, "rgba(147,197,253,0.22)");
        g.addColorStop(1, "rgba(147,197,253,0)");
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      wait -= dt;
      if (wait <= 0) {
        pulses.push({ ray: Math.floor(Math.random() * RAYS), p: 0.2, speed: 0.35 + Math.random() * 0.35, len: 0.08 + Math.random() * 0.08 });
        wait = 0.08 + Math.random() * 0.22;
      }
      for (let k = pulses.length - 1; k >= 0; k--) {
        const q = pulses[k];
        q.p += q.speed * dt;
        if (q.p - q.len > 1) {
          pulses.splice(k, 1);
          continue;
        }
        const [ax, ay] = end(q.ray, Math.max(0.2, q.p - q.len));
        const [bx, by] = end(q.ray, q.p);
        const fade = 1 - q.p * 0.7;
        const g = ctx.createLinearGradient(ax, ay, bx, by);
        g.addColorStop(0, "rgba(186,230,253,0)");
        g.addColorStop(1, `rgba(224,242,254,${fade})`);
        ctx.strokeStyle = g;
        for (const [lw, a] of [[6, 0.25], [1.6, 1]] as const) {
          ctx.globalAlpha = a;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      // Keep a little breathing in the source so the frame never sits fully still between pulses.
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = `rgba(224,242,254,${0.5 + 0.2 * Math.sin(t * 2)})`;
      ctx.fillRect(sx - w * 0.2, 0, w * 0.4, 1);
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#04060c]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-[16%]">
        <Banner title="Your banner" sub="Pulses of light fall from above" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Aurora beam */

/** A broad beam of green-to-violet aurora light sweeps slowly side to side from above, shimmering in soft bands. */
export function AuroraBeamPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.fillStyle = "#03060a";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.filter = `blur(${Math.max(4, w / 45)}px)`;
    const sweep = Math.sin(t * 0.45) * 0.35;
    const top = { x: w * 0.5, y: -h * 0.2 };
    const bands = [
      { hue: 150, off: -0.12, a: 0.42 },
      { hue: 175, off: -0.04, a: 0.38 },
      { hue: 210, off: 0.04, a: 0.32 },
      { hue: 275, off: 0.12, a: 0.3 },
    ];
    for (const [i, b] of bands.entries()) {
      const ang = Math.PI / 2 + sweep + b.off + Math.sin(t * 1.3 + i) * 0.03;
      const spread = 0.12 + 0.03 * Math.sin(t * 0.9 + i * 2);
      const len = h * 1.6;
      const shimmer = b.a * (0.8 + 0.2 * Math.sin(t * 2.1 + i * 1.7));
      const g = ctx.createLinearGradient(top.x, top.y, top.x + Math.cos(ang) * len, top.y + Math.sin(ang) * len);
      g.addColorStop(0, `hsla(${b.hue},90%,65%,${shimmer})`);
      g.addColorStop(0.55, `hsla(${b.hue},90%,55%,${shimmer * 0.45})`);
      g.addColorStop(1, `hsla(${b.hue},90%,50%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(top.x + Math.cos(ang - spread) * len, top.y + Math.sin(ang - spread) * len);
      ctx.lineTo(top.x + Math.cos(ang + spread) * len, top.y + Math.sin(ang + spread) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.filter = "none";
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#03060a]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-[14%]">
        <Banner title="Your banner" sub="A beam of aurora light sweeps across" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Axial beam */

/** Soft, wide rays of light rise from a source below the frame and slowly breathe and sway. */
export function AxialBeamPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.fillStyle = "#05050a";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.filter = `blur(${Math.max(3, w / 60)}px)`;
    const src = { x: w * 0.5, y: h * 1.25 };
    const len = h * 1.5;
    const RAYS = 9;
    for (let i = 0; i < RAYS; i++) {
      const base = -Math.PI / 2 + (i / (RAYS - 1) - 0.5) * 1.1;
      const ang = base + Math.sin(t * 0.5 + i * 0.9) * 0.025;
      const spread = 0.025 + 0.015 * Math.sin(t * 0.7 + i * 1.3);
      const a = 0.22 + 0.14 * Math.sin(t * 0.8 + i * 2.1);
      const g = ctx.createLinearGradient(src.x, src.y, src.x + Math.cos(ang) * len, src.y + Math.sin(ang) * len);
      g.addColorStop(0.15, `rgba(253,230,190,${a})`);
      g.addColorStop(0.6, `rgba(251,191,140,${a * 0.4})`);
      g.addColorStop(1, "rgba(251,191,140,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(src.x + Math.cos(ang - spread) * len, src.y + Math.sin(ang - spread) * len);
      ctx.lineTo(src.x + Math.cos(ang + spread) * len, src.y + Math.sin(ang + spread) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.filter = "none";
    const glow = ctx.createRadialGradient(src.x, h, 0, src.x, h, w * 0.4);
    glow.addColorStop(0, "rgba(255,220,170,0.35)");
    glow.addColorStop(1, "rgba(255,220,170,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#05050a]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[18%]">
        <Banner title="Your banner" sub="Soft rays rise from below" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Low-resolution fields */

/** Draws a colour field computed per cell on a small buffer, scaled up smoothly to the canvas. Cheap for full-frame shading. */
function makeField(cols: number, shade: (u: number, v: number, t: number, out: number[]) => void, smooth = true): Draw {
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d")!;
  const rgb = [0, 0, 0];
  return (ctx, w, h, t) => {
    const rows = Math.max(1, Math.round((cols * h) / w));
    if (buf.width !== cols || buf.height !== rows) {
      buf.width = cols;
      buf.height = rows;
    }
    const img = bctx.createImageData(cols, rows);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        shade(x / cols, y / rows, t, rgb);
        const i = (y * cols + x) * 4;
        img.data[i] = rgb[0];
        img.data[i + 1] = rgb[1];
        img.data[i + 2] = rgb[2];
        img.data[i + 3] = 255;
      }
    bctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = smooth;
    ctx.drawImage(buf, 0, 0, w, h);
  };
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------------------------------------------------------- Stipple gradient */

/** A slowly folding gradient, drawn only with fine dots: each dot is lit when the gradient there beats its fixed random threshold. */
export function StipplePreview() {
  const ref = useCanvasLoop(() => {
    const thresholds = Array.from({ length: 160 * 120 }, () => Math.random());
    return makeField(
      160,
      (u, v, t, out) => {
        const fold = Math.sin(u * 3 + t * 0.35) * 0.5 + Math.sin(v * 4 - t * 0.27 + u * 2) * 0.5;
        const g = Math.min(1, Math.max(0, 0.5 + 0.45 * fold + (u - 0.5) * 0.4));
        const k = Math.round(v * 120) * 160 + Math.round(u * 160);
        const on = g > thresholds[k % thresholds.length];
        out[0] = on ? mix(99, 236, g) : 10;
        out[1] = on ? mix(102, 72, g) : 10;
        out[2] = on ? mix(241, 153, g) : 18;
      },
      false,
    );
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#0a0a12]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" style={{ imageRendering: "pixelated" }} />
      <Banner title="Your banner" sub="A gradient drawn in fine dots" />
    </div>
  );
}

/* ---------------------------------------------------------------- Swirl blend */

/** Vivid colours swirl and blend like silk: a warped colour field that slowly turns. */
export function SwirlPreview() {
  const ref = useCanvasLoop(() =>
    makeField(96, (u, v, t, out) => {
      let x = (u - 0.5) * 3;
      let y = (v - 0.5) * 3;
      for (let i = 1; i < 4; i++) {
        const nx = x + 0.6 / i * Math.sin(i * y + t * 0.4 + i);
        const ny = y + 0.6 / i * Math.cos(i * x - t * 0.3 + i * 1.7);
        x = nx;
        y = ny;
      }
      out[0] = 128 + 127 * Math.sin(x + 0.2);
      out[1] = 70 + 60 * Math.sin(y + 2.1);
      out[2] = 150 + 105 * Math.sin(x + y + 4);
    }),
  );
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#1a0f2e]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <Banner title="Your banner" sub="Colours swirl like silk behind it" />
    </div>
  );
}

/* ---------------------------------------------------------------- Watercolor */

/** Two colours bleed into each other on paper, like wet watercolour, drifting slowly. */
export function WatercolorPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.fillStyle = "#f6f1e7";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "multiply";
    ctx.filter = `blur(${Math.max(8, w / 18)}px)`;
    const blob = (cx: number, cy: number, r: number, color: string, seed: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const rr = r * (1 + 0.18 * Math.sin(a * 3 + t * 0.6 + seed) + 0.1 * Math.sin(a * 5 - t * 0.4 + seed * 2));
        const x = cx + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.fill();
    };
    blob(w * (0.36 + 0.05 * Math.sin(t * 0.3)), h * 0.5, w * 0.3, "rgba(56,152,214,0.75)", 0);
    blob(w * (0.64 - 0.05 * Math.sin(t * 0.3)), h * 0.52, w * 0.28, "rgba(232,96,120,0.72)", 3);
    ctx.filter = "none";
    ctx.globalCompositeOperation = "source-over";
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#f6f1e7]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none relative text-center">
        <div className="text-[22px] font-semibold text-[#1d1b18]">Your banner</div>
        <div className="text-[11px] text-[#1d1b18]/70">Two colours blend like watercolour</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Gradient bars */

/** Vertical bars, each a glowing gradient, rise and fall in a wave across the frame. */
export function GradientBarsPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.fillStyle = "#07070c";
    ctx.fillRect(0, 0, w, h);
    const BARS = 18;
    const bw = w / BARS;
    for (let i = 0; i < BARS; i++) {
      const wave = 0.5 + 0.5 * Math.sin(i * 0.55 - t * 1.6);
      const bh = h * (0.3 + 0.55 * wave);
      const x = i * bw;
      const g = ctx.createLinearGradient(0, h, 0, h - bh);
      g.addColorStop(0, `hsla(${265 - i * 4},90%,62%,0.95)`);
      g.addColorStop(0.6, `hsla(${300 - i * 3},90%,60%,0.45)`);
      g.addColorStop(1, "hsla(320,90%,60%,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x + 1, h - bh, bw - 2, bh);
    }
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#07070c]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[16%]">
        <Banner title="Your banner" sub="Glowing bars move in a wave" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Aurora blur */

/** A soft, heavily blurred aurora: green, teal and violet glows drift and breathe along a gentle curve. */
export function AuroraBlurPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.fillStyle = "#04070d";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.filter = `blur(${Math.max(12, w / 14)}px)`;
    const glows = [
      { hue: 150, x: 0.22, a: 0.55 },
      { hue: 175, x: 0.45, a: 0.5 },
      { hue: 220, x: 0.66, a: 0.45 },
      { hue: 280, x: 0.85, a: 0.45 },
    ];
    for (const [i, g] of glows.entries()) {
      const x = w * (g.x + 0.05 * Math.sin(t * 0.4 + i * 1.6));
      const y = h * (0.38 + 0.12 * Math.sin(g.x * 5 + t * 0.35));
      const rx = w * (0.16 + 0.04 * Math.sin(t * 0.5 + i));
      ctx.fillStyle = `hsla(${g.hue},85%,55%,${g.a * (0.8 + 0.2 * Math.sin(t * 0.9 + i * 2))})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, h * 0.12, Math.sin(t * 0.2 + i) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.filter = "none";
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#04070d]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-[18%]">
        <Banner title="Your banner" sub="A soft aurora glows above it" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Color loops */

/** Rings of colour loop outward from the centre, the hue shifting ring to ring. */
export function ColorLoopsPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#0a0710";
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.hypot(w, h) / 2;
    const gap = maxR / 9;
    const shift = (t * gap * 0.5) % gap;
    ctx.lineWidth = gap * 0.55;
    for (let r = maxR + gap; r > 0; r -= gap) {
      const rr = r - shift;
      if (rr <= 0) continue;
      const ring = Math.round((r - shift + t * gap * 0.5) / gap);
      const fade = 1 - rr / (maxR + gap);
      ctx.strokeStyle = `hsla(${(ring * 32) % 360},85%,60%,${0.25 + 0.6 * fade})`;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, gap * 1.4);
    core.addColorStop(0, "rgba(10,7,16,0.9)");
    core.addColorStop(1, "rgba(10,7,16,0)");
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, w, h);
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#0a0710]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="relative rounded-xl bg-[#0a0710]/70 px-4 py-2 backdrop-blur-sm">
        <Banner title="Your banner" sub="Colour rings loop outward" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Luminous filaments */

type Fibre = { a: number; bend: number; len: number; hue: number; phase: number };

/** Fine glowing fibres fan out from a bright point on the left, each one gently waving. */
export function FilamentsPreview() {
  const ref = useCanvasLoop(() => {
    const fibres: Fibre[] = Array.from({ length: 46 }, (_, i) => ({
      a: -0.7 + (i / 45) * 1.4 + (Math.random() - 0.5) * 0.05,
      bend: (Math.random() - 0.5) * 0.6,
      len: 0.75 + Math.random() * 0.45,
      hue: 185 + Math.random() * 60,
      phase: Math.random() * Math.PI * 2,
    }));
    return (ctx, w, h, t) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#03050b";
      ctx.fillRect(0, 0, w, h);
      const sx = w * 0.08;
      const sy = h * 0.5;
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (const f of fibres) {
        const L = w * f.len;
        const sway = Math.sin(t * 0.8 + f.phase) * 0.08;
        const a = f.a + sway * 0.3;
        const ex = sx + Math.cos(a) * L;
        const ey = sy + Math.sin(a) * L;
        const mx = sx + Math.cos(a + f.bend * 0.3 + sway) * L * 0.5;
        const my = sy + Math.sin(a + f.bend * 0.3 + sway) * L * 0.5;
        const g = ctx.createLinearGradient(sx, sy, ex, ey);
        g.addColorStop(0, `hsla(${f.hue},100%,85%,0.9)`);
        g.addColorStop(0.5, `hsla(${f.hue},90%,65%,0.35)`);
        g.addColorStop(1, `hsla(${f.hue},90%,60%,0)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(mx, my, ex, ey);
        ctx.stroke();
      }
      const src = ctx.createRadialGradient(sx, sy, 0, sx, sy, h * 0.4);
      src.addColorStop(0, `rgba(224,247,255,${0.9 + 0.1 * Math.sin(t * 2)})`);
      src.addColorStop(0.15, "rgba(125,211,252,0.45)");
      src.addColorStop(1, "rgba(125,211,252,0)");
      ctx.fillStyle = src;
      ctx.fillRect(0, 0, w, h);
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#03050b]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute right-[8%] top-1/2 -translate-y-1/2 text-right">
        <div className="pointer-events-none">
          <div className="text-[22px] font-semibold text-white">Your banner</div>
          <div className="text-[11px] text-white/60">Glowing fibres fan out</div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Voxel arc */

/** A curved horizon built from square blocks that rise and fall like a calm sea, nearer rows larger and brighter. */
export function VoxelArcPreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.fillStyle = "#05070d";
    ctx.fillRect(0, 0, w, h);
    const ROWS = 14;
    for (let r = ROWS - 1; r >= 0; r--) {
      const depth = r / (ROWS - 1); // 0 near, 1 far
      const size = mix(w / 26, w / 70, depth);
      const baseY = mix(h * 1.02, h * 0.5, depth ** 0.8);
      const cols = Math.ceil(w / size) + 2;
      for (let c = 0; c < cols; c++) {
        const x = c * size - size;
        const u = x / w - 0.5;
        // The horizon bows down towards the edges, and a slow swell runs through it.
        const arc = u * u * h * 0.5 * (1 - depth * 0.5);
        const swell = Math.sin(c * 0.45 + t * 1.2 + r * 0.6) * size * 0.6 + Math.sin(c * 0.17 - t * 0.7) * size * 0.4;
        const y = baseY + arc - swell;
        const light = 0.25 + 0.75 * (1 - depth);
        const crest = Math.max(0, swell / (size * 1.0));
        ctx.fillStyle = `hsla(${200 + depth * 40},80%,${18 + 45 * light * (0.6 + 0.4 * crest)}%,${0.35 + 0.65 * light})`;
        ctx.fillRect(x + 0.5, y, size - 1, size - 1);
      }
    }
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#05070d]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[14%]">
        <Banner title="Your banner" sub="Blocks roll like a calm sea" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Binary orbits */

type Star = { arm: number; d: number; off: number; speed: number; size: number; hue: number };

/** A tilted spiral galaxy: stars stream around two glowing arms and a bright core. */
export function GalaxyPreview() {
  const ref = useCanvasLoop(() => {
    const stars: Star[] = Array.from({ length: 900 }, () => {
      const d = Math.random() ** 0.7;
      return {
        arm: Math.random() < 0.5 ? 0 : Math.PI,
        d,
        off: (Math.random() - 0.5) * (0.5 + d * 0.6),
        speed: 0.12 + (1 - d) * 0.35,
        size: Math.random() < 0.05 ? 1.8 : 0.9,
        hue: d < 0.3 ? 40 : 200 + Math.random() * 60,
      };
    });
    return (ctx, w, h, t) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#03030a";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w * 0.42, h * 0.9);
      const tilt = 0.42; // squash: the galaxy is seen at an angle
      const rot = -0.35;
      ctx.globalCompositeOperation = "lighter";
      for (const s of stars) {
        const a = s.arm + s.d * 5.2 + s.off - t * s.speed;
        const px = Math.cos(a) * s.d * R;
        const py = Math.sin(a) * s.d * R * tilt;
        const x = cx + px * Math.cos(rot) - py * Math.sin(rot);
        const y = cy + px * Math.sin(rot) + py * Math.cos(rot);
        ctx.fillStyle = `hsla(${s.hue},90%,80%,${0.35 + 0.6 * (1 - s.d)})`;
        ctx.fillRect(x, y, s.size, s.size);
      }
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.28);
      core.addColorStop(0, "rgba(255,236,200,0.9)");
      core.addColorStop(0.3, "rgba(255,190,140,0.35)");
      core.addColorStop(1, "rgba(120,90,200,0)");
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, w, h);
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#03030a]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-[10%]">
        <Banner title="Your banner" sub="A galaxy turns behind it" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Astral shell */

/** A slowly turning globe of stars, neighbours joined by faint lines; the near side bright, the far side dim. */
export function StarGlobePreview() {
  const ref = useCanvasLoop(() => {
    const N = 140;
    // Points spread evenly over a sphere (golden-angle spiral).
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
    });
    const links: [number, number][] = [];
    for (let i = 0; i < N; i++)
      for (let j = i + 1; j < N; j++) {
        const [a, b] = [pts[i], pts[j]];
        if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < 0.09) links.push([i, j]);
      }
    return (ctx, w, h, t) => {
      ctx.fillStyle = "#04050c";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.4;
      const ry = t * 0.25;
      const rx = 0.35;
      const proj = pts.map(([x, y, z]) => {
        const x1 = x * Math.cos(ry) + z * Math.sin(ry);
        const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
        const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
        const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
        return [cx + x1 * R, cy + y2 * R, z2] as const;
      });
      ctx.lineWidth = 0.6;
      for (const [i, j] of links) {
        const a = proj[i];
        const b = proj[j];
        const near = ((a[2] + b[2]) / 2 + 1) / 2;
        ctx.strokeStyle = `rgba(165,180,252,${0.05 + 0.35 * near})`;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      for (const [x, y, z] of proj) {
        const near = (z + 1) / 2;
        ctx.fillStyle = `rgba(224,231,255,${0.2 + 0.8 * near})`;
        const s = 0.8 + 1.6 * near;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#04050c]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-[8%]">
        <Banner title="Your banner" sub="A globe of connected stars" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Particle tide */

/** An ocean of dots seen in perspective, rolling in slow waves towards the viewer. */
export function ParticleTidePreview() {
  const ref = useCanvasLoop(() => (ctx, w, h, t) => {
    ctx.fillStyle = "#03070c";
    ctx.fillRect(0, 0, w, h);
    const ROWS = 34;
    const COLS = 60;
    const horizon = h * 0.42;
    for (let r = 0; r < ROWS; r++) {
      const z = 1 - r / ROWS; // 1 far, 0 near
      const persp = 1 / (0.25 + z * 2.2);
      for (let c = 0; c < COLS; c++) {
        const u = (c / (COLS - 1) - 0.5) * 2;
        const wave = Math.sin(u * 3 + r * 0.45 - t * 1.4) * 0.6 + Math.sin(u * 7 - r * 0.2 + t * 0.9) * 0.25;
        const x = w / 2 + u * w * 0.55 * persp;
        const y = horizon + (h - horizon) * (1 - z) ** 1.6 - wave * 7 * persp;
        if (x < -4 || x > w + 4) continue;
        const crest = 0.5 + 0.5 * wave;
        ctx.fillStyle = `rgba(${mix(56, 186, crest)},${mix(150, 240, crest)},${mix(210, 255, crest)},${0.15 + 0.85 * (1 - z) * (0.5 + 0.5 * crest)})`;
        const s = 0.6 + 1.6 * persp * 0.6;
        ctx.fillRect(x, y, s, s);
      }
    }
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#03070c]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 top-[12%]">
        <Banner title="Your banner" sub="An ocean of dots rolls in" />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Rising stars */

type Rise = { x: number; y: number; speed: number; drift: number; size: number };

/** Stars rise from below the frame, each leaving a trail that fades out behind it. */
export function RisingStarsPreview() {
  const ref = useCanvasLoop(() => {
    const stars: Rise[] = [];
    const spawn = (y = 1.05): Rise => ({ x: Math.random(), y, speed: 0.08 + Math.random() * 0.16, drift: (Math.random() - 0.5) * 0.03, size: 0.8 + Math.random() * 1.4 });
    for (let i = 0; i < 40; i++) stars.push(spawn(Math.random() * 1.1));
    return (ctx, w, h, _t, dt) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#04040b";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y -= s.speed * dt;
        s.x += s.drift * dt;
        if (s.y < -0.3) stars[i] = spawn();
        const x = s.x * w;
        const y = s.y * h;
        const trail = h * (0.12 + s.speed * 1.2);
        const g = ctx.createLinearGradient(x, y, x - s.drift * trail * 4, y + trail);
        g.addColorStop(0, `rgba(226,232,255,${0.7})`);
        g.addColorStop(1, "rgba(129,140,248,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = s.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - s.drift * trail * 4, y + trail);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#04040b]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <Banner title="Your banner" sub="Stars rise on fading trails" />
    </div>
  );
}

/* ---------------------------------------------------------------- Canyon flight */

/** An endless flight down a dark canyon: jagged walls on both sides rush towards the viewer. */
export function CanyonPreview() {
  const ref = useCanvasLoop(() => {
    // Fixed jagged profile, sampled by distance so the walls stay the same as they scroll past.
    const rough = Array.from({ length: 256 }, () => Math.random());
    const jag = (d: number) => {
      const i = Math.floor(d) & 255;
      const f = d - Math.floor(d);
      return mix(rough[i], rough[(i + 1) & 255], f);
    };
    return (ctx, w, h, t) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#1b1030");
      sky.addColorStop(0.45, "#4a1f3d");
      sky.addColorStop(0.5, "#120a14");
      sky.addColorStop(1, "#050307");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h * 0.47;
      const travel = t * 6;
      const SLICES = 40;
      // Far to near, so near walls cover far ones.
      for (let k = SLICES; k >= 1; k--) {
        const zWorld = k - (travel % 1);
        const d = Math.floor(travel) + k;
        const p = 1 / zWorld; // perspective scale
        const gapHalf = w * 0.12 * p * 4;
        const wallH = h * 0.9 * p * 3;
        const shade = Math.min(2.4, 0.5 + p * 6);
        for (const side of [-1, 1]) {
          const edge = cx + side * (gapHalf + jag(d * 1.7 + (side > 0 ? 97 : 0)) * gapHalf * 0.5);
          const far = side < 0 ? 0 : w;
          ctx.fillStyle = `rgb(${Math.round(40 * shade)},${Math.round(22 * shade)},${Math.round(36 * shade)})`;
          ctx.beginPath();
          ctx.moveTo(far, cy - wallH * (0.6 + jag(d + 13) * 0.4));
          ctx.lineTo(edge, cy - wallH * (0.4 + jag(d + 31) * 0.4));
          ctx.lineTo(edge + side * gapHalf * 0.15, cy + wallH * 0.25);
          ctx.lineTo(far, cy + wallH * 0.3);
          ctx.closePath();
          ctx.fill();
        }
      }
      // A rim of light where the canyon opens to the sky.
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.25);
      glow.addColorStop(0, "rgba(255,140,120,0.35)");
      glow.addColorStop(1, "rgba(255,140,120,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    };
  });
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[#050307]">
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-[12%]">
        <Banner title="Your banner" sub="An endless flight down a canyon" />
      </div>
    </div>
  );
}
