"use client";

/*
 * Moving layouts learnt from the video pins on the owner's Pinterest board (December 2026):
 * a giant word that sits behind the landscape, a photo that grows to fill the screen as the
 * visitor scrolls, a full-screen slider with a counter, and service cards that stack on top
 * of each other. All motion is our own code. On phones and with reduced motion each one is a
 * still layout that reads well without the movement.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Sparkle, Lightning, ShieldCheck, Heart, Leaf, Rocket } from "@phosphor-icons/react";
import { Shell, Heading, Button, Photo, backgroundVars, lines, rich } from "./shared";
import { useSite } from "./SiteContext";
import { useScrollVars } from "./fx";
import type { HeroProps, FeaturesProps } from "./sections";

const MOTION: Record<string, string[]> = {
  Hero: ["word-behind", "grow-photo", "slider"],
  Features: ["stack-cards"],
};
export const has = (type: string, variant: string | undefined) => !!variant && !!MOTION[type]?.includes(variant);

/** Renders the hero photo: the client's cover photo when there is one, otherwise a stock photo. */
type Img = (slot: string, w: number, h: number, className?: string) => ReactNode;

const head = { fontFamily: "var(--f-head)" } as const;
const onPhoto = { color: "#fff", ["--t" as string]: "#fff", ["--m" as string]: "rgba(255,255,255,0.85)", ["--line" as string]: "rgba(255,255,255,0.45)" } as CSSProperties;
const vh = "var(--vh, 100svh)";
const plain = (s: string | undefined) => (s ?? "").replace(/[*=_]/g, "").trim();
const icons = [Sparkle, Lightning, ShieldCheck, Heart, Leaf, Rocket];

/* ---------------------------------- Hero ----------------------------------- */
export function Hero({ p, img }: { p: HeroProps; img: Img }) {
  if (p.variant === "grow-photo") return <GrowPhoto p={p} img={img} />;
  if (p.variant === "slider") return <Slider p={p} img={img} />;
  return <WordBehind p={p} img={img} />;
}

/**
 * The first word of the headline, huge, standing behind the land: the photo is drawn twice and
 * the top copy only keeps its lower part, so the ground covers the foot of the letters. On
 * scroll the photo drifts down and the word sinks faster, as if it goes behind the hills.
 */
