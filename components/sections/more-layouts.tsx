"use client";

/*
 * Extra layouts for the content sections, so a client can pick from six or more for each one.
 * sections.tsx sends a section here when its layout is one of the names listed in MORE.
 */
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle, Clock, EnvelopeSimple, Heart, Leaf, Lightning, MapPin, Phone, Quotes, Rocket, ShieldCheck, Sparkle, Star } from "@phosphor-icons/react";
import { Shell, Heading, Button, Photo, alignText, lines, rich } from "./shared";
import { useSite } from "./SiteContext";
import { CountUp } from "./fx";
import { Logo } from "./logo";
import type {
  LogosProps,
  FeaturesProps,
  ImageTextProps,
  GalleryProps,
  StatsProps,
  TestimonialsProps,
  PricingProps,
  TeamProps,
  FaqProps,
  CtaProps,
  ContactProps,
  FooterProps,
  ValuesProps,
  MilestonesProps,
  ProcessProps,
  PortfolioProps,
  CaseStudyProps,
  InsightsProps,
  LocationsProps,
  ProductsProps,
} from "./sections";

const MORE: Record<string, string[]> = {
  Logos: ["cards", "split", "stacked"],
  Features: ["icons-4", "zigzag", "numbered"],
  ImageText: ["overlap", "fullbleed", "collage"],
  Gallery: ["featured", "strip"],
  Stats: ["split", "band", "image", "big"],
  Testimonials: ["masonry", "split", "photo"],
  Pricing: ["split", "columns", "spotlight", "toggle"],
  Team: ["cards", "round", "split", "featured"],
  Faq: ["cards", "centered", "numbered"],
  Cta: ["photo", "inline", "image-top"],
  Contact: ["cards", "centered", "form-map"],
  Footer: ["centered", "newsletter", "two-row"],
  Values: ["list", "split", "centered", "bento"],
  Milestones: ["cards", "alternating", "split", "big"],
  Process: ["cards", "timeline", "centered", "image"],
  Portfolio: ["grid-3", "masonry", "list", "overlay"],
  CaseStudy: ["image-right", "cards", "number", "overlay"],
  Insights: ["featured", "grid-2", "minimal", "overlay"],
  Locations: ["list", "wide", "photo", "compact"],
  Products: ["grid-3", "list", "carousel", "cards"],
};
export const has = (type: string, variant: string | undefined) => !!variant && !!MORE[type]?.includes(variant);

const seed = (biz: string, part: string) => `${biz}-${part}`;
const icons = [Sparkle, Lightning, ShieldCheck, Heart, Leaf, Rocket];
const head = { fontFamily: "var(--f-head)" } as const;
const card = { borderRadius: "var(--r)" } as const;
const num = (i: number) => String(i + 1).padStart(2, "0");
/** Colours for a block that sits on the accent colour. */
const onAccent = {
  borderRadius: "var(--r)",
  background: "var(--c-accent)",
  color: "var(--c-accent-ink)",
  ["--t" as string]: "var(--c-accent-ink)",
  ["--m" as string]: "color-mix(in srgb, var(--c-accent-ink) 80%, transparent)",
  ["--line" as string]: "color-mix(in srgb, var(--c-accent-ink) 30%, transparent)",
  ["--btn" as string]: "var(--c-accent-ink)",
  ["--btn-ink" as string]: "var(--c-accent)",
} as CSSProperties;
/** Colours for white text over a darkened photo. */
const onPhoto = { color: "#fff", ["--t" as string]: "#fff", ["--m" as string]: "rgba(255,255,255,0.85)", ["--line" as string]: "rgba(255,255,255,0.35)" } as CSSProperties;

function PhotoBox({ s, w, h, ratio, children }: { s: string; w: number; h: number; ratio: string; children: ReactNode }) {
  return (
    <div style={card} className={`relative overflow-hidden ${ratio}`}>
      <div className="absolute inset-0">
        <Photo seed={s} w={w} h={h} className="!rounded-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
      </div>
      <div style={onPhoto} className="relative flex h-full flex-col justify-end p-[var(--g)]">
        {children}
      </div>
    </div>
  );
}

