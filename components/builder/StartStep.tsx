"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, CaretDown, Check, Eye, FilePlus, X } from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import { motions } from "@/lib/brief";
import { ANIMATION_PRICING, animationPrices, COMMENCEMENT_NOTE, definitions, extras, FREE_SECTIONS, packageOf, packagePatch, packages, quote, rm, type Package } from "@/lib/pricing";
import { starterTemplates, type SiteTemplate } from "@/lib/templates";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { PageFrame } from "./PageFrame";

const brandBtn = { background: "var(--studio-brand)", color: "var(--studio-brand-ink)" };

/**
 * The template as the client gets it: every page, animation off (it is chosen in the Animation step),
 * and no package yet: the price page picks the best-value one.
 */
function forUse(tpl: SiteTemplate): SiteTemplate {
  const pages = tpl.pages.map((p) => ({
    ...p,
    data: {
      ...p.data,
      content: ((p.data.content ?? []) as { type: string; props: Record<string, unknown> }[]).map((b) => ({ ...b, props: { ...b.props, motion: "site" } })),
    } as Data,
  }));
  // Animation is charged, so a template starts still; its designed animation is kept as a suggestion.
  const suggested = tpl.brief.motion && tpl.brief.motion !== "none" ? tpl.brief.motion : undefined;
  return { ...tpl, brief: { ...tpl.brief, packageChosen: false, motion: "none", suggestedMotion: suggested }, pages };
}

/** "Pop", the label of an animation. */
const motionLabel = (id: string) => motions.find((m) => m.value === id)?.label ?? id;
/** What the template's suggested animation would add to its price. */
const suggestedCost = (tpl: SiteTemplate) =>
  tpl.brief.suggestedMotion ? quote({ ...tpl.brief, motion: tpl.brief.suggestedMotion }, tpl.pages).animationsTotal : 0;

export function thumb(tpl: SiteTemplate) {
  const first = tpl.pages[0];
  if (!first) return null;
  return { ...first, data: { ...first.data, content: (first.data.content ?? []).slice(0, 2) } as Data };
}

/** Wording that depends on the device: "rest your mouse" on a computer, "tap" on a phone or tablet. */
export function ByDevice({ mouse, touch }: { mouse: ReactNode; touch: ReactNode }) {
  return (
    <>
      <span className="[@media(hover:none)]:hidden">{mouse}</span>
      <span className="hidden [@media(hover:none)]:inline">{touch}</span>
    </>
  );
}

/** The heading of a step. `n` and `of` are read out only: the step names in the header show where the client is. */
export function StepTitle({ n, of = 6, title, text }: { n: number; of?: number; title: string; text: ReactNode }) {
  return (
    <div>
      <p className="sr-only">Step {n} of {of}</p>
      <h1 className="text-[28px] font-semibold tracking-tight text-ink md:text-[32px]">{title}</h1>
      <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{text}</p>
    </div>
  );
}

/** Package details as rows, the same items as the price list. */
export function packageRows(p: Package) {
  return [
    ["Price", p.price === null ? "To confirm" : rm(p.price)],
    ["Timeline", `${p.timeline} from the official commencement date`],
    ["Pages", p.pages === 1 ? "1 landing page" : `Up to ${p.pages} standard pages`],
    ["Content sections", `Up to ${p.sections} standard content sections`],
    ["Development platform", p.platform],
    ["Design level", p.design],
    ["Revision rounds", p.revisions],
    ["Technical defect warranty", p.warranty],
  ] as const;
}

// ---------------------------------------------------------------------------------------------
// Step 1: package

const cardHighlights = (p: Package) => [
  p.pages === 1 ? "1 custom landing page" : `Up to ${p.pages} standard pages`,
  `Up to ${p.sections} content sections · free navbar & footer`,
  `${p.timeline} delivery`,
  `${p.platform} · ${p.revisions.toLowerCase()}`,
];

