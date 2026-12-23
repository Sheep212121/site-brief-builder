"use client";

import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CaretDown,
  Columns,
  Info,
  Plus,
  X,
} from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import { sectionMeta } from "@/lib/sections-meta";
import { useBuilder, type SitePage } from "@/lib/store";
import { cx } from "@/components/ui";
import { Thumb } from "@/components/editor/fields";
import { PageFrame } from "./PageFrame";
import { StepTitle } from "./StartStep";
import { applyStructure } from "./StructureStep";
import {
  contentCount,
  fixedSections,
  kindOfPage,
  sectionChoices,
  sectionLimits,
  sectionName as nameOfSection,
  structureFields,
  structureFromPages,
  structurePages,
  type PageKind,
  type Structure,
} from "@/lib/structure";

/** Changes the pages and sections picked on step 1, then rebuilds the site; what the client already did stays. */
function editStructure(fn: (st: Structure) => Structure) {
  const s = useBuilder.getState();
  s.setBrief(structureFields(fn(structureFromPages(s.pages, s.brief))));
  applyStructure();
}

type Block = { type: string; props: Record<string, unknown> };
/** Sections that stay where they are: the menu on top, the footer at the bottom. */
const FIXED = new Set(["Navbar", "Footer"]);

/** A tiled "draft" mark over the preview, so nobody mistakes it for the final design. */
const WATERMARK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='220'><text x='0' y='130' transform='rotate(-22 210 110)' font-family='Arial, sans-serif' font-size='18' font-weight='700' letter-spacing='3' fill='rgba(20,20,20,0.14)'>DRAFT LAYOUT · OUR DESIGNER WILL REDESIGN</text></svg>`,
)}")`;

/**
 * Step 3: arrange each page. The client picks the layout they like for every section and puts the sections in
 * order. Words and photos are collected in Stage 2, and the designer redesigns the look from these choices.
 */
