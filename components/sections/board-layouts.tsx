"use client";

/*
 * Layouts learnt from the owner's Pinterest board of website designs (December 2026).
 * These are patterns, not copies: photo-led service cards, round category photos,
 * a scrapbook about section, tall photo panels, a shop front with categories,
 * a club sign-up band and a journey path. sections.tsx sends a section here when
 * its layout is one of the names listed in BOARD.
 */
import type { CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Compass, Flag, MapPin, Path } from "@phosphor-icons/react";
import { Shell, Heading, Button, Photo, alignText, lines, rich } from "./shared";
import { useSite } from "./SiteContext";
import type { FeaturesProps, ImageTextProps, GalleryProps, ProcessProps, ProductsProps, CtaProps } from "./sections";

const BOARD: Record<string, string[]> = {
  Features: ["photo-cards", "circles"],
  ImageText: ["scrapbook"],
  Gallery: ["tall-panels"],
  Products: ["shop-by"],
  Cta: ["club"],
  Process: ["journey"],
};
export const has = (type: string, variant: string | undefined) => !!variant && !!BOARD[type]?.includes(variant);

const seed = (biz: string, part: string) => `${biz}-${part}`;
const head = { fontFamily: "var(--f-head)" } as const;
const card = { borderRadius: "var(--r)" } as const;
const num = (i: number) => String(i + 1).padStart(2, "0");
const onPhoto = { color: "#fff", ["--t" as string]: "#fff", ["--m" as string]: "rgba(255,255,255,0.85)", ["--line" as string]: "rgba(255,255,255,0.35)" } as CSSProperties;

