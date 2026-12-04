"use client";

import type { Data } from "@puckeditor/core";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Sparkle, X } from "@phosphor-icons/react";
import { sectionMeta, variantOf } from "@/lib/sections-meta";
import { useBuilder, type SitePage } from "@/lib/store";
import { createSectionBlock, styleById, type BlockItem } from "@/lib/visual-styles";
import { defaultFreeBox, newElement, type ElKind } from "@/components/sections/elements";

const starterFreeItems = () =>
  (["heading", "text", "button", "image"] as ElKind[]).map((k, idx) => {
    const el = newElement(k);
    return { ...el, ...defaultFreeBox(el, idx) };
  });
import { Btn, Select, cx } from "@/components/ui";
import { MiniSectionCardPreview } from "./MiniPreviews";
import { PageFrame } from "../PageFrame";

type StudioCategory = "all" | "company" | "offer" | "credibility" | "visitor" | "custom";

const libraryCategories: { value: StudioCategory; label: string }[] = [
  { value: "all", label: "All sections" },
  { value: "company", label: "Company & people" },
  { value: "offer", label: "Products & services" },
  { value: "credibility", label: "Work & credibility" },
  { value: "visitor", label: "Visitor resources" },
  { value: "custom", label: "Custom & Free Canvas" },
];

const catalogSections: { type: string; studioLabel: string; category: Exclude<StudioCategory, "all"> }[] = [
  { type: "ImageText", studioLabel: "About", category: "company" },
  { type: "Team", studioLabel: "Team", category: "company" },
  { type: "Values", studioLabel: "Values", category: "company" },
  { type: "Milestones", studioLabel: "Milestones", category: "company" },
  { type: "Features", studioLabel: "Services", category: "offer" },
  { type: "Products", studioLabel: "Products", category: "offer" },
  { type: "Pricing", studioLabel: "Pricing", category: "offer" },
  { type: "Process", studioLabel: "Process", category: "offer" },
  { type: "Gallery", studioLabel: "Gallery", category: "credibility" },
  { type: "Portfolio", studioLabel: "Portfolio", category: "credibility" },
  { type: "CaseStudy", studioLabel: "Case study", category: "credibility" },
  { type: "Testimonials", studioLabel: "Testimonials", category: "credibility" },
  { type: "Logos", studioLabel: "Clients", category: "credibility" },
  { type: "Stats", studioLabel: "Key stats", category: "credibility" },
  { type: "Faq", studioLabel: "FAQ", category: "visitor" },
  { type: "Insights", studioLabel: "Insights", category: "visitor" },
  { type: "Locations", studioLabel: "Locations", category: "visitor" },
  { type: "Elements", studioLabel: "Free Canvas (Canva)", category: "custom" },
];

