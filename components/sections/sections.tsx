"use client";

import { useState } from "react";
import { Plus, Minus, Star, MapPin, Phone, EnvelopeSimple, Clock, CheckCircle, Sparkle, Lightning, ShieldCheck, Heart, Leaf, Rocket, ArrowUpRight, List, X, CaretDown } from "@phosphor-icons/react";
import { Shell, Heading, Button, Photo, alignText, lines, rich, type CommonProps } from "./shared";
import { useSite } from "./SiteContext";
import { CountUp, useScrollFx } from "./fx";
import { useAssetUrl } from "@/lib/assets";
import { parseLinks } from "@/lib/navlinks";
import { Logo } from "./logo";
import * as M from "./more-layouts";
import * as B from "./board-layouts";
import * as MV from "./motion-layouts";

const seed = (biz: string, part: string) => `${biz}-${part}`;
const featureIcons = [Sparkle, Lightning, ShieldCheck, Heart, Leaf, Rocket];

/* ---------------------------------- Navbar --------------------------------- */
export type NavbarProps = CommonProps & {
  links: string;
  ctaLabel: string;
  sticky: boolean;
  /** The thin strip above the bar in the "topbar" layout: phone number, hours or an offer. */
  topText?: string;
  /** "links" shows the links in the bar on desktop and tablet; "burger" keeps the hamburger on every screen. */
  desktopMenu?: "links" | "burger";
  mobileMenu?: "dropdown" | "drawer";
  burgerLabel?: "icon" | "label";
};
export function Navbar(p: NavbarProps) {
  const [open, setOpen] = useState(false);
  const items = parseLinks(p.links);
  const drawer = p.mobileMenu === "drawer";
  const burger = p.desktopMenu === "burger";
  const labelled = p.burgerLabel === "label";
  // Classes that limit the hamburger parts to phones, unless the hamburger is used everywhere.
  const phoneOnly = burger ? "" : "wide:hidden";
  const logo = <Logo />;
  const nav = (
    <nav className="flex items-center gap-7 text-sm text-[var(--m)]">
      {items.map((l) =>
        l.children.length ? (
          // A dropdown list: opens on hover or keyboard focus, like a real menu.
          <span key={l.label} tabIndex={0} className="group/dd relative -my-3 inline-flex items-center gap-1 py-3 outline-none">
            {l.label}
            <CaretDown size={12} weight="bold" className="transition-transform duration-200 group-hover/dd:rotate-180 group-focus-within/dd:rotate-180" />
            <span
              style={{ background: "var(--sbg)", borderRadius: "var(--r)" }}
              className="invisible absolute left-1/2 top-full z-50 flex min-w-48 -translate-x-1/2 translate-y-1 flex-col border border-[var(--line)] p-1.5 text-[var(--t)] opacity-0 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.35)] transition-[opacity,translate,visibility] duration-150 ease-out group-hover/dd:visible group-hover/dd:translate-y-0 group-hover/dd:opacity-100 group-focus-within/dd:visible group-focus-within/dd:translate-y-0 group-focus-within/dd:opacity-100"
            >
              {l.children.map((c) => (
                <span key={c} style={{ borderRadius: "calc(var(--r) * 0.6)" }} className="whitespace-nowrap px-3 py-2 hover:bg-[var(--card)]">
                  {c}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={l.label}>{l.label}</span>
        ),
      )}
    </nav>
  );
  // The open menu: the links stacked, then the button full width.
  const menu = (
    <div className="mx-auto flex w-full max-w-[var(--cw)] flex-col">
      {items.map((l) => (
        <div key={l.label} className="border-b border-[var(--line)] py-3.5">
          <span className="text-base font-medium wide:text-lg">{l.label}</span>
          {l.children.length ? (
            <div className="mt-2 flex flex-col gap-2 border-l border-[var(--line)] pl-4 text-sm text-[var(--m)]">
              {l.children.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          ) : null}
        </div>
      ))}
      {p.ctaLabel ? (
        <div className={`mt-[var(--g)] [&>[data-btn]]:w-full [&>[data-btn]]:justify-center ${burger ? "wide:hidden" : ""}`}>
          <Button>{p.ctaLabel}</Button>
        </div>
      ) : null}
    </div>
  );
  const Icon = open ? X : List;
  return (
    <Shell p={{ ...p, spacing: { mode: "custom", top: 18, bottom: 18 } }} label="navbar" className={`z-30 ${p.variant === "pill" ? "" : "border-b border-[var(--line)]"}`}>
      {p.variant === "topbar" && p.topText ? (
        <div className="-mt-1.5 mb-4 hidden border-b border-[var(--line)] pb-3 text-xs text-[var(--m)] wide:block">{rich(p.topText)}</div>
      ) : null}
      <div className={burger ? "hidden" : "hidden wide:block"}>
        {p.variant === "centered" ? (
          <div className="flex flex-col items-center gap-4">
            {logo}
            {nav}
          </div>
        ) : p.variant === "links-left" ? (
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-10">
              {logo}
              {nav}
            </div>
            <Button>{p.ctaLabel}</Button>
          </div>
        ) : p.variant === "pill" ? (
          <div style={{ borderRadius: "calc(var(--rb) + 10px)", background: "var(--card)" }} className="flex items-center justify-between gap-6 border border-[var(--line)] py-2.5 pl-6 pr-2.5 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.3)]">
            {logo}
            <div className="flex items-center gap-8">
              {nav}
              <Button>{p.ctaLabel}</Button>
            </div>
          </div>
        ) : p.variant === "split" ? (
          <div className="grid grid-cols-[1fr_auto_1fr] items-center">
            <div>{nav}</div>
            {logo}
            <div className="flex justify-end">
              <Button>{p.ctaLabel}</Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-6">
            {logo}
            <div className="flex items-center gap-8">
              {nav}
              <Button>{p.ctaLabel}</Button>
            </div>
          </div>
        )}
      </div>

      <div className={`relative z-50 flex items-center justify-between gap-4 ${phoneOnly}`}>
        {logo}
        <div className="flex items-center gap-3">
          {burger && p.ctaLabel ? (
            <span className="hidden wide:contents">
              <Button>{p.ctaLabel}</Button>
            </span>
          ) : null}
          <button
            type="button"
            aria-expanded={open}
            aria-label={labelled ? undefined : open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            style={{ borderRadius: "var(--rb)" }}
            className={`flex h-11 items-center justify-center gap-2 border border-[var(--line)] text-sm font-medium text-[var(--t)] transition-transform active:scale-95 ${labelled ? "px-4" : "w-11"}`}
          >
            <Icon size={20} />
            {labelled ? (open ? "Close" : "Menu") : null}
          </button>
        </div>
      </div>

      {/* Direct children of the column, not wrapped: a wrapper would pick up the scroll animation's
          transform and become the box these panels are positioned in. */}
      {drawer ? (
        <>
          <div aria-hidden onClick={() => setOpen(false)} className={`absolute inset-x-0 top-0 z-40 h-[640px] bg-black/45 transition-opacity duration-300 ${phoneOnly} ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
          <div
            style={{ background: "var(--sbg)" }}
            className={`absolute right-0 top-0 z-40 flex h-[640px] w-[84%] flex-col px-6 pb-8 pt-24 shadow-[-24px_0_48px_-24px_rgba(0,0,0,0.4)] transition-[translate,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] wide:w-[400px] wide:px-10 ${phoneOnly} ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}
          >
            {menu}
          </div>
        </>
      ) : (
        <div
          style={{ background: "var(--sbg)" }}
          className={`absolute inset-x-0 top-full z-40 border-b border-[var(--line)] px-6 pb-6 shadow-[0_24px_40px_-28px_rgba(0,0,0,0.45)] transition-[opacity,translate,visibility] duration-200 ease-out ${phoneOnly} ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
        >
          {menu}
        </div>
      )}
    </Shell>
  );
}

/* ----------------------------------- Hero ---------------------------------- */
export type HeroProps = CommonProps & { primaryCta: string; secondaryCta: string; imageHint: string; parallax?: "on" | "off" };

/** The full-width hero photo; with parallax on it moves slower than the page as it scrolls. */
function HeroBackdrop({ on, children }: { on: boolean; children: React.ReactNode }) {
  const ref = useScrollFx<HTMLDivElement>(on);
  return (
    <div ref={ref} className="absolute inset-0 -z-10 overflow-hidden">
      <div key={on ? "on" : "off"} data-parallax={on ? "" : undefined} className="absolute inset-0 will-change-transform">
        {children}
      </div>
    </div>
  );
}
export function Hero(p: HeroProps) {
  const { businessType, coverPhoto } = useSite();
  const coverUrl = useAssetUrl(coverPhoto?.id);
  const a = alignText[p.titleAlign ?? "left"];
  const heroImg = (slot: string, w: number, h: number, className = "") =>
    coverPhoto && coverUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={coverUrl} alt={p.imageHint || coverPhoto.name || ""} width={w} height={h} style={{ borderRadius: "var(--r)" }} className={`block h-full w-full bg-[var(--card)] object-cover ${className}`} />
    ) : (
      <Photo seed={seed(businessType, slot)} w={w} h={h} className={className} />
    );

  if (MV.has("Hero", p.variant)) return <MV.Hero p={p} img={heroImg} />;
  const wideHero = p.variant === "minimal" || p.variant === "centered" || p.variant === "fullbleed";
  const copy = (big = false) => (
    <div data-stack className={`flex flex-col gap-[var(--g)] ${a}`}>
      <h1 style={{ fontFamily: "var(--f-head)" }} className={`${big ? "text-5xl wide:text-7xl" : "text-4xl wide:text-6xl"} ${wideHero ? "max-w-[28ch]" : "max-w-[22ch]"} text-balance font-semibold leading-[1.06] tracking-tight`}>
        {rich(p.heading)}
      </h1>
      {p.subheading ? <p className={`${wideHero ? "max-w-[66ch]" : "max-w-[54ch]"} text-pretty text-lg leading-relaxed text-[var(--m)]`}>{rich(p.subheading)}</p> : null}
      <div className="flex flex-wrap gap-3">
        <Button>{p.primaryCta}</Button>
        <Button ghost>{p.secondaryCta}</Button>
      </div>
    </div>
  );

  if (p.variant === "fullbleed") {
    return (
      <section data-section="hero" className="relative isolate overflow-hidden">
        <HeroBackdrop on={p.parallax === "on"}>
          {heroImg("hero-wide", 1800, 1000, "!rounded-none")}
          <div className="absolute inset-0 bg-black/55" />
        </HeroBackdrop>
        <Shell p={{ ...p, background: "inverse" }} className="!bg-transparent">
          <div className="flex flex-col justify-center py-8" style={{ color: "#fff", ["--m" as string]: "rgba(255,255,255,.78)", ["--line" as string]: "rgba(255,255,255,.4)", ["--t" as string]: "#fff" }}>
            {copy(true)}
          </div>
        </Shell>
      </section>
    );
  }
  if (p.variant === "giant-word") {
    // One huge word across the photo, the rest of the copy small underneath
    const word = (p.heading ?? "").replace(/[*=_]/g, "").trim().split(/\s+/)[0] || "Welcome";
    return (
      <section data-section="hero" className="relative isolate overflow-hidden">
        <HeroBackdrop on={p.parallax === "on"}>
          {heroImg("hero-wide", 1800, 1100, "!rounded-none")}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/70" />
        </HeroBackdrop>
        <Shell p={{ ...p, background: "inverse" }} className="!bg-transparent">
          <div className="flex min-h-[520px] flex-col justify-between gap-10 py-6 text-center wide:min-h-[640px]" style={{ color: "#fff", ["--m" as string]: "rgba(255,255,255,.82)", ["--line" as string]: "rgba(255,255,255,.45)", ["--t" as string]: "#fff" }}>
            {p.subheading ? <p className="mx-auto max-w-[56ch] text-sm uppercase tracking-[0.24em] text-[var(--m)]">{rich(p.subheading)}</p> : <span />}
            <h1 style={{ fontFamily: "var(--f-head)", fontSize: "clamp(56px, 16vw, 220px)" }} className="font-bold uppercase leading-[0.85] tracking-tight drop-shadow-[0_10px_40px_rgba(0,0,0,0.35)]">
              {word}
            </h1>
            <div className="flex flex-col items-center gap-5">
              <p style={{ fontFamily: "var(--f-head)" }} className="max-w-[40ch] text-lg font-medium">{rich(p.heading)}</p>
              <div className="flex flex-wrap justify-center gap-3"><Button>{p.primaryCta}</Button><Button ghost>{p.secondaryCta}</Button></div>
            </div>
          </div>
        </Shell>
      </section>
    );
  }
  if (p.variant === "search-bar") {
    // Framed photo with the copy on it and a booking / search bar overlapping its bottom edge
    const fields = lines(p.imageHint).slice(0, 3);
    const labels = fields.length ? fields : ["Where", "When", "Guests"];
    return (
      <Shell p={p} label="hero">
        <div style={{ borderRadius: "calc(var(--r) + 8px)" }} className="relative overflow-hidden">
          <div className="absolute inset-0">{heroImg("hero-wide", 1600, 900, "!rounded-none")}</div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
          <div className="relative px-6 pb-28 pt-16 wide:px-12 wide:pb-36 wide:pt-24" style={{ color: "#fff", ["--m" as string]: "rgba(255,255,255,.82)", ["--line" as string]: "rgba(255,255,255,.45)", ["--t" as string]: "#fff" }}>
            {copy(true)}
          </div>
        </div>
        <div
          style={{ borderRadius: "calc(var(--r) + 4px)", background: "var(--c-bg)", color: "var(--c-text)", ["--t" as string]: "var(--c-text)", ["--m" as string]: "var(--c-muted)", ["--btn" as string]: "var(--c-accent)", ["--btn-ink" as string]: "var(--c-accent-ink)", ["--line" as string]: "color-mix(in srgb, var(--c-text) 14%, transparent)" }}
          className="relative z-10 mx-3 -mt-16 grid gap-3 border border-[var(--line)] p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)] wide:mx-10 wide:grid-cols-[repeat(3,1fr)_auto] wide:items-center wide:p-4"
        >
          {labels.map((l) => (
            <div key={l} className="flex items-center gap-3 rounded-[calc(var(--r)-2px)] px-3 py-2 wide:border-r wide:border-[var(--line)] wide:last-of-type:border-r-0">
              <MapPin size={18} className="shrink-0 text-[var(--btn)]" />
              <div className="min-w-0"><p className="text-xs font-semibold">{l}</p><p className="truncate text-xs text-[var(--m)]">Choose…</p></div>
            </div>
          ))}
          <Button>{p.primaryCta || "Search"}</Button>
        </div>
      </Shell>
    );
  }
  if (p.variant === "spotlight") {
    return (
      <Shell p={p} label="hero">
        <div style={{ borderRadius: "calc(var(--r) + 6px)", background: "var(--card)" }} className="relative overflow-hidden border border-[var(--line)] p-3 wide:p-5">
          <div className="relative aspect-[16/10] w-full overflow-hidden wide:aspect-[16/8]">
            {heroImg("hero-wide", 1600, 900)}
          </div>
          <div
            style={{ background: "var(--c-bg)", color: "var(--c-text)", ["--t" as string]: "var(--c-text)", ["--m" as string]: "var(--c-muted)", ["--btn" as string]: "var(--c-accent)", ["--btn-ink" as string]: "var(--c-accent-ink)", ["--line" as string]: "color-mix(in srgb, var(--c-text) 14%, transparent)", borderRadius: "var(--r)" }}
            className="relative z-10 -mt-12 mx-2 border border-[var(--line)] p-6 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.28)] wide:absolute wide:bottom-10 wide:left-10 wide:mx-0 wide:mt-0 wide:max-w-[520px] wide:p-8"
          >
            {copy()}
          </div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "centered" || p.variant === "minimal") {
    return (
      <Shell p={p} label="hero">
        <div className="flex flex-col gap-[var(--g2)]">
          {copy(p.variant === "minimal")}
          {p.variant === "centered" ? (
            <div className="aspect-[16/7] w-full">
              {heroImg("hero", 1600, 700)}
            </div>
          ) : null}
        </div>
      </Shell>
    );
  }
  const imageFirst = p.variant === "split-right";
  const isContrastPanel = p.background === "accent";
  return (
    <Shell p={p} label="hero">
      <div className={`grid items-center gap-[var(--g2)] wide:grid-cols-2 ${isContrastPanel ? "wide:gap-0" : ""}`}>
        <div className={`${imageFirst ? "wide:order-2" : ""} ${isContrastPanel ? "wide:p-6" : ""}`}>{copy()}</div>
        <div className={`aspect-[4/5] max-h-[560px] w-full ${imageFirst ? "wide:order-1" : ""}`}>
          {heroImg("hero", 900, 1100)}
        </div>
      </div>
    </Shell>
  );
}

/* -------------------------------- Logo strip ------------------------------- */
export type LogosProps = CommonProps & { names: string };
function LogosBase(p: LogosProps) {
  const names = lines(p.names);
  if (p.variant === "marquee") {
    const logo = (n: string, i: number) => (
      <span key={i} style={{ fontFamily: "var(--f-head)" }} className="shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-[var(--t)] opacity-60">
        {n}
      </span>
    );
    return (
      <Shell p={p} label="logos">
        {p.heading ? <p className={`mb-[var(--g)] text-sm text-[var(--m)] ${p.titleAlign === "center" ? "text-center" : p.titleAlign === "right" ? "text-right" : ""}`}>{rich(p.heading)}</p> : null}
        {/* Two copies side by side; the strip moves by one copy's width and starts again. */}
        <div data-marquee className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div data-marquee-track className="flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 items-center gap-14 pr-14">
                {names.map(logo)}
              </div>
            ))}
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="logos">
      {p.heading ? <p className={`mb-[var(--g)] text-sm text-[var(--m)] ${p.titleAlign === "center" ? "text-center" : p.titleAlign === "right" ? "text-right" : ""}`}>{rich(p.heading)}</p> : null}
      <div className={p.variant === "grid" ? "grid grid-cols-2 gap-px overflow-hidden bg-[var(--line)] wide:grid-cols-4" : "flex flex-wrap items-center justify-between gap-x-10 gap-y-6"}>
        {names.map((n) => (
          <div key={n} className={p.variant === "grid" ? "flex h-24 items-center justify-center bg-[var(--sbg)]" : ""}>
            <span style={{ fontFamily: "var(--f-head)" }} className="text-xl font-semibold tracking-tight text-[var(--t)] opacity-60">
              {n}
            </span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------- Features -------------------------------- */
type Item = { title: string; text: string };
export type FeaturesProps = CommonProps & { items: Item[] };

/** Title on the left stays in place while the items on the right scroll past it. */
function PinnedFeatures({ p }: { p: FeaturesProps }) {
  const ref = useScrollFx<HTMLDivElement>();
  const items = p.items ?? [];
  return (
    <Shell p={p} label="features">
      <div ref={ref} className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.2fr]">
        <div data-pin className="will-change-transform wide:py-[var(--g)]">
          <Heading p={p} className="!mb-0" />
        </div>
        <div className="flex flex-col gap-[var(--g)]">
          {items.map((it, i) => {
            const Icon = featureIcons[i % featureIcons.length];
            return (
              <div key={i} style={{ borderRadius: "var(--r)" }} className="site-card flex min-h-[220px] flex-col justify-end gap-2 bg-[var(--card)] p-[var(--g2)]">
                <Icon size={30} weight="duotone" className="mb-auto text-[var(--btn)]" />
                <span className="text-sm font-medium text-[var(--m)]">{String(i + 1).padStart(2, "0")}</span>
                <h3 style={{ fontFamily: "var(--f-head)" }} className="text-2xl font-semibold">{rich(it.title)}</h3>
                <p className="max-w-[48ch] leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
function FeaturesBase(p: FeaturesProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  if (p.variant === "bento") {
    return (
      <Shell p={p} label="features">
        <Heading p={p} />
        <div className="grid gap-[var(--g)] wide:grid-cols-3 wide:grid-rows-2">
          {items.slice(0, 5).map((it, i) => (
            <div
              key={i}
              style={{ borderRadius: "var(--r)" }}
              className={`relative flex min-h-[180px] flex-col justify-end overflow-hidden p-[var(--g)] ${i === 0 ? "wide:col-span-2 wide:row-span-2" : ""} ${i === 0 ? "" : "site-card bg-[var(--card)]"}`}
            >
              {i === 0 ? (
                <>
                  <div className="absolute inset-0">
                    <Photo seed={seed(businessType, "feature-main")} w={1000} h={800} className="!rounded-none" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  </div>
                  <div className="relative text-white">
                    <h3 style={{ fontFamily: "var(--f-head)" }} className="text-2xl font-semibold">{rich(it.title)}</h3>
                    <p className="mt-2 max-w-[40ch] text-white/80">{rich(it.text)}</p>
                  </div>
                </>
              ) : (
                <>
                  <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(it.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
                </>
              )}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "pinned") return <PinnedFeatures p={p} />;
  if (p.variant === "list") {
    return (
      <Shell p={p} label="features">
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1fr_1.3fr]">
          <Heading p={p} className="!mb-0" />
          <div className="flex flex-col divide-y divide-[var(--line)]">
            {items.map((it, i) => {
              const Icon = featureIcons[i % featureIcons.length];
              return (
                <div key={i} className="flex gap-5 py-[var(--g)] first:pt-0">
                  <Icon size={26} weight="duotone" className="mt-1 shrink-0 text-[var(--btn)]" />
                  <div>
                    <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(it.title)}</h3>
                    <p className="mt-1 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Shell>
    );
  }
  const cols = p.variant === "grid-2" ? "wide:grid-cols-2" : "wide:grid-cols-3";
  return (
    <Shell p={p} label="features">
      <Heading p={p} />
      <div data-items className={`grid gap-[var(--g)] ${cols}`}>
        {items.map((it, i) => {
          const Icon = featureIcons[i % featureIcons.length];
          return (
            <div key={i} style={{ borderRadius: "var(--r)" }} className="site-card bg-[var(--card)] p-[var(--g)]">
              <Icon size={28} weight="duotone" className="text-[var(--btn)]" />
              <h3 style={{ fontFamily: "var(--f-head)" }} className="mt-5 text-lg font-semibold">{rich(it.title)}</h3>
              <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

/* ------------------------------- Image + text ------------------------------ */
export type ImageTextProps = CommonProps & { body: string; ctaLabel: string; imageHint: string };
function ImageTextBase(p: ImageTextProps) {
  const { businessType } = useSite();
  const text = (
    <div data-stack className={`flex flex-col gap-[var(--g)] ${alignText[p.titleAlign ?? "left"]}`}>
      <h2 style={{ fontFamily: "var(--f-head)" }} className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-tight wide:text-4xl">{rich(p.heading)}</h2>
      {p.subheading ? <p className="text-lg text-[var(--m)]">{rich(p.subheading)}</p> : null}
      <p className="max-w-[60ch] whitespace-pre-line leading-relaxed text-[var(--m)]">{rich(p.body)}</p>
      <Button ghost>{p.ctaLabel}</Button>
    </div>
  );
  if (p.variant === "stacked") {
    return (
      <Shell p={p} label="image-text">
        <div className="flex flex-col gap-[var(--g2)]">
          {text}
          <div className="aspect-[21/9] w-full"><Photo seed={seed(businessType, "story-wide")} w={1600} h={680} /></div>
        </div>
      </Shell>
    );
  }
  const imgRight = p.variant === "image-right";
  return (
    <Shell p={p} label="image-text">
      <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
        <div className={`aspect-[4/3] w-full ${imgRight ? "wide:order-2" : ""}`}><Photo seed={seed(businessType, "story")} w={1000} h={750} /></div>
        <div className={imgRight ? "wide:order-1" : ""}>{text}</div>
      </div>
    </Shell>
  );
}

/* --------------------------------- Gallery --------------------------------- */
export type GalleryProps = CommonProps & { count: number; imageHint: string };

/**
 * Sideways scroll: on tablets and computers the section holds still and the photos slide left
 * as the visitor scrolls down. On phones, and with reduced motion, it is a row to swipe.
 */
function SidewaysGallery({ p, n }: { p: GalleryProps; n: number }) {
  const { businessType } = useSite();
  const ref = useScrollFx<HTMLDivElement>();
  const arr = Array.from({ length: n }, (_, i) => i);
  return (
    <Shell p={p} label="gallery">
      <div ref={ref} style={{ ["--tall" as string]: `calc(var(--vh, 100svh) * ${Math.min(3, 1 + n * 0.25)})` }} className="wide:h-[var(--tall)] motion-reduce:!h-auto">
        <div data-pin className="flex flex-col justify-center will-change-transform wide:h-[var(--vh,100svh)] motion-reduce:!h-auto">
          <Heading p={p} />
          <div className="-mx-6 overflow-x-auto px-6 pb-2 wide:overflow-x-hidden motion-reduce:!overflow-x-auto">
            <div data-slide className="flex w-max gap-[var(--g)] will-change-transform">
              {arr.map((i) => (
                <div key={i} className="aspect-[4/5] w-[min(70cqw,300px)] shrink-0 wide:w-[min(30cqw,380px)]">
                  <Photo seed={seed(businessType, `gallery-${i}`)} w={760} h={950} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
function GalleryBase(p: GalleryProps) {
  const { businessType } = useSite();
  const n = Math.max(2, Math.min(12, Number(p.count) || 6));
  const arr = Array.from({ length: n }, (_, i) => i);
  if (p.variant === "sideways") return <SidewaysGallery p={p} n={n} />;
  return (
    <Shell p={p} label="gallery">
      <Heading p={p} />
      {p.variant === "masonry" ? (
        <div className="columns-2 gap-[var(--g)] wide:columns-3 [&>*]:mb-[var(--g)]">
          {arr.map((i) => (
            <div key={i} className={i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/3]"}>
              <Photo seed={seed(businessType, `gallery-${i}`)} w={700} h={i % 3 === 0 ? 930 : i % 3 === 1 ? 700 : 525} />
            </div>
          ))}
        </div>
      ) : p.variant === "carousel" ? (
        <div className="-mx-6 flex snap-x gap-[var(--g)] overflow-x-auto px-6 pb-2">
          {arr.map((i) => (
            <div key={i} className="aspect-[4/5] w-[70%] shrink-0 snap-start wide:w-[32%]">
              <Photo seed={seed(businessType, `gallery-${i}`)} w={700} h={875} />
            </div>
          ))}
        </div>
      ) : (
        <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-3">
          {arr.map((i) => (
            <div key={i} className="aspect-square"><Photo seed={seed(businessType, `gallery-${i}`)} w={700} h={700} /></div>
          ))}
        </div>
      )}
    </Shell>
  );
}

/* ---------------------------------- Stats ---------------------------------- */
type Stat = { value: string; label: string };
export type StatsProps = CommonProps & { items: Stat[]; countUp?: "on" | "off" };
function StatsBase(p: StatsProps) {
  const items = p.items ?? [];
  return (
    <Shell p={p} label="stats">
      <Heading p={p} />
      <div data-items className={p.variant === "cards" ? "grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4" : "grid grid-cols-2 gap-y-10 wide:grid-cols-4 wide:divide-x wide:divide-[var(--line)]"}>
        {items.map((s, i) => (
          <div key={i} style={p.variant === "cards" ? { borderRadius: "var(--r)" } : undefined} className={p.variant === "cards" ? "site-card bg-[var(--card)] p-[var(--g)]" : "wide:px-8 wide:first:pl-0"}>
            <div style={{ fontFamily: "var(--f-head)" }} className="text-4xl font-semibold tabular-nums tracking-tight wide:text-5xl"><CountUp value={s.value} on={p.countUp === "on"} /></div>
            <div className="mt-2 text-sm text-[var(--m)]">{s.label}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------- Testimonials ------------------------------ */
type Quote = { quote: string; name: string; role: string };
export type TestimonialsProps = CommonProps & { items: Quote[] };
function TestimonialsBase(p: TestimonialsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const person = (q: Quote, i: number) => (
    <div className="flex items-center gap-3">
      <div className="size-10 shrink-0 overflow-hidden rounded-full"><Photo seed={seed(businessType, `person-${i}`)} w={80} h={80} className="!rounded-full" /></div>
      <div>
        <div className="text-sm font-semibold">{q.name}</div>
        <div className="text-sm text-[var(--m)]">{q.role}</div>
      </div>
    </div>
  );
  if (p.variant === "single") {
    const q = items[0];
    if (!q) return null;
    return (
      <Shell p={p} label="testimonials">
        <div data-stack className={`flex flex-col gap-[var(--g)] ${alignText[p.titleAlign ?? "center"]}`}>
          <div className="flex gap-1 text-[var(--btn)]">{[0, 1, 2, 3, 4].map((s) => <Star key={s} weight="fill" size={18} />)}</div>
          <blockquote style={{ fontFamily: "var(--f-head)" }} className="max-w-[30ch] text-3xl font-medium leading-snug tracking-tight wide:text-4xl">“{rich(q.quote)}”</blockquote>
          {person(q, 0)}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="testimonials">
      <Heading p={p} />
      <div data-items className={p.variant === "carousel" ? "-mx-6 flex snap-x gap-[var(--g)] overflow-x-auto px-6 pb-2" : "grid gap-[var(--g)] wide:grid-cols-3"}>
        {items.map((q, i) => (
          <figure key={i} style={{ borderRadius: "var(--r)" }} className={`site-card flex flex-col justify-between gap-[var(--g)] bg-[var(--card)] p-[var(--g)] ${p.variant === "carousel" ? "w-[80%] shrink-0 snap-start wide:w-[40%]" : ""}`}>
            <blockquote className="leading-relaxed">“{rich(q.quote)}”</blockquote>
            {person(q, i)}
          </figure>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------- Pricing --------------------------------- */
type Plan = { name: string; price: string; period: string; features: string; highlighted: boolean };
export type PricingProps = CommonProps & { items: Plan[]; ctaLabel: string };
function PricingBase(p: PricingProps) {
  const items = p.items ?? [];
  if (p.variant === "table") {
    return (
      <Shell p={p} label="pricing">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((pl, i) => (
            <div key={i} className="grid items-center gap-4 py-6 wide:grid-cols-[1fr_2fr_auto]">
              <div>
                <div style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{pl.name}</div>
                <div className="text-sm text-[var(--m)]">{pl.price} {pl.period}</div>
              </div>
              <div className="text-sm text-[var(--m)]">{lines(pl.features).join(" / ")}</div>
              <Button ghost={!pl.highlighted}>{p.ctaLabel}</Button>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="pricing">
      <Heading p={p} />
      <div data-items className={`grid gap-[var(--g)] ${items.length === 2 ? "wide:grid-cols-2" : "wide:grid-cols-3"}`}>
        {items.map((pl, i) => (
          <div
            key={i}
            style={{ borderRadius: "var(--r)", ...(pl.highlighted ? { outline: "2px solid var(--btn)" } : {}) }}
            className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]"
          >
            <div>
              <div className="text-sm font-medium text-[var(--m)]">{pl.name}</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span style={{ fontFamily: "var(--f-head)" }} className="text-4xl font-semibold tracking-tight">{pl.price}</span>
                <span className="text-sm text-[var(--m)]">{pl.period}</span>
              </div>
            </div>
            <ul className="flex flex-1 flex-col gap-3 text-sm">
              {lines(pl.features).map((f) => (
                <li key={f} className="flex items-start gap-2"><CheckCircle size={18} weight="fill" className="mt-px shrink-0 text-[var(--btn)]" />{f}</li>
              ))}
            </ul>
            <Button ghost={!pl.highlighted}>{p.ctaLabel}</Button>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ----------------------------------- Team ---------------------------------- */
type Member = { name: string; role: string };
export type TeamProps = CommonProps & { items: Member[] };
function TeamBase(p: TeamProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  return (
    <Shell p={p} label="team">
      <Heading p={p} />
      {p.variant === "list" ? (
        <div className="grid gap-x-10 gap-y-6 wide:grid-cols-2">
          {items.map((m, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="size-16 shrink-0 overflow-hidden rounded-full"><Photo seed={seed(businessType, `team-${i}`)} w={128} h={128} className="!rounded-full" /></div>
              <div><div className="font-semibold">{m.name}</div><div className="text-sm text-[var(--m)]">{m.role}</div></div>
            </div>
          ))}
        </div>
      ) : (
        <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
          {items.map((m, i) => (
            <div key={i}>
              <div className="aspect-[4/5]"><Photo seed={seed(businessType, `team-${i}`)} w={500} h={625} /></div>
              <div className="mt-4 font-semibold">{m.name}</div>
              <div className="text-sm text-[var(--m)]">{m.role}</div>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}

/* ----------------------------------- FAQ ----------------------------------- */
type Faq = { q: string; a: string };
export type FaqProps = CommonProps & { items: Faq[] };
function FaqRow({ f, open: initial }: { f: Faq; open: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-b border-[var(--line)]">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-6 py-5 text-left">
        <span className="font-medium">{f.q}</span>
        {open ? <Minus size={18} /> : <Plus size={18} />}
      </button>
      {open ? <p className="max-w-[65ch] pb-5 leading-relaxed text-[var(--m)]">{f.a}</p> : null}
    </div>
  );
}
function FaqBase(p: FaqProps) {
  const items = p.items ?? [];
  if (p.variant === "two-column") {
    return (
      <Shell p={p} label="faq">
        <Heading p={p} />
        <div className="grid gap-x-[var(--g2)] gap-y-[var(--g)] wide:grid-cols-2">
          {items.map((f, i) => (
            <div key={i}><h3 className="font-semibold">{f.q}</h3><p className="mt-2 leading-relaxed text-[var(--m)]">{f.a}</p></div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="faq">
      <div className={p.variant === "side" ? "grid gap-[var(--g2)] wide:grid-cols-[1fr_1.6fr]" : "mx-auto max-w-[760px]"}>
        <Heading p={p} />
        <div className="border-t border-[var(--line)]">
          {items.map((f, i) => <FaqRow key={i} f={f} open={i === 0} />)}
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------- CTA band -------------------------------- */
export type CtaProps = CommonProps & { primaryCta: string; secondaryCta: string };
function CtaBase(p: CtaProps) {
  const { businessType } = useSite();
  const body = (
    <div data-stack className={`flex flex-col gap-[var(--g)] ${alignText[p.titleAlign ?? "center"]}`}>
      <h2 style={{ fontFamily: "var(--f-head)" }} className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-tight wide:text-5xl">{rich(p.heading)}</h2>
      {p.subheading ? <p className="max-w-[52ch] text-lg text-[var(--m)]">{rich(p.subheading)}</p> : null}
      <div className="flex flex-wrap gap-3"><Button>{p.primaryCta}</Button><Button ghost>{p.secondaryCta}</Button></div>
    </div>
  );
  if (p.variant === "boxed") {
    return (
      <Shell p={{ ...p, background: p.background === "accent" ? "default" : p.background }} label="cta">
        <div style={{ borderRadius: "var(--r)", background: "var(--c-accent)", color: "var(--c-accent-ink)", ["--m" as string]: "color-mix(in srgb, var(--c-accent-ink) 80%, transparent)", ["--btn" as string]: "var(--c-accent-ink)", ["--btn-ink" as string]: "var(--c-accent)", ["--line" as string]: "color-mix(in srgb, var(--c-accent-ink) 35%, transparent)", ["--t" as string]: "var(--c-accent-ink)" }} className="px-8 py-14 wide:px-16">
          {body}
        </div>
      </Shell>
    );
  }
  if (p.variant === "split") {
    return (
      <Shell p={p} label="cta">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
          {body}
          <div className="aspect-[4/3]"><Photo seed={seed(businessType, "cta")} w={900} h={675} /></div>
        </div>
      </Shell>
    );
  }
  return <Shell p={p} label="cta">{body}</Shell>;
}

/* --------------------------------- Contact --------------------------------- */
export type ContactProps = CommonProps & { email: string; phone: string; address: string; hours: string; formFields: string; submitLabel: string };
function ContactBase(p: ContactProps) {
  const details = (
    <div className="flex flex-col gap-[var(--g)] text-sm">
      {p.address ? <div className="flex gap-3"><MapPin size={20} className="shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{p.address}</span></div> : null}
      {p.phone ? <div className="flex gap-3"><Phone size={20} className="shrink-0 text-[var(--btn)]" />{p.phone}</div> : null}
      {p.email ? <div className="flex gap-3"><EnvelopeSimple size={20} className="shrink-0 text-[var(--btn)]" />{p.email}</div> : null}
      {p.hours ? <div className="flex gap-3"><Clock size={20} className="shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{p.hours}</span></div> : null}
    </div>
  );
  const form = (
    <div style={{ borderRadius: "var(--r)" }} className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]">
      {lines(p.formFields).map((f) => (
        <label key={f} className="flex flex-col gap-2 text-sm font-medium">
          {f}
          <span style={{ borderRadius: "var(--rb)" }} className={`block border border-[var(--line)] bg-[var(--sbg)] ${/message|details|tell/i.test(f) ? "h-28" : "h-11"}`} />
        </label>
      ))}
      <div><Button>{p.submitLabel}</Button></div>
    </div>
  );
  return (
    <Shell p={p} label="contact">
      <Heading p={p} />
      {p.variant === "form-only" ? (
        <div className="max-w-[640px]">{form}</div>
      ) : p.variant === "details-map" ? (
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1fr_1.4fr]">
          {details}
          <div style={{ borderRadius: "var(--r)" }} className="relative aspect-[4/3] overflow-hidden bg-[var(--card)]">
            <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
            <MapPin size={40} weight="fill" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-[var(--btn)]" />
            <span className="absolute bottom-3 left-3 text-xs text-[var(--m)]">Google Map goes here</span>
          </div>
        </div>
      ) : (
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1fr_1.4fr]">
          {details}
          {form}
        </div>
      )}
    </Shell>
  );
}

/* ---------------------------------- Footer --------------------------------- */
export type FooterProps = CommonProps & { columns: string; copyright: string };
function FooterBase(p: FooterProps) {
  const { siteName } = useSite();
  const cols = lines(p.columns);
  const year = 2026;
  return (
    <Shell p={p} label="footer" className="border-t border-[var(--line)]">
      {p.variant === "simple" ? (
        <div className="flex flex-col items-center justify-between gap-4 text-sm text-[var(--m)] wide:flex-row">
          <span className="text-[var(--t)]"><Logo className="text-base" /></span>
          <div className="flex max-w-full flex-wrap justify-center gap-x-6 gap-y-2 wide:justify-end">{cols.map((c) => <span key={c} className="whitespace-nowrap">{c}</span>)}</div>
          <span>{p.copyright || `© ${year} ${siteName}`}</span>
        </div>
      ) : (
        <div className="flex flex-col gap-[var(--g2)]">
          {p.variant === "big" ? (
            <Logo className="text-5xl wide:text-7xl" scale={2} />
          ) : null}
          <div className="grid gap-[var(--g)] wide:grid-cols-[2fr_1fr_1fr_1fr]">
            {p.variant !== "big" ? <span><Logo /></span> : <span />}
            {[cols.slice(0, 3), cols.slice(3, 6), cols.slice(6, 9)].map((group, gi) => (
              <div key={gi} className="flex flex-col gap-3 text-sm text-[var(--m)]">{group.map((c) => <span key={c}>{c}</span>)}</div>
            ))}
          </div>
          <div className="border-t border-[var(--line)] pt-6 text-sm text-[var(--m)]">{p.copyright || `© ${year} ${siteName}`}</div>
        </div>
      )}
    </Shell>
  );
}

/* ---------------------------------- Custom --------------------------------- */
export type CustomProps = CommonProps & { description: string };
export function Custom(p: CustomProps) {
  return (
    <Shell p={p} label="custom">
      <Heading p={p} />
      <div style={{ borderRadius: "var(--r)" }} className="flex min-h-[160px] flex-col items-center justify-center gap-2 border-2 border-dashed border-[var(--line)] p-8 text-center">
        <span className="text-sm font-medium">Custom section</span>
        <p className="max-w-[60ch] whitespace-pre-line text-sm text-[var(--m)]">{p.description || "Describe what should go here in the panel on the right."}</p>
      </div>
    </Shell>
  );
}

/* ---------------------------------- Values --------------------------------- */
export type ValuesProps = CommonProps & { items: Item[] };
function ValuesBase(p: ValuesProps) {
  const items = p.items ?? [];
  if (p.variant === "numbered") {
    return (
      <Shell p={p} label="values">
        <Heading p={p} />
        <div className="grid gap-x-[var(--g2)] gap-y-[var(--g)] wide:grid-cols-2">
          {items.map((it, i) => (
            <div key={i} className="flex gap-[var(--g)] border-t border-[var(--line)] pt-[var(--g)]">
              <span style={{ fontFamily: "var(--f-head)" }} className="text-3xl font-semibold tabular-nums text-[var(--btn)]">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(it.title)}</h3>
                <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="values">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
        {items.map((it, i) => {
          const Icon = featureIcons[(i + 3) % featureIcons.length];
          return (
            <div key={i} style={{ borderRadius: "var(--r)" }} className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]">
              <Icon size={28} weight="duotone" className="text-[var(--btn)]" />
              <div>
                <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(it.title)}</h3>
                <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

/* -------------------------------- Milestones ------------------------------- */
type Milestone = { year: string; title: string; text: string };
export type MilestonesProps = CommonProps & { items: Milestone[] };
function MilestonesBase(p: MilestonesProps) {
  const items = p.items ?? [];
  if (p.variant === "row") {
    return (
      <Shell p={p} label="milestones">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-4">
          {items.map((m, i) => (
            <div key={i} className="relative border-t-2 border-[var(--line)] pt-[var(--g)]">
              <span className="absolute -top-[7px] left-0 size-3 rounded-full bg-[var(--btn)]" />
              <div style={{ fontFamily: "var(--f-head)" }} className="text-2xl font-semibold">{m.year}</div>
              <h3 className="mt-2 font-semibold">{rich(m.title)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--m)]">{rich(m.text)}</p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="milestones">
      <Heading p={p} />
      <ol className="relative flex flex-col gap-[var(--g2)] border-l-2 border-[var(--line)] pl-[var(--g2)]">
        {items.map((m, i) => (
          <li key={i} className="relative grid gap-2 wide:grid-cols-[140px_1fr] wide:gap-[var(--g2)]">
            <span className="absolute -left-[calc(var(--g2)+7px)] top-2 size-3 rounded-full bg-[var(--btn)] ring-4 ring-[var(--sbg)]" />
            <div style={{ fontFamily: "var(--f-head)" }} className="text-2xl font-semibold">{m.year}</div>
            <div>
              <h3 className="text-lg font-semibold">{rich(m.title)}</h3>
              <p className="mt-1 leading-relaxed text-[var(--m)]">{rich(m.text)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Shell>
  );
}

/* --------------------------------- Process --------------------------------- */
export type ProcessProps = CommonProps & { items: Item[] };
function ProcessBase(p: ProcessProps) {
  const items = p.items ?? [];
  const step = (it: Item, i: number) => (
    <>
      <span style={{ fontFamily: "var(--f-head)" }} className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--btn)] text-base font-semibold text-[var(--btn-ink)]">{i + 1}</span>
      <div>
        <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(it.title)}</h3>
        <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
      </div>
    </>
  );
  if (p.variant === "split") {
    return (
      <Shell p={p} label="process">
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1fr_1.3fr]">
          <Heading p={p} className="!mb-0" />
          <ol className="flex flex-col gap-[var(--g)]">
            {items.map((it, i) => (
              <li key={i} className="flex gap-[var(--g)]">{step(it, i)}</li>
            ))}
          </ol>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="process">
      <Heading p={p} />
      <ol data-items className="relative grid gap-[var(--g)] wide:grid-cols-4">
        <span aria-hidden style={{ right: "calc((100% - 3 * var(--g)) / 4)" }} className="absolute left-0 top-[22px] hidden border-t-2 border-dashed border-[var(--line)] wide:block" />
        {items.map((it, i) => (
          <li key={i} className="relative flex flex-col gap-[var(--g)]">{step(it, i)}</li>
        ))}
      </ol>
    </Shell>
  );
}

/* -------------------------------- Portfolio -------------------------------- */
type Work = { title: string; category: string };
export type PortfolioProps = CommonProps & { items: Work[] };
function PortfolioBase(p: PortfolioProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const caption = (w: Work) => (
    <div className="mt-4 flex items-start justify-between gap-4">
      <div>
        <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(w.title)}</h3>
        <p className="mt-1 text-sm text-[var(--m)]">{w.category}</p>
      </div>
      <ArrowUpRight size={20} className="mt-1 shrink-0 text-[var(--m)]" />
    </div>
  );
  if (p.variant === "featured") {
    const [first, ...rest] = items;
    return (
      <Shell p={p} label="portfolio">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-2">
          {first ? (
            <div className="wide:row-span-2">
              <div className="aspect-[4/5]"><Photo seed={seed(businessType, "work-0")} w={900} h={1125} /></div>
              {caption(first)}
            </div>
          ) : null}
          {rest.slice(0, 2).map((w, i) => (
            <div key={i}>
              <div className="aspect-[16/10]"><Photo seed={seed(businessType, `work-${i + 1}`)} w={900} h={560} /></div>
              {caption(w)}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="portfolio">
      <Heading p={p} />
      <div data-items className="grid gap-x-[var(--g)] gap-y-[var(--g2)] wide:grid-cols-2">
        {items.map((w, i) => (
          <div key={i}>
            <div className="aspect-[4/3]"><Photo seed={seed(businessType, `work-${i}`)} w={900} h={675} /></div>
            {caption(w)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* -------------------------------- Case study ------------------------------- */
export type CaseStudyProps = CommonProps & { client: string; challenge: string; solution: string; result: string; resultValue: string; resultLabel: string };
function CaseStudyBase(p: CaseStudyProps) {
  const { businessType } = useSite();
  const blocks = [
    { label: "The challenge", text: p.challenge },
    { label: "What we did", text: p.solution },
    { label: "The result", text: p.result },
  ].filter((b) => b.text);
  const number = p.resultValue ? (
    <div>
      <div style={{ fontFamily: "var(--f-head)" }} className="text-5xl font-semibold tracking-tight text-[var(--btn)]">{p.resultValue}</div>
      <div className="mt-1 text-sm text-[var(--m)]">{p.resultLabel}</div>
    </div>
  ) : null;
  if (p.variant === "stacked") {
    return (
      <Shell p={p} label="case-study">
        {p.client ? <div className="mb-[var(--g)] text-sm font-medium uppercase tracking-wider text-[var(--m)]">{p.client}</div> : null}
        <Heading p={p} />
        <div className="aspect-[21/9]"><Photo seed={seed(businessType, "case-wide")} w={1600} h={686} /></div>
        <div className="mt-[var(--g2)] grid gap-[var(--g2)] wide:grid-cols-4">
          {blocks.map((b) => (
            <div key={b.label}>
              <h3 className="text-sm font-semibold uppercase tracking-wider">{b.label}</h3>
              <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(b.text)}</p>
            </div>
          ))}
          {number}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="case-study">
      <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
        <div className="aspect-[4/5]"><Photo seed={seed(businessType, "case")} w={900} h={1125} /></div>
        <div>
          {p.client ? <div className="mb-[var(--g)] text-sm font-medium uppercase tracking-wider text-[var(--m)]">{p.client}</div> : null}
          <Heading p={p} />
          <div className="flex flex-col gap-[var(--g)]">
            {blocks.map((b) => (
              <div key={b.label}>
                <h3 className="text-sm font-semibold uppercase tracking-wider">{b.label}</h3>
                <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(b.text)}</p>
              </div>
            ))}
            {number ? <div className="border-t border-[var(--line)] pt-[var(--g)]">{number}</div> : null}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------- Insights -------------------------------- */
type Post = { title: string; category: string; date: string };
export type InsightsProps = CommonProps & { items: Post[]; ctaLabel: string };
function InsightsBase(p: InsightsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  if (p.variant === "list") {
    return (
      <Shell p={p} label="insights">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((it, i) => (
            <div key={i} className="grid items-center gap-2 py-[var(--g)] wide:grid-cols-[140px_1fr_160px_24px] wide:gap-[var(--g)]">
              <span className="text-sm tabular-nums text-[var(--m)]">{it.date}</span>
              <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{rich(it.title)}</h3>
              <span className="text-sm text-[var(--m)]">{it.category}</span>
              <ArrowUpRight size={20} className="hidden text-[var(--m)] wide:block" />
            </div>
          ))}
        </div>
        {p.ctaLabel ? <div className="mt-[var(--g2)]"><Button ghost>{p.ctaLabel}</Button></div> : null}
      </Shell>
    );
  }
  return (
    <Shell p={p} label="insights">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
        {items.slice(0, 6).map((it, i) => (
          <div key={i} className="flex flex-col gap-4">
            <div className="aspect-[16/10]"><Photo seed={seed(businessType, `post-${i}`)} w={800} h={500} /></div>
            <div className="flex items-center gap-2 text-sm text-[var(--m)]">
              <span>{it.category}</span>
              {it.category && it.date ? <span aria-hidden>·</span> : null}
              <span>{it.date}</span>
            </div>
            <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold leading-snug">{rich(it.title)}</h3>
          </div>
        ))}
      </div>
      {p.ctaLabel ? <div className="mt-[var(--g2)]"><Button ghost>{p.ctaLabel}</Button></div> : null}
    </Shell>
  );
}

/* -------------------------------- Locations -------------------------------- */
type Place = { name: string; address: string; hours: string };
export type LocationsProps = CommonProps & { items: Place[] };
function LocationsBase(p: LocationsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const info = (l: Place) => (
    <div className="flex flex-col gap-2 text-sm">
      <h3 style={{ fontFamily: "var(--f-head)" }} className="text-lg font-semibold">{l.name}</h3>
      {l.address ? <div className="flex gap-2 text-[var(--m)]"><MapPin size={18} className="mt-px shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{l.address}</span></div> : null}
      {l.hours ? <div className="flex gap-2 text-[var(--m)]"><Clock size={18} className="mt-px shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{l.hours}</span></div> : null}
    </div>
  );
  if (p.variant === "map") {
    return (
      <Shell p={p} label="locations">
        <Heading p={p} />
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col divide-y divide-[var(--line)]">
            {items.map((l, i) => (
              <div key={i} className="py-[var(--g)] first:pt-0">{info(l)}</div>
            ))}
          </div>
          <div style={{ borderRadius: "var(--r)" }} className="relative min-h-[320px] overflow-hidden bg-[var(--card)]">
            <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
            {items.slice(0, 4).map((_, i) => (
              <MapPin key={i} size={36} weight="fill" className="absolute text-[var(--btn)]" style={{ left: `${22 + ((i * 23) % 60)}%`, top: `${26 + ((i * 31) % 48)}%` }} />
            ))}
            <span className="absolute bottom-3 left-3 text-xs text-[var(--m)]">Map with every location goes here</span>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="locations">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
        {items.map((l, i) => (
          <div key={i} style={{ borderRadius: "var(--r)" }} className="site-card flex flex-col gap-[var(--g)] overflow-hidden bg-[var(--card)] p-[var(--g)]">
            <div className="aspect-[16/10]"><Photo seed={seed(businessType, `place-${i}`)} w={800} h={500} /></div>
            {info(l)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------- Products -------------------------------- */
type Product = { name: string; price: string; note: string };
export type ProductsProps = CommonProps & { items: Product[]; ctaLabel: string };
function ProductsBase(p: ProductsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const card = (it: Product, i: number, ratio = "aspect-square") => (
    <div key={i} className="flex flex-col gap-3">
      <div className={ratio}><Photo seed={seed(businessType, `product-${i}`)} w={700} h={700} /></div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{it.name}</h3>
          {it.note ? <p className="mt-0.5 text-sm text-[var(--m)]">{it.note}</p> : null}
        </div>
        <span className="shrink-0 font-semibold tabular-nums">{it.price}</span>
      </div>
    </div>
  );
  if (p.variant === "featured") {
    const [first, ...rest] = items;
    return (
      <Shell p={p} label="products">
        <Heading p={p} />
        <div className="grid gap-[var(--g)] wide:grid-cols-2">
          {first ? (
            <div style={{ borderRadius: "var(--r)" }} className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]">
              <div className="aspect-[4/3]"><Photo seed={seed(businessType, "product-0")} w={900} h={675} /></div>
              <div className="flex items-end justify-between gap-[var(--g)]">
                <div>
                  <h3 style={{ fontFamily: "var(--f-head)" }} className="text-2xl font-semibold">{first.name}</h3>
                  {first.note ? <p className="mt-1 text-[var(--m)]">{first.note}</p> : null}
                  <div className="mt-2 text-lg font-semibold tabular-nums">{first.price}</div>
                </div>
                <Button>{p.ctaLabel}</Button>
              </div>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-[var(--g)]">{rest.slice(0, 4).map((it, i) => card(it, i + 1))}</div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="products">
      <Heading p={p} />
      <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">{items.map((it, i) => card(it, i))}</div>
      {p.ctaLabel ? <div className="mt-[var(--g2)] flex justify-center"><Button ghost>{p.ctaLabel}</Button></div> : null}
    </Shell>
  );
}

/* ------------- Extra layouts live in more-layouts.tsx; these pick the right one ------------- */
export function Logos(p: LogosProps) {
  return M.has("Logos", p.variant) ? <M.Logos {...p} /> : <LogosBase {...p} />;
}
export function Features(p: FeaturesProps) {
  if (MV.has("Features", p.variant)) return <MV.Features {...p} />;
  if (B.has("Features", p.variant)) return <B.Features {...p} />;
  return M.has("Features", p.variant) ? <M.Features {...p} /> : <FeaturesBase {...p} />;
}
export function ImageText(p: ImageTextProps) {
  if (B.has("ImageText", p.variant)) return <B.ImageText {...p} />;
  return M.has("ImageText", p.variant) ? <M.ImageText {...p} /> : <ImageTextBase {...p} />;
}
export function Gallery(p: GalleryProps) {
  if (B.has("Gallery", p.variant)) return <B.Gallery {...p} />;
  return M.has("Gallery", p.variant) ? <M.Gallery {...p} /> : <GalleryBase {...p} />;
}
export function Stats(p: StatsProps) {
  return M.has("Stats", p.variant) ? <M.Stats {...p} /> : <StatsBase {...p} />;
}
export function Testimonials(p: TestimonialsProps) {
  return M.has("Testimonials", p.variant) ? <M.Testimonials {...p} /> : <TestimonialsBase {...p} />;
}
export function Pricing(p: PricingProps) {
  return M.has("Pricing", p.variant) ? <M.Pricing {...p} /> : <PricingBase {...p} />;
}
export function Team(p: TeamProps) {
  return M.has("Team", p.variant) ? <M.Team {...p} /> : <TeamBase {...p} />;
}
export function Faq(p: FaqProps) {
  return M.has("Faq", p.variant) ? <M.Faq {...p} /> : <FaqBase {...p} />;
}
export function Cta(p: CtaProps) {
  if (B.has("Cta", p.variant)) return <B.Cta {...p} />;
  return M.has("Cta", p.variant) ? <M.Cta {...p} /> : <CtaBase {...p} />;
}
export function Contact(p: ContactProps) {
  return M.has("Contact", p.variant) ? <M.Contact {...p} /> : <ContactBase {...p} />;
}
export function Footer(p: FooterProps) {
  return M.has("Footer", p.variant) ? <M.Footer {...p} /> : <FooterBase {...p} />;
}
export function Values(p: ValuesProps) {
  return M.has("Values", p.variant) ? <M.Values {...p} /> : <ValuesBase {...p} />;
}
export function Milestones(p: MilestonesProps) {
  return M.has("Milestones", p.variant) ? <M.Milestones {...p} /> : <MilestonesBase {...p} />;
}
export function Process(p: ProcessProps) {
  if (B.has("Process", p.variant)) return <B.Process {...p} />;
  return M.has("Process", p.variant) ? <M.Process {...p} /> : <ProcessBase {...p} />;
}
export function Portfolio(p: PortfolioProps) {
  return M.has("Portfolio", p.variant) ? <M.Portfolio {...p} /> : <PortfolioBase {...p} />;
}
export function CaseStudy(p: CaseStudyProps) {
  return M.has("CaseStudy", p.variant) ? <M.CaseStudy {...p} /> : <CaseStudyBase {...p} />;
}
export function Insights(p: InsightsProps) {
  return M.has("Insights", p.variant) ? <M.Insights {...p} /> : <InsightsBase {...p} />;
}
export function Locations(p: LocationsProps) {
  return M.has("Locations", p.variant) ? <M.Locations {...p} /> : <LocationsBase {...p} />;
}
export function Products(p: ProductsProps) {
  if (B.has("Products", p.variant)) return <B.Products {...p} />;
  return M.has("Products", p.variant) ? <M.Products {...p} /> : <ProductsBase {...p} />;
}
