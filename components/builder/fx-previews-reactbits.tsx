"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import BlurText from "@/components/reactbits/BlurText/BlurText";
import CircularText from "@/components/reactbits/CircularText/CircularText";
import DotField from "@/components/reactbits/DotField/DotField";
import GlareHover from "@/components/reactbits/GlareHover/GlareHover";
import GradientText from "@/components/reactbits/GradientText/GradientText";
import RotatingText from "@/components/reactbits/RotatingText/RotatingText";
import ScrollExpand from "@/components/reactbits/ScrollExpand/ScrollExpand";
import ShinyText from "@/components/reactbits/ShinyText/ShinyText";
import Stack from "@/components/reactbits/Stack/Stack";
import Waves from "@/components/reactbits/Waves/Waves";

/**
 * Previews for the effects taken from the free React Bits library (reactbits.dev, MIT + Commons Clause). Each one runs
 * the real component, fetched into components/reactbits, so the client sees what the designer will build. Drawn for a
 * 440px frame, like the other previews in fx-previews.tsx.
 */

const pic = (id: number, w = 300, h = 400) => `https://picsum.photos/id/${id}/${w}/${h}`;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Frees the WebGL context of the canvases inside when the preview goes. The Animation step remounts its previews every
 * few seconds, and a browser keeps only a few WebGL contexts at once. Only canvases already off the page: React's
 * development double mount runs this cleanup while the canvas is still in use.
 */
function useFreeWebGL() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const canvases = [...(box.current?.querySelectorAll("canvas") ?? [])];
    return () =>
      canvases.forEach((c) => {
        if (!c.isConnected) c.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
      });
  }, []);
  return box;
}

/* ---------- Text ---------- */

export function RotatePreview() {
  return (
    <div className="grid h-full w-full place-content-center bg-[#0f1115] text-center text-white">
      <div className="flex items-center justify-center gap-2.5 text-[28px] font-semibold tracking-tight">
        <span>We build</span>
        <RotatingText
          texts={["websites", "online shops", "brands"]}
          highlight
          highlightColor="#5b5bd6"
          rotationInterval={1800}
          staggerDuration={0.02}
        />
      </div>
      <div className="mt-3 text-[12px] text-white/55">One word in the heading keeps changing</div>
    </div>
  );
}

export function ShinePreview() {
  return (
    <div className="grid h-full w-full place-content-center gap-5 bg-[#0d0e12] text-center">
      <ShinyText text="Premium dental care" color="#8f8f99" shineColor="#ffffff" speed={2.6} className="text-[32px] font-semibold tracking-tight" />
      <span className="mx-auto inline-flex h-10 items-center rounded-full border border-[#d4b26a]/45 px-5 text-[13px] font-semibold">
        <ShinyText text="Book a visit" color="#b8954a" shineColor="#fff3cf" speed={2.6} />
      </span>
    </div>
  );
}

export function BlurPreview() {
  return (
    <div className="grid h-full w-full place-content-center bg-[#f4f1ea] px-10">
      <BlurText
        text="Built for businesses that are growing"
        trigger="load"
        delay={140}
        className="justify-center text-center text-[30px] font-semibold leading-[1.15] tracking-tight text-[#1d1b16]"
      />
      <div className="mt-3 text-center text-[12px] text-[#1d1b16]/55">Each word comes into focus</div>
    </div>
  );
}

export function GradientPreview() {
  return (
    <div className="grid h-full w-full place-content-center bg-[#0b0c10] text-center">
      <div className="text-[13px] text-white/60">Fresh flowers, delivered</div>
      <GradientText colors={["#ff7eb6", "#f2c14e", "#2ec4b6", "#ff7eb6"]} animationSpeed={5} className="mt-1 text-[38px] font-semibold tracking-tight">
        Same day in KL
      </GradientText>
    </div>
  );
}

/* ---------- Scroll ---------- */

export function ExpandPreview() {
  const box = useRef<HTMLDivElement>(null);
  // Nobody scrolls a preview tile, so play the scroll once: it grows on its own, and the visitor can scroll it back.
  useEffect(() => {
    const root = box.current?.firstElementChild as HTMLElement | null;
    if (!root || reducedMotion()) return;
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      start ||= t;
      const k = Math.min(1, Math.max(0, (t - start - 600) / 2400));
      root.scrollTop = (root.scrollHeight - root.clientHeight) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const stop = () => cancelAnimationFrame(raf);
    root.addEventListener("wheel", stop, { passive: true });
    root.addEventListener("pointerdown", stop);
    return () => {
      stop();
      root.removeEventListener("wheel", stop);
      root.removeEventListener("pointerdown", stop);
    };
  }, []);
  return (
    <div ref={box} className="h-full w-full bg-[#0b0c10]">
      <ScrollExpand src={pic(1043, 880, 500)} alt="" title="New studio" scrollHint="Scroll" startWidth={46} startHeight={58} mediaZoom={1.25}>
        <div className="text-[22px] font-semibold text-white">Opening in March</div>
        <div className="mt-1 text-[12px] text-white/75">Come and see the space</div>
      </ScrollExpand>
    </div>
  );
}

