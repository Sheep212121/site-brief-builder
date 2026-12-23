"use client";

import { useEffect, useRef, useState } from "react";
import { MotionReferences } from "./AnimateStep";
import {
  CaretDown,
  Check,
  FilmStrip,
  ImageSquare,
  Plus,
  Sparkle,
  Wind,
  X,
} from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import {
  addons,
  FREE_ANIMATED_SECTIONS,
  FREE_SECTIONS,
  lookPrices,
  rm,
  sectionEffect,
  sectionLook,
  sectionMotion,
  type FxCategory,
  type Look,
} from "@/lib/pricing";
import { sectionName } from "@/lib/structure";
import { basicMotions, motions, type Brief } from "@/lib/brief";
import { useBuilder, type SitePage } from "@/lib/store";
import { cx } from "@/components/ui";
import { LookPreview, MotionSample } from "./LookPreviews";
import { fxPreview } from "./EffectsLibrary";
import { ByDevice, StepTitle } from "./StartStep";

type Block = { type: string; props: Record<string, unknown> };
const brandBtn = {
  background: "var(--studio-brand)",
  color: "var(--studio-brand-ink)",
};
/** Every content section on the site, in order, for "which sections?" questions. */
export function contentSections(pages: SitePage[]) {
  return pages.flatMap((p, i) =>
    ((p.data.content ?? []) as Block[])
      .filter((b) => !FREE_SECTIONS.has(b.type))
      .map((b) => ({
        pid: p.id,
        sid: String(b.props.id),
        page: p.name,
        // The same names as step 1: "Main banner", "What you offer", "Reviews".
        label: sectionName(b.type, i === 0),
        block: b,
      })),
  );
}

/** Small checkboxes, one per section, grouped by page. */
export function SectionChooser({
  pages,
  isOn,
  onToggle,
  label,
}: {
  pages: SitePage[];
  isOn: (sid: string) => boolean;
  onToggle: (pid: string, sid: string) => void;
  label: string;
}) {
  const list = contentSections(pages);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {list.map((s, i) => {
        const on = isOn(s.sid);
        const firstOfPage =
          pages.length > 1 && (i === 0 || list[i - 1].pid !== s.pid);
        return (
          <span key={s.sid} className="contents">
            {firstOfPage ? (
              <span className="basis-full pt-1 text-[11.5px] font-medium uppercase tracking-wide text-muted">
                {s.page}
              </span>
            ) : null}
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => onToggle(s.pid, s.sid)}
              className={cx(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] transition-colors",
                on
                  ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
                  : "border-line bg-panel text-ink hover:border-ink/30",
              )}
            >
              {on ? <Check size={12} weight="bold" /> : null}
              {s.label}
            </button>
          </span>
        );
      })}
    </div>
  );
}

/**
 * Step 4: what each section does. The client starts from a quick choice (still, gentle motion, stand out), then
 * moves sections between four cards, one per look: Still, Motion, Video and Special effect. In the effect card,
 * tapping a section picks its effect, with two or three that suit that kind of section and the full list a tap away.
 * Below, a gallery shows every effect playing on hover, for clients who want to browse first.
 */
export function AnimationShowcase({ library = false }: { library?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      {library ? null : (
        <StepTitle
          n={4}
          title="Animation, video and effects"
          text="Pick a quick start, then move any section to the look you want. Navigation and footer always stay still."
        />
      )}

      <SectionLooks />
      <EffectGallery />
      <MotionReferences />
    </div>
  );
}

/**
 * Every special effect as a tile. A tile plays its effect while the mouse is on it (a tap on phones), one at a time,
 * so the page never runs 36 previews at once. "Use on" puts it on a section, the same as picking it in the card above.
 */
