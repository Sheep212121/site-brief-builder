"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Data } from "@puckeditor/core";
import {
  ArrowRight,
  CaretDown,
  Check,
  Columns,
  Eye,
  FilePlus,
  Plus,
  X,
} from "@phosphor-icons/react";
import { defaultBrief, motions, type Brief } from "@/lib/brief";
import { addons, packages, quote, rm } from "@/lib/pricing";
import {
  applyDesign,
  designsFor,
  pagesIn,
  suggestedSections,
  suggestedStructure,
} from "@/lib/designs";
import {
  buildSite,
  contentCount,
  structureFromPages,
  syncSite,
  fixedSections,
  sectionLimits,
  structureProblems,
  siteSize,
  sectionChoices,
  sectionName,
  structureFields,
  structureOf,
  structurePages,
  styledTemplate,
  type PageKind,
  type Structure,
} from "@/lib/structure";
import { config } from "@/lib/puck-config";
import type { SitePage } from "@/lib/store";
import { sectionMeta } from "@/lib/sections-meta";
import { Thumb } from "@/components/editor/fields";
import { starterTemplates, type SiteTemplate } from "@/lib/templates";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { applyPreset } from "./AnimationShowcase";
import { FeatureList } from "./FeaturesStep";
import { inputCls, RadioMark } from "./form";
import { PageFrame } from "./PageFrame";
import { ByDevice, PreviewDialog, StepTitle, thumb } from "./StartStep";

const brandBtn = {
  background: "var(--studio-brand)",
  color: "var(--studio-brand-ink)",
};

/** The price of a structure before any style is picked: style never changes the price. */
export function priceOf(brief: Brief, st: Structure) {
  return quote(
    { ...brief, packageChosen: false, ...structureFields(st) },
    buildSite(st),
  );
}

const onCls =
  "border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))]";
const offCls = "border-line bg-panel hover:border-ink/30";

function Tick({ on }: { on: boolean }) {
  return (
    <span
      className={cx(
        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border",
        on
          ? "border-[var(--studio-brand)] bg-[var(--studio-brand)] text-[var(--studio-brand-ink)]"
          : "border-[color-mix(in_srgb,var(--app-text)_35%,transparent)] bg-panel",
      )}
    >
      {on ? <Check size={13} weight="bold" /> : null}
    </span>
  );
}

/** One section drawn in the client's current look, shown while the pointer rests on its card. */
function SectionPreview({ type, brief }: { type: string; brief: Brief }) {
  const page: SitePage = useMemo(() => {
    const base = (config.components[type as keyof typeof config.components]
      ?.defaultProps ?? {}) as Record<string, unknown>;
    return {
      id: `pv-${type}`,
      name: "Preview",
      data: {
        root: { props: {} },
        content: [{ type, props: { ...base, id: `pv-${type}` } }],
      } as Data,
    };
  }, [type]);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 w-[460px] max-w-[85vw] overflow-hidden rounded-lg border border-line bg-white shadow-[0_24px_50px_-20px_rgba(21,24,29,0.25)]"
    >
      <div className="max-h-[300px] overflow-hidden">
        <PageFrame page={page} width={1280} brief={brief} />
      </div>
    </div>
  );
}

