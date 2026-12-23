"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowClockwise, ArrowLeft, ArrowRight, Play } from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import { basicMotions, labelOf, motions, toBasicMotion, type Brief } from "@/lib/brief";
import { ANIMATION_PRICING, animatedSectionCount, animationPrice, FREE_ANIMATED_SECTIONS, FREE_SECTIONS, partPrice, quote, rm, sectionMotion, sectionMotionChoices, sectionParts } from "@/lib/pricing";
import { PARTS, type Part } from "@/components/sections/shared";
import { sectionMeta } from "@/lib/sections-meta";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { replaySection } from "@/lib/replay";
import { motionLibrary } from "@/lib/motion-library";
import { openDMStudio } from "./DMStudio";

/** Motions the client likes from the motion library: a reference for the designer, never charged. */
export function MotionReferences() {
  const brief = useBuilder((st) => st.brief);
  const setBrief = useBuilder((st) => st.setBrief);
  const [q, setQ] = useState("");
  const picked = brief.referenceMotions ?? [];
  const has = (id: string) => picked.some((m) => m.id === id);
  const toggle = (m: { id: string; name: string; url: string }) =>
    setBrief({ referenceMotions: has(m.id) ? picked.filter((x) => x.id !== m.id) : picked.length >= 8 ? picked : [...picked, { id: m.id, name: m.name, url: m.url }] });
  const list = motionLibrary.filter((m) => !q.trim() || `${m.name} ${m.note}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 24);
  return (
    <section className="mt-6 rounded-2xl border border-line bg-panel p-4">
      <h2 className="text-[14px] font-semibold text-ink">Design tools <span className="font-normal text-muted">· animations you like (optional)</span></h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => openDMStudio("picker")} className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-ink hover:bg-canvas">Design tools: Motion picker</button>
        <button type="button" onClick={() => openDMStudio("studio")} className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-ink hover:bg-canvas">Design tools: Editor</button>
        <button type="button" onClick={() => openDMStudio("whitebox")} className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-ink hover:bg-canvas">Design tools: Whitebox</button>
      </div>
 {brief.studioScene ? (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas px-3 py-2 text-[12.5px] text-ink">
          <span className="flex items-center gap-3">
            {brief.studioScene.preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brief.studioScene.preview} alt="Scene preview" className="h-14 w-24 rounded-md border border-line object-cover" />
            ) : null}
            <span>Page scene from the editor: {brief.studioScene.layers} layers saved in this brief.</span>
          </span>
          <button type="button" onClick={() => setBrief({ studioScene: undefined })} className="text-muted hover:text-ink">
            Remove
          </button>
        </div>
      ) : null}
      <p className="mt-3 text-[12.5px] text-muted">Tick up to 8 sites whose animation you like. We study them when we build your site. This is a reference only and is not charged.</p>
      {picked.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {picked.map((m) => (
            <button key={m.id} type="button" onClick={() => toggle(m)} className="rounded-full border border-[var(--studio-brand)] px-3 py-1 text-[12.5px] text-ink" title="Remove">
              {m.name} ×
            </button>
          ))}
        </div>
      ) : null}
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, e.g. apple, scroll-driven" className="mt-3 h-9 w-full rounded-lg border border-line bg-canvas px-3 text-[13px] text-ink" />
      <ul className="mt-2 grid max-h-64 gap-1 overflow-auto sm:grid-cols-2">
        {list.map((m) => (
          <li key={m.id}>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-[13px] hover:bg-canvas">
              <input type="checkbox" checked={has(m.id)} onChange={() => toggle(m)} className="mt-3" />
              {m.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${m.thumb}`} alt="" loading="lazy" className="h-10 w-16 shrink-0 rounded-md border border-line object-cover object-top" />
              ) : (
                <span
                  aria-hidden
                  className="h-10 w-16 shrink-0 rounded-md border border-line"
                  style={{ background: m.colors?.length ? `linear-gradient(135deg, ${m.colors.join(", ")})` : "var(--canvas, #eee)" }}
                />
              )}
              <span className="min-w-0">
                <span className="block truncate text-ink">{m.name}</span>
                <span className="block truncate text-[11.5px] text-muted">{m.note || (m.kind === "pin" ? "Pinterest idea" : "Website")}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { PageFrame } from "./PageFrame";