/* ---------- Drawing ---------- */

export function BadgePreview() {
  return (
    <div className="flex h-full w-full items-center justify-between gap-4 bg-[#f4efe6] px-9">
      <div>
        <div className="text-[11px] uppercase tracking-[0.14em] text-[#8a7f6d]">Studio Kopi</div>
        <div className="mt-1 text-[28px] font-semibold leading-[1.1] tracking-tight text-[#1d1b16]">
          Coffee worth
          <br />
          the walk
        </div>
      </div>
      <CircularText text="BOOK A TABLE • OPEN DAILY • " size={150} fontSize={14} fontWeight={700} letterSpacing={1} spinDuration={14} color="#1d1b16" className="shrink-0">
        <span className="grid size-12 place-items-center rounded-full bg-[#1d1b16] text-white">
          <ArrowUpRight size={20} weight="bold" />
        </span>
      </CircularText>
    </div>
  );
}

/* ---------- Interactive ---------- */

export function GlarePreview() {
  return (
    <div className="grid h-full w-full grid-cols-3 items-center gap-3 bg-[#111318] px-6">
      {[1080, 1060, 1084].map((id, i) => (
        <GlareHover
          key={id}
          // A light sweep every few seconds here, so the tile shows it; on the real site it plays when the mouse passes.
          mode="loop"
          interval={2.6 + i * 0.5}
          intro
          width="100%"
          borderRadius="12px"
          glareOpacity={0.6}
          className="aspect-[3/4] bg-cover bg-center shadow-[0_14px_28px_-14px_rgba(0,0,0,0.7)]"
          style={{ backgroundImage: `url(${pic(id, 240, 320)})` }}
        >
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-2 pb-1.5 pt-5 text-[11px] font-medium text-white">
            {["New in", "Best seller", "Gift ideas"][i]}
          </span>
        </GlareHover>
      ))}
    </div>
  );
}

export function DeckPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-9 bg-[#eef0f4] px-8">
      <div className="h-[168px] w-[128px] shrink-0">
        <Stack
          cards={[1062, 1025, 1074, 1084].map((id) => (
            <div key={id} className="size-full bg-cover bg-center" style={{ backgroundImage: `url(${pic(id, 256, 336)})` }} />
          ))}
          autoplay
          autoplayDelay={1800}
          pauseOnHover
          sendToBackOnClick
          radius={14}
        />
      </div>
      <div className="max-w-[150px]">
        <div className="text-[20px] font-semibold leading-tight text-[#14161c]">Swipe through our work</div>
        <div className="mt-1.5 text-[11.5px] text-[#14161c]/55">Drag the top photo away to see the next</div>
      </div>
    </div>
  );
}

/* ---------- Showpiece ---------- */

export function WavesPreview() {
  const box = useFreeWebGL();
  return (
    <div ref={box} className="relative grid h-full w-full place-items-center overflow-hidden bg-[#0a0c12]">
      <Waves lineColor="#5a6d96" spacing={9} amplitude={26} />
      <div className="pointer-events-none relative text-center">
        <div className="text-[24px] font-semibold text-white">Your banner</div>
        <div className="text-[11px] text-white/60">Lines wave and bend around the mouse</div>
      </div>
    </div>
  );
}

export function DotsPreview() {
  const box = useFreeWebGL();
  return (
    <div ref={box} className="relative grid h-full w-full place-items-center overflow-hidden bg-[#08090d]">
      <div className="absolute inset-0">
        <DotField gradientFrom="#5b5bd6" gradientTo="#2ec4b6" dotSpacing={13} cursorRadius={180} waveAmplitude={6} sparkle />
      </div>
      <div className="pointer-events-none relative rounded-xl bg-[#08090d]/70 px-5 py-3 text-center backdrop-blur-[2px]">
        <div className="text-[24px] font-semibold text-white">Your banner</div>
        <div className="text-[11px] text-white/60">Dots swell and glow around the mouse</div>
      </div>
    </div>
  );
}