/* --------------------------------- Logos --------------------------------- */
export function Logos(p: LogosProps) {
  const names = lines(p.names);
  const logo = (n: string, size = "text-xl") => (
    <span style={head} className={`${size} font-semibold tracking-tight text-[var(--t)] opacity-60`}>
      {n}
    </span>
  );
  if (p.variant === "split") {
    return (
      <Shell p={p} label="logos">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-[1fr_2fr]">
          <p style={head} className="max-w-[22ch] text-2xl font-semibold leading-snug">{rich(p.heading)}</p>
          <div className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-3">
            {names.map((n) => <div key={n} className="flex h-16 items-center">{logo(n)}</div>)}
          </div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "stacked") {
    return (
      <Shell p={p} label="logos">
        {p.heading ? <p style={head} className="mb-[var(--g2)] text-center text-2xl font-semibold">{rich(p.heading)}</p> : null}
        <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-8">{names.map((n) => <span key={n}>{logo(n, "text-3xl")}</span>)}</div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="logos">
      {p.heading ? <p className={`mb-[var(--g)] text-sm text-[var(--m)] ${alignText[p.titleAlign ?? "center"]}`}>{rich(p.heading)}</p> : null}
      <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-5">
        {names.map((n) => (
          <div key={n} style={card} className="site-card flex h-24 items-center justify-center bg-[var(--card)] px-4 text-center">{logo(n, "text-lg")}</div>
        ))}
      </div>
    </Shell>
  );
}

/* -------------------------------- Features -------------------------------- */
export function Features(p: FeaturesProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  if (p.variant === "zigzag") {
    return (
      <Shell p={p} label="features">
        <Heading p={p} />
        <div className="flex flex-col gap-[var(--g2)]">
          {items.map((it, i) => (
            <div key={i} className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
              <div className={`aspect-[4/3] ${i % 2 ? "wide:order-2" : ""}`}><Photo seed={seed(businessType, `feature-${i}`)} w={900} h={675} /></div>
              <div>
                <span className="text-sm font-medium text-[var(--btn)]">{num(i)}</span>
                <h3 style={head} className="mt-2 text-2xl font-semibold">{rich(it.title)}</h3>
                <p className="mt-3 max-w-[52ch] leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "numbered") {
    return (
      <Shell p={p} label="features">
        <Heading p={p} />
        <div data-items className="grid gap-x-[var(--g2)] gap-y-[var(--g)] wide:grid-cols-3">
          {items.map((it, i) => (
            <div key={i} className="border-t-2 border-[var(--t)] pt-[var(--g)]">
              <span style={head} className="text-4xl font-semibold tabular-nums text-[var(--btn)]">{num(i)}</span>
              <h3 style={head} className="mt-4 text-lg font-semibold">{rich(it.title)}</h3>
              <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="features">
      <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
      <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
        {items.map((it, i) => {
          const Icon = icons[i % icons.length];
          return (
            <div key={i} className="flex flex-col items-center text-center">
              <span className="grid size-16 place-items-center rounded-full bg-[var(--card)] text-[var(--btn)]"><Icon size={28} weight="duotone" /></span>
              <h3 style={head} className="mt-4 text-lg font-semibold">{rich(it.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
            </div>
          );
        })}
      </div>
    </Shell>
  );
}

/* ------------------------------- Image + text ------------------------------ */
export function ImageText(p: ImageTextProps) {
  const { businessType } = useSite();
  const text = (
    <div data-stack className={`flex flex-col gap-[var(--g)] ${alignText[p.titleAlign ?? "left"]}`}>
      <h2 style={head} className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-tight wide:text-4xl">{rich(p.heading)}</h2>
      {p.subheading ? <p className="text-lg text-[var(--m)]">{rich(p.subheading)}</p> : null}
      <p className="max-w-[60ch] whitespace-pre-line leading-relaxed text-[var(--m)]">{rich(p.body)}</p>
      <Button ghost>{p.ctaLabel}</Button>
    </div>
  );
  if (p.variant === "fullbleed") {
    return (
      <Shell p={p} label="image-text">
        <PhotoBox s={seed(businessType, "story-wide")} w={1600} h={900} ratio="min-h-[520px]">
          <div className="max-w-[640px] py-[var(--g)]">{text}</div>
        </PhotoBox>
      </Shell>
    );
  }
  if (p.variant === "collage") {
    return (
      <Shell p={p} label="image-text">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
          {text}
          <div className="grid grid-cols-2 gap-[var(--g)]">
            <div className="aspect-[3/4]"><Photo seed={seed(businessType, "story")} w={600} h={800} /></div>
            <div className="mt-[var(--g2)] aspect-[3/4]"><Photo seed={seed(businessType, "story-2")} w={600} h={800} /></div>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="image-text">
      <div className="relative">
        <div className="aspect-[16/10] wide:w-[68%]"><Photo seed={seed(businessType, "story")} w={1100} h={690} /></div>
        <div style={card} className="site-card relative mt-[var(--g)] bg-[var(--sbg)] p-[var(--g2)] shadow-xl wide:absolute wide:right-0 wide:top-1/2 wide:mt-0 wide:w-[46%] wide:-translate-y-1/2">{text}</div>
      </div>
    </Shell>
  );
}

/* --------------------------------- Gallery -------------------------------- */
export function Gallery(p: GalleryProps) {
  const { businessType } = useSite();
  const n = Math.max(2, Math.min(12, Number(p.count) || 6));
  const arr = Array.from({ length: n }, (_, i) => i);
  if (p.variant === "strip") {
    return (
      <Shell p={{ ...p, boxWidth: "full" }} label="gallery">
        <div className="mx-auto max-w-[var(--cw)]"><Heading p={p} /></div>
        <div data-items className="grid grid-cols-2 gap-2 wide:grid-cols-4">
          {arr.slice(0, Math.max(4, n - (n % 4))).map((i) => (
            <div key={i} className="aspect-[3/4]"><Photo seed={seed(businessType, `gallery-${i}`)} w={600} h={800} className="!rounded-none" /></div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="gallery">
      <Heading p={p} />
      <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
        {arr.slice(0, 5).map((i) => (
          <div key={i} className={i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}>
            <Photo seed={seed(businessType, `gallery-${i}`)} w={i === 0 ? 1000 : 500} h={i === 0 ? 1000 : 500} />
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ---------------------------------- Stats --------------------------------- */
export function Stats(p: StatsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const value = (v: string, size = "text-4xl wide:text-5xl") => (
    <div style={head} className={`${size} font-semibold tabular-nums tracking-tight`}><CountUp value={v} on={p.countUp === "on"} /></div>
  );
  const grid2 = (
    <div data-items className="grid grid-cols-2 gap-[var(--g)]">
      {items.map((s, i) => (
        <div key={i} className="border-t border-[var(--line)] pt-[var(--g)]">
          {value(s.value)}
          <div className="mt-2 text-sm text-[var(--m)]">{s.label}</div>
        </div>
      ))}
    </div>
  );
  if (p.variant === "split") {
    return (
      <Shell p={p} label="stats">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.3fr]">
          <Heading p={p} className="!mb-0" />
          {grid2}
        </div>
      </Shell>
    );
  }
  if (p.variant === "image") {
    return (
      <Shell p={p} label="stats">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
          <div className="aspect-[4/3]"><Photo seed={seed(businessType, "stats")} w={900} h={675} /></div>
          <div>
            <Heading p={p} />
            {grid2}
          </div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "big") {
    return (
      <Shell p={p} label="stats">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((s, i) => (
            <div key={i} className="flex flex-wrap items-baseline justify-between gap-4 py-[var(--g)]">
              {value(s.value, "text-6xl wide:text-7xl")}
              <div className="max-w-[30ch] text-lg text-[var(--m)] wide:text-right">{s.label}</div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="stats">
      <div style={onAccent} className="px-8 py-12 wide:px-14">
        <Heading p={p} />
        <div data-items className="grid grid-cols-2 gap-y-8 wide:grid-cols-4">
          {items.map((s, i) => (
            <div key={i}>
              {value(s.value)}
              <div className="mt-2 text-sm text-[var(--m)]">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------ Testimonials ------------------------------ */
export function Testimonials(p: TestimonialsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const stars = <div className="flex gap-1 text-[var(--btn)]">{[0, 1, 2, 3, 4].map((s) => <Star key={s} weight="fill" size={16} />)}</div>;
  const person = (q: (typeof items)[number], i: number) => (
    <div className="flex items-center gap-3">
      <div className="size-10 shrink-0 overflow-hidden rounded-full"><Photo seed={seed(businessType, `person-${i}`)} w={80} h={80} className="!rounded-full" /></div>
      <div>
        <div className="text-sm font-semibold">{q.name}</div>
        <div className="text-sm text-[var(--m)]">{q.role}</div>
      </div>
    </div>
  );
  if (p.variant === "split") {
    return (
      <Shell p={p} label="testimonials">
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1fr_1.5fr]">
          <div>
            <Heading p={p} />
            <div className="flex items-center gap-3">{stars}<span className="text-sm text-[var(--m)]">5.0 from happy customers</span></div>
          </div>
          <div className="flex flex-col gap-[var(--g)]">
            {items.map((q, i) => (
              <figure key={i} className="flex flex-col gap-[var(--g)] border-l-2 border-[var(--btn)] pl-[var(--g)]">
                <blockquote className="text-lg leading-relaxed">“{rich(q.quote)}”</blockquote>
                {person(q, i)}
              </figure>
            ))}
          </div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "photo") {
    const q = items[0];
    if (!q) return null;
    return (
      <Shell p={p} label="testimonials">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-[1fr_1.3fr]">
          <div className="aspect-[4/5]"><Photo seed={seed(businessType, "person-0")} w={800} h={1000} /></div>
          <div className="flex flex-col gap-[var(--g)]">
            <Quotes size={44} weight="fill" className="text-[var(--btn)]" />
            <blockquote style={head} className="text-3xl font-medium leading-snug tracking-tight">{rich(q.quote)}</blockquote>
            <div>
              <div className="font-semibold">{q.name}</div>
              <div className="text-sm text-[var(--m)]">{q.role}</div>
            </div>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="testimonials">
      <Heading p={p} />
      <div className="columns-1 gap-[var(--g)] wide:columns-3 [&>*]:mb-[var(--g)]">
        {items.map((q, i) => (
          <figure key={i} style={card} className="site-card flex break-inside-avoid flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]">
            {stars}
            <blockquote className={`leading-relaxed ${i % 3 === 0 ? "text-lg" : ""}`}>“{rich(q.quote)}”</blockquote>
            {person(q, i)}
          </figure>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------- Pricing -------------------------------- */
export function Pricing(p: PricingProps) {
  const items = p.items ?? [];
  const price = (pl: (typeof items)[number], size = "text-4xl") => (
    <div className="flex items-baseline gap-1">
      <span style={head} className={`${size} font-semibold tracking-tight`}>{pl.price}</span>
      <span className="text-sm text-[var(--m)]">{pl.period}</span>
    </div>
  );
  const list = (pl: (typeof items)[number]) => (
    <ul className="flex flex-1 flex-col gap-3 text-sm">
      {lines(pl.features).map((f) => (
        <li key={f} className="flex items-start gap-2"><CheckCircle size={18} weight="fill" className="mt-px shrink-0 text-[var(--btn)]" />{f}</li>
      ))}
    </ul>
  );
  if (p.variant === "split") {
    return (
      <Shell p={p} label="pricing">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.6fr]">
          <Heading p={p} className="!mb-0" />
          <div className="flex flex-col gap-[var(--g)]">
            {items.map((pl, i) => (
              <div key={i} style={{ ...card, ...(pl.highlighted ? { outline: "2px solid var(--btn)" } : {}) }} className="site-card grid gap-[var(--g)] bg-[var(--card)] p-[var(--g)] wide:grid-cols-[1fr_1.4fr_auto] wide:items-center">
                <div><div className="text-sm font-medium text-[var(--m)]">{pl.name}</div>{price(pl, "text-3xl")}</div>
                <div className="text-sm text-[var(--m)]">{lines(pl.features).join(" · ")}</div>
                <Button ghost={!pl.highlighted}>{p.ctaLabel}</Button>
              </div>
            ))}
          </div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "columns") {
    return (
      <Shell p={p} label="pricing">
        <Heading p={p} />
        <div data-items className="grid divide-y divide-[var(--line)] border-y border-[var(--line)] wide:grid-cols-3 wide:divide-x wide:divide-y-0">
          {items.map((pl, i) => (
            <div key={i} className="flex flex-col gap-[var(--g)] py-[var(--g2)] wide:px-[var(--g)] wide:first:pl-0">
              <div className="flex items-center gap-2 text-sm font-medium">{pl.name}{pl.highlighted ? <span className="rounded-full bg-[var(--btn)] px-2 py-0.5 text-xs text-[var(--btn-ink)]">Popular</span> : null}</div>
              {price(pl)}
              {list(pl)}
              <div><Button ghost={!pl.highlighted}>{p.ctaLabel}</Button></div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "spotlight") {
    return (
      <Shell p={p} label="pricing">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div data-items className="grid items-center gap-[var(--g)] wide:grid-cols-3">
          {items.map((pl, i) => (
            <div key={i} style={pl.highlighted ? onAccent : card} className={`flex flex-col gap-[var(--g)] p-[var(--g)] ${pl.highlighted ? "shadow-2xl wide:py-[calc(var(--g)*2)]" : "site-card bg-[var(--card)]"}`}>
              <div className="text-sm font-medium text-[var(--m)]">{pl.name}</div>
              {price(pl, pl.highlighted ? "text-5xl" : "text-4xl")}
              {list(pl)}
              <Button ghost={!pl.highlighted}>{p.ctaLabel}</Button>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="pricing">
      <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
      <div className="mb-[var(--g2)] flex justify-center">
        <div className="inline-flex rounded-full border border-[var(--line)] p-1 text-sm">
          <span className="rounded-full bg-[var(--btn)] px-4 py-1.5 font-medium text-[var(--btn-ink)]">Monthly</span>
          <span className="px-4 py-1.5 text-[var(--m)]">Yearly · save 20%</span>
        </div>
      </div>
      <div data-items className={`grid gap-[var(--g)] ${items.length === 2 ? "wide:grid-cols-2" : "wide:grid-cols-3"}`}>
        {items.map((pl, i) => (
          <div key={i} style={{ ...card, ...(pl.highlighted ? { outline: "2px solid var(--btn)" } : {}) }} className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)] text-center">
            <div className="text-sm font-medium text-[var(--m)]">{pl.name}</div>
            <div className="flex justify-center">{price(pl)}</div>
            <ul className="flex flex-1 flex-col gap-2 text-sm">{lines(pl.features).map((f) => <li key={f}>{f}</li>)}</ul>
            <div><Button ghost={!pl.highlighted}>{p.ctaLabel}</Button></div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ---------------------------------- Team ---------------------------------- */
export function Team(p: TeamProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const who = (m: (typeof items)[number]) => (
    <>
      <div className="font-semibold">{m.name}</div>
      <div className="text-sm text-[var(--m)]">{m.role}</div>
    </>
  );
  if (p.variant === "round") {
    return (
      <Shell p={p} label="team">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
          {items.map((m, i) => (
            <div key={i} className="flex flex-col items-center gap-1 text-center">
              <div className="mb-3 size-36 overflow-hidden rounded-full"><Photo seed={seed(businessType, `team-${i}`)} w={300} h={300} className="!rounded-full" /></div>
              {who(m)}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "split") {
    return (
      <Shell p={p} label="team">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.6fr]">
          <Heading p={p} className="!mb-0" />
          <div data-items className="grid grid-cols-2 gap-[var(--g)]">
            {items.map((m, i) => (
              <div key={i}>
                <div className="aspect-[4/5]"><Photo seed={seed(businessType, `team-${i}`)} w={500} h={625} /></div>
                <div className="mt-3">{who(m)}</div>
              </div>
            ))}
          </div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "featured") {
    const [first, ...rest] = items;
    return (
      <Shell p={p} label="team">
        <Heading p={p} />
        <div className="grid gap-[var(--g)] wide:grid-cols-2">
          {first ? (
            <div style={card} className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]">
              <div className="aspect-[4/3]"><Photo seed={seed(businessType, "team-0")} w={900} h={675} /></div>
              <div>
                <div style={head} className="text-2xl font-semibold">{first.name}</div>
                <div className="text-[var(--m)]">{first.role}</div>
              </div>
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-[var(--g)]">
            {rest.slice(0, 4).map((m, i) => (
              <div key={i}>
                <div className="aspect-square"><Photo seed={seed(businessType, `team-${i + 1}`)} w={400} h={400} /></div>
                <div className="mt-2">{who(m)}</div>
              </div>
            ))}
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="team">
      <Heading p={p} />
      <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
        {items.map((m, i) => (
          <div key={i} style={card} className="site-card overflow-hidden bg-[var(--card)]">
            <div className="aspect-square"><Photo seed={seed(businessType, `team-${i}`)} w={500} h={500} className="!rounded-none" /></div>
            <div className="p-[var(--g)]">{who(m)}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ----------------------------------- FAQ ---------------------------------- */
export function Faq(p: FaqProps) {
  const items = p.items ?? [];
  if (p.variant === "cards") {
    return (
      <Shell p={p} label="faq">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-2">
          {items.map((f, i) => (
            <div key={i} style={card} className="site-card bg-[var(--card)] p-[var(--g)]">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="mt-2 leading-relaxed text-[var(--m)]">{f.a}</p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "numbered") {
    return (
      <Shell p={p} label="faq">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((f, i) => (
            <div key={i} className="grid gap-2 py-[var(--g)] wide:grid-cols-[80px_1fr_1.4fr] wide:gap-[var(--g)]">
              <span style={head} className="text-2xl font-semibold tabular-nums text-[var(--btn)]">{num(i)}</span>
              <h3 className="font-semibold">{f.q}</h3>
              <p className="leading-relaxed text-[var(--m)]">{f.a}</p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="faq">
      <div className="mx-auto max-w-[760px]">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div className="flex flex-col gap-3">
          {items.map((f, i) => (
            <details key={i} open={i === 0} style={card} className="site-card group bg-[var(--card)] px-[var(--g)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium">
                {f.q}
                <span className="text-xl text-[var(--m)] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 leading-relaxed text-[var(--m)]">{f.a}</p>
            </details>
          ))}
        </div>
        <div style={card} className="mt-[var(--g2)] flex flex-col items-center gap-3 border border-[var(--line)] p-[var(--g)] text-center">
          <span className="font-semibold">Still have a question?</span>
          <Button ghost>Contact us</Button>
        </div>
      </div>
    </Shell>
  );
}

/* ----------------------------------- CTA ---------------------------------- */
export function Cta(p: CtaProps) {
  const { businessType } = useSite();
  const buttons = <div className="flex flex-wrap gap-3"><Button>{p.primaryCta}</Button><Button ghost>{p.secondaryCta}</Button></div>;
  const body = (align = p.titleAlign ?? "center") => (
    <div data-stack className={`flex flex-col gap-[var(--g)] ${alignText[align]}`}>
      <h2 style={head} className="max-w-[20ch] text-3xl font-semibold leading-[1.1] tracking-tight wide:text-5xl">{rich(p.heading)}</h2>
      {p.subheading ? <p className="max-w-[52ch] text-lg text-[var(--m)]">{rich(p.subheading)}</p> : null}
      {buttons}
    </div>
  );
  if (p.variant === "photo") {
    return (
      <Shell p={p} label="cta">
        <PhotoBox s={seed(businessType, "cta")} w={1600} h={800} ratio="min-h-[420px]">
          <div className="flex flex-1 flex-col justify-center py-[var(--g2)]">{body()}</div>
        </PhotoBox>
      </Shell>
    );
  }
  if (p.variant === "inline") {
    return (
      <Shell p={p} label="cta">
        <div className="flex flex-col gap-[var(--g)] border-y border-[var(--line)] py-[var(--g2)] wide:flex-row wide:items-center wide:justify-between">
          <div>
            <h2 style={head} className="text-3xl font-semibold tracking-tight">{rich(p.heading)}</h2>
            {p.subheading ? <p className="mt-2 text-[var(--m)]">{rich(p.subheading)}</p> : null}
          </div>
          {buttons}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="cta">
      <div className="mb-[var(--g2)] aspect-[21/8]"><Photo seed={seed(businessType, "cta")} w={1600} h={610} /></div>
      {body()}
    </Shell>
  );
}

/* --------------------------------- Contact -------------------------------- */
export function Contact(p: ContactProps) {
  const rows = [
    { icon: MapPin, label: "Visit us", text: p.address },
    { icon: Phone, label: "Call us", text: p.phone },
    { icon: EnvelopeSimple, label: "Email us", text: p.email },
    { icon: Clock, label: "Opening hours", text: p.hours },
  ].filter((r) => r.text);
  const form = (
    <div style={card} className="site-card flex flex-col gap-[var(--g)] bg-[var(--card)] p-[var(--g)]">
      {lines(p.formFields).map((f) => (
        <label key={f} className="flex flex-col gap-2 text-sm font-medium">
          {f}
          <span style={{ borderRadius: "var(--rb)" }} className={`block border border-[var(--line)] bg-[var(--sbg)] ${/message|details|tell/i.test(f) ? "h-28" : "h-11"}`} />
        </label>
      ))}
      <div><Button>{p.submitLabel}</Button></div>
    </div>
  );
  if (p.variant === "centered") {
    return (
      <Shell p={p} label="contact">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-2"><r.icon size={18} className="shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{r.text}</span></div>
          ))}
        </div>
        <div className="mt-[var(--g2)] flex justify-center"><Button>{p.submitLabel}</Button></div>
      </Shell>
    );
  }
  if (p.variant === "form-map") {
    return (
      <Shell p={p} label="contact">
        <Heading p={p} />
        <div className="grid gap-[var(--g2)] wide:grid-cols-2">
          {form}
          <div style={card} className="relative min-h-[360px] overflow-hidden bg-[var(--card)]">
            <div className="absolute inset-0 opacity-50" style={{ backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
            <MapPin size={40} weight="fill" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-[var(--btn)]" />
            <span className="absolute bottom-3 left-3 text-xs text-[var(--m)]">Google Map goes here</span>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="contact">
      <Heading p={p} />
      <div data-items className="grid grid-cols-1 gap-[var(--g)] wide:grid-cols-4">
        {rows.map((r) => (
          <div key={r.label} style={card} className="site-card flex flex-col gap-3 bg-[var(--card)] p-[var(--g)]">
            <r.icon size={28} weight="duotone" className="text-[var(--btn)]" />
            <div className="text-sm font-semibold">{r.label}</div>
            <div className="whitespace-pre-line text-sm text-[var(--m)]">{r.text}</div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* --------------------------------- Footer --------------------------------- */
export function Footer(p: FooterProps) {
  const { siteName } = useSite();
  const cols = lines(p.columns);
  const copy = p.copyright || `© 2026 ${siteName}`;
  if (p.variant === "centered") {
    return (
      <Shell p={p} label="footer" className="border-t border-[var(--line)]">
        <div className="flex flex-col items-center gap-[var(--g)] text-center text-sm text-[var(--m)]">
          <span className="text-[var(--t)]"><Logo className="text-2xl" /></span>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">{cols.map((c) => <span key={c}>{c}</span>)}</div>
          <span>{copy}</span>
        </div>
      </Shell>
    );
  }
  if (p.variant === "newsletter") {
    return (
      <Shell p={p} label="footer" className="border-t border-[var(--line)]">
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-[var(--g)]">
            <Logo />
            <p className="text-sm text-[var(--m)]">Get our news and offers by email.</p>
            <div className="flex max-w-[420px] gap-2">
              <span style={{ borderRadius: "var(--rb)" }} className="h-11 flex-1 border border-[var(--line)] bg-[var(--card)]" />
              <Button>Sign up</Button>
            </div>
          </div>
          {[cols.slice(0, Math.ceil(cols.length / 2)), cols.slice(Math.ceil(cols.length / 2))].map((g, gi) => (
            <div key={gi} className="flex flex-col gap-3 text-sm text-[var(--m)]">{g.map((c) => <span key={c}>{c}</span>)}</div>
          ))}
        </div>
        <div className="mt-[var(--g2)] border-t border-[var(--line)] pt-6 text-sm text-[var(--m)]">{copy}</div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="footer" className="border-t border-[var(--line)]">
      <div className="flex flex-col gap-[var(--g)] wide:flex-row wide:items-center wide:justify-between">
        <Logo />
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--m)]">{cols.map((c) => <span key={c}>{c}</span>)}</div>
      </div>
      <div className="mt-[var(--g2)] flex flex-col justify-between gap-3 border-t border-[var(--line)] pt-6 text-sm text-[var(--m)] wide:flex-row">
        <span>{copy}</span>
        <span>Privacy · Terms</span>
      </div>
    </Shell>
  );
}

/* --------------------------------- Values --------------------------------- */
export function Values(p: ValuesProps) {
  const items = p.items ?? [];
  const icon = (i: number) => icons[(i + 3) % icons.length];
  if (p.variant === "list" || p.variant === "split") {
    const rows = (
      <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
        {items.map((it, i) => {
          const Icon = icon(i);
          return (
            <div key={i} className={`grid gap-2 py-[var(--g)] ${p.variant === "list" ? "wide:grid-cols-[1fr_2fr] wide:gap-[var(--g2)]" : "grid-cols-[auto_1fr] gap-x-[var(--g)]"}`}>
              {p.variant === "split" ? <Icon size={26} weight="duotone" className="mt-1 text-[var(--btn)]" /> : null}
              <h3 style={head} className="text-lg font-semibold">{rich(it.title)}</h3>
              <p className={`leading-relaxed text-[var(--m)] ${p.variant === "split" ? "col-start-2" : ""}`}>{rich(it.text)}</p>
            </div>
          );
        })}
      </div>
    );
    if (p.variant === "list")
      return (
        <Shell p={p} label="values">
          <Heading p={p} />
          {rows}
        </Shell>
      );
    return (
      <Shell p={p} label="values">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.4fr]">
          <Heading p={p} className="!mb-0" />
          {rows}
        </div>
      </Shell>
    );
  }
  if (p.variant === "centered") {
    return (
      <Shell p={p} label="values">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div data-items className="grid gap-[var(--g2)] wide:grid-cols-3">
          {items.map((it, i) => {
            const Icon = icon(i);
            return (
              <div key={i} className="flex flex-col items-center text-center">
                <span className="grid size-16 place-items-center rounded-full border border-[var(--line)] text-[var(--btn)]"><Icon size={28} weight="duotone" /></span>
                <h3 style={head} className="mt-4 text-lg font-semibold">{rich(it.title)}</h3>
                <p className="mt-2 max-w-[34ch] leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="values">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
        {items.map((it, i) => (
          <div key={i} style={i === 0 ? onAccent : card} className={`flex min-h-[180px] flex-col justify-end p-[var(--g)] ${i === 0 ? "wide:col-span-2 wide:row-span-2" : "site-card bg-[var(--card)]"}`}>
            <h3 style={head} className={`${i === 0 ? "text-3xl" : "text-lg"} font-semibold`}>{rich(it.title)}</h3>
            <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* ------------------------------- Milestones ------------------------------- */
export function Milestones(p: MilestonesProps) {
  const items = p.items ?? [];
  if (p.variant === "cards") {
    return (
      <Shell p={p} label="milestones">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
          {items.map((m, i) => (
            <div key={i} style={card} className="site-card flex flex-col gap-3 bg-[var(--card)] p-[var(--g)]">
              <span className="w-fit rounded-full bg-[var(--btn)] px-3 py-1 text-sm font-semibold text-[var(--btn-ink)]">{m.year}</span>
              <h3 style={head} className="text-lg font-semibold">{rich(m.title)}</h3>
              <p className="text-sm leading-relaxed text-[var(--m)]">{rich(m.text)}</p>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "alternating") {
    return (
      <Shell p={p} label="milestones">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <div className="relative flex flex-col gap-[var(--g)]">
          <span aria-hidden className="absolute bottom-0 left-[7px] top-0 w-0.5 bg-[var(--line)] wide:left-1/2 wide:-translate-x-1/2" />
          {items.map((m, i) => (
            <div key={i} className="relative grid pl-8 wide:grid-cols-2 wide:gap-[calc(var(--g)*2)] wide:pl-0">
              <span className="absolute left-0 top-2 size-4 rounded-full bg-[var(--btn)] ring-4 ring-[var(--sbg)] wide:left-1/2 wide:-translate-x-1/2" />
              <div className={i % 2 ? "wide:col-start-2" : "wide:text-right"}>
                <div style={head} className="text-2xl font-semibold text-[var(--btn)]">{m.year}</div>
                <h3 className="mt-1 text-lg font-semibold">{rich(m.title)}</h3>
                <p className="mt-1 leading-relaxed text-[var(--m)]">{rich(m.text)}</p>
              </div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  const rows = (big: boolean) => (
    <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
      {items.map((m, i) => (
        <div key={i} className={`grid gap-2 py-[var(--g)] ${big ? "wide:grid-cols-[1fr_1.4fr] wide:items-center wide:gap-[var(--g2)]" : "grid-cols-[90px_1fr] gap-x-[var(--g)]"}`}>
          <div style={head} className={`${big ? "text-6xl wide:text-7xl" : "text-xl"} font-semibold tabular-nums text-[var(--btn)]`}>{m.year}</div>
          <div>
            <h3 className="text-lg font-semibold">{rich(m.title)}</h3>
            <p className="mt-1 leading-relaxed text-[var(--m)]">{rich(m.text)}</p>
          </div>
        </div>
      ))}
    </div>
  );
  if (p.variant === "split") {
    return (
      <Shell p={p} label="milestones">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.5fr]">
          <Heading p={p} className="!mb-0" />
          {rows(false)}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="milestones">
      <Heading p={p} />
      {rows(true)}
    </Shell>
  );
}

/* --------------------------------- Process -------------------------------- */
export function Process(p: ProcessProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const circle = (i: number, size = "size-11") => (
    <span style={head} className={`grid ${size} shrink-0 place-items-center rounded-full bg-[var(--btn)] text-base font-semibold text-[var(--btn-ink)]`}>{i + 1}</span>
  );
  const words = (it: (typeof items)[number]) => (
    <>
      <h3 style={head} className="text-lg font-semibold">{rich(it.title)}</h3>
      <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(it.text)}</p>
    </>
  );
  if (p.variant === "cards") {
    return (
      <Shell p={p} label="process">
        <Heading p={p} />
        <ol data-items className="grid gap-[var(--g)] wide:grid-cols-4">
          {items.map((it, i) => (
            <li key={i} style={card} className="site-card flex flex-col bg-[var(--card)] p-[var(--g)]">
              <span style={head} className="mb-6 text-5xl font-semibold tabular-nums text-[var(--btn)] opacity-80">{num(i)}</span>
              {words(it)}
            </li>
          ))}
        </ol>
      </Shell>
    );
  }
  if (p.variant === "centered") {
    return (
      <Shell p={p} label="process">
        <Heading p={{ ...p, titleAlign: p.titleAlign ?? "center" }} />
        <ol data-items className="flex flex-col items-center gap-[var(--g)] wide:flex-row wide:items-start">
          {items.map((it, i) => (
            <li key={i} className="relative flex flex-1 flex-col items-center gap-3 text-center">
              {circle(i, "size-14")}
              {i < items.length - 1 ? <ArrowRight aria-hidden size={20} className="absolute -right-[calc(var(--g)/2+10px)] top-[18px] hidden text-[var(--m)] wide:block" /> : null}
              <div>{words(it)}</div>
            </li>
          ))}
        </ol>
      </Shell>
    );
  }
  const timeline = (
    <ol className="relative flex flex-col gap-[var(--g2)] border-l-2 border-[var(--line)] pl-[var(--g2)]">
      {items.map((it, i) => (
        <li key={i} className="relative">
          <span className="absolute -left-[calc(var(--g2)+23px)] top-0">{circle(i)}</span>
          {words(it)}
        </li>
      ))}
    </ol>
  );
  if (p.variant === "image") {
    return (
      <Shell p={p} label="process">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
          <div className="aspect-[4/5]"><Photo seed={seed(businessType, "process")} w={800} h={1000} /></div>
          <div>
            <Heading p={p} />
            <ol className="flex flex-col gap-[var(--g)]">
              {items.map((it, i) => (
                <li key={i} className="flex gap-[var(--g)]">{circle(i)}<div>{words(it)}</div></li>
              ))}
            </ol>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="process">
      <Heading p={p} />
      <div className="pl-6">{timeline}</div>
    </Shell>
  );
}

/* -------------------------------- Portfolio ------------------------------- */
export function Portfolio(p: PortfolioProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const caption = (w: (typeof items)[number]) => (
    <div className="mt-3 flex items-start justify-between gap-4">
      <div>
        <h3 style={head} className="text-lg font-semibold">{rich(w.title)}</h3>
        <p className="mt-1 text-sm text-[var(--m)]">{w.category}</p>
      </div>
      <ArrowUpRight size={20} className="mt-1 shrink-0 text-[var(--m)]" />
    </div>
  );
  if (p.variant === "masonry") {
    return (
      <Shell p={p} label="portfolio">
        <Heading p={p} />
        <div className="columns-1 gap-[var(--g)] wide:columns-3 [&>*]:mb-[var(--g2)]">
          {items.map((w, i) => (
            <div key={i} className="break-inside-avoid">
              <div className={i % 3 === 0 ? "aspect-[3/4]" : i % 3 === 1 ? "aspect-square" : "aspect-[4/3]"}><Photo seed={seed(businessType, `work-${i}`)} w={700} h={i % 3 === 0 ? 930 : 700} /></div>
              {caption(w)}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "list") {
    return (
      <Shell p={p} label="portfolio">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((w, i) => (
            <div key={i} className="grid items-center gap-[var(--g)] py-[var(--g)] grid-cols-[1fr_auto] wide:grid-cols-[1fr_200px_160px]">
              <h3 style={head} className="text-2xl font-semibold wide:text-3xl">{rich(w.title)}</h3>
              <span className="hidden text-sm text-[var(--m)] wide:block">{w.category}</span>
              <div className="aspect-[4/3] w-28 wide:w-40"><Photo seed={seed(businessType, `work-${i}`)} w={320} h={240} /></div>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "overlay") {
    return (
      <Shell p={p} label="portfolio">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-2">
          {items.map((w, i) => (
            <PhotoBox key={i} s={seed(businessType, `work-${i}`)} w={900} h={675} ratio="aspect-[4/3]">
              <p className="text-sm text-[var(--m)]">{w.category}</p>
              <h3 style={head} className="text-2xl font-semibold">{rich(w.title)}</h3>
            </PhotoBox>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="portfolio">
      <Heading p={p} />
      <div data-items className="grid gap-x-[var(--g)] gap-y-[var(--g2)] wide:grid-cols-3">
        {items.map((w, i) => (
          <div key={i}>
            <div className="aspect-square"><Photo seed={seed(businessType, `work-${i}`)} w={700} h={700} /></div>
            {caption(w)}
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* -------------------------------- Case study ------------------------------ */
export function CaseStudy(p: CaseStudyProps) {
  const { businessType } = useSite();
  const blocks = [
    { label: "The challenge", text: p.challenge },
    { label: "What we did", text: p.solution },
    { label: "The result", text: p.result },
  ].filter((b) => b.text);
  const client = p.client ? <div className="mb-[var(--g)] text-sm font-medium uppercase tracking-wider text-[var(--m)]">{p.client}</div> : null;
  const number = (size = "text-5xl") =>
    p.resultValue ? (
      <div>
        <div style={head} className={`${size} font-semibold tracking-tight text-[var(--btn)]`}>{p.resultValue}</div>
        <div className="mt-1 text-sm text-[var(--m)]">{p.resultLabel}</div>
      </div>
    ) : null;
  const words = (
    <div className="flex flex-col gap-[var(--g)]">
      {blocks.map((b) => (
        <div key={b.label}>
          <h3 className="text-sm font-semibold uppercase tracking-wider">{b.label}</h3>
          <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(b.text)}</p>
        </div>
      ))}
    </div>
  );
  if (p.variant === "image-right") {
    return (
      <Shell p={p} label="case-study">
        <div className="grid items-center gap-[var(--g2)] wide:grid-cols-2">
          <div>
            {client}
            <Heading p={p} />
            {words}
            {p.resultValue ? <div className="mt-[var(--g)] border-t border-[var(--line)] pt-[var(--g)]">{number()}</div> : null}
          </div>
          <div className="aspect-[4/5]"><Photo seed={seed(businessType, "case")} w={900} h={1125} /></div>
        </div>
      </Shell>
    );
  }
  if (p.variant === "cards") {
    return (
      <Shell p={p} label="case-study">
        {client}
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-4">
          {blocks.map((b) => (
            <div key={b.label} style={card} className="site-card bg-[var(--card)] p-[var(--g)]">
              <h3 className="text-sm font-semibold uppercase tracking-wider">{b.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--m)]">{rich(b.text)}</p>
            </div>
          ))}
          {p.resultValue ? (
            <div style={onAccent} className="flex flex-col justify-end p-[var(--g)]">{number()}</div>
          ) : null}
        </div>
      </Shell>
    );
  }
  if (p.variant === "number") {
    return (
      <Shell p={p} label="case-study">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-[var(--g)]">
            {client}
            {number("text-7xl wide:text-8xl")}
          </div>
          <div>
            <Heading p={p} />
            {words}
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="case-study">
      <PhotoBox s={seed(businessType, "case-wide")} w={1600} h={800} ratio="min-h-[440px]">
        <div className="flex flex-wrap items-end justify-between gap-[var(--g)]">
          <div>
            {p.client ? <div className="mb-2 text-sm font-medium uppercase tracking-wider text-[var(--m)]">{p.client}</div> : null}
            <h2 style={head} className="max-w-[22ch] text-3xl font-semibold leading-tight wide:text-4xl">{rich(p.heading)}</h2>
          </div>
          {p.resultValue ? (
            <div>
              <div style={head} className="text-5xl font-semibold">{p.resultValue}</div>
              <div className="text-sm text-[var(--m)]">{p.resultLabel}</div>
            </div>
          ) : null}
        </div>
      </PhotoBox>
      <div className="mt-[var(--g2)] grid gap-[var(--g2)] wide:grid-cols-3">
        {blocks.map((b) => (
          <div key={b.label}>
            <h3 className="text-sm font-semibold uppercase tracking-wider">{b.label}</h3>
            <p className="mt-2 leading-relaxed text-[var(--m)]">{rich(b.text)}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* -------------------------------- Insights -------------------------------- */
export function Insights(p: InsightsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const meta = (it: (typeof items)[number]) => (
    <div className="flex items-center gap-2 text-sm text-[var(--m)]">
      <span>{it.category}</span>
      {it.category && it.date ? <span aria-hidden>·</span> : null}
      <span>{it.date}</span>
    </div>
  );
  const more = p.ctaLabel ? <div className="mt-[var(--g2)]"><Button ghost>{p.ctaLabel}</Button></div> : null;
  if (p.variant === "featured") {
    const [first, ...rest] = items;
    return (
      <Shell p={p} label="insights">
        <Heading p={p} />
        <div className="grid gap-[var(--g2)] wide:grid-cols-[1.3fr_1fr]">
          {first ? (
            <div className="flex flex-col gap-4">
              <div className="aspect-[16/10]"><Photo seed={seed(businessType, "post-0")} w={1000} h={625} /></div>
              {meta(first)}
              <h3 style={head} className="text-3xl font-semibold leading-tight">{rich(first.title)}</h3>
            </div>
          ) : null}
          <div className="flex flex-col divide-y divide-[var(--line)]">
            {rest.slice(0, 4).map((it, i) => (
              <div key={i} className="grid grid-cols-[110px_1fr] gap-[var(--g)] py-[var(--g)] first:pt-0">
                <div className="aspect-square"><Photo seed={seed(businessType, `post-${i + 1}`)} w={220} h={220} /></div>
                <div className="flex flex-col gap-2">
                  {meta(it)}
                  <h3 style={head} className="font-semibold leading-snug">{rich(it.title)}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
        {more}
      </Shell>
    );
  }
  if (p.variant === "minimal") {
    return (
      <Shell p={p} label="insights">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
          {items.slice(0, 6).map((it, i) => (
            <div key={i} className="flex flex-col gap-3 border-t-2 border-[var(--t)] pt-[var(--g)]">
              {meta(it)}
              <h3 style={head} className="text-xl font-semibold leading-snug">{rich(it.title)}</h3>
              <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium">Read <ArrowRight size={14} /></span>
            </div>
          ))}
        </div>
        {more}
      </Shell>
    );
  }
  if (p.variant === "overlay") {
    return (
      <Shell p={p} label="insights">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
          {items.slice(0, 6).map((it, i) => (
            <PhotoBox key={i} s={seed(businessType, `post-${i}`)} w={700} h={875} ratio="aspect-[4/5]">
              {meta(it)}
              <h3 style={head} className="mt-2 text-xl font-semibold leading-snug">{rich(it.title)}</h3>
            </PhotoBox>
          ))}
        </div>
        {more}
      </Shell>
    );
  }
  return (
    <Shell p={p} label="insights">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g2)] wide:grid-cols-2">
        {items.slice(0, 4).map((it, i) => (
          <div key={i} className="flex flex-col gap-4">
            <div className="aspect-[16/9]"><Photo seed={seed(businessType, `post-${i}`)} w={1000} h={562} /></div>
            {meta(it)}
            <h3 style={head} className="text-2xl font-semibold leading-snug">{rich(it.title)}</h3>
          </div>
        ))}
      </div>
      {more}
    </Shell>
  );
}

/* -------------------------------- Locations ------------------------------- */
export function Locations(p: LocationsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const info = (l: (typeof items)[number]) => (
    <div className="flex flex-col gap-2 text-sm">
      <h3 style={head} className="text-lg font-semibold">{l.name}</h3>
      {l.address ? <div className="flex gap-2 text-[var(--m)]"><MapPin size={18} className="mt-px shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{l.address}</span></div> : null}
      {l.hours ? <div className="flex gap-2 text-[var(--m)]"><Clock size={18} className="mt-px shrink-0 text-[var(--btn)]" /><span className="whitespace-pre-line">{l.hours}</span></div> : null}
    </div>
  );
  if (p.variant === "list") {
    return (
      <Shell p={p} label="locations">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((l, i) => (
            <div key={i} className="grid gap-2 py-[var(--g)] text-sm wide:grid-cols-[1fr_1.4fr_1fr_auto] wide:items-center wide:gap-[var(--g)]">
              <h3 style={head} className="text-lg font-semibold">{l.name}</h3>
              <span className="whitespace-pre-line text-[var(--m)]">{l.address}</span>
              <span className="whitespace-pre-line text-[var(--m)]">{l.hours}</span>
              <span className="inline-flex items-center gap-1 font-medium">Directions <ArrowUpRight size={14} /></span>
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "wide") {
    return (
      <Shell p={p} label="locations">
        <Heading p={p} />
        <div data-items className="grid gap-[var(--g)] wide:grid-cols-2">
          {items.map((l, i) => (
            <div key={i} style={card} className="site-card grid grid-cols-[40%_1fr] items-center gap-[var(--g)] overflow-hidden bg-[var(--card)] pr-[var(--g)]">
              <div className="aspect-square"><Photo seed={seed(businessType, `place-${i}`)} w={500} h={500} className="!rounded-none" /></div>
              {info(l)}
            </div>
          ))}
        </div>
      </Shell>
    );
  }
  if (p.variant === "photo") {
    return (
      <Shell p={p} label="locations">
        <div className="grid items-start gap-[var(--g2)] wide:grid-cols-2">
          <div className="aspect-[4/5]"><Photo seed={seed(businessType, "place-0")} w={800} h={1000} /></div>
          <div>
            <Heading p={p} />
            <div className="flex flex-col divide-y divide-[var(--line)]">
              {items.map((l, i) => <div key={i} className="py-[var(--g)] first:pt-0">{info(l)}</div>)}
            </div>
          </div>
        </div>
      </Shell>
    );
  }
  return (
    <Shell p={p} label="locations">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g)] wide:grid-cols-4">
        {items.map((l, i) => (
          <div key={i} style={card} className="site-card bg-[var(--card)] p-[var(--g)]">{info(l)}</div>
        ))}
      </div>
    </Shell>
  );
}

/* -------------------------------- Products -------------------------------- */
export function Products(p: ProductsProps) {
  const { businessType } = useSite();
  const items = p.items ?? [];
  const nameRow = (it: (typeof items)[number]) => (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="font-semibold">{it.name}</h3>
        {it.note ? <p className="mt-0.5 text-sm text-[var(--m)]">{it.note}</p> : null}
      </div>
      <span className="shrink-0 font-semibold tabular-nums">{it.price}</span>
    </div>
  );
  const more = p.ctaLabel ? <div className="mt-[var(--g2)] flex justify-center"><Button ghost>{p.ctaLabel}</Button></div> : null;
  if (p.variant === "list") {
    return (
      <Shell p={p} label="products">
        <Heading p={p} />
        <div className="flex flex-col divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-[80px_1fr_auto] items-center gap-[var(--g)] py-4">
              <div className="aspect-square"><Photo seed={seed(businessType, `product-${i}`)} w={160} h={160} /></div>
              <div>
                <h3 className="font-semibold">{it.name}</h3>
                {it.note ? <p className="text-sm text-[var(--m)]">{it.note}</p> : null}
              </div>
              <div className="flex items-center gap-4"><span className="font-semibold tabular-nums">{it.price}</span><span className="hidden wide:block"><Button ghost>Add</Button></span></div>
            </div>
          ))}
        </div>
        {more}
      </Shell>
    );
  }
  if (p.variant === "carousel") {
    return (
      <Shell p={p} label="products">
        <Heading p={p} />
        <div className="-mx-6 flex snap-x gap-[var(--g)] overflow-x-auto px-6 pb-2">
          {items.map((it, i) => (
            <div key={i} className="flex w-[70%] shrink-0 snap-start flex-col gap-3 wide:w-[26%]">
              <div className="aspect-[4/5]"><Photo seed={seed(businessType, `product-${i}`)} w={600} h={750} /></div>
              {nameRow(it)}
            </div>
          ))}
        </div>
        {more}
      </Shell>
    );
  }
  if (p.variant === "cards") {
    return (
      <Shell p={p} label="products">
        <Heading p={p} />
        <div data-items className="grid grid-cols-2 gap-[var(--g)] wide:grid-cols-4">
          {items.map((it, i) => (
            <div key={i} style={card} className="site-card flex flex-col gap-3 bg-[var(--card)] p-3">
              <div className="aspect-square"><Photo seed={seed(businessType, `product-${i}`)} w={600} h={600} /></div>
              {nameRow(it)}
              <Button>Add to cart</Button>
            </div>
          ))}
        </div>
        {more}
      </Shell>
    );
  }
  return (
    <Shell p={p} label="products">
      <Heading p={p} />
      <div data-items className="grid gap-[var(--g)] wide:grid-cols-3">
        {items.map((it, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-[4/5]"><Photo seed={seed(businessType, `product-${i}`)} w={700} h={875} /></div>
            {nameRow(it)}
          </div>
        ))}
      </div>
      {more}
    </Shell>
  );
}