import { StepTitle } from "./StartStep";
import { PriceWindow } from "./PriceWindow";
import { EffectsLibrary } from "./EffectsLibrary";

type Block = { type: string; props: Record<string, unknown> };
/** Parts clients can animate in the free set: words, pictures and videos. */
const FREE_PARTS: Part[] = ["title", "text", "image", "background"];
const brandBtn = { background: "var(--studio-brand)", color: "var(--studio-brand-ink)" };

/** The first real box inside a section's wrapper (the wrappers use display: contents). */
function firstBox(wrap: HTMLElement): HTMLElement | null {
  for (const el of wrap.querySelectorAll<HTMLElement>("*")) if (getComputedStyle(el).display !== "contents") return el;
  return null;
}

/** Step 4, after Customize: free basic animation per site or section, then the special effects library. */
export function AnimateStep({ onBack, onNext, embedded = false }: { onBack?: () => void; onNext?: () => void; embedded?: boolean }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const { setBrief, setPageData } = useBuilder.getState();
  const [pageId, setPageId] = useState(pages[0]?.id);
  const page = pages.find((p) => p.id === pageId) ?? pages[0];
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>();
  const [plays, setPlays] = useState(0);
  /** Parts the active section really has, found in the preview. */
  const [found, setFound] = useState<Part[]>([]);
  const [hl, setHl] = useState<Part>();

  /** Pick a section: show its page, then scroll it into the preview so its animation plays. */
  const show = (pid: string, sid: string) => {
    setPageId(pid);
    setActive(sid);
    setPlays((n) => n + 1);
  };

  useEffect(() => {
    const sc = scroller.current;
    if (!sc || !active) return;
    let el: HTMLElement | null = null;
    const timers: number[] = [];
    // Wait a moment: a page switch re-renders and re-sizes the preview first.
    timers.push(
      window.setTimeout(() => {
        const wrap = sc.querySelector<HTMLElement>(`[data-sid="${CSS.escape(active)}"]`);
        el = wrap ? firstBox(wrap) : null;
        if (!el) return;
        el.style.outline = "3px solid var(--studio-brand)";
        el.style.outlineOffset = "-3px";
        const top = sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top;
        // Bring the section into view, then play its animation on a timer. Sections at the top of
        // the page are already on screen, so waiting for them to scroll in would show nothing.
        sc.scrollTo({ top: Math.max(0, top - 24), behavior: "instant" });
        replaySection(active, 60);
      }, 120),
    );
    return () => {
      timers.forEach(clearTimeout);
      if (el) el.style.outline = "";
    };
  }, [active, plays, pageId, brief.motion]);

  // Which parts (titles, buttons, cards...) the active section has.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const wrap = active ? scroller.current?.querySelector<HTMLElement>(`[data-sid="${CSS.escape(active)}"]`) : null;
      setFound(wrap ? PARTS.filter((x) => wrap.querySelector(x.find)).map((x) => x.id) : []);
    }, 150);
    return () => clearTimeout(t);
  }, [active, pageId, page]);

  // Outline the part the client points at in the part list.
  useEffect(() => {
    const wrap = active && hl ? scroller.current?.querySelector<HTMLElement>(`[data-sid="${CSS.escape(active)}"]`) : null;
    const find = PARTS.find((x) => x.id === hl)?.find;
    const els = wrap && find ? [...wrap.querySelectorAll<HTMLElement>(find)] : [];
    els.forEach((el) => {
      el.style.outline = "2px dashed var(--studio-brand)";
      el.style.outlineOffset = "2px";
    });
    return () =>
      els.forEach((el) => {
        el.style.outline = "";
        el.style.outlineOffset = "";
      });
  }, [active, hl]);
  const q = quote(brief, pages);
  const suggested = toBasicMotion(brief.suggestedMotion);
  const siteChoices = basicMotions.some((m) => m.value === (brief.motion || "none")) ? basicMotions : [...basicMotions, ...motions.filter((m) => m.value === brief.motion)];
  const animated = animatedSectionCount(pages, brief);
  const overFree = animated > FREE_ANIMATED_SECTIONS;

  const siteCost = (id: string) => quote({ ...brief, motion: id } as Brief, pages).animationsTotal;

  /** No animation anywhere: the whole site and every section's own choice go back to none. */
  const removeAll = () => {
    setBrief({ motion: "none" });
    for (const p of useBuilder.getState().pages) {
      const content = ((p.data.content ?? []) as Block[]).map((b) => {
        if (!("motion" in b.props) && !("parts" in b.props)) return b;
        const rest = { ...b.props };
        delete rest.motion;
        delete rest.parts;
        return { ...b, props: rest };
      });
      setPageData(p.id, { ...p.data, content } as Data);
    }
  };

  const setSection = (pid: string, sid: string, motion: string) => {
    const p = useBuilder.getState().pages.find((x) => x.id === pid);
    if (!p) return;
    const content = ((p.data.content ?? []) as Block[]).map((b) => (b.props.id === sid ? { ...b, props: { ...b.props, motion } } : b));
    setPageData(pid, { ...p.data, content } as Data);
  };

  /** One part's animation; "same" goes back to the section's animation. */
  const setPart = (pid: string, sid: string, part: Part, motion: string) => {
    const p = useBuilder.getState().pages.find((x) => x.id === pid);
    if (!p) return;
    const content = ((p.data.content ?? []) as Block[]).map((b) => {
      if (b.props.id !== sid) return b;
      const parts = { ...((b.props.parts ?? {}) as Record<string, string>) };
      if (motion === "same") delete parts[part];
      else parts[part] = motion;
      const props = { ...b.props, parts };
      if (!Object.keys(parts).length) delete (props as Record<string, unknown>).parts;
      return { ...b, props };
    });
    setPageData(pid, { ...p.data, content } as Data);
  };

  return (
    <div className={embedded ? "w-full" : "mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8"}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {embedded ? (
          <div>
            <h2 className="text-[14px] font-semibold text-ink">Animation</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              Free: {basicMotions.length - 1} basic animations for titles, text, images and videos, on up to {FREE_ANIMATED_SECTIONS} sections. Special effects are quoted separately.
            </p>
          </div>
        ) : (
          <StepTitle n={4} title="Add animation" text={`Optional. Free: ${basicMotions.length - 1} basic animations for titles, text, images and videos, on up to ${FREE_ANIMATED_SECTIONS} sections. Special effects at the bottom are quoted separately.`} />
        )}
        {ANIMATION_PRICING ? (
        <div className="text-right">
          <div className="text-[12px] text-muted">Animation total</div>
          <div className="text-[24px] font-semibold tabular-nums text-ink">{rm(q.animationsTotal)}</div>
          {q.animationsTotal > 0 ? (
            <button type="button" onClick={removeAll} className="mt-0.5 text-[12.5px] font-medium text-muted underline-offset-2 hover:text-red-600 hover:underline">
              Remove all animation
            </button>
          ) : null}
        </div>
        ) : null}
      </div>

      {suggested !== "none" && brief.motion !== suggested ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--studio-brand)]/40 bg-panel p-4">
          <div className="min-w-0 flex-1 text-[13.5px] text-ink">
            Your template was designed with the <b>{motions.find((m) => m.value === suggested)?.label ?? suggested}</b> animation.
            <span className="block text-[12.5px] text-muted">Add it to every section{ANIMATION_PRICING ? ` for ${rm(siteCost(suggested))}` : ""}. You can still change single sections below.</span>
          </div>
          <Btn size="sm" style={brandBtn} onClick={() => setBrief({ motion: suggested })}>
            Add {motions.find((m) => m.value === suggested)?.label ?? "it"}{ANIMATION_PRICING ? ` (+${rm(siteCost(suggested))})` : ""}
          </Btn>
        </div>
      ) : null}

      <section className="mt-6">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h2 className="text-[14px] font-semibold text-ink">For the whole site</h2>
          {ANIMATION_PRICING ? <span className="text-[12.5px] text-muted">Price is per section.</span> : null}
        </div>
        <div role="radiogroup" aria-label="Animation for the whole site" className="mt-2 flex flex-wrap gap-1.5">
          {siteChoices.map((m) => {
            const on = (brief.motion || "none") === m.value;
            const each = animationPrice(m.value);
            return (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setBrief({ motion: m.value })}
                title={m.value === "none" || !ANIMATION_PRICING ? undefined : `${rm(siteCost(m.value))} for your whole site`}
                className={cx(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-colors",
                  on ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink" : "border-line bg-panel text-ink hover:border-ink/30",
                )}
              >
                {m.value === "none" ? "No animation" : m.label}
                {ANIMATION_PRICING ? <span className="tabular-nums text-muted">{each ? `+${rm(each)}` : "Free"}</span> : null}
                {ANIMATION_PRICING && on && m.value !== "none" ? <span className="tabular-nums font-semibold">= {rm(siteCost(m.value))}</span> : null}
              </button>
            );
          })}
        </div>
        {overFree ? (
          <p role="status" className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-[12.5px] text-ink">
            {animated} sections move. Free basic animation covers {FREE_ANIMATED_SECTIONS}; we quote the rest separately, or set some sections to None below.
          </p>
        ) : (
          <p className="mt-2 text-[12px] text-muted">
            {animated} of {FREE_ANIMATED_SECTIONS} free animated sections used. Navigation bar and footer do not move.
          </p>
        )}
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <section>
          <h2 className="text-[14px] font-semibold text-ink">Or choose per section</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">Click a section to preview it.</p>
          <div className="mt-2 flex flex-col gap-4">
            {pages.map((p) => (
              <div key={p.id}>
                {pages.length > 1 ? <div className="mb-1.5 text-[12px] font-medium uppercase tracking-wide text-muted">{p.name}</div> : null}
                <ul className="flex flex-col gap-1.5">
                  {((p.data.content ?? []) as Block[]).map((b, i) => {
                    const sid = String(b.props.id);
                    const free = FREE_SECTIONS.has(b.type);
                    const current = typeof b.props.motion === "string" ? b.props.motion : "site";
                    const cost = (free ? 0 : animationPrice(sectionMotion(b.props, brief))) + sectionParts(b.props).reduce((t, [, m]) => t + partPrice(m), 0);
                    const parts = (b.props.parts ?? {}) as Record<string, string>;
                    const label = sectionMeta[b.type]?.label ?? b.type;
                    const heading = typeof b.props.heading === "string" ? b.props.heading.trim() : "";
                    const on = active === sid;
                    const visibleParts = PARTS.filter((x) => found.includes(x.id) && (FREE_PARTS.includes(x.id) || !!parts[x.id]));
                    return (
                      <li
                        key={sid}
                        onClick={() => show(p.id, sid)}
                        className={cx(
                          "cursor-pointer rounded-xl border bg-panel px-3 py-2.5 transition-colors",
                          on ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_8%,transparent)]" : "border-line hover:border-ink/30",
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-6 shrink-0 place-items-center rounded-md bg-ink/8 text-[11.5px] font-semibold tabular-nums text-ink">{i + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13px] font-medium text-ink">{label}</span>
                            {heading ? <span className="block truncate text-[12px] text-muted">“{heading}”</span> : null}
                          </span>
                          {!ANIMATION_PRICING ? (
                            free ? <span className="shrink-0 text-[12px] text-muted">Not animated</span> : null
                          ) : free && !cost ? (
                            <span className="shrink-0 text-[12px] text-muted">Not animated · free</span>
                          ) : (
                            <span className={cx("shrink-0 text-right text-[12.5px] font-semibold tabular-nums", cost ? "text-ink" : "text-muted")}>{cost ? `+${rm(cost)}` : "RM 0"}</span>
                          )}
                        </div>
                        {free ? null : (
                          <div className="mt-2 flex items-center gap-2 pl-[34px]">
                            <select
                              aria-label={`Animation for section ${i + 1}, ${label}`}
                              value={current}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                setSection(p.id, sid, e.target.value);
                                show(p.id, sid);
                              }}
                              className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-panel px-2 text-[12.5px] text-ink"
                            >
                              {[...sectionMotionChoices(brief.motion), ...motions.filter((m) => m.value === current && !basicMotions.some((x) => x.value === current)).map((m) => ({ v: m.value, label: m.label, price: 0 }))].map((c) => (
                                <option key={c.v} value={c.v}>
                                  {c.label}
                                  {c.price ? ` (+${rm(c.price)})` : ""}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                show(p.id, sid);
                              }}
                              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-line px-2.5 text-[12.5px] font-medium text-ink hover:border-ink/30"
                            >
                              <Play size={12} weight="fill" /> Play
                            </button>
                          </div>
                        )}
                        {on ? (
                          <div onClick={(e) => e.stopPropagation()} className="mt-2.5 cursor-default border-t border-line/70 pt-2.5 pl-[34px]">
                            <div className="text-[12.5px] font-medium text-ink">Animate single parts</div>
                            <p className="mt-0.5 text-[12px] leading-snug text-muted">
                              Give titles, text, images or videos their own animation, or keep them still.{ANIMATION_PRICING ? ` ${rm(partPrice("fade"))} to ${rm(partPrice("stagger"))} per part.` : ""} Point at a part to see it in the preview.
                            </p>
                            {visibleParts.length ? (
                              <ul className="mt-2 flex flex-col gap-1.5">
                                {visibleParts.map((x) => (
                                  <li key={x.id} onMouseEnter={() => setHl(x.id)} onMouseLeave={() => setHl(undefined)} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className="w-[120px] shrink-0 text-[12.5px] text-ink">{x.label}</span>
                                    <select
                                      aria-label={`Animation for the ${x.label.toLowerCase()} in section ${i + 1}`}
                                      value={parts[x.id] ?? "same"}
                                      onFocus={() => setHl(x.id)}
                                      onBlur={() => setHl(undefined)}
                                      onChange={(e) => {
                                        setPart(p.id, sid, x.id, e.target.value);
                                        show(p.id, sid);
                                      }}
                                      className="h-8 min-w-[150px] flex-1 rounded-lg border border-line bg-panel px-2 text-[12.5px] text-ink"
                                    >
                                      <option value="same">{free ? "Not animated" : "Same as the section"}</option>
                                      <option value="none">Stay still</option>
                                      {parts[x.id] && parts[x.id] !== "none" && !basicMotions.some((m) => m.value === parts[x.id]) ? <option value={parts[x.id]}>{labelOf(motions, parts[x.id])}</option> : null}
                                      {basicMotions
                                        .filter((m) => m.value !== "none")
                                        .map((m) => (
                                          <option key={m.value} value={m.value}>
                                            {m.label}{ANIMATION_PRICING ? ` (+${rm(partPrice(m.value))})` : ""}
                                          </option>
                                        ))}
                                    </select>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-[12px] text-muted">No separate parts found in this section.</p>
                            )}
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <PriceWindow inline />
          </div>
        </section>

        <section className="min-w-0">
          <div className="lg:sticky lg:top-20">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-muted">
              <span>
                Preview{pages.length > 1 && page ? `: ${page.name}` : ""}. Scroll or press Play.
              </span>
              {active ? (
                <button type="button" onClick={() => show(page?.id ?? "", active)} className="inline-flex items-center gap-1 font-medium text-ink hover:underline">
                  <ArrowClockwise size={12} /> Play again
                </button>
              ) : null}
            </div>
            <div ref={scroller} className="h-[70dvh] overflow-y-auto rounded-xl border border-line bg-white lg:h-[calc(100dvh-230px)]">
              {page ? <PageFrame key={`${page.id}-${brief.motion}`} page={page} width={1280} animated /> : null}
            </div>
          </div>
        </section>
      </div>

      <EffectsLibrary />

      {embedded ? null : (
      <div className="sticky bottom-4 mt-8 flex justify-between">
        <Btn variant="ghost" onClick={onBack} className="border border-line bg-panel shadow-sm">
          <ArrowLeft size={15} /> Customize
        </Btn>
        <Btn onClick={onNext} style={brandBtn}>
          Review &amp; price <ArrowRight size={15} weight="bold" />
        </Btn>
      </div>
      )}
    </div>
  );
}