export function PackageStep({ onNext }: { onNext: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const pkg = packageOf(brief).id;
  const paidMotions = ANIMATION_PRICING ? motions.filter((m) => (animationPrices[m.value] ?? 0) > 0) : [];

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepTitle n={1} title="Choose your package" text="Every package includes a navbar and footer for free. Start with a package, or jump straight to previewing templates." />
        <Btn variant="ghost" size="sm" onClick={onNext} className="shrink-0">
          Preview templates first <ArrowRight size={14} weight="bold" />
        </Btn>
      </div>

      <div role="radiogroup" aria-label="Package" className="mt-7 grid gap-4 lg:grid-cols-3">
        {Object.values(packages).map((p) => {
          const on = pkg === p.id;
          const popular = p.id === "business";
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setBrief(packagePatch(p.id))}
              className={cx("relative flex flex-col rounded-2xl border bg-panel p-5 text-left transition-[border-color,box-shadow]", on ? "border-[var(--studio-brand)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--studio-brand)_18%,transparent)]" : "border-line hover:border-ink/30")}
            >
              {on ? (
                <span className="absolute right-4 top-4 grid size-6 place-items-center rounded-full" style={brandBtn}>
                  <Check size={13} weight="bold" />
                </span>
              ) : null}
              <div className="flex items-center gap-2 pr-8">
                <span className="text-[15px] font-semibold text-ink">{p.label}</span>
                {popular ? (
                  <span className="rounded-full bg-[color-mix(in_srgb,var(--studio-brand)_14%,transparent)] px-2 py-0.5 text-[11px] font-semibold text-[var(--studio-brand)]">
                    Most popular
                  </span>
                ) : null}
              </div>
              <div className="mt-1.5 text-[28px] font-semibold tabular-nums tracking-tight text-ink">{p.price === null ? "To confirm" : rm(p.price)}</div>
              <ul className="mt-4 flex flex-col gap-2 border-t border-line/70 pt-4 text-[13px] text-ink">
                {cardHighlights(p).map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <Check size={14} weight="bold" className="mt-0.5 shrink-0 text-[var(--studio-brand)]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <details className="group mt-6 rounded-2xl border border-line bg-canvas/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-3.5 text-[13.5px] font-medium text-ink [&::-webkit-details-marker]:hidden">
          <span>Compare full package details, extra costs &amp; terms</span>
          <CaretDown size={15} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="space-y-5 border-t border-line px-5 pb-5 pt-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {Object.values(packages).map((p) => (
              <div key={p.id} className="rounded-xl border border-line bg-panel p-4">
                <div className="text-[13.5px] font-semibold text-ink">{p.label}</div>
                <dl className="mt-2 flex flex-col text-[12px]">
                  {packageRows(p).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[108px_1fr] gap-2 border-t border-line/70 py-1.5">
                      <dt className="text-muted">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="text-[12.5px] italic text-muted">* {COMMENCEMENT_NOTE}</p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-line bg-panel p-4">
              <h2 className="text-[14px] font-semibold text-ink">What costs extra</h2>
              <p className="mt-0.5 text-[13px] text-muted">The editor shows the price on each of these before you add it.</p>
              <dl className="mt-3 flex flex-col gap-2 text-[13px]">
                <PriceRow label="Each extra page" hint={`after ${packages[pkg].pages}`} value={`+${rm(extras.page)}`} />
                <PriceRow label="Each extra section" hint={`after ${packages[pkg].sections}`} value={`+${rm(extras.section)}`} />
                <PriceRow label="Navbar and footer" value="Free" />
                <PriceRow label="Animation" hint={paidMotions.length ? "charged per section that uses it" : undefined} value={paidMotions.length ? `from +${rm(Math.min(...paidMotions.map((m) => animationPrices[m.value])))}` : "Free"} />
              </dl>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {paidMotions.map((m) => (
                  <span key={m.value} className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[12px] text-ink">
                    {m.label} <span className="tabular-nums text-muted">+{rm(animationPrices[m.value])}</span>
                  </span>
                ))}
              </div>
            </div>
            <Definitions />
          </div>
        </div>
      </details>

      <div className="sticky bottom-4 mt-8 flex justify-end">
        <Btn onClick={onNext} style={brandBtn}>
          Continue with {packages[pkg].label} <ArrowRight size={15} weight="bold" />
        </Btn>
      </div>
    </div>
  );
}

function Definitions() {
  return (
    <div className="rounded-2xl border border-line bg-canvas/60 p-5">
      <h2 className="text-[14px] font-semibold text-ink">What counts as a section or a page</h2>
      {[definitions.section, definitions.page].map((d) => (
        <details key={d.title} className="group mt-3 border-t border-line/70 pt-3">
          <summary className="cursor-pointer list-none text-[13px] font-medium text-ink">
            {d.title} <span className="text-muted group-open:hidden">· show</span>
          </summary>
          <p className="mt-1.5 text-[12.5px] text-muted">{d.text}</p>
          <div className="mt-2 grid gap-3 text-[12.5px] sm:grid-cols-2">
            <div>
              <div className="font-medium text-ink">Examples</div>
              <ul className="mt-1 list-disc pl-4 text-muted">
                {d.examples.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-medium text-ink">Quoted separately</div>
              <ul className="mt-1 list-disc pl-4 text-muted">
                {d.separate.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Step 2: template or blank

export function TemplateStep({ onNext }: { onNext: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const { applyTemplate, setStep } = useBuilder.getState();
  const [preview, setPreview] = useState<SiteTemplate | null>(null);

  const priced = useMemo(
    () =>
      starterTemplates.map((t) => {
        const tpl = forUse(t);
        return { tpl, q: quote(tpl.brief, tpl.pages) };
      }),
    [],
  );

  const use = (tpl: SiteTemplate) => {
    if (pages.length && !confirm(`Start from "${tpl.name}"? Your current pages are replaced. A copy is kept in History.`)) return;
    applyTemplate(tpl, { keepIdentity: !!brief.siteName.trim() || !!brief.logo });
    window.scrollTo({ top: 0 });
  };

  const blank = () => {
    if (pages.length && !confirm("Start blank? Your current pages are replaced. A copy is kept in History.")) return;
    useBuilder.setState({ pages: [], activePageId: "home" });
    useBuilder.getState().setBrief({ motion: "none", suggestedMotion: undefined, packageChosen: false });
    setStep("layout");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepTitle n={1} title="Pick a template, or start blank" text="You can change every word, photo, colour and section in the next step. Your package and price come at the end." />
        <div className="flex gap-2">
          {pages.length ? (
            <Btn variant="ghost" size="sm" onClick={onNext}>
              Keep my current site <ArrowRight size={14} />
            </Btn>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <button type="button" onClick={blank} className="flex min-h-[300px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-canvas/40 p-6 text-center transition-colors hover:border-ink/40">
          <FilePlus size={28} className="text-muted" />
          <span className="text-[14px] font-semibold text-ink">Start blank</span>
          <span className="text-[12.5px] text-muted">A simple starting layout to build on yourself.</span>
        </button>

        {priced.map(({ tpl, q }) => {
          const t = thumb(tpl);
          return (
            <article key={tpl.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition-shadow hover:shadow-md">
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-white">
                <div aria-hidden inert className="pointer-events-none">
                  {t ? <PageFrame page={t} width={1280} brief={tpl.brief} animated /> : null}
                </div>
                <button type="button" onClick={() => setPreview(tpl)} aria-label={`Preview ${tpl.name}`} className="absolute inset-0" />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="text-[14px] font-semibold text-ink">{tpl.name}</h3>
                <p className="line-clamp-2 text-[12.5px] text-muted">{tpl.summary}</p>
                <div className="text-[12px] text-muted">
                  {q.pages} {q.pages === 1 ? "page" : "pages"} · {q.sections} of {q.pkg.sections} sections
                </div>
                {tpl.brief.suggestedMotion ? (
                  <div className="text-[12px] text-muted">
                    Designed with <span className="font-medium text-ink">{motionLabel(tpl.brief.suggestedMotion)}</span> animation{ANIMATION_PRICING ? `, optional: +${rm(suggestedCost(tpl))}` : ""}
                  </div>
                ) : null}
                <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-3">
                  <div>
                    <div className="text-[18px] font-semibold tabular-nums text-ink">{q.priceConfirmed ? rm(q.total) : "To confirm"}</div>
                    <div className={cx("text-[11.5px]", q.extraPages || q.extraSections ? "text-orange-700" : "text-muted")}>
                      {q.extraPages || q.extraSections
                        ? `includes ${[q.extraSections ? `${q.extraSections} extra section${q.extraSections > 1 ? "s" : ""}` : "", q.extraPages ? `${q.extraPages} extra page${q.extraPages > 1 ? "s" : ""}` : ""].filter(Boolean).join(" and ")}`
                        : "fits the package, no extras"}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <Btn variant="ghost" size="sm" onClick={() => setPreview(tpl)} aria-label={`Preview ${tpl.name}`}>
                      <Eye size={14} />
                    </Btn>
                    <Btn size="sm" onClick={() => use(tpl)} style={brandBtn}>
                      Use this
                    </Btn>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {preview ? <PreviewDialog tpl={preview} onClose={() => setPreview(null)} onUse={() => use(preview)} /> : null}
    </div>
  );
}

function PriceRow({ label, hint, value }: { label: string; hint?: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/70 pb-1.5">
      <dt className="text-ink">
        {label} {hint ? <span className="text-[12px] text-muted">({hint})</span> : null}
      </dt>
      <dd className="shrink-0 font-medium tabular-nums text-ink">{value}</dd>
    </div>
  );
}

export function PreviewDialog({ tpl, onClose, onUse }: { tpl: SiteTemplate; onClose: () => void; onUse: () => void }) {
  const [pageId, setPageId] = useState(tpl.pages[0]?.id);
  const [animate, setAnimate] = useState(!!tpl.brief.suggestedMotion);
  const page = tpl.pages.find((p) => p.id === pageId) ?? tpl.pages[0];
  const q = quote(tpl.brief, tpl.pages);
  const shown = animate && tpl.brief.suggestedMotion ? { ...tpl.brief, motion: tpl.brief.suggestedMotion } : tpl.brief;
  const counted = (page?.data.content ?? []).filter((b) => !FREE_SECTIONS.has((b as { type: string }).type)).length;
  return (
    <div role="dialog" aria-modal="true" aria-label={`${tpl.name} preview`} className="fixed inset-0 z-50 flex flex-col bg-black/50 p-3 md:p-8" onClick={onClose}>
      <div className="mx-auto flex h-full w-full max-w-[1200px] flex-col overflow-hidden rounded-2xl bg-panel" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <div className="text-[15px] font-semibold text-ink">{tpl.name}</div>
            <div className="text-[12px] text-muted">
              {q.pkg.label}: {q.priceConfirmed ? rm(q.total) : "price to confirm"} · this page has {counted} counted sections
            </div>
          </div>
          {tpl.pages.length > 1 ? (
            <div className="flex flex-wrap gap-1">
              {tpl.pages.map((p) => (
                <button key={p.id} type="button" onClick={() => setPageId(p.id)} className={cx("h-8 rounded-full px-3 text-[12px]", p.id === page?.id ? "bg-canvas font-medium text-ink ring-1 ring-line" : "text-muted hover:text-ink")}>
                  {p.name}
                </button>
              ))}
            </div>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            {tpl.brief.suggestedMotion ? (
              <label className="flex cursor-pointer items-center gap-1.5 text-[12.5px] text-muted">
                <input type="checkbox" checked={animate} onChange={(e) => setAnimate(e.target.checked)} />
                Show its {motionLabel(tpl.brief.suggestedMotion)} animation{ANIMATION_PRICING ? ` (+${rm(suggestedCost(tpl))}, optional)` : ""}
              </label>
            ) : null}
            <Btn size="sm" onClick={onUse} style={brandBtn}>
              Use this template
            </Btn>
            <button type="button" onClick={onClose} aria-label="Close preview" className="grid size-9 place-items-center rounded-lg text-muted hover:text-ink">
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-4">
          {page ? (
            <div className="mx-auto overflow-hidden rounded-xl border border-line bg-white">
              <PageFrame key={`${page.id}-${animate}`} page={page} width={1280} brief={shown} animated />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