function WordBehind({ p, img }: { p: HeroProps; img: Img }) {
  const ref = useScrollVars<HTMLElement>();
  const word = plain(p.heading).split(/\s+/)[0] || "Welcome";
  const drift = { transform: "translateY(calc((var(--e, 0.5) - 0.5) * 10%)) scale(1.12)" } as CSSProperties;
  const ground = "linear-gradient(to top, #000 0, #000 34%, transparent 50%)";
  return (
    <section ref={ref} data-section="hero" style={{ ...backgroundVars(p.background), ...onPhoto, minHeight: `clamp(560px, ${vh}, 940px)` }} className="relative isolate flex flex-col overflow-hidden">
      <div className="absolute inset-0 -z-30 will-change-transform" style={drift}>
        {img("hero-wide", 1800, 1100, "!rounded-none")}
      </div>
      <div className="absolute inset-0 -z-30 bg-gradient-to-b from-black/45 via-black/5 to-transparent" />
      <h1
        style={{ ...head, fontSize: "clamp(64px, 19cqw, 300px)", transform: "translateY(calc((var(--e, 0.5) - 0.5) * 70%))" }}
        className="pointer-events-none absolute inset-x-0 top-[16%] -z-20 select-none text-center font-bold uppercase leading-[0.8] tracking-[-0.02em] will-change-transform"
      >
        <span className="inline-block motion-safe:animate-[site-word-up_1.3s_cubic-bezier(.2,.7,.1,1)_both]">{word}</span>
      </h1>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 will-change-transform" style={{ ...drift, maskImage: ground, WebkitMaskImage: ground }}>
        {img("hero-wide", 1800, 1100, "!rounded-none")}
      </div>
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
      <div className="mx-auto flex w-full max-w-[var(--cw)] flex-1 flex-col justify-between gap-10 px-6 pb-12 pt-10 text-center wide:pb-16">
        {p.subheading ? <p className="mx-auto max-w-[56ch] text-sm uppercase tracking-[0.24em] text-[var(--m)]">{rich(p.subheading)}</p> : <span />}
        <div className="flex flex-col items-center gap-5">
          <p style={head} className="max-w-[36ch] text-balance text-xl font-medium wide:text-2xl">{rich(p.heading)}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button>{p.primaryCta}</Button>
            {p.secondaryCta ? <Button ghost>{p.secondaryCta}</Button> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The headline first, with a rounded photo underneath. Scrolling holds the screen still while
 * the photo opens out to the edges and the corners straighten, then the headline shows again
 * on top of it. Still: the headline and the rounded photo.
 */
function GrowPhoto({ p, img }: { p: HeroProps; img: Img }) {
  const ref = useScrollVars<HTMLDivElement>();
  const left = "calc((1 - var(--p, 0)) * 9%)";
  const clip = `inset(calc((1 - var(--p, 0)) * 42%) ${left} calc((1 - var(--p, 0)) * 5%) ${left} round calc((1 - var(--p, 0)) * 28px))`;
  const copy = (
    <div className="mx-auto flex max-w-[var(--cw)] flex-col items-center gap-5 px-6 text-center">
      <h1 style={head} className="max-w-[20ch] text-balance text-4xl font-semibold leading-[1.04] tracking-tight wide:text-7xl">{rich(p.heading)}</h1>
      {p.subheading ? <p className="max-w-[58ch] text-pretty text-lg leading-relaxed text-[var(--m)]">{rich(p.subheading)}</p> : null}
      <div className="flex flex-wrap justify-center gap-3">
        <Button>{p.primaryCta}</Button>
        {p.secondaryCta ? <Button ghost>{p.secondaryCta}</Button> : null}
      </div>
    </div>
  );
  return (
    <Shell p={{ ...p, spacing: { mode: "custom", top: 0, bottom: 0 } }} label="hero" className="!px-0">
      <div ref={ref} className="group/m data-[motion=on]:h-[calc(var(--vh,100svh)*2.3)]">
        {/* Still layout */}
        <div className="flex flex-col gap-12 py-16 group-data-[motion=on]/m:hidden wide:py-24">
          {copy}
          <div className="mx-auto aspect-[16/9] w-[min(100%-3rem,var(--cw))] overflow-hidden" style={{ borderRadius: "calc(var(--r) + 12px)" }}>
            {img("hero-wide", 1600, 900, "!rounded-none")}
          </div>
        </div>
        {/* Moving layout */}
        <div data-pin className="relative hidden overflow-hidden will-change-transform group-data-[motion=on]/m:block" style={{ height: vh }}>
          <div className="absolute inset-x-0 top-[9%]">{copy}</div>
          <div className="absolute inset-0 will-change-[clip-path]" style={{ clipPath: clip }}>
            <div className="absolute inset-0" style={{ transform: "scale(calc(1.18 - var(--p, 0) * 0.18))" }}>
              {img("hero-wide", 1800, 1100, "!rounded-none")}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" style={{ opacity: "var(--p, 0)" }} />
            <div style={{ ...onPhoto, opacity: "clamp(0, (var(--p, 0) - 0.65) * 3.5, 1)" }} className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[var(--cw)] flex-col gap-5 px-6 pb-14 wide:flex-row wide:items-end wide:justify-between">
              <p style={head} className="max-w-[18ch] text-balance text-4xl font-semibold leading-[1.04] tracking-tight wide:text-6xl">{rich(p.heading)}</p>
              <Button>{p.primaryCta}</Button>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

/**
 * Full-screen photos that change on their own every few seconds, each with its own big title,
 * a 01 / 04 counter and arrows. Titles come from the image description, one per line; without
 * them every slide keeps the headline. Reduced motion: no timer and no zoom, arrows still work.
 */
function Slider({ p, img }: { p: HeroProps; img: Img }) {
  const { businessType } = useSite();
  const titles = lines(p.imageHint).slice(0, 6);
  const count = Math.max(3, titles.length);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const go = (d: number) => setI((n) => (n + d + count) % count);
  useEffect(() => {
    if (hold || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % count), 5500);
    return () => window.clearTimeout(t);
  }, [i, hold, count]);
  const at = i % count;
  const title = titles[at] ?? p.heading;
  const two = (n: number) => String(n + 1).padStart(2, "0");
  return (
    <section
      data-section="hero"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      style={{ ...backgroundVars(p.background), ...onPhoto, minHeight: `clamp(560px, ${vh}, 900px)` }}
      className="relative isolate flex flex-col overflow-hidden bg-black"
    >
      {Array.from({ length: count }, (_, n) => (
        <div
          key={n}
          aria-hidden={n !== at}
          className={`absolute inset-0 -z-10 transition-[opacity,transform] ease-out motion-reduce:transition-opacity ${n === at ? "scale-[1.08] opacity-100 duration-[900ms,6500ms]" : "scale-100 opacity-0 duration-[900ms,0ms]"} motion-reduce:!scale-100`}
        >
          {n === 0 ? img("hero-wide", 1800, 1100, "!rounded-none") : <Photo seed={`${businessType}-hero-slide-${n}`} w={1800} h={1100} className="!rounded-none" />}
        </div>
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-black/70 via-black/25 to-black/10" />
      <div className="mx-auto flex w-full max-w-[var(--cw)] flex-1 flex-col justify-end gap-10 px-6 pb-10 pt-24 wide:pb-14">
        <div className="flex max-w-[760px] flex-col gap-5">
          {p.subheading ? <p className="text-sm uppercase tracking-[0.22em] text-[var(--m)]">{rich(p.subheading)}</p> : null}
          <div className="overflow-hidden pb-2">
            <h1 key={title} style={head} className="text-balance text-5xl font-bold leading-[0.98] tracking-tight motion-safe:animate-[site-rise_.8s_cubic-bezier(.2,.7,.1,1)_both] wide:text-8xl">
              {rich(title)}
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button>{p.primaryCta}</Button>
            {p.secondaryCta ? <Button ghost>{p.secondaryCta}</Button> : null}
          </div>
        </div>
        <div className="flex items-center gap-5 border-t border-[var(--line)] pt-5">
          <p className="text-sm tabular-nums">
            <span style={head} className="text-2xl font-semibold">{two(at)}</span>
            <span className="text-[var(--m)]"> / {two(count - 1)}</span>
          </p>
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: count }, (_, n) => (
              <button key={n} type="button" aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                <span className={`block h-full rounded-full bg-white ${n === at ? "w-full" : "w-0"} ${n === at && !hold ? "transition-[width] duration-[5500ms] ease-linear motion-reduce:transition-none" : ""}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] transition hover:bg-white hover:text-black">
              <ArrowLeft size={18} />
            </button>
            <button type="button" aria-label="Next slide" onClick={() => go(1)} className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] transition hover:bg-white hover:text-black">
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Features --------------------------------- */
/**
 * Each service is a big card. The screen holds still while the next card slides up over the
 * last one, and the cards underneath shrink back a little, like a stack of paper. Still: the
 * cards one under the other.
 */
export function Features(p: FeaturesProps) {
  const { businessType } = useSite();
  const ref = useScrollVars<HTMLDivElement>();
  const items = (p.items ?? []).slice(0, 6);
  const n = Math.max(1, items.length);
  const cards = (moving: boolean) =>
    items.map((it, i) => {
      const Icon = icons[i % icons.length];
      const over = "clamp(0, var(--p, 0) * (var(--n) - 1) - var(--i), 3)";
      const style: CSSProperties = moving
        ? ({
            ["--i" as string]: i,
            transform: `translateY(calc(clamp(0, var(--i) - var(--p, 0) * (var(--n) - 1), 1) * 115% - ${over} * 16px)) scale(calc(1 - ${over} * 0.045))`,
            transformOrigin: "50% 0",
          } as CSSProperties)
        : {};
      return (
        <article
          key={i}
          style={{ ...style, borderRadius: "calc(var(--r) + 6px)", backgroundColor: "var(--sbg)", backgroundImage: "linear-gradient(var(--card), var(--card))" }}
          className={`grid overflow-hidden border border-[var(--line)] shadow-[0_-18px_50px_-30px_rgba(0,0,0,0.35)] wide:grid-cols-[1.1fr_1fr] ${moving ? "absolute inset-0 will-change-transform" : ""}`}
        >
          <div className="flex flex-col gap-4 p-[var(--g2)]">
            <div className="flex items-center justify-between">
              <span style={head} className="text-sm font-semibold text-[var(--m)]">
                {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <Icon size={30} weight="duotone" className="text-[var(--btn)]" />
            </div>
            <h3 style={head} className="mt-auto text-3xl font-semibold leading-tight wide:text-4xl">{rich(it.title)}</h3>
            <p className="max-w-[46ch] leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
          </div>
          <div className="relative min-h-[220px]">
            <div className="absolute inset-0">
              <Photo seed={`${businessType}-feature-${i}`} w={900} h={700} className="!rounded-none" />
            </div>
          </div>
        </article>
      );
    });
  return (
    <Shell p={p} label="features">
      <div ref={ref} style={{ ["--n" as string]: n }} className="group/m data-[motion=on]:h-[calc(var(--vh,100svh)*(1+(var(--n)-1)*0.75))]">
        <div className="group-data-[motion=on]/m:hidden">
          <Heading p={p} />
          <div className="flex flex-col gap-[var(--g)]">{cards(false)}</div>
        </div>
        <div data-pin className="hidden flex-col justify-center py-[var(--g)] will-change-transform group-data-[motion=on]/m:flex" style={{ height: vh }}>
          <Heading p={p} />
          <div className="relative min-h-0 flex-1 overflow-hidden pt-4" style={{ maxHeight: 520 }}>
            <div className="relative h-full">{cards(true)}</div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