/** extra: an unticked, unsuggested section, folded away until the client asks for more. */
function SectionCard({
  type,
  label,
  hint,
  on,
  fixed,
  full,
  suggested,
  extra,
  brief,
  onToggle,
}: {
  type: string;
  label: string;
  hint: string;
  on: boolean;
  fixed: boolean;
  full: boolean;
  suggested: boolean;
  extra: boolean;
  brief: Brief;
  onToggle: () => void;
}) {
  const [peek, setPeek] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const rects = sectionMeta[type]?.variants[0]?.thumb;
  return (
    <li
      // The always-included ones are one line above the list, and the extras wait behind "Show more".
      className={cx("relative flex", (fixed || extra) && "hidden")}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        timer.current = setTimeout(() => setPeek(true), 350);
      }}
      onPointerLeave={() => {
        if (timer.current) clearTimeout(timer.current);
        setPeek(false);
      }}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={on}
        disabled={fixed || (full && !on)}
        title={
          full && !on ? "This page is full. Untick a section first." : undefined
        }
        onClick={onToggle}
        className={cx(
          "flex h-full w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors disabled:cursor-default max-sm:items-center max-sm:p-3",
          on ? onCls : offCls,
          full && !on && !fixed && "opacity-45",
        )}
      >
        <Tick on={on} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="text-[13.5px] font-medium text-ink">{label}</span>
            {fixed ? (
              <span className="text-[12px] text-muted">Always included</span>
            ) : suggested ? (
              <span className="text-[12px] text-accent">Suggested</span>
            ) : null}
          </span>
          <span className="mt-0.5 block text-[12px] leading-snug text-muted max-sm:line-clamp-1">
            {hint}
          </span>
        </span>
        {rects ? (
          <span className="w-20 shrink-0 max-sm:w-14">
            <Thumb rects={rects} className="ring-1 ring-line" />
          </span>
        ) : null}
      </button>
      {peek ? <SectionPreview type={type} brief={brief} /> : null}
    </li>
  );
}

/** A box for what our lists do not have. */
function OthersCard({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block sm:col-span-2">
      <span className="block text-[13.5px] font-medium text-ink">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        placeholder={placeholder}
        className={cx(
          inputCls,
          "mt-1.5 h-auto resize-y py-2.5 placeholder:text-muted",
        )}
      />
    </label>
  );
}

// ---------------------------------------------------------------------------------------------
// Step 1: structure

/**
 * Builds or updates the client's pages from the structure picked on "Your pages". The first time, the site gets the
 * design we suggest for their business; after that the client's own content and look are kept.
 */
export function applyStructure() {
  const { brief, pages, setSite, applyTemplate, setStep } =
    useBuilder.getState();
  const st = structureOf(brief);
  if (!pages.length) {
    const step = useBuilder.getState().step;
    applyTemplate(
      styledTemplate(
        {
          ...plainStyle,
          brief: {
            ...brief,
            palette: brief.palette || "olive-grove",
            fonts: brief.fonts || "modern",
            visualStyle: brief.visualStyle || "corporate",
          } as Brief,
        },
        st,
      ),
      { keepIdentity: true },
    );
    applyDesign(designsFor(brief.businessType)[0], false);
    setStep(step);
    return;
  }
  const next = syncSite(st, pages);
  if (JSON.stringify(next) === JSON.stringify(pages)) return;
  // Sections added now get the design and the animation the rest of the site has.
  const look = brief.chose?.look;
  setSite(look ? pagesIn(look, next, brief) : next);
  if (brief.chose?.motion) applyPreset(brief.chose.motion);
}