/** `library`: shown to the designer inside the design library, without the words written for clients. */
export function ArrangeStep({ library = false }: { library?: boolean }) {
  const pages = useBuilder((s) => s.pages);
  const setPageData = useBuilder((s) => s.setPageData);
  const [pageId, setPageId] = useState(pages[0]?.id);
  // Open sections show their layouts; closed ones show only the layout picked. The first section starts open.
  const [open, setOpen] = useState<Set<string>>(
    () =>
      new Set([
        String(((pages[0]?.data.content ?? []) as Block[])[0]?.props.id ?? ""),
      ]),
  );
  // The section whose layouts are shown side by side, as real previews.
  const [compare, setCompare] = useState<number | null>(null);
  const [adding, setAdding] = useState<"" | "page" | "section">("");
  const preview = useRef<HTMLDivElement>(null);
  const brief = useBuilder((s) => s.brief);
  const page = pages.find((p) => p.id === pageId) ?? pages[0];
  if (!page) return null;
  const blocks = (page.data.content ?? []) as Block[];

  // What step 1 knows about this page: its kind, and how many sections it may hold.
  const st = structureFromPages(pages, brief);
  const kind = kindOfPage(page);
  const limits = kind ? sectionLimits(kind, st.landing) : null;
  const count = kind ? contentCount(st, kind) : 0;
  const onPage = new Set(blocks.map((b) => b.type));
  const fixed = kind ? fixedSections(kind) : [];
  const canAddSection = !!limits && count < limits.max;
  const missingSections = kind
    ? sectionChoices.filter(
        (c) => !onPage.has(c.type) && !fixed.includes(c.type),
      )
    : [];
  const missingPages = st.landing
    ? []
    : structurePages.filter(
        (p) => p.key !== "home" && !st.kinds.includes(p.key),
      );
  // The same names as step 1: "Main banner", "What you offer", "Reviews".
  const sectionName = (t: string) => nameOfSection(t, kind === "home");
  /** Sections step 1 counts can be taken off here, down to the page's minimum. */
  const removable = (t: string) =>
    !!kind &&
    !!limits &&
    sectionChoices.some((c) => c.type === t) &&
    !fixed.includes(t) &&
    count > limits.min;

  const addSection = (t: string) => {
    if (!kind) return;
    const before = new Set(blocks.map((b) => String(b.props.id)));
    editStructure((s) => ({
      ...s,
      sections: { ...s.sections, [kind]: [...(s.sections[kind] ?? []), t] },
    }));
    setAdding("");
    // The new section lands near the end of the list: open it and bring it into view.
    const now = useBuilder.getState().pages.find((p) => p.id === page.id);
    const added = ((now?.data.content ?? []) as Block[]).find(
      (b) => b.type === t && !before.has(String(b.props.id)),
    );
    if (!added) return;
    const sid = String(added.props.id);
    setOpen((o) => new Set([...o, sid]));
    showInPreview(sid);
    requestAnimationFrame(() =>
      document
        .querySelector(`[data-sid="${CSS.escape(sid)}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  };
  const removeSection = (t: string) => {
    if (!kind) return;
    editStructure((s) => ({
      ...s,
      sections: {
        ...s.sections,
        [kind]: (s.sections[kind] ?? []).filter((x) => x !== t),
      },
    }));
  };
  const addPage = (k: PageKind) => {
    editStructure((s) => ({
      ...s,
      kinds: structurePages
        .map((p) => p.key)
        .filter(
          (x): x is PageKind =>
            x !== "home" && (s.kinds.includes(x) || x === k),
        ),
      // A new page starts with its page banner, as on step 1.
      sections: {
        ...s.sections,
        [k]: s.sections[k]?.length ? s.sections[k] : ["Hero"],
      },
    }));
    const added = useBuilder.getState().pages.find((p) => kindOfPage(p) === k);
    if (added) setPageId(added.id);
    setAdding("");
  };

  // Scroll the preview to a section, so a new layout is seen at once and not below the fold.
  const showInPreview = (sid: string) =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const box = preview.current;
        // The section sits in wrappers that have no box of their own: go down to the first that does.
        let el = box?.querySelector(`[data-sid="${CSS.escape(sid)}"]`) ?? null;
        while (el && getComputedStyle(el).display === "contents")
          el = el.firstElementChild;
        if (!box || !el) return;
        const top =
          el.getBoundingClientRect().top -
          box.getBoundingClientRect().top +
          box.scrollTop;
        box.scrollTo({ top: Math.max(0, top - 16), behavior: "smooth" });
      }),
    );

  const save = (content: Block[]) =>
    setPageData(page.id, { ...page.data, content } as Data);
  // Picking a layout saves it and closes that section, so the list stays short.
  const pick = (i: number, variant: string) => {
    setVariant(i, variant);
    showInPreview(String(blocks[i].props.id));
    const next = new Set(open);
    next.delete(String(blocks[i].props.id));
    setOpen(next);
  };
  const setVariant = (i: number, variant: string) =>
    save(
      blocks.map((b, j) =>
        j === i ? { ...b, props: { ...b.props, variant } } : b,
      ),
    );
  const canMove = (i: number, d: -1 | 1) =>
    !FIXED.has(blocks[i].type) &&
    blocks[i + d] &&
    !FIXED.has(blocks[i + d].type);
  const move = (i: number, d: -1 | 1) => {
    if (!canMove(i, d)) return;
    const next = [...blocks];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    save(next);
  };

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      {library ? null : (
        <>
      <StepTitle
        n={3}
        title="Arrange your layout"
        text="Pick the layout you like for each section and put the sections in order. Your words and photos come later."
      />

      <p className="mt-4 flex items-start gap-2 rounded-xl border border-[var(--studio-brand)]/40 bg-[color-mix(in_srgb,var(--studio-brand)_8%,transparent)] px-4 py-3 text-[13px] text-ink">
        <Info size={17} className="mt-px shrink-0" />
        <span>
          This is a draft to show us the structure you like.{" "}
          <b>Our designer will redesign every section based on your choices</b>,
          so the final site will look more polished than this preview.
        </span>
      </p>

      <p className="mt-3 text-[12.5px] text-muted">
        Add pages and sections here, or{" "}
        <button
          type="button"
          onClick={() => {
            useBuilder.getState().setStep("structure");
            window.scrollTo({ top: 0 });
          }}
          className="font-medium text-ink underline underline-offset-2 hover:text-[var(--studio-brand)]"
        >
          go back to step 1
        </button>{" "}
        to see them all at once.
      </p>
        </>
      )}

      {pages.length > 1 || missingPages.length ? (
        <div className="mt-6 flex flex-wrap items-center gap-1.5">
          <div role="tablist" aria-label="Pages" className="contents">
            {pages.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === page.id}
                onClick={() => setPageId(p.id)}
                className={cx(
                  "h-9 rounded-full border px-4 text-[13px] transition-colors",
                  p.id === page.id
                    ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
                    : "border-line bg-panel text-ink hover:border-ink/30",
                )}
              >
                {p.name}
              </button>
            ))}
          </div>
          {missingPages.length ? (
            <button
              type="button"
              aria-expanded={adding === "page"}
              onClick={() => setAdding(adding === "page" ? "" : "page")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-dashed border-ink/30 px-4 text-[13px] font-medium text-ink hover:border-[var(--studio-brand)]"
            >
              <Plus size={13} weight="bold" /> Add page
            </button>
          ) : null}
        </div>
      ) : null}
      {adding === "page" ? (
        <div className="mt-2 rounded-xl border border-[var(--studio-brand)]/50 bg-panel p-3">
          <div className="mb-2 text-[12.5px] text-muted">
            Pick a page to add. It starts with a page banner; add more sections
            to it below.
          </div>
          <div className="flex flex-wrap gap-1.5">
            {missingPages.map((p) => (
              <button
                key={p.key}
                type="button"
                title={p.hint}
                onClick={() => addPage(p.key)}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-panel px-3 text-[12.5px] text-ink hover:border-[var(--studio-brand)]"
              >
                <Plus size={11} weight="bold" /> {p.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[12px] text-muted">
            <span>
              {limits
                ? `${count} of ${limits.max} sections.`
                : `${blocks.length} sections.`}{" "}
              Click a section to see its layouts.
            </span>
            <span className="flex items-center gap-3">
              {kind && missingSections.length ? (
                <button
                  type="button"
                  aria-expanded={adding === "section"}
                  disabled={!canAddSection}
                  onClick={() =>
                    setAdding(adding === "section" ? "" : "section")
                  }
                  className={cx(
                    "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[12.5px] font-medium transition-colors disabled:opacity-50",
                    adding === "section"
                      ? "border-transparent"
                      : "border-dashed border-ink/30 text-ink hover:border-[var(--studio-brand)]",
                  )}
                  style={
                    adding === "section"
                      ? {
                          background: "var(--studio-brand)",
                          color: "var(--studio-brand-ink)",
                        }
                      : undefined
                  }
                >
                  <Plus size={12} weight="bold" /> Add section
                </button>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  setOpen(
                    open.size >= blocks.length
                      ? new Set()
                      : new Set(blocks.map((b) => String(b.props.id))),
                  )
                }
                className="font-medium text-ink underline-offset-2 hover:underline"
              >
                {open.size >= blocks.length ? "Close all" : "Open all"}
              </button>
            </span>
          </div>
          {kind && missingSections.length && !canAddSection && limits ? (
            <p className="mb-2 text-[12px] text-muted">
              {page.name} has its {limits.max} sections. Remove one to add
              another{missingPages.length ? ", or add a page" : ""}.
            </p>
          ) : null}
          {kind && adding === "section" && canAddSection ? (
            <div className="mb-3 rounded-xl border border-[var(--studio-brand)]/50 bg-panel p-2">
              <div className="flex items-center justify-between px-1 pb-2 pt-0.5">
                <span className="text-[12.5px] font-medium text-ink">
                  Add a section to {page.name}
                </span>
                <button
                  type="button"
                  onClick={() => setAdding("")}
                  className="text-[12px] text-muted underline underline-offset-2 hover:text-ink"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {missingSections.map((c) => (
                  <button
                    key={c.type}
                    type="button"
                    onClick={() => addSection(c.type)}
                    className="rounded-lg border border-line px-2.5 py-2 text-left hover:border-[var(--studio-brand)]"
                  >
                    <span className="flex items-center gap-1 text-[12.5px] font-medium text-ink">
                      <Plus size={11} weight="bold" /> {sectionName(c.type)}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">
                      {c.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <ol className="flex flex-col gap-2">
            {blocks.map((b, i) => {
              const meta = sectionMeta[b.type];
              const variants = (meta?.variants ?? []).filter(
                (v) => v.value !== "free" || b.props.variant === "free",
              );
              const current = String(
                b.props.variant ?? variants[0]?.value ?? "",
              );
              const id = String(b.props.id);
              const isOpen = open.has(id) && variants.length > 1;
              const toggle = () => {
                const next = new Set(open);
                if (next.has(id)) next.delete(id);
                else {
                  next.add(id);
                  showInPreview(id);
                }
                setOpen(next);
              };
              return (
                <li
                  key={id}
                  data-sid={id}
                  className="rounded-xl border border-line bg-panel p-3"
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      disabled={variants.length < 2}
                      onClick={toggle}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-ink/8 text-[11.5px] font-semibold tabular-nums text-ink">
                        {i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-medium text-ink">
                          {sectionName(b.type)}
                        </span>
                        {!isOpen && variants.length > 1 ? (
                          <span className="block truncate text-[12px] text-muted">
                            {variants.find((v) => v.value === current)?.label ??
                              "Default"}{" "}
                            · {variants.length} layouts
                          </span>
                        ) : null}
                      </span>
                      {variants.length > 1 ? (
                        <CaretDown
                          size={14}
                          className={cx(
                            "ml-auto shrink-0 text-muted transition-transform",
                            isOpen && "rotate-180",
                          )}
                        />
                      ) : null}
                    </button>
                    {FIXED.has(b.type) ? (
                      <span className="text-[12px] text-muted">
                        {b.type === "Navbar"
                          ? "Always on top"
                          : "Always at the bottom"}
                      </span>
                    ) : (
                      <span className="flex gap-1">
                        {removable(b.type) ? (
                          <button
                            type="button"
                            aria-label={`Remove ${sectionName(b.type)} from ${page.name}`}
                            title="Remove this section"
                            onClick={() => removeSection(b.type)}
                            className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:border-red-400 hover:text-red-500"
                          >
                            <X size={13} />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          aria-label={`Move ${sectionName(b.type)} up`}
                          disabled={!canMove(i, -1)}
                          onClick={() => move(i, -1)}
                          className="grid size-8 place-items-center rounded-lg border border-line text-ink hover:border-ink/30 disabled:opacity-30"
                        >
                          <ArrowUp size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${sectionName(b.type)} down`}
                          disabled={!canMove(i, 1)}
                          onClick={() => move(i, 1)}
                          className="grid size-8 place-items-center rounded-lg border border-line text-ink hover:border-ink/30 disabled:opacity-30"
                        >
                          <ArrowDown size={14} />
                        </button>
                      </span>
                    )}
                  </div>
                  {!isOpen && variants.length > 1 ? (
                    <div className="mt-2.5 flex items-center gap-3 pl-[34px]">
                      <button
                        type="button"
                        onClick={toggle}
                        aria-label={`Change the ${sectionName(b.type)} layout`}
                        className="w-[92px] shrink-0 rounded-md border border-[var(--studio-brand)] p-1"
                      >
                        <Thumb
                          rects={
                            variants.find((v) => v.value === current)?.thumb ??
                            []
                          }
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompare(i)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-ink hover:border-ink/30"
                      >
                        <Columns size={14} /> Compare layouts
                      </button>
                    </div>
                  ) : null}
                  {isOpen ? (
                    <div
                      role="radiogroup"
                      aria-label={`Layout for ${sectionName(b.type)}`}
                      className="mt-2.5 grid grid-cols-3 gap-2 pl-[34px]"
                    >
                      {variants.map((v) => {
                        const on = current === v.value;
                        return (
                          <button
                            key={v.value}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            title={v.describe}
                            onClick={() => pick(i, v.value)}
                            className={cx(
                              "rounded-lg border p-1.5 text-left transition-colors",
                              on
                                ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_8%,transparent)]"
                                : "border-line hover:border-ink/30",
                            )}
                          >
                            <Thumb rects={v.thumb} />
                            <span
                              className={cx(
                                "mt-1 block truncate text-[11.5px]",
                                on ? "font-medium text-ink" : "text-muted",
                              )}
                            >
                              {v.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>

        <section className="min-w-0">
          <div className="lg:sticky lg:top-20">
            <div className="mb-2 text-[12px] text-muted">
              Draft preview{pages.length > 1 ? `: ${page.name}` : ""}
            </div>
            <div
              ref={preview}
              className="preview-scroll relative max-h-[calc(100dvh-140px)] overflow-y-auto rounded-2xl border border-line bg-white"
            >
              <div className="relative">
                {/* animated: with a fade or rise look, a page shrunk any other way never shows the
                    sections below the banner, and the preview looks empty. */}
                <PageFrame key={page.id} page={page} width={1280} animated />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-10"
                  style={{
                    backgroundImage: WATERMARK,
                    backgroundRepeat: "repeat",
                  }}
                />
              </div>
              <div className="pointer-events-none sticky bottom-3 ml-3 inline-block rounded-full bg-black/75 px-3 py-1 text-[11.5px] font-medium text-white">
                Draft layout · Our designer will redesign this · Scroll to see
                more
              </div>
            </div>
          </div>
        </section>
      </div>

      {compare !== null && blocks[compare] ? (
        <CompareLayouts
          block={blocks[compare]}
          page={page}
          onPick={(v) => {
            pick(compare, v);
            setCompare(null);
          }}
          onClose={() => setCompare(null)}
        />
      ) : null}
    </div>
  );
}

/** Every layout of one section, drawn for real side by side, so the client can compare before picking. */
function CompareLayouts({
  block,
  page,
  onPick,
  onClose,
}: {
  block: Block;
  page: SitePage;
  onPick: (variant: string) => void;
  onClose: () => void;
}) {
  const meta = sectionMeta[block.type];
  const variants = (meta?.variants ?? []).filter(
    (v) => v.value !== "free" || block.props.variant === "free",
  );
  const current = String(block.props.variant ?? variants[0]?.value ?? "");
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Compare layouts for ${nameOfSection(block.type)}`}
      tabIndex={-1}
      ref={(el) => el?.focus()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/55 p-4 outline-none md:p-8"
    >
      <div className="w-full max-w-[1200px] rounded-2xl border border-line bg-panel p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[17px] font-semibold text-ink">
              Compare layouts: {nameOfSection(block.type)}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              {variants.length} layouts, drawn as they would look. Click one to
              use it.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-ink hover:border-ink/30"
          >
            <X size={16} />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {variants.map((v) => {
            const on = v.value === current;
            const one: SitePage = {
              ...page,
              id: `${page.id}-${v.value}`,
              data: {
                ...page.data,
                content: [
                  {
                    ...block,
                    props: {
                      ...block.props,
                      variant: v.value,
                      sticky: false,
                      motion: "none",
                      parts: {},
                    },
                  },
                ],
              } as Data,
            };
            return (
              <button
                key={v.value}
                type="button"
                onClick={() => onPick(v.value)}
                className={cx(
                  "group flex flex-col overflow-hidden rounded-xl border-2 text-left transition-colors",
                  on
                    ? "border-[var(--studio-brand)]"
                    : "border-line hover:border-ink/40",
                )}
              >
                <div className="pointer-events-none max-h-[300px] overflow-hidden bg-white">
                  <PageFrame page={one} width={1280} animated />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-line px-3 py-2">
                  <span className="min-w-0">
                    <span className="block text-[13px] font-medium text-ink">
                      {v.label}
                      {on ? (
                        <span className="ml-2 rounded-full bg-[var(--studio-brand)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--studio-brand-ink)]">
                          Current
                        </span>
                      ) : null}
                    </span>
                    <span className="block truncate text-[11.5px] text-muted">
                      {v.describe}
                    </span>
                  </span>
                  <span className="shrink-0 text-[12px] font-medium text-ink opacity-0 transition-opacity group-hover:opacity-100">
                    Use this
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