function EffectGallery() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const [cat, setCat] = useState<FxCategory | "All">("All");
  const [playing, setPlaying] = useState<string | null>(null);
  const sections = contentSections(pages);
  if (!sections.length) return null;
  const multi = pages.length > 1;
  const nameOf = (s: (typeof sections)[number]) =>
    multi ? `${s.page} · ${s.label}` : s.label;
  const plain: Look =
    brief.motion && brief.motion !== "none" ? "animation" : "static";
  const shown = effectList.filter((a) => cat === "All" || a.cat === cat);

  return (
    <section className="mt-12" aria-labelledby="fx-gallery">
      <h2 id="fx-gallery" className="text-[16px] font-semibold text-ink">
        Browse all {effectList.length} effects
      </h2>
      <p className="mt-0.5 text-[13px] text-muted">
        <ByDevice
          mouse="Point at an effect to watch it play."
          touch="Tap an effect to watch it play."
        />{" "}
        Like one? Choose the section it goes on. Priced per section.
      </p>
      <div
        role="tablist"
        aria-label="Kinds of effect"
        className="mt-3 flex flex-wrap gap-1.5"
      >
        {(["All", ...FX_CATS] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cx(
              "h-8 rounded-full border px-3 text-[12.5px]",
              cat === c
                ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
                : "border-line bg-panel text-muted hover:text-ink",
            )}
          >
            {c === "All" ? "All" : FX_CAT_LABEL[c]}{" "}
            <span className="tabular-nums opacity-70">
              {c === "All"
                ? effectList.length
                : effectList.filter((a) => a.cat === c).length}
            </span>
          </button>
        ))}
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((a) => {
          const on = playing === a.id;
          const usedOn = sections.filter(
            (s) => sectionEffect(s.sid, brief) === a.id,
          );
          return (
            <li
              key={a.id}
              onMouseEnter={() => setPlaying(a.id)}
              onMouseLeave={() => setPlaying((p) => (p === a.id ? null : p))}
              className={cx(
                "flex flex-col overflow-hidden rounded-2xl border bg-panel transition-shadow",
                usedOn.length
                  ? "border-[var(--studio-brand)]"
                  : "border-line hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.5)]",
              )}
            >
              <button
                type="button"
                aria-label={`${on ? "Stop" : "Play"} the ${a.label} preview`}
                aria-pressed={on}
                onClick={() => setPlaying(on ? null : a.id)}
                onFocus={() => setPlaying(a.id)}
                className="relative block w-full text-left"
              >
                {on ? (
                  <LookPreview look="effect" effect={fxPreview(a.id)} />
                ) : (
                  <div className="relative grid aspect-[16/9] place-items-center bg-[radial-gradient(80%_120%_at_50%_0%,#2b2a38,#111015)] text-white">
                    <span className="px-4 text-center text-[17px] font-semibold tracking-tight">
                      {a.label}
                    </span>
                    <span className="absolute bottom-2.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-white/80 backdrop-blur">
                      <Sparkle size={11} weight="fill" />
                      <ByDevice mouse="Point to play" touch="Tap to play" />
                    </span>
                  </div>
                )}
              </button>
              <div className="flex flex-1 flex-col gap-2 p-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-medium text-ink">
                    {a.label}
                  </span>
                  <span className="shrink-0 text-[12.5px] tabular-nums text-muted">
                    {a.price != null ? `+${rm(a.price)}` : "Quoted"}
                    <span className="text-[11px]"> / section</span>
                  </span>
                </div>
                <p className="text-[12.5px] leading-snug text-muted">{a.text}</p>
                {usedOn.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {usedOn.map((s) => (
                      <span
                        key={s.sid}
                        className="inline-flex h-7 items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--studio-brand)_12%,transparent)] pl-2.5 pr-1 text-[12px] text-ink"
                      >
                        <Check size={11} weight="bold" />
                        {nameOf(s)}
                        <button
                          type="button"
                          aria-label={`Take ${a.label} off ${nameOf(s)}`}
                          title={`Take off ${nameOf(s)}`}
                          onClick={() =>
                            applyPlan({ [s.sid]: { look: plain } })
                          }
                          className="grid size-5 place-items-center rounded-full text-muted hover:bg-ink/10 hover:text-ink"
                        >
                          <X size={11} weight="bold" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
                <label className="mt-auto">
                  <span className="sr-only">Use {a.label} on a section</span>
                  <select
                    value=""
                    onChange={(e) => {
                      const sid = e.target.value;
                      if (sid) applyPlan({ [sid]: { look: "effect", fx: a.id } });
                    }}
                    className="h-9 w-full cursor-pointer rounded-lg border border-line bg-canvas px-2.5 text-[13px] text-ink hover:border-ink/30"
                  >
                    <option value="">
                      {usedOn.length ? "Add to another section…" : "Use on a section…"}
                    </option>
                    {sections
                      .filter((s) => !usedOn.includes(s))
                      .map((s) => {
                        const other = fxById(sectionEffect(s.sid, brief));
                        return (
                          <option key={s.sid} value={s.sid}>
                            {nameOf(s)}
                            {other ? ` (now: ${other.label})` : ""}
                          </option>
                        );
                      })}
                  </select>
                </label>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** What one section does, and which special effect when it has one. */
type Choice = { look: Look; fx?: string };
type Plan = Record<string, Choice>;

export const effectList = addons.filter((a) => a.group === "Special effects");
export const fxById = (id?: string) => effectList.find((a) => a.id === id);

/** Effects that suit each kind of section, best first. The first is the one a section gets when moved to Special effect. */
const SUGGEST: Record<string, string[]> = {
  Hero: ["fxSplit", "fxRotate", "fxNeon", "fxWaves", "fxGlass"],
  Stats: ["fxCounter", "fxSpotlight", "fxGradient"],
  Logos: ["fxMarquee"],
  Gallery: ["fxCarousel", "fxRing", "fxDeck"],
  Portfolio: ["fxLayout", "fxCarousel", "fxGlare"],
  Products: ["fxTilt", "fxGlare", "fxRing"],
  Features: ["fxTilt", "fxSpotlight", "fxBeam"],
  Values: ["fxTilt", "fxSpotlight", "fxStack"],
  ImageText: ["fxReveal", "fxParallax", "fxExpand"],
  Milestones: ["fxDraw", "fxHorizontal"],
  Process: ["fxDraw", "fxStack", "fxHorizontal"],
  Testimonials: ["fxCarousel", "fxMarquee", "fxDeck"],
  Pricing: ["fxTilt", "fxBeam", "fxShine"],
  Team: ["fxTilt", "fxCarousel", "fxDeck"],
  CaseStudy: ["fxStack", "fxReveal", "fxExpand"],
  Insights: ["fxStack", "fxTilt"],
  Cta: ["fxMagnetic", "fxShine", "fxConfetti"],
  Contact: ["fxMagnetic", "fxConfetti", "fxBadge"],
};
export const suggestFor = (type: string) =>
  (SUGGEST[type] ?? ["fxSplit", "fxReveal", "fxTilt"]).filter((id) =>
    fxById(id),
  );

/** Set what the given sections do, in one change to the pages and the brief. Other sections keep theirs. */
export function applyPlan(plan: Plan) {
  const { pages, brief, setBrief, setPageData } = useBuilder.getState();
  const sids = new Set(Object.keys(plan));
  for (const p of pages) {
    const content = (p.data.content ?? []) as Block[];
    if (!content.some((b) => sids.has(String(b.props.id)))) continue;
    const next = content.map((b) => {
      const c = plan[String(b.props.id)];
      if (!c) return b;
      const props = { ...b.props };
      if (c.look === "static") {
        props.look = "static";
        props.motion = "none";
        delete props.parts;
      } else if (c.look === "video") props.look = "video";
      else {
        delete props.look;
        if (c.look === "animation" && sectionMotion(props, brief) === "none")
          props.motion =
            brief.motion && brief.motion !== "none" ? "site" : "rise";
      }
      return { ...b, props };
    });
    setPageData(p.id, { ...p.data, content: next } as Data);
  }
  // Each section has one effect at most; an effect with no section left is taken off, so it is never charged.
  const fx: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(brief.fxSections ?? {}))
    fx[id] = list.filter((s) => !sids.has(s));
  for (const [sid, c] of Object.entries(plan))
    if (c.look === "effect" && c.fx) fx[c.fx] = [...(fx[c.fx] ?? []), sid];
  const used = new Set(
    Object.entries(fx)
      .filter(([, v]) => v.length)
      .map(([k]) => k),
  );
  const other = (brief.addons ?? []).filter((id) => fxById(id) === undefined);
  setBrief({
    fxSections: Object.fromEntries(
      Object.entries(fx).filter(([, v]) => v.length),
    ),
    addons: addons
      .filter((a) => other.includes(a.id) || used.has(a.id))
      .map((a) => a.id),
  });
}

/** Change some props of one section, wherever it is. */
export function setSectionProps(sid: string, patch: Record<string, unknown>) {
  const { pages, setPageData } = useBuilder.getState();
  for (const p of pages) {
    const content = (p.data.content ?? []) as Block[];
    if (!content.some((b) => String(b.props.id) === sid)) continue;
    setPageData(p.id, {
      ...p.data,
      content: content.map((b) =>
        String(b.props.id) === sid ? { ...b, props: { ...b.props, ...patch } } : b,
      ),
    } as Data);
  }
}

/** The motion styles a Motion section can have: the free basic set. */
export const MOTION_PICKS = basicMotions.filter((m) => m.value !== "none");
export const motionLabel = (id: string) =>
  motions.find((m) => m.value === id)?.label ?? id;

/** Where a video section's footage comes from. Unset means the client has not said; the designer asks. */
export const VIDEO_FROM = [
  { v: "stock", label: "Find stock footage for me", short: "stock footage" },
  { v: "own", label: "I'll send my own clip", short: "own clip" },
] as const;

export type Row = ReturnType<typeof contentSections>[number] & Choice;

const PRESETS = [
  { id: "still", label: "Keep it still", note: "Clean and fast" },
  { id: "gentle", label: "Gentle motion", note: "Sections fade and rise in" },
  {
    id: "standout",
    label: "Make it stand out",
    note: "Video banner and one effect",
  },
] as const;
export type PresetId = (typeof PRESETS)[number]["id"];

/** The plan behind each quick choice. */
function presetPlan(id: PresetId, rows: Row[]): Plan {
  const plan: Plan = {};
  if (id === "still") {
    for (const r of rows) plan[r.sid] = { look: "static" };
    return plan;
  }
  let fxRow: Row | undefined;
  let hero: Row | undefined;
  if (id === "standout") {
    hero = rows.find((r) => r.block.type === "Hero") ?? rows[0];
    const rest = rows.filter((r) => r !== hero);
    fxRow =
      rest.find((r) =>
        ["Stats", "Logos", "Gallery", "Portfolio"].includes(r.block.type),
      ) ?? rest[0];
  }
  let moving = 0;
  for (const r of rows) {
    if (r === hero) plan[r.sid] = { look: "video" };
    else if (r === fxRow)
      plan[r.sid] = { look: "effect", fx: suggestFor(r.block.type)[0] };
    else if (moving < FREE_ANIMATED_SECTIONS) {
      plan[r.sid] = { look: "animation" };
      moving++;
    } else plan[r.sid] = { look: "static" };
  }
  return plan;
}

export const rowsOf = (pages: SitePage[], brief: Brief): Row[] =>
  contentSections(pages).map((s) => ({
    ...s,
    look: sectionLook(s.block.props, brief),
    fx: sectionEffect(s.sid, brief),
  }));

/** What a quick choice adds to the price. Its basic animation always stays within the free sections. */
export function presetPrice(id: PresetId, pages: SitePage[], brief: Brief) {
  return Object.values(presetPlan(id, rowsOf(pages, brief))).reduce(
    (n, c) =>
      n +
      (c.look === "video"
        ? lookPrices.video
        : c.look === "effect"
          ? (fxById(c.fx)?.price ?? 0)
          : 0),
    0,
  );
}

/** The quick choice the site has now, or null when the sections were set one by one. */
export function presetOf(pages: SitePage[], brief: Brief): PresetId | null {
  const rows = rowsOf(pages, brief);
  const hit = PRESETS.find(({ id }) => {
    const plan = presetPlan(id, rows);
    return rows.every(
      (r) =>
        plan[r.sid]?.look === r.look &&
        (r.look !== "effect" || plan[r.sid]?.fx === r.fx),
    );
  });
  return hit?.id ?? null;
}

/** Puts one quick choice on the whole site and remembers it for sections added later. */
export function applyPreset(id: PresetId) {
  const { pages, brief, setBrief } = useBuilder.getState();
  // Effects on sections that are gone would otherwise stay in the brief.
  setBrief({
    fxSections: {},
    addons: (brief.addons ?? []).filter((a) => !fxById(a)),
    chose: { ...brief.chose, motion: id },
  });
  applyPlan(presetPlan(id, rowsOf(pages, brief)));
}

/** The cheapest special effect, for "from RM…". */
const FX_FROM = Math.min(
  ...effectList
    .map((a) => a.price ?? Number.POSITIVE_INFINITY)
    .filter(Number.isFinite),
);

type Card = {
  id: Look;
  label: string;
  Icon: typeof Wind;
  /** Video and Special effect: a dark, gold-edged card that sells, with a one-tap offer while it is empty. */
  premium: boolean;
  badge: string;
  headline: string;
  text: string;
  price: string;
  per: string;
};
const CARDS: Card[] = [
  {
    id: "video",
    label: "Video",
    Icon: FilmStrip,
    premium: true,
    badge: "Premium",
    headline: "The first thing visitors notice",
    text: "Cinematic footage plays behind the section. Send us your clip, or we find stock footage that fits.",
    price: rm(lookPrices.video),
    per: "per section",
  },
  {
    id: "effect",
    label: "Special effect",
    Icon: Sparkle,
    premium: true,
    badge: "Signature",
    headline: "A showpiece people remember",
    text: "Made for one section: text that splits in, numbers that count up, cards that tilt in 3D.",
    price: Number.isFinite(FX_FROM) ? `from ${rm(FX_FROM)}` : "Quoted",
    per: "per section",
  },
  {
    id: "animation",
    label: "Motion",
    Icon: Wind,
    premium: false,
    badge: "Included",
    headline: "Feels modern and alive",
    text: `Sections fade, rise or slide in as visitors scroll. After ${FREE_ANIMATED_SECTIONS}, ${rm(lookPrices.animation)} each.`,
    price: "Free",
    per: `for ${FREE_ANIMATED_SECTIONS} sections`,
  },
  {
    id: "static",
    label: "Still",
    Icon: ImageSquare,
    premium: false,
    badge: "Included",
    headline: "Clean and fast",
    text: "Calm sections that load instantly.",
    price: "Free",
    per: "any number",
  },
];
const cardOf = (look: Look) => CARDS.find((c) => c.id === look)!;

const GOLD = "bg-[linear-gradient(135deg,#f6dea0,#d4a94e)] text-[#2a1f08]";
/** Phones: each card is one slide of a sideways row, with the next one peeking in. */
const SLIDE = "max-sm:w-[86%] max-sm:shrink-0 max-sm:snap-start";

const chipTone = (on: boolean) =>
  on
    ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
    : "border-line bg-panel text-ink hover:border-ink/30";
const chipCls = (on: boolean) =>
  cx(
    "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-left text-[12.5px] transition-colors",
    chipTone(on),
  );

/**
 * Four cards, one per look: the two paid looks first, dark and gold-edged, then the two included ones. Each card
 * holds its sections; a section is moved by tapping it, or pulled in with Add. An empty paid card offers one tap
 * that suits the site, such as a video behind the Home banner.
 */
function SectionLooks() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  /** The section whose options (move it, or pick its effect) are open. */
  const [menu, setMenu] = useState<string | null>(null);
  const [allFx, setAllFx] = useState(false);
  /** The motion style under the mouse in an open Motion section, shown in the card's preview before it is picked. */
  const [peek, setPeek] = useState<string | null>(null);
  /** The card whose Add list is open. */
  const [adding, setAdding] = useState<Look | null>(null);
  /** Phones: which of the four cards is in view in the sideways row. */
  const [slide, setSlide] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const cardEls = () =>
    Array.from(
      scroller.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [],
    );
  const onSlide = () => {
    const el = scroller.current;
    const cards = cardEls();
    if (!el || cards.length < 2) return;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    if (step > 0)
      setSlide(
        Math.max(
          0,
          Math.min(cards.length - 1, Math.round(el.scrollLeft / step)),
        ),
      );
  };
  // Phones: the row is as tall as the card in view, not the tallest one, so a short card has no gap under it.
  useEffect(() => {
    const el = scroller.current;
    const card = el?.querySelectorAll<HTMLElement>("[data-card]")[slide];
    if (!el || !card) return;
    const phone = window.matchMedia("(max-width: 639.98px)");
    const fit = () => {
      el.style.height = phone.matches ? `${card.offsetHeight + 12}px` : "";
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(card);
    phone.addEventListener("change", fit);
    return () => {
      watch.disconnect();
      phone.removeEventListener("change", fit);
      el.style.height = "";
    };
  }, [slide]);
  const goTo = (i: number) => {
    const el = scroller.current;
    const card = cardEls()[i];
    if (el && card)
      el.scrollTo({
        left: card.offsetLeft - cardEls()[0].offsetLeft,
        behavior: "smooth",
      });
  };

  const rows: Row[] = contentSections(pages).map((s) => ({
    ...s,
    look: sectionLook(s.block.props, brief),
    fx: sectionEffect(s.sid, brief),
  }));
  const animated = rows.filter((r) => r.look === "animation").map((r) => r.sid);
  const costOf = (r: Row) =>
    r.look === "video"
      ? lookPrices.video
      : r.look === "animation"
        ? animated.indexOf(r.sid) < FREE_ANIMATED_SECTIONS
          ? 0
          : lookPrices.animation
        : r.look === "effect"
          ? (fxById(r.fx)?.price ?? 0)
          : 0;
  const extra = rows.reduce((n, r) => n + costOf(r), 0);
  const count = (l: Look) => rows.filter((r) => r.look === l).length;
  const multi = pages.length > 1;

  const matches = (id: PresetId) => {
    const plan = presetPlan(id, rows);
    return rows.every(
      (r) =>
        plan[r.sid]?.look === r.look &&
        (r.look !== "effect" || plan[r.sid]?.fx === r.fx),
    );
  };
  const presetCost = (id: PresetId) => {
    const plan = presetPlan(id, rows);
    return Object.values(plan).reduce(
      (n, c) =>
        n +
        (c.look === "video"
          ? lookPrices.video
          : c.look === "effect"
            ? (fxById(c.fx)?.price ?? 0)
            : 0),
      0,
    );
  };

  /**
   * Take a section out of a look with its ×. Out of Video or Special effect it goes back to how the rest of the site
   * moves; out of Motion it stands still. Still has no ×: it is where a section with nothing on it already is.
   */
  const plain: Look =
    brief.motion && brief.motion !== "none" ? "animation" : "static";
  const remove = (r: Row, from: Look) => {
    applyPlan({ [r.sid]: { look: from === "animation" ? "static" : plain } });
    if (menu === r.sid) setMenu(null);
  };

  const move = (r: Row, look: Look) => {
    const fx =
      look === "effect" ? (r.fx ?? suggestFor(r.block.type)[0]) : undefined;
    applyPlan({ [r.sid]: { look, fx } });
    // A section moved into Special effect opens there, so the client sees which effect it got and can change it.
    setMenu(look === "effect" ? r.sid : null);
    setAllFx(false);
    if (look === "effect") setAdding(null);
  };

  /** The section an empty paid card offers: the banner for video, a numbers or gallery section for an effect. */
  const offerFor = (look: Look) => {
    const free = rows.filter((r) => r.look !== look);
    if (look === "video")
      return free.find((r) => r.block.type === "Hero") ?? free[0];
    const calm = free.filter((r) => r.look !== "video");
    return (
      calm.find((r) =>
        ["Stats", "Logos", "Gallery", "Portfolio"].includes(r.block.type),
      ) ??
      calm.find((r) => r.block.type === "Hero") ??
      calm[0] ??
      free[0]
    );
  };

  if (!rows.length)
    return (
      <p className="mt-6 rounded-xl border border-line bg-panel p-4 text-[13px] text-muted">
        Add sections on step 1 first, then choose how they move here.
      </p>
    );

  const renderCard = (card: Card) => {
    const inCard = rows.filter((r) => r.look === card.id);
    const others = rows.filter((r) => r.look !== card.id);
    const total = inCard.reduce((n, r) => n + costOf(r), 0);
    const open = inCard.find((r) => r.sid === menu);
    const previewFx =
      card.id === "effect"
        ? (open?.fx ?? inCard.find((r) => r.fx)?.fx ?? "fxSplit")
        : undefined;
    const fx = fxById(open?.fx);
    const ownMotion = open ? sectionMotion(open.block.props, brief) : "fade";
    const openMotion =
      peek ?? (ownMotion === "none" ? "fade" : ownMotion);
    const picks = open ? suggestFor(open.block.type) : [];
    if (open?.fx && !picks.includes(open.fx)) picks.unshift(open.fx);
    const offer =
      card.premium && !inCard.length ? offerFor(card.id) : undefined;
    const offerFx =
      offer && card.id === "effect"
        ? fxById(offer.fx ?? suggestFor(offer.block.type)[0])
        : undefined;
    const offerCost = offer
      ? card.id === "video"
        ? lookPrices.video
        : (offerFx?.price ?? 0)
      : 0;

    const body = (
      <div
        className={cx(
          "relative flex h-full flex-col p-4",
          card.premium &&
            "premium-scope overflow-hidden rounded-[15px] bg-canvas text-ink",
        )}
      >
        {card.premium ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(70%_100%_at_50%_0%,rgba(233,196,106,0.16),transparent_70%)]"
          />
        ) : null}
        <div className="relative">
          {card.id === "animation" && open ? (
            <MotionSample
              key={openMotion}
              motion={openMotion}
              label={motionLabel(openMotion)}
              className="w-full rounded-xl border border-line"
            />
          ) : (
            <LookPreview
              key={previewFx ?? card.id}
              look={card.id}
              effect={previewFx ? fxPreview(previewFx) : undefined}
              className="w-full rounded-xl border border-line"
            />
          )}
          <span
            className={cx(
              "absolute right-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] shadow-sm",
              card.premium ? GOLD : "bg-black/55 text-white backdrop-blur",
            )}
          >
            {card.badge}
          </span>
        </div>

        <div className="relative mt-4 flex items-start justify-between gap-3 lg:flex-col lg:gap-1">
          <div className="min-w-0">
            <h3 className="inline-flex items-center gap-1.5 text-[16px] font-semibold text-ink">
              <card.Icon
                size={17}
                className={card.premium ? "text-[#e9c46a]" : undefined}
              />{" "}
              {card.label}
            </h3>
            <p className="mt-0.5 text-[14px] font-medium text-ink">
              {card.headline}
            </p>
          </div>
          <div className="shrink-0 text-right lg:flex lg:items-baseline lg:gap-1.5 lg:text-left">
            <div
              className={cx(
                "text-[17px] font-semibold tabular-nums",
                card.premium ? "text-[#f1d590]" : "text-ink",
              )}
            >
              {card.price}
            </div>
            <div className="text-[11.5px] text-muted">{card.per}</div>
          </div>
        </div>
        <p className="relative mt-1.5 text-[12.5px] leading-snug text-muted">
          {card.text}
        </p>

        {offer ? (
          <div className="relative mt-4 flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => move(offer, card.id)}
              className={cx(
                "flex min-h-12 w-full flex-col items-center justify-center rounded-2xl px-4 py-2 text-center shadow-[0_10px_28px_-12px_rgba(212,169,78,0.9)] transition hover:brightness-105 active:scale-[0.99]",
                GOLD,
              )}
            >
              <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold">
                <Plus size={14} weight="bold" />
                {card.id === "video"
                  ? "Add a video"
                  : `Add ${offerFx?.label ?? "an effect"}`}
                <span className="tabular-nums">· {rm(offerCost)}</span>
              </span>
              <span className="text-[12px] font-medium opacity-75">
                {card.id === "video" ? "behind" : "on"} {offer.label}
                {multi ? `, ${offer.page}` : ""}
              </span>
            </button>
            <button
              type="button"
              aria-expanded={adding === card.id}
              onClick={() => {
                setAdding(adding === card.id ? null : card.id);
                setMenu(null);
              }}
              className="text-[12.5px] text-muted underline-offset-2 hover:text-ink hover:underline"
            >
              or choose other sections
            </button>
          </div>
        ) : (
          <div className="relative mt-3 flex flex-wrap gap-1.5">
            {inCard.length ? null : (
              <span className="self-center text-[12.5px] text-muted">
                No sections yet.
              </span>
            )}
            {inCard.map((r) => {
              const cost = costOf(r);
              const removable = card.id !== "static";
              return (
                <span
                  key={r.sid}
                  className={cx(
                    "inline-flex min-h-8 items-center rounded-full border text-[12.5px] transition-colors",
                    chipTone(menu === r.sid),
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={menu === r.sid}
                    onClick={() => {
                      setMenu(menu === r.sid ? null : r.sid);
                      setPeek(null);
                      setAdding(null);
                      setAllFx(false);
                    }}
                    className={cx(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-full py-1 pl-3 text-left",
                      removable ? "pr-1.5" : "pr-3",
                    )}
                  >
                    <span>
                      {r.label}
                      {multi ? (
                        <span className="text-muted"> · {r.page}</span>
                      ) : null}
                      {r.look === "effect" && fxById(r.fx) ? (
                        <span className="text-muted">
                          {" "}
                          · {fxById(r.fx)!.label}
                        </span>
                      ) : r.look === "animation" ? (
                        <span className="text-muted">
                          {" "}
                          · {motionLabel(sectionMotion(r.block.props, brief))}
                        </span>
                      ) : r.look === "video" && r.block.props.videoFrom ? (
                        <span className="text-muted">
                          {" "}
                          ·{" "}
                          {
                            VIDEO_FROM.find(
                              (o) => o.v === r.block.props.videoFrom,
                            )?.short
                          }
                        </span>
                      ) : null}
                    </span>
                    {cost ? (
                      <span className="tabular-nums text-muted">
                        +{rm(cost)}
                      </span>
                    ) : null}
                    <CaretDown
                      size={11}
                      className={cx(
                        "text-muted",
                        menu === r.sid && "rotate-180",
                      )}
                    />
                  </button>
                  {removable ? (
                    <button
                      type="button"
                      onClick={() => remove(r, card.id)}
                      aria-label={`Remove ${r.label}${multi ? ` (${r.page})` : ""} from ${card.label}`}
                      title={`Remove from ${card.label}`}
                      className="mr-1 grid size-6 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-red-500/15 hover:text-red-500 focus-visible:bg-red-500/15 focus-visible:text-red-500"
                    >
                      <X size={12} weight="bold" />
                    </button>
                  ) : null}
                </span>
              );
            })}
            {others.length ? (
              <button
                type="button"
                aria-expanded={adding === card.id}
                onClick={() => {
                  setAdding(adding === card.id ? null : card.id);
                  setMenu(null);
                }}
                className={cx(
                  "inline-flex h-8 items-center gap-1 rounded-full border border-dashed px-3 text-[12.5px] transition-colors",
                  adding === card.id
                    ? "border-[var(--studio-brand)] font-medium text-ink"
                    : "border-line text-ink hover:border-ink/30",
                )}
              >
                <Plus size={12} weight="bold" /> Add
              </button>
            ) : null}
          </div>
        )}

        {open ? (
          <div className="relative mt-3 rounded-lg border border-line bg-panel p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-ink">
                {open.label}
                {multi ? (
                  <span className="font-normal text-muted"> · {open.page}</span>
                ) : null}
              </span>
              <button
                type="button"
                onClick={() => setMenu(null)}
                aria-label="Close"
                className="grid size-7 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
              >
                <X size={13} />
              </button>
            </div>
            {card.id === "effect" ? (
              <>
                <p className="mt-1 text-[12px] leading-snug text-muted">
                  {fx?.text ?? "Pick the effect for this section."}
                </p>
                <div
                  role="radiogroup"
                  aria-label={`Effect for ${open.label}`}
                  className="mt-2 flex flex-wrap gap-1.5"
                >
                  {picks.map((id) => {
                    const a = fxById(id)!;
                    return (
                      <FxChip
                        key={id}
                        on={open.fx === id}
                        label={a.label}
                        price={a.price}
                        onClick={() =>
                          applyPlan({ [open.sid]: { look: "effect", fx: id } })
                        }
                      />
                    );
                  })}
                  <button
                    type="button"
                    aria-expanded={allFx}
                    onClick={() => setAllFx(!allFx)}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-dashed border-line px-3 text-[12.5px] text-ink hover:border-ink/30"
                  >
                    {allFx
                      ? "Fewer effects"
                      : `All ${effectList.length} effects`}
                    <CaretDown
                      size={11}
                      className={cx(allFx && "rotate-180")}
                    />
                  </button>
                </div>
                {allFx ? (
                  <div className="mt-3 grid grid-cols-1 gap-y-3">
                    {FX_CATS.map((cat) => (
                      <div key={cat}>
                        <div className="mb-1.5 text-[11.5px] font-medium uppercase tracking-wide text-muted">
                          {FX_CAT_LABEL[cat]}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {effectList
                            .filter((a) => a.cat === cat)
                            .map((a) => (
                              <FxChip
                                key={a.id}
                                on={open.fx === a.id}
                                label={a.label}
                                price={a.price}
                                onClick={() =>
                                  applyPlan({
                                    [open.sid]: { look: "effect", fx: a.id },
                                  })
                                }
                              />
                            ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            ) : card.id === "animation" ? (
              <>
                <p className="mt-1 text-[12px] leading-snug text-muted">
                  How this section moves in.{" "}
                  <ByDevice
                    mouse="Point at one to see it above."
                    touch="Tap one to see it above."
                  />
                </p>
                <div
                  role="radiogroup"
                  aria-label={`Motion for ${open.label}`}
                  className="mt-2 flex flex-wrap gap-1.5"
                  onMouseLeave={() => setPeek(null)}
                >
                  {MOTION_PICKS.map((m) => (
                    <span key={m.value} onMouseEnter={() => setPeek(m.value)}>
                      <FxChip
                        on={ownMotion === m.value}
                        label={m.label}
                        noPrice
                        onClick={() =>
                          setSectionProps(open.sid, { motion: m.value })
                        }
                      />
                    </span>
                  ))}
                </div>
              </>
            ) : card.id === "video" ? (
              <>
                <p className="mt-1 text-[12px] leading-snug text-muted">
                  Where should the footage come from?
                </p>
                <div
                  role="radiogroup"
                  aria-label={`Video for ${open.label}`}
                  className="mt-2 flex flex-wrap gap-1.5"
                >
                  {VIDEO_FROM.map((o) => (
                    <FxChip
                      key={o.v}
                      on={open.block.props.videoFrom === o.v}
                      label={o.label}
                      price={null}
                      noPrice
                      onClick={() =>
                        setSectionProps(open.sid, { videoFrom: o.v })
                      }
                    />
                  ))}
                </div>
              </>
            ) : null}
            <div className="mt-2.5 text-[12px] text-muted">Move to</div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {CARDS.filter((c) => c.id !== card.id).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => move(open, c.id)}
                  className={chipCls(false)}
                >
                  <c.Icon size={13} /> {c.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {adding === card.id && others.length ? (
          <div className="relative mt-3 rounded-lg border border-line bg-panel p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-ink">
                Add to {card.label}
              </span>
              <button
                type="button"
                onClick={() => setAdding(null)}
                aria-label="Close"
                className="grid size-7 place-items-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
              >
                <X size={13} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {others.map((r) => (
                <button
                  key={r.sid}
                  type="button"
                  onClick={() => move(r, card.id)}
                  className={chipCls(false)}
                >
                  <Plus size={11} weight="bold" />
                  <span>
                    {r.label}
                    {multi ? (
                      <span className="text-muted"> · {r.page}</span>
                    ) : null}
                  </span>
                  <span className="text-muted">now {cardOf(r.look).label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {inCard.length && total ? (
          <div className="relative mt-auto pt-3 text-right text-[12.5px] font-semibold tabular-nums text-ink">
            +{rm(total)}
          </div>
        ) : null}
      </div>
    );

    return card.premium ? (
      <div
        key={card.id}
        role="group"
        aria-label={card.label}
        data-card={card.id}
        className={cx(
          "rounded-2xl bg-[linear-gradient(140deg,#f1d590,#6b5424_35%,#2a261d_65%,#c9a24a)] p-px shadow-[0_24px_60px_-28px_rgba(201,162,74,0.55)] transition-transform duration-300 sm:hover:-translate-y-0.5",
          SLIDE,
        )}
      >
        {body}
      </div>
    ) : (
      <div
        key={card.id}
        role="group"
        aria-label={card.label}
        data-card={card.id}
        className={cx("rounded-2xl border border-line bg-panel", SLIDE)}
      >
        {body}
      </div>
    );
  };

  return (
    <section className="mt-6">
      <h2 className="mb-2 text-[14px] font-semibold text-ink">Quick start</h2>
      <div
        role="radiogroup"
        aria-label="Quick start"
        className="grid grid-cols-3 gap-2"
      >
        {PRESETS.map((p) => {
          const on = matches(p.id);
          const cost = presetCost(p.id);
          const best = p.id === "standout";
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                applyPlan(presetPlan(p.id, rows));
                setMenu(null);
                setAdding(null);
                setAllFx(false);
              }}
              className={cx(
                "relative flex items-start gap-3 rounded-xl border bg-panel p-3 text-left transition-colors max-sm:flex-col max-sm:gap-1.5 max-sm:p-2.5",
                on
                  ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_7%,transparent)]"
                  : best
                    ? "border-[#d4a94e]/60 hover:border-[#d4a94e]"
                    : "border-line hover:border-ink/30",
              )}
            >
              {best ? (
                <span
                  className={cx(
                    "absolute -top-2.5 right-3 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] max-sm:right-1.5 max-sm:px-1.5 max-sm:text-[9px]",
                    GOLD,
                  )}
                >
                  Recommended
                </span>
              ) : null}
              <span
                className={cx(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
                  on ? "border-transparent" : "border-line",
                )}
                style={on ? brandBtn : undefined}
              >
                {on ? <Check size={11} weight="bold" /> : null}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-medium leading-snug text-ink max-sm:text-[13px]">
                  {p.label}
                </span>
                <span className="block text-[12.5px] text-muted">
                  <span className="max-sm:hidden">{p.note} · </span>
                  {cost ? `+${rm(cost)}` : "Free"}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[14px] font-semibold text-ink">
          Make it unforgettable
        </h2>
        <span className="text-[12.5px] text-muted">
          <ByDevice
            mouse="Click a section in any card to move it."
            touch="Tap a section in any card to move it."
          />
        </span>
      </div>
      {/* Phones: the four cards sit side by side and swipe; these tabs jump to one and show how many sections it has. */}
      <div
        role="tablist"
        aria-label="Looks"
        className="mt-3 grid grid-cols-4 gap-1.5 sm:hidden"
      >
        {CARDS.map((c, i) => {
          const n = count(c.id);
          const on = slide === i;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => goTo(i)}
              className={cx(
                "flex flex-col items-center gap-0.5 rounded-xl border px-1 py-1.5 text-[11.5px] transition-colors",
                on
                  ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
                  : "border-line bg-panel text-muted",
              )}
            >
              <c.Icon
                size={15}
                className={c.premium ? "text-[#c9a24a]" : undefined}
              />
              <span className="leading-none">
                {c.id === "effect" ? "Effect" : c.label}
              </span>
              <span className="tabular-nums leading-none text-muted">{n}</span>
            </button>
          );
        })}
      </div>
      <div
        ref={scroller}
        onScroll={onSlide}
        className="swipe-row relative mt-3 max-sm:-mx-5 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:items-start max-sm:gap-3 max-sm:overflow-x-auto max-sm:overflow-y-hidden max-sm:scroll-px-5 max-sm:px-5 max-sm:pb-3 sm:grid sm:grid-cols-2 sm:items-start sm:gap-4 lg:grid-cols-4 lg:gap-4"
      >
        {CARDS.filter((c) => c.premium).map(renderCard)}
        <h2 className="mt-4 text-[14px] font-semibold text-ink max-sm:hidden sm:col-span-2 lg:hidden">
          Included in your package
        </h2>
        {CARDS.filter((c) => !c.premium).map(renderCard)}
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-[12.5px] text-muted">
        <span>
          {[
            `${Math.min(count("animation"), FREE_ANIMATED_SECTIONS)} of ${FREE_ANIMATED_SECTIONS} free motion used`,
            count("video")
              ? `${count("video")} video${count("video") > 1 ? "s" : ""}`
              : "",
            count("effect")
              ? `${count("effect")} effect${count("effect") > 1 ? "s" : ""}`
              : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <span className="text-[15px] font-semibold tabular-nums text-ink">
          {extra ? `+${rm(extra)}` : "No extra cost"}
        </span>
      </div>
    </section>
  );
}

const FX_CATS: FxCategory[] = [
  "Text",
  "Scroll",
  "Drawing",
  "3D",
  "Interactive",
  "Showpiece",
];
const FX_CAT_LABEL: Record<FxCategory, string> = {
  Text: "Text",
  Scroll: "Scroll",
  Drawing: "Lines and shapes",
  "3D": "3D",
  Interactive: "Mouse and touch",
  Showpiece: "Showpiece",
};

function FxChip({
  on,
  label,
  price,
  noPrice = false,
  onClick,
}: {
  on: boolean;
  label: string;
  price?: number | null;
  /** A choice that does not change the price: no price shown. */
  noPrice?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cx(
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] transition-colors",
        on
          ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
          : "border-line bg-panel text-ink hover:border-ink/30",
      )}
    >
      {on ? <Check size={12} weight="bold" /> : null}
      {label}
      {noPrice ? null : (
        <span className="tabular-nums text-muted">
          {price != null ? `+${rm(price)}` : "Quoted"}
        </span>
      )}
    </button>
  );
}
