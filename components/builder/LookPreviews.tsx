"use client";

import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import type { Look } from "@/lib/pricing";

/**
 * Small looping previews on the four Animation-step tiles, so the client sees what each choice looks like.
 * Keyframes live in globals.css under "Look previews". Reduced motion shows the end state.
 */

const photo = (id: number) => `url(https://picsum.photos/id/${id}/640/360)`;

/** A plain page hero, still. */
function StaticLook() {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-1.5 bg-[#f4f1ec] px-4">
      <div className="h-[5px] w-10 rounded-full bg-[#1d1b18]/25" />
      <div className="h-3 w-[70%] rounded bg-[#1d1b18]/80" />
      <div className="h-3 w-[50%] rounded bg-[#1d1b18]/80" />
      <div className="mt-1 h-[5px] w-[60%] rounded-full bg-[#1d1b18]/20" />
      <div className="mt-1.5 h-4 w-14 rounded bg-[#1d1b18]" />
    </div>
  );
}

/** Basic animation: the same hero, its parts fading, rising and sliding in one after another, on a loop. */
function AnimationLook() {
  const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
  return (
    <div className="flex h-full w-full flex-col justify-center gap-1.5 bg-[#f4f1ec] px-4">
      <div className="lk-fade h-[5px] w-10 rounded-full bg-[#1d1b18]/25" style={d(0)} />
      <div className="lk-rise h-3 w-[70%] rounded bg-[#1d1b18]/80" style={d(150)} />
      <div className="lk-rise h-3 w-[50%] rounded bg-[#1d1b18]/80" style={d(280)} />
      <div className="lk-fade mt-1 h-[5px] w-[60%] rounded-full bg-[#1d1b18]/20" style={d(450)} />
      <div className="lk-slide mt-1.5 h-4 w-14 rounded bg-[#1d1b18]" style={d(600)} />
      <div className="absolute bottom-1.5 right-2 flex gap-1 text-[9px] font-medium uppercase tracking-wide text-[#1d1b18]/45">
        <span>Fade</span>·<span>Rise</span>·<span>Slide</span>
      </div>
    </div>
  );
}

/** site-* keyframe names in globals.css, by motion id. */
const MOTION_KEYFRAMES: Record<string, string> = {
  fade: "site-fade",
  rise: "site-rise",
  zoom: "site-zoom",
  slide: "site-slide",
  blur: "site-blur",
  wipe: "site-wipe",
  slideRight: "site-slide-right",
  drop: "site-drop",
  pop: "site-pop",
  flip: "site-flip",
  tilt: "site-tilt",
};

/** One motion style, played on the same small hero every 2.4 seconds, with the same keyframes as the real site. */
export function MotionSample({ motion, label, className }: { motion: string; label?: string; className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setN((x) => x + 1), 2400);
    return () => window.clearInterval(t);
  }, []);
  const kf = MOTION_KEYFRAMES[motion];
  const play = (ms: number): CSSProperties =>
    kf ? { animation: `${kf} 0.8s cubic-bezier(0.22,1,0.36,1) ${ms}ms both` } : {};
  return (
    <div data-fx={`motion-${motion}`} aria-hidden className={`relative aspect-[16/9] overflow-hidden ${className ?? ""}`}>
      <div key={n} className="flex h-full w-full flex-col justify-center gap-1.5 bg-[#f4f1ec] px-4">
        <div className="h-[5px] w-10 rounded-full bg-[#1d1b18]/25" style={play(0)} />
        <div className="h-3 w-[70%] rounded bg-[#1d1b18]/80" style={play(120)} />
        <div className="h-3 w-[50%] rounded bg-[#1d1b18]/80" style={play(220)} />
        <div className="mt-1 h-[5px] w-[60%] rounded-full bg-[#1d1b18]/20" style={play(340)} />
        <div className="mt-1.5 h-4 w-14 rounded bg-[#1d1b18]" style={play(460)} />
      </div>
      {label ? (
        <div className="absolute bottom-1.5 right-2 text-[9px] font-medium uppercase tracking-wide text-[#1d1b18]/50">{label}</div>
      ) : null}
    </div>
  );
}

/** A full-width video hero: slow moving footage behind a dark wash and a large title, like a luxury brand home page. */
function VideoLook() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {[1043, 1050, 1015].map((id, i) => (
        <div key={id} className="lk-clip absolute inset-0 bg-cover bg-center" style={{ backgroundImage: photo(id), "--i": i } as CSSProperties} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-3 pb-3 text-center text-white">
        <div className="text-[8px] uppercase tracking-[0.3em] text-white/70">Since 2008</div>
        <div className="mt-0.5 font-serif text-[19px] leading-tight">Crafted to last</div>
        <div className="mt-1.5 rounded-full border border-white/60 px-2.5 py-[3px] text-[8px] uppercase tracking-[0.2em]">Discover</div>
      </div>
      <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/45 px-1.5 py-[2px] text-[9px] font-medium text-white backdrop-blur">
        <span className="lk-rec size-1.5 rounded-full bg-red-500" /> Video
      </div>
    </div>
  );
}

/** The chosen special effect's own preview, replayed every few seconds since most play once. */
function EffectLook({ Preview }: { Preview?: ComponentType }) {
  const [n, setN] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.55);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 440));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const t = window.setInterval(() => setN((x) => x + 1), 4500);
    return () => window.clearInterval(t);
  }, []);
  if (!Preview) return <div className="h-full w-full bg-[#0f1115]" />;
  // The library previews are drawn for a 440px frame: draw them at that size and scale down to the tile.
  return (
    <div ref={box} className="h-full w-full overflow-hidden bg-[#0f1115]">
      <div className="aspect-[16/9] w-[440px] origin-top-left [container-type:inline-size]" style={{ transform: `scale(${scale})` }}>
        <Preview key={n} />
      </div>
    </div>
  );
}

export function LookPreview({ look, effect, className }: { look: Look; effect?: ComponentType; className?: string }) {
  return (
    <div data-fx={look} aria-hidden className={`relative aspect-[16/9] overflow-hidden ${className ?? ""}`}>
      {look === "static" ? <StaticLook /> : look === "animation" ? <AnimationLook /> : look === "video" ? <VideoLook /> : <EffectLook Preview={effect} />}
    </div>
  );
}