export function SectionsStep({
  onBack,
  onNext,
  onOpenCanvas,
}: {
  onBack: () => void;
  onNext: () => void;
  onOpenCanvas: () => void;
}) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const ensureStudioPages = useBuilder((s) => s.ensureStudioPages);
  const setHomeSections = useBuilder((s) => s.setHomeSections);

  const [cat, setCat] = useState<StudioCategory>("all");
  const [modalType, setModalType] = useState<string | null>(null);
  const [modalBlockId, setModalBlockId] = useState<string | null>(null);
  const modalRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ensureStudioPages();
  }, [ensureStudioPages]);

  const homePage = pages.find((p) => p.id === "home") ?? pages[0];
  const content = useMemo(() => (homePage?.data.content ?? []) as BlockItem[], [homePage]);

  const heroBlock = content.find((b) => b.type === "Hero");
  const contactBlock = content.find((b) => b.type === "Contact");
  const middleBlocks = useMemo(
    () => content.filter((b) => b.type !== "Navbar" && b.type !== "Hero" && b.type !== "Contact" && b.type !== "Footer"),
    [content],
  );

  const visibleCatalog = useMemo(
    () => (cat === "all" ? catalogSections : catalogSections.filter((s) => s.category === cat)),
    [cat],
  );

  const openModal = (type: string, existingId?: string) => {
    setModalType(type);
    setModalBlockId(existingId ?? null);
    modalRef.current?.showModal();
  };

  const closeModal = () => {
    setModalType(null);
    setModalBlockId(null);
    modalRef.current?.close();
  };

  const insertBeforeBottom = (list: BlockItem[], block: BlockItem) => {
    const idx = list.findIndex((b) => b.type === "Contact" || b.type === "Footer" || b.type === "Cta");
    if (idx === -1) return [...list, block];
    return [...list.slice(0, idx), block, ...list.slice(idx)];
  };

  const addOrPickVariant = (type: string, variantValue: string) => {
    setHomeSections((cur) => {
      const target = modalBlockId ? cur.find((b) => b.props.id === modalBlockId) : cur.find((b) => b.type === type);
      if (target) {
        return cur.map((b) =>
          b.props.id === target.props.id
            ? {
                ...b,
                props: {
                  ...b.props,
                  variant: variantValue,
                  ...(type === "Elements" && variantValue === "free" && !(b.props.items as unknown[])?.length
                    ? { canvasHeight: 460, items: starterFreeItems() }
                    : {}),
                },
              }
            : b,
        );
      }
      const spec = styleById(brief.visualStyle);
      const extraProps: Record<string, unknown> = { variant: variantValue };
      if (type === "Elements" && variantValue === "free") {
        extraProps.canvasHeight = 460;
        extraProps.items = starterFreeItems();
      } else if (!variantValue && spec.sectionVariants[type]) {
        extraProps.variant = spec.sectionVariants[type];
      }
      const created = createSectionBlock(type as Parameters<typeof createSectionBlock>[0], extraProps);
      return insertBeforeBottom(cur, created);
    });
  };

  const quickAddFreeCanvas = () => {
    setHomeSections((cur) =>
      insertBeforeBottom(
        cur,
        createSectionBlock("Elements", {
          variant: "free",
          canvasHeight: 460,
          heading: "Custom Canvas Block",
          items: starterFreeItems(),
        }),
      ),
    );
  };

  const toggleSectionPresence = (type: string) => {
    const existing = modalBlockId ? content.find((b) => b.props.id === modalBlockId) : content.find((b) => b.type === type);
    if (existing) {
      setHomeSections((cur) => cur.filter((b) => b.props.id !== existing.props.id));
    } else {
      const spec = styleById(brief.visualStyle);
      const v = type === "Elements" ? "free" : (spec.sectionVariants[type] ?? sectionMeta[type]?.variants[0]?.value ?? "");
      addOrPickVariant(type, v);
    }
  };

  const moveMiddle = (blockId: string, dir: -1 | 1) => {
    setHomeSections((cur) => {
      const mIdx = middleBlocks.findIndex((b) => b.props.id === blockId);
      const targetMiddle = middleBlocks[mIdx + dir];
      if (mIdx < 0 || !targetMiddle) return cur;
      const a = cur.findIndex((b) => b.props.id === blockId);
      const b = cur.findIndex((b) => b.props.id === targetMiddle.props.id);
      if (a < 0 || b < 0) return cur;
      const next = [...cur];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const activeModalMeta = modalType ? sectionMeta[modalType] : null;
  const activeModalBlock = modalType
    ? modalBlockId
      ? content.find((b) => b.props.id === modalBlockId)
      : content.find((b) => b.type === modalType)
    : null;
  const activeModalVariant = String(
    activeModalBlock?.props.variant ?? (modalType ? sectionMeta[modalType]?.variants[0]?.value : ""),
  );

  const previewPageFor = (type: string, variant: string): SitePage => {
    const baseBlock = activeModalBlock ?? createSectionBlock(type as Parameters<typeof createSectionBlock>[0]);
    const block: BlockItem = {
      type,
      props: {
        ...baseBlock.props,
        variant,
        id: `${baseBlock.props.id}-${variant}`,
        ...(type === "Elements" && variant === "free" && !(baseBlock.props.items as unknown[])?.length
          ? { canvasHeight: 460, items: starterFreeItems() }
          : {}),
      },
    };
    return {
      id: `cmp-${type}-${variant}`,
      name: variant,
      data: { root: { props: {} }, content: [block] } as Data,
    };
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-28 pt-9 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="studio-heading text-4xl font-normal text-ink md:text-[2.75rem]">
              Compose your <em>homepage.</em>
            </h1>
            <p className="mt-2.5 max-w-[58ch] text-[15px] text-muted">
              Tap a section to compare its layouts, add Free Canvas blocks, and arrange your page outline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Btn variant="ghost" size="sm" onClick={quickAddFreeCanvas}>
              <Plus size={14} /> Add Free Canvas (Canva)
            </Btn>
            <Btn variant="quiet" size="sm" onClick={onOpenCanvas}>
              <Sparkle size={14} /> Open Canvas Editor
            </Btn>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold text-ink">Section library</h2>
              <Select
                aria-label="Filter sections by category"
                value={cat}
                onChange={(e) => setCat(e.target.value as StudioCategory)}
                className="h-9 w-auto min-w-44 text-[13px]"
              >
                {libraryCategories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3">
              {visibleCatalog.map((item) => {
                const count = content.filter((b) => b.type === item.type).length;
                const on = count > 0;
                const meta = sectionMeta[item.type];
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => openModal(item.type)}
                    className={cx(
                      "flex flex-col rounded-xl border bg-panel p-2 text-left transition-all",
                      on
                        ? "border-ink ring-1 ring-ink shadow-[0_8px_22px_-16px_rgba(0,0,0,0.3)]"
                        : "border-line hover:border-ink/35",
                    )}
                  >
                    <MiniSectionCardPreview type={item.type} brief={brief} />
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-1 pb-0.5">
                      <div className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-ink">{item.studioLabel}</span>
                        <span className="block text-[11px] text-muted">{meta?.variants.length ?? 1} layouts</span>
                      </div>
                      <span
                        className={cx(
                          "grid size-5 shrink-0 place-items-center rounded-full border text-[11px]",
                          on ? "border-transparent" : "border-line text-muted",
                        )}
                        style={on ? { background: "var(--studio-brand, var(--accent))", color: "var(--studio-brand-ink, #fff)" } : undefined}
                      >
                        {on ? <Check size={11} weight="bold" /> : <Plus size={11} />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="rounded-2xl border border-line bg-panel p-4 shadow-[0_14px_40px_-28px_rgba(0,0,0,0.22)] lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-ink">Page outline</h2>
              <span className="text-[12px] text-muted">{middleBlocks.length} selected</span>
            </div>

            <div className="divide-y divide-line rounded-xl border border-line bg-canvas/35 text-[13px]">
              {/* Top Hero slot */}
              <button
                type="button"
                onClick={() => heroBlock && openModal("Hero", heroBlock.props.id)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-panel/70"
              >
                <span className="font-medium text-muted">
                  Introduction
                  {heroBlock ? (
                    <span className="ml-1.5 text-[11px] font-normal">
                      · {variantOf("Hero", String(heroBlock.props.variant ?? ""))?.label ?? "Hero"}
                    </span>
                  ) : null}
                </span>
                <span className="text-[11px] text-muted">Fixed</span>
              </button>

              {/* Middle reorderable sections */}
              {middleBlocks.map((b, i) => {
                const catalogMatch = catalogSections.find((c) => c.type === b.type);
                const label = catalogMatch?.studioLabel ?? sectionMeta[b.type]?.label ?? b.type;
                const vLabel = variantOf(b.type, String(b.props.variant ?? ""))?.label ?? "Default";
                return (
                  <div key={b.props.id} className="flex items-center gap-2 px-3 py-2.5 bg-panel/75">
                    <button
                      type="button"
                      onClick={() => openModal(b.type, b.props.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-[13px] font-medium text-ink">{label}</div>
                      <div className="truncate text-[11px] text-muted">{vLabel}</div>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${label} up`}
                        disabled={i === 0}
                        onClick={() => moveMiddle(b.props.id, -1)}
                        className="grid size-6 place-items-center rounded border border-line bg-panel text-muted hover:text-ink disabled:opacity-35"
                      >
                        <ArrowUp size={11} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${label} down`}
                        disabled={i === middleBlocks.length - 1}
                        onClick={() => moveMiddle(b.props.id, 1)}
                        className="grid size-6 place-items-center rounded border border-line bg-panel text-muted hover:text-ink disabled:opacity-35"
                      >
                        <ArrowDown size={11} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${label}`}
                        onClick={() => setHomeSections((cur) => cur.filter((x) => x.props.id !== b.props.id))}
                        className="grid size-6 place-items-center rounded text-muted hover:bg-black/5 hover:text-ink"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Bottom Contact slot */}
              <button
                type="button"
                onClick={() => contactBlock && openModal("Contact", contactBlock.props.id)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-panel/70"
              >
                <span className="font-medium text-muted">
                  Contact
                  {contactBlock ? (
                    <span className="ml-1.5 text-[11px] font-normal">
                      · {variantOf("Contact", String(contactBlock.props.variant ?? ""))?.label ?? "Form"}
                    </span>
                  ) : null}
                </span>
                <span className="text-[11px] text-muted">Fixed</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Section layout comparison modal */}
      <dialog
        ref={modalRef}
        onClose={() => {
          setModalType(null);
          setModalBlockId(null);
        }}
        onClick={(e) => e.target === modalRef.current && closeModal()}
        aria-labelledby="sec-layout-modal-title"
        className="m-auto h-[min(820px,calc(100dvh-2rem))] w-[min(1080px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop:bg-black/35"
      >
        {modalType && activeModalMeta ? (
          <div className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted">Section layout</div>
                <h2 id="sec-layout-modal-title" className="studio-heading text-3xl font-normal">
                  {catalogSections.find((c) => c.type === modalType)?.studioLabel ?? activeModalMeta.label}
                </h2>
                <p className="mt-1 text-[13px] text-muted">Select the layout you want on your homepage.</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="grid size-9 place-items-center rounded-full border border-line text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto bg-canvas/50 p-5">
              <div className={cx("grid gap-4", activeModalMeta.variants.length <= 2 ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3")}>
                {activeModalMeta.variants.map((v) => {
                  const chosen = activeModalVariant === v.value && !!activeModalBlock;
                  return (
                    <button
                      key={v.value}
                      type="button"
                      onClick={() => addOrPickVariant(modalType, v.value)}
                      className={cx(
                        "flex flex-col overflow-hidden rounded-xl border bg-panel text-left transition-all",
                        chosen ? "border-ink ring-1 ring-ink shadow-md" : "border-line hover:border-ink/35",
                      )}
                    >
                      <div className="max-h-72 overflow-hidden border-b border-line bg-canvas/30">
                        <PageFrame page={previewPageFor(modalType, v.value)} width={1200} brief={brief} />
                      </div>
                      <div className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-ink">{v.label}</div>
                          <p className="truncate text-[11px] text-muted" title={v.describe}>
                            {v.describe}
                          </p>
                        </div>
                        <span
                          className={cx(
                            "grid size-5 shrink-0 place-items-center rounded-full border",
                            chosen ? "border-transparent" : "border-line text-transparent",
                          )}
                          style={chosen ? { background: "var(--studio-brand, var(--accent))", color: "var(--studio-brand-ink, #fff)" } : undefined}
                        >
                          <Check size={11} weight="bold" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line bg-panel px-6 py-3.5">
              {modalType !== "Hero" && modalType !== "Contact" && modalType !== "Footer" ? (
                <button
                  type="button"
                  onClick={() => {
                    toggleSectionPresence(modalType);
                    closeModal();
                  }}
                  className="text-[13px] font-medium text-muted underline underline-offset-4 hover:text-ink"
                >
                  {activeModalBlock ? "Remove from homepage" : "Add to homepage"}
                </button>
              ) : (
                <span className="text-[12px] text-muted">This anchor section stays on your homepage.</span>
              )}
              <Btn
                size="sm"
                onClick={closeModal}
                style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
              >
                Done
              </Btn>
            </div>
          </div>
        ) : null}
      </dialog>

      <div className="studio-footer sticky bottom-0 z-30 border-t border-line bg-panel/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="hidden gap-1 sm:inline-flex" aria-hidden>
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full bg-line" />
              <span className="h-1 w-4 rounded-full bg-line" />
            </span>
            <span>Step 3 of 5 · {middleBlocks.length} sections selected</span>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBack} className="text-[13px] font-medium text-muted underline underline-offset-4 hover:text-ink">
              Back
            </button>
            <Btn
              onClick={onNext}
              style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
            >
              Brand details
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