/* -------------------------------- Features -------------------------------- */
export function Features(p: FeaturesProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  if (p.variant === "circles") {
    return (
      <Shell p={p} label="features">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div data-items className="flex flex-wrap justify-center gap-x-[var(--g2)] gap-y-[var(--g2)]">
          {items.map((it, i) => (
            <div key={i} className="flex w-[160px] flex-col items-center text-center wide:w-[190px]">
              <div className="aspect-square w-full overflow-hidden rounded-full border-4 border-[var(--card)] shadow-[0_18px_40px_-22px_rgba(0,0,0,0.45)]">
                <Photo seed={seed(businessType, `feature-${i}`)} w={400} h={400} className="!rounded-full" />
              </div>
              <h3 style={head} className="mt-4 text-lg font-semibold">{rich(it.title)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  // photo-cards: every service gets its own photo with the title over it, text underneath
  const cols = items.length === 4 ? "wide:grid-cols-4" : items.length === 2 ? "wide:grid-cols-2" : "wide:grid-cols-3";
  return (
    <Shell p={p} label="features">
      <Heading p={p} />
      <div data-items className={`grid gap-[var(--g)] sm:grid-cols-2 ${cols}`}>
        {items.map((it, i) => (
          <article key={i} style={card} className="site-card group flex flex-col overflow-hidden border border-[var(--line)] bg-[var(--card)]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Photo seed={seed(businessType, `feature-${i}`)} w={800} h={600} className="!rounded-none transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div style={onPhoto} className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-[var(--g)]">
                <h3 style={head} className="text-xl font-semibold leading-tight">{rich(it.title)}</h3>
                <span className="text-xs font-medium tabular-nums opacity-80">{num(i)}</span>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-[var(--g)]">
              <p className="leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--btn)]">
                Learn more <ArrowRight size={14} weight="bold" />
              </span>
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------- Image + text ------------------------------ */
export function ImageText(p: ImageTextProps) {
  const { businessType } = useSite();
  const tilt = (deg: number) => ({ transform: `rotate(${deg}deg)` });
  const polaroid = "bg-white p-2 pb-6 shadow-[0_22px_50px_-24px_rgba(0,0,0,0.5)]";
  return (
    <Shell p={p} label="image-text">
      <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
        <div className="relative mx-auto aspect-[5/4] w-full max-w-[560px]">
          <div style={tilt(-5)} className={`absolute left-0 top-[6%] w-[62%] ${polaroid}`}>
            <div className="aspect-[4/3]"><Photo seed={seed(businessType, "about-a")} w={700} h={525} className="!rounded-none" /></div>
          </div>
          <div style={tilt(4)} className={`absolute right-0 top-0 w-[46%] ${polaroid}`}>
            <div className="aspect-[3/4]"><Photo seed={seed(businessType, "about-b")} w={480} h={640} className="!rounded-none" /></div>
          </div>
          <div style={tilt(-2)} className={`absolute bottom-0 left-[24%] w-[48%] ${polaroid}`}>
            <div className="aspect-[4/3]"><Photo seed={seed(businessType, "about-c")} w={560} h={420} className="!rounded-none" /></div>
          </div>
          <span aria-hidden style={tilt(-8)} className="absolute left-[44%] top-[2%] h-5 w-20 bg-[var(--btn)] opacity-60" />
        </div>
        <div data-stack className={`flex flex-col gap-[var(--g)] ${alignText[p.titleAlign ?? "left"]}`}>
          <h2 style={head} className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-tight wide:text-5xl">{rich(p.heading)}</h2>
          {p.subheading ? <p className="text-lg italic text-[var(--m)]">{rich(p.subheading)}</p> : null}
          <p className="max-w-[60ch] whitespace-pre-line leading-relaxed text-[var(--m)]">{rich(p.body)}</p>
          <Button>{p.ctaLabel}</Button>
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------- Gallery --------------------------------- */
export function Gallery(p: GalleryProps) {
  const { businessType } = useSite();
  const n = Math.max(3, Math.min(5, p.count || 4));
  const captions = lines(p.imageHint);
  return (
    <Shell p={p} label="gallery">
      <Heading p={p} />
      <div data-items className="flex snap-x gap-3 overflow-x-auto pb-2 wide:grid wide:overflow-visible" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {Array.from({ length: n }, (_, i) => (
          <figure key={i} style={card} className="group relative aspect-[9/16] w-[62vw] max-w-[280px] shrink-0 snap-start overflow-hidden wide:w-auto wide:max-w-none">
            <Photo seed={seed(businessType, `gallery-${i}`)} w={500} h={890} className="!rounded-none transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <figcaption style={onPhoto} className="absolute inset-x-0 bottom-0 p-4">
              <span className="text-xs tabular-nums opacity-75">{num(i)}</span>
              <p style={head} className="mt-1 text-lg font-semibold leading-tight">{captions[i] ?? `Photo ${i + 1}`}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------- Products -------------------------------- */
export function Products(p: ProductsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  return (
    <Shell p={p} label="products">
      <Heading p={p} />
      <div className="mb-[var(--g2)] flex gap-5 overflow-x-auto pb-1">
        {items.slice(0, 6).map((it, i) => (
          <div key={i} className="flex shrink-0 flex-col items-center gap-2">
            <div className="size-16 overflow-hidden rounded-full border border-[var(--line)] wide:size-20">
              <Photo seed={seed(businessType, `category-${i}`)} w={200} h={200} className="!rounded-full" />
            </div>
            <span className="max-w-[90px] truncate text-xs font-medium text-[var(--m)]">{it.name}</span>
          </div>
        ))}
      </div>
      <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
        {items.map((it, i) => (
          <article key={i} className="group flex flex-col">
            <div style={card} className="relative aspect-square overflow-hidden bg-[var(--card)]">
              <Photo seed={seed(businessType, `product-${i}`)} w={600} h={600} className="!rounded-none transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-[var(--c-bg)] text-[var(--c-text)] shadow"><ArrowUpRight size={16} /></span>
            </div>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{it.name}</h3>
                {it.note ? <p className="text-sm text-[var(--m)]">{it.note}</p> : null}
              </div>
              <span className="whitespace-nowrap font-semibold text-[var(--btn)]">{it.price}</span>
            </div>
          </article>
        ))}
      </div>
      {p.ctaLabel ? <div className="mt-[var(--g2)] flex justify-center"><Button ghost>{p.ctaLabel}</Button></div> : null}
    </Shell>
  );
}

/* ----------------------------------- CTA ----------------------------------- */
export function Cta(p: CtaProps) {
  const { businessType } = useSite();
  return (
    <Shell p={p} label="cta">
      <div
        style={{ borderRadius: "calc(var(--r) + 8px)", background: "var(--c-accent)", color: "var(--c-accent-ink)", ["--t" as string]: "var(--c-accent-ink)", ["--m" as string]: "color-mix(in srgb, var(--c-accent-ink) 80%, transparent)", ["--btn" as string]: "var(--c-accent-ink)", ["--btn-ink" as string]: "var(--c-accent)", ["--line" as string]: "color-mix(in srgb, var(--c-accent-ink) 35%, transparent)" }}
        className="relative grid items-center overflow-hidden wide:grid-cols-[1.3fr_1fr]"
      >
        <div data-stack className="flex flex-col gap-[var(--g)] p-8 wide:p-12">
          <h2 style={head} className="max-w-[18ch] text-3xl font-semibold leading-[1.1] tracking-tight wide:text-4xl">{rich(p.heading)}</h2>
          {p.subheading ? <p className="max-w-[48ch] leading-relaxed text-[var(--m)]">{rich(p.subheading)}</p> : null}
          <div className="flex w-full max-w-[460px] items-center gap-2 rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--c-accent-ink)_10%,transparent)] p-1.5 pl-5">
            <span className="flex-1 truncate text-sm text-[var(--m)]">Your email address</span>
            <Button>{p.primaryCta || "Join"}</Button>
          </div>
          {p.secondaryCta ? <p className="text-xs text-[var(--m)]">{p.secondaryCta}</p> : null}
        </div>
        <div className="relative hidden h-full min-h-[280px] wide:block">
          <Photo seed={seed(businessType, "cta")} w={700} h={700} className="!rounded-none" />
        </div>
      </div>
    </Shell>
  );
}

/* --------------------------------- Process --------------------------------- */
export function Process(p: ProcessProps) {
  const items = p.items ?? [];
  const marks = [MapPin, Compass, Path, Flag];
  return (
    <Shell p={p} label="process">
      <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
      <div className="relative">
        <svg aria-hidden className="pointer-events-none absolute inset-x-0 top-7 hidden h-3 w-full wide:block" preserveAspectRatio="none" viewBox="0 0 100 4">
          <path d="M2 2 C 20 -1, 30 5, 50 2 S 80 -1, 98 2" fill="none" stroke="var(--btn)" strokeWidth="0.4" strokeDasharray="1.4 1.2" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2 }} />
        </svg>
        <ol data-items className="relative grid gap-[var(--g2)] wide:gap-[var(--g)]" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))` }}>
          {items.map((it, i) => {
            const Icon = marks[i % marks.length];
            return (
              <li key={i} className="flex flex-col items-center text-center">
                <span className="grid size-14 place-items-center rounded-full border-2 border-[var(--btn)] bg-[var(--sbg)] text-[var(--btn)]"><Icon size={24} weight="duotone" /></span>
                <span className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-[var(--m)]">Step {i + 1}</span>
                <h3 style={head} className="mt-1 text-lg font-semibold">{rich(it.title)}</h3>
                <p className="mt-2 max-w-[30ch] text-sm leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </Shell>
  );
}