export function StructureStep() {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const st = structureOf(brief);
  const { landing, kinds } = st;
  /** The page whose sections are open. All start closed: the suggestions are ticked already. */
  const [openPage, setOpenPage] = useState<PageKind | null>(null);
  const [showFeatures, setShowFeatures] = useState(false);
  /** Pages whose full section list is open. */
  const [showAll, setShowAll] = useState<Partial<Record<PageKind, boolean>>>(
    {},
  );

  // Sections added or removed in Customize show up here as ticks.
  useEffect(() => {
    const s = useBuilder.getState();
    if (s.pages.length)
      s.setBrief(structureFields(structureFromPages(s.pages, s.brief)));
  }, []);

  const save = (next: Structure) => setBrief(structureFields(next));
  /** A page added for the first time starts with the sections we suggest for it. */
  const setPages = (next: PageKind[]) => {
    const sections = { ...st.sections };
    for (const k of next)
      if (k !== "home" && !sections[k]?.length)
        sections[k] = structurePages.find((p) => p.key === k)?.suggest ?? [];
    save({
      ...st,
      sections,
      kinds: structurePages
        .map((p) => p.key)
        .filter((k): k is PageKind => k !== "home" && next.includes(k)),
    });
  };
  const togglePage = (k: PageKind) => {
    const adding = !kinds.includes(k);
    setPages(adding ? [...kinds, k] : kinds.filter((x) => x !== k));
    if (!adding && openPage === k) setOpenPage(null);
  };
  const toggleSection = (k: PageKind, t: string) => {
    const cur = st.sections[k] ?? [];
    // Unticking keeps the card in sight, so a slip is easy to undo.
    if (cur.includes(t)) setShowAll((s) => ({ ...s, [k]: true }));
    save({
      ...st,
      sections: {
        ...st.sections,
        [k]: cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t],
      },
    });
  };
  const notes = brief.otherNotes ?? {};
  const setNote = (key: string, v: string) =>
    setBrief({ otherNotes: { ...notes, [key]: v } });

  const problems = structureProblems(st);
  const size = siteSize(st);
  const overSize =
    size.pages > size.max.pages || size.sections > size.max.sections;
  const limitText = (k: PageKind) => {
    const { min, max } = sectionLimits(k, landing);
    return `${contentCount(st, k)} of ${max} sections${min > 1 ? `, at least ${min}` : ""}`;
  };
  const picked = addons.filter(
    (a) => (brief.addons ?? []).includes(a.id) && a.group !== "Special effects",
  );
  const pickedCost = picked.reduce((n, a) => n + (a.price ?? 0), 0);
  /** The sections of a page in words, in the order they appear. */
  const sectionList = (k: PageKind) =>
    sectionChoices
      .filter(
        (c) =>
          c.type !== "Navbar" &&
          c.type !== "Footer" &&
          (fixedSections(k).includes(c.type) ||
            st.sections[k]?.includes(c.type)),
      )
      .map((c) => sectionName(c.type, k === "home"))
      .join(", ");

  const sectionGrid = (k: PageKind, suggest: string[]) => {
    const fixed = fixedSections(k);
    const picked = st.sections[k] ?? [];
    const full = contentCount(st, k) >= sectionLimits(k, landing).max;
    const more = sectionChoices.filter(
      (c) =>
        !fixed.includes(c.type) &&
        !picked.includes(c.type) &&
        !suggest.includes(c.type),
    );
    const folded = !showAll[k] && more.length > 0;
    const fixedNames = fixed.map(
      (t) => sectionChoices.find((c) => c.type === t)?.label ?? t,
    );
    const always = fixedNames.length ? (
      <li key="always" className="text-[12.5px] text-muted sm:col-span-2">
        Always included: {fixedNames.join(", ")}
      </li>
    ) : null;
    const showMore = folded ? (
      <li key="more" className="sm:col-span-2">
        <button
          type="button"
          onClick={() => setShowAll({ ...showAll, [k]: true })}
          className="inline-flex h-10 items-center gap-1.5 text-[13px] font-medium text-accent underline-offset-2 hover:underline"
        >
          <Plus size={13} weight="bold" /> Show {more.length} more sections
        </button>
      </li>
    ) : null;
    const cards = sectionChoices.map((c) => {
      const isFixed = fixed.includes(c.type);
      return (
        <SectionCard
          key={c.type}
          type={c.type}
          label={c.type === "Hero" && k !== "home" ? "Page banner" : c.label}
          hint={
            c.type === "Hero" && k !== "home"
              ? "The page name at the top, with one short line. Ticked for you; untick it if this page doesn't need one."
              : c.hint
          }
          on={isFixed || picked.includes(c.type)}
          fixed={isFixed}
          full={full}
          suggested={suggest.includes(c.type)}
          extra={folded && more.includes(c)}
          brief={brief}
          onToggle={() => toggleSection(k, c.type)}
        />
      );
    });
    return [always, ...cards, showMore];
  };

  const kindCard = (
    on: boolean,
    title: string,
    text: string,
    pick: () => void,
  ) => (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={pick}
      className={cx(
        "flex h-full w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors",
        on ? onCls : offCls,
      )}
    >
      <RadioMark on={on} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-ink">
          {title}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
          {text}
        </span>
      </span>
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepTitle
          n={2}
          of={4}
          title="Your pages"
          text="We ticked what most businesses like yours need. Change anything, or carry on."
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <h3 className="text-[14px] font-semibold text-ink">
            One page or several?
          </h3>
          <div
            role="radiogroup"
            aria-label="Kind of website"
            className="mt-2 grid gap-2 sm:grid-cols-2"
          >
            {kindCard(
              landing,
              `One page, from ${rm(packages.landing.price ?? 0)}`,
              "Visitors scroll down through everything. Good for one offer or a small business.",
              () =>
                save({
                  ...st,
                  landing: true,
                  sections: {
                    home: brief.landingSections?.length
                      ? brief.landingSections
                      : suggestedSections(brief.businessType),
                  },
                }),
            )}
            {kindCard(
              !landing,
              `Several pages, up to ${packages.business.pages} for ${rm(packages.business.price ?? 0)}`,
              "A Home page plus pages such as About, Services and Contact in the menu.",
              () => {
                const kept = structureOf({ ...brief, siteKind: "basic" });
                save(
                  kept.sections.home?.length
                    ? kept
                    : suggestedStructure(brief.businessType, false),
                );
              },
            )}
          </div>

          {landing ? (
            <>
              <h3 className="mt-7 text-[14px] font-semibold text-ink">
                What goes on your page?
              </h3>
              <p className="mt-0.5 text-[12.5px] text-muted">
                Shown top to bottom.{" "}
                <ByDevice
                  mouse="Rest your mouse on a section to see what it looks like."
                  touch="The small picture shows its shape."
                />
              </p>
              <p className="mt-1 text-[12.5px] font-medium text-ink">
                {limitText("home")}{" "}
                <span className="font-normal text-muted">
                  (the menu bar and footer are not counted)
                </span>
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {sectionGrid("home", suggestedSections(brief.businessType))}
              </ul>
              <div className="mt-3">
                <OthersCard
                  label="Anything else on this page? (optional)"
                  placeholder="For example a booking calendar, a menu or a promotion."
                  value={notes.home ?? ""}
                  onChange={(v) => setNote("home", v)}
                />
              </div>
            </>
          ) : (
            <>
              <h3 className="mt-7 text-[14px] font-semibold text-ink">
                Your pages, in menu order
              </h3>
              <ul className="mt-2 divide-y divide-line rounded-lg border border-line bg-panel">
                {structurePages
                  .filter((p) => p.key === "home" || kinds.includes(p.key))
                  .map((p) => {
                    const home = p.key === "home";
                    const open = openPage === p.key;
                    return (
                      <li key={p.key}>
                        <div className="flex items-start gap-3 p-3.5">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked
                            aria-label={
                              home
                                ? "Home is always included"
                                : `Remove ${p.label}`
                            }
                            disabled={home}
                            onClick={() => togglePage(p.key)}
                            className="mt-0.5 shrink-0 disabled:cursor-default"
                          >
                            <Tick on />
                          </button>
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => setOpenPage(open ? null : p.key)}
                            className="flex min-w-0 flex-1 items-start gap-3 text-left"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block text-[14px] font-medium text-ink">
                                {p.label}
                              </span>
                              <span className="mt-0.5 block text-[12px] leading-snug text-muted">
                                {sectionList(p.key) || "No sections yet"}
                              </span>
                              {open || problems.length ? (
                                <span className="mt-1 block text-[12px] font-medium text-ink">
                                  {limitText(p.key)}
                                  {notes[p.key]?.trim() ? (
                                    <span className="font-normal text-muted">
                                      , plus your notes
                                    </span>
                                  ) : null}
                                </span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-accent">
                              {open ? "Close" : "Change"}
                              <CaretDown
                                size={13}
                                className={cx(
                                  "transition-transform",
                                  open && "rotate-180",
                                )}
                              />
                            </span>
                          </button>
                        </div>
                        {open ? (
                          <div className="px-3.5 pb-4">
                            <ul className="grid gap-2 sm:grid-cols-2">
                              {sectionGrid(p.key, p.suggest)}
                            </ul>
                            <div className="mt-3">
                              <OthersCard
                                label={`Anything else on ${p.label}? (optional)`}
                                placeholder="Tell us in your own words."
                                value={notes[p.key] ?? ""}
                                onChange={(v) => setNote(p.key, v)}
                              />
                            </div>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
              </ul>
              <div className="mt-5">
                <h3 className="text-[14px] font-semibold text-ink">
                  Add a page
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {structurePages
                    .filter((p) => p.key !== "home" && !kinds.includes(p.key))
                    .map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        title={p.hint}
                        onClick={() => togglePage(p.key)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-panel px-3 text-[13px] text-ink transition-colors hover:border-ink/30"
                      >
                        <Plus size={12} weight="bold" /> {p.label}
                      </button>
                    ))}
                </div>
              </div>
              <div className="mt-5">
                <OthersCard
                  label="A page that is not in the list? (optional)"
                  placeholder="For example Menu, Booking or Locations."
                  value={notes.pages ?? ""}
                  onChange={(v) => setNote("pages", v)}
                />
              </div>
            </>
          )}

          <section className="mt-7 rounded-lg border border-line bg-panel">
            <button
              type="button"
              aria-expanded={showFeatures}
              onClick={() => setShowFeatures(!showFeatures)}
              className="flex w-full items-center gap-3 p-4 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-ink">
                  Extra features (optional)
                </span>
                <span className="mt-0.5 block text-[12.5px] text-muted">
                  {picked.length
                    ? picked.map((a) => a.label).join(", ")
                    : "WhatsApp button, online booking, online shop, second language and more."}
                </span>
              </span>
              {pickedCost ? (
                <span className="shrink-0 text-[13px] font-semibold tabular-nums text-ink">
                  +{rm(pickedCost)}
                </span>
              ) : null}
              <CaretDown
                size={14}
                className={cx(
                  "shrink-0 text-muted transition-transform",
                  showFeatures && "rotate-180",
                )}
              />
            </button>
            {showFeatures ? (
              <div className="border-t border-line px-4 pb-4">
                <FeatureList />
              </div>
            ) : null}
          </section>
        </div>

        <aside
          aria-label="Your site so far"
          className="flex flex-col gap-3 lg:sticky lg:top-20 lg:self-start"
        >
          <div className="rounded-lg border border-line bg-panel p-5">
            <h3 className="text-[14px] font-semibold text-ink">
              Your site so far
            </h3>
            <div className="mt-3 flex flex-col gap-2">
              {(landing
                ? [["Content sections", size.sections, size.max.sections]]
                : [
                    ["Pages", size.pages, size.max.pages],
                    ["Content sections", size.sections, size.max.sections],
                  ]
              ).map(([label, n, max]) => (
                <div
                  key={label as string}
                  className="flex items-baseline justify-between gap-3 text-[14px]"
                >
                  <span className="text-muted">{label}</span>
                  <span
                    className={cx(
                      "tabular-nums",
                      (n as number) > (max as number)
                        ? "font-semibold text-amber-800"
                        : "text-ink",
                    )}
                  >
                    <b className="text-[18px] font-semibold">{n}</b> of {max}
                  </span>
                </div>
              ))}
              <p className="mt-1 text-[12.5px] leading-snug text-muted">
                {overSize
                  ? landing
                    ? "More than 6 sections: switch to a website with pages, or we quote it separately."
                    : "Bigger than our largest standard site. You can go on; we quote it separately."
                  : "The menu bar and footer come with every page and are not counted."}
              </p>
            </div>
          </div>
          {problems.length ? (
            <ul
              role="alert"
              className="flex flex-col gap-1 rounded-lg border border-amber-700/40 bg-amber-50 px-3.5 py-2.5 text-[12.5px] text-ink"
            >
              {problems.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Step 2: style. Every template is drawn with the client's own pages; only the look differs.

const plainStyle: SiteTemplate = {
  id: "plain",
  name: "Plain",
  category: "business",
  summary: "A clean, simple look to build on yourself.",
  brief: defaultBrief,
  pages: [],
};

export function StyleStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const applyTemplate = useBuilder((s) => s.applyTemplate);
  const st = structureOf(brief);
  const [preview, setPreview] = useState<SiteTemplate | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);

  const { siteKind, sitePages, landingSections: ls, pageSections: ps } = brief;
  const styled = useMemo(() => {
    const now = structureOf({
      siteKind,
      sitePages,
      landingSections: ls,
      pageSections: ps,
    });
    return starterTemplates.map((t) => styledTemplate(t, now));
  }, [siteKind, sitePages, ls, ps]);
  const q = priceOf(brief, st);

  const applyStyle = (tpl: SiteTemplate) => {
    if (
      pages.length &&
      !confirm(
        `Use the "${tpl.name}" style? Your current pages are rebuilt with the pages you picked. A copy is kept in History.`,
      )
    )
      return;
    applyTemplate(tpl, {
      keepIdentity: !!brief.siteName.trim() || !!brief.logo,
    });
    window.scrollTo({ top: 0 });
  };
  const plain = () =>
    applyStyle(
      styledTemplate(
        {
          ...plainStyle,
          brief: {
            ...brief,
            palette: "olive-grove",
            fonts: "modern",
            visualStyle: "corporate",
          } as Brief,
        },
        st,
      ),
    );

  const togglePick = (id: string) =>
    setPicked((p) =>
      p.includes(id)
        ? p.filter((x) => x !== id)
        : p.length >= 3
          ? p
          : [...p, id],
    );
  const compared = styled.filter((t) => picked.includes(t.id));

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepTitle
          n={2}
          title="Pick a style"
          text={`Every style below is drawn with ${st.landing ? "your landing page" : `your ${q.pages} page${q.pages > 1 ? "s" : ""}`}. Only the look changes, so the price stays ${rm(q.total)}. Tick up to 3 to compare them side by side.`}
        />
        <div className="flex gap-2">
          <Btn variant="ghost" size="sm" onClick={onBack}>
            {st.landing ? "Change sections" : "Change pages"}
          </Btn>
          {pages.length ? (
            <Btn variant="ghost" size="sm" onClick={onNext}>
              Keep my current site <ArrowRight size={14} />
            </Btn>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button
          type="button"
          onClick={plain}
          className="flex min-h-[300px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line bg-canvas/40 p-6 text-center transition-colors hover:border-ink/40"
        >
          <FilePlus size={28} className="text-muted" />
          <span className="text-[14px] font-semibold text-ink">
            Plain style
          </span>
          <span className="text-[12.5px] text-muted">
            Your pages in a clean, simple look to build on yourself.
          </span>
        </button>

        {styled.map((tpl) => {
          const t = thumb(tpl);
          const on = picked.includes(tpl.id);
          return (
            <article
              key={tpl.id}
              className={cx(
                "flex flex-col overflow-hidden rounded-lg border bg-panel transition-shadow hover:shadow-md",
                on ? "border-[var(--studio-brand)]" : "border-line",
              )}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-white">
                <div aria-hidden inert className="pointer-events-none">
                  {t ? (
                    <PageFrame
                      page={t}
                      width={1280}
                      brief={tpl.brief}
                      animated
                    />
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setPreview(tpl)}
                  aria-label={`Preview ${tpl.name}`}
                  className="absolute inset-0"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="text-[14px] font-semibold text-ink">
                  {tpl.name}
                </h3>
                <p className="line-clamp-2 text-[12.5px] text-muted">
                  {tpl.summary}
                </p>
                {tpl.brief.suggestedMotion ? (
                  <div className="text-[12px] text-muted">
                    Designed with{" "}
                    <span className="font-medium text-ink">
                      {
                        motions.find(
                          (m) => m.value === tpl.brief.suggestedMotion,
                        )?.label
                      }
                    </span>{" "}
                    animation
                  </div>
                ) : null}
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3">
                  <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] text-muted">
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={!on && picked.length >= 3}
                      onChange={() => togglePick(tpl.id)}
                    />
                    Compare
                  </label>
                  <div className="flex shrink-0 gap-1.5">
                    <Btn
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreview(tpl)}
                      aria-label={`Preview ${tpl.name}`}
                    >
                      <Eye size={14} />
                    </Btn>
                    <Btn
                      size="sm"
                      onClick={() => applyStyle(tpl)}
                      style={brandBtn}
                    >
                      Use this style
                    </Btn>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {picked.length ? (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto flex w-fit items-center gap-3 rounded-full border border-line bg-panel py-2 pl-4 pr-2 shadow-[0_18px_40px_-16px_rgba(21,24,29,0.25)]">
          <span className="text-[13px] text-ink">
            {picked.length} of 3 picked
            {picked.length < 2 ? ", pick one more to compare" : ""}
          </span>
          <Btn
            size="sm"
            style={brandBtn}
            disabled={picked.length < 2}
            onClick={() => setComparing(true)}
          >
            <Columns size={14} /> Compare
          </Btn>
          <button
            type="button"
            aria-label="Clear the picks"
            onClick={() => setPicked([])}
            className="grid size-8 place-items-center rounded-full text-muted hover:text-ink"
          >
            <X size={14} />
          </button>
        </div>
      ) : null}

      {preview ? (
        <PreviewDialog
          tpl={preview}
          onClose={() => setPreview(null)}
          onUse={() => applyStyle(preview)}
        />
      ) : null}
      {comparing ? (
        <CompareStyles
          styles={compared}
          onClose={() => setComparing(false)}
          onUse={applyStyle}
        />
      ) : null}
    </div>
  );
}

/** Two or three styles side by side, drawn with the same pages, so only the look differs. */
function CompareStyles({
  styles,
  onClose,
  onUse,
}: {
  styles: SiteTemplate[];
  onClose: () => void;
  onUse: (t: SiteTemplate) => void;
}) {
  const names = styles[0]?.pages.map((p) => p.name) ?? [];
  const [pageName, setPageName] = useState(names[0]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare styles"
      className="fixed inset-0 z-50 flex flex-col bg-ink/50 p-3 md:p-6"
      onClick={onClose}
    >
      <div
        className="mx-auto flex h-full w-full max-w-[1500px] flex-col overflow-hidden rounded-lg bg-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
          <div className="text-[15px] font-semibold text-ink">
            Compare styles
          </div>
          {names.length > 1 ? (
            <div className="flex flex-wrap gap-1">
              {names.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPageName(n)}
                  className={cx(
                    "h-8 rounded-full px-3 text-[12px]",
                    n === pageName
                      ? "bg-canvas font-medium text-ink ring-1 ring-line"
                      : "text-muted hover:text-ink",
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="ml-auto grid size-9 place-items-center rounded-lg text-muted hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>
        <div
          className={cx(
            "grid min-h-0 flex-1 gap-3 overflow-hidden bg-canvas p-3",
            styles.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2",
          )}
        >
          {styles.map((t) => {
            const page = t.pages.find((p) => p.name === pageName) ?? t.pages[0];
            return (
              <div
                key={t.id}
                className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-line bg-panel"
              >
                <div className="flex items-center gap-2 border-b border-line px-3 py-2">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">
                    {t.name}
                  </span>
                  <Btn size="sm" style={brandBtn} onClick={() => onUse(t)}>
                    Use this
                  </Btn>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto bg-white">
                  {page ? (
                    <PageFrame
                      key={`${t.id}-${page.id}`}
                      page={{ ...page, data: page.data as Data }}
                      width={1280}
                      brief={t.brief}
                      animated
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
