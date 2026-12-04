"use client";

import type { Data } from "@puckeditor/core";
import { useEffect, useMemo, useState } from "react";
import { Check, Copy, DeviceMobile, DownloadSimple, Monitor, PencilSimple, Plus, Printer } from "@phosphor-icons/react";
import { fontPairs, resolveFonts, resolvePalette, type VisualStyleId } from "@/lib/brief";
import { buildPlainDesignBrief } from "@/lib/prompt";
import { sectionMeta, variantOf } from "@/lib/sections-meta";
import { useBuilder, type SitePage } from "@/lib/store";
import {
  industryPresets,
  projectBriefForStyle,
  projectPageForStyle,
  styleById,
  visualStyles,
  type BlockItem,
} from "@/lib/visual-styles";
import { Btn, Select, cx } from "@/components/ui";
import { LayoutStep } from "../LayoutStep";
import { PageFrame } from "../PageFrame";
import { ReviewStep } from "../ReviewStep";
import { MiniStyleCardPreview } from "./MiniPreviews";

export type StudioPreviewTab = "compare" | "full" | "layout" | "review";

export function StudioPreviewStep({
  tab,
  onTabChange,
  onEditStep,
}: {
  tab: StudioPreviewTab;
  onTabChange: (t: StudioPreviewTab) => void;
  onEditStep: (step: "palette" | "style" | "sections" | "brand") => void;
}) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const ensureStudioPages = useBuilder((s) => s.ensureStudioPages);
  const commitVisualStyle = useBuilder((s) => s.commitVisualStyle);
  const toggleShortlistStyle = useBuilder((s) => s.toggleShortlistStyle);

  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [compareBlockId, setCompareBlockId] = useState<string>("");
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    ensureStudioPages();
  }, [ensureStudioPages]);

  const homePage = useMemo(() => pages.find((p) => p.id === "home") ?? pages[0], [pages]);
  const homeBlocks = useMemo(() => (homePage?.data.content ?? []) as BlockItem[], [homePage]);

  const shortlisted = useMemo<VisualStyleId[]>(() => {
    const raw = (brief.shortlistedStyles ?? []).filter((id) => visualStyles.some((s) => s.id === id)) as VisualStyleId[];
    if (raw.length) return raw;
    return [brief.visualStyle || "corporate"];
  }, [brief.shortlistedStyles, brief.visualStyle]);

  const activeStyleId: VisualStyleId = shortlisted.includes(brief.visualStyle as VisualStyleId)
    ? (brief.visualStyle as VisualStyleId)
    : shortlisted[0];

  const comparableBlocks = useMemo(
    () => homeBlocks.filter((b) => b.type !== "Navbar"),
    [homeBlocks],
  );

  const selectedBlockId = comparableBlocks.some((b) => b.props.id === compareBlockId)
    ? compareBlockId
    : (comparableBlocks[0]?.props.id ?? "");

  const selectedBlock = comparableBlocks.find((b) => b.props.id === selectedBlockId) ?? comparableBlocks[0];
  const frameWidth = device === "desktop" ? 1280 : 390;

  const chooseFullPage = (styleId: VisualStyleId) => {
    commitVisualStyle(styleId);
    onTabChange("full");
  };

  const selectStyleAndOpenBrief = (styleId: VisualStyleId) => {
    commitVisualStyle(styleId);
    onTabChange("review");
  };

  const activeBrief = useMemo(() => projectBriefForStyle(brief, activeStyleId), [brief, activeStyleId]);
  const activeFullPage = useMemo(
    () => (homePage ? projectPageForStyle(homePage, activeStyleId, activeBrief, true) : null),
    [homePage, activeStyleId, activeBrief],
  );

  const pal = resolvePalette(brief);
  const fonts = resolveFonts(activeBrief);
  const activeSpec = styleById(activeStyleId);
  const preset = industryPresets.find((p) => p.id === brief.industryPreset);

  const plainBriefText = useMemo(() => buildPlainDesignBrief(activeBrief, pages), [activeBrief, pages]);

  const downloadPlainTxt = () => {
    const blob = new Blob([plainBriefText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "website-design-brief.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const copyPlainBrief = async () => {
    await navigator.clipboard.writeText(plainBriefText);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2200);
  };

  if (tab === "layout") {
    return (
      <div className="flex flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-2.5 md:px-6 no-print">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-canvas p-1">
            {(
              [
                ["compare", "Compare styles"],
                ["full", "Full page"],
                ["layout", "Customize (Canva)"],
                ["review", "Brief & Export"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => onTabChange(k)}
                className={cx(
                  "rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
                  tab === k ? "bg-panel text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-[12px] text-muted">Drag, resize &amp; edit text directly — or add a New free canvas block from the left rail.</span>
        </div>
        <LayoutStep onNext={() => onTabChange("review")} />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1240px] flex-1 px-5 pb-20 pt-8 md:px-8">
        {/* Heading + mode switcher bar */}
        <div className="no-print mb-6">
          <h1 className="studio-heading text-4xl font-normal text-ink md:text-[2.75rem]">
            {tab === "compare" ? (
              <>
                Compare your <em>shortlist.</em>
              </>
            ) : tab === "review" ? (
              <>
                Your design <em>brief.</em>
              </>
            ) : (
              <>
                Your website <em>preview.</em>
              </>
            )}
          </h1>
          <p className="mt-2 text-[14px] text-muted">
            {brief.siteName || "Forma Atelier"} ·{" "}
            {tab === "compare"
              ? "Compare the same section side by side, then choose a style."
              : tab === "review"
                ? `Selected style: ${activeSpec.label}. Export a quick text brief, PDF, AI prompt or WordPress Elementor JSON.`
                : `${activeSpec.label} · Switch styles, inspect desktop/mobile, or customize in Canva Free Canvas.`}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div role="tablist" aria-label="Preview mode" className="inline-flex flex-wrap gap-1 rounded-xl bg-black/5 p-1">
              {(
                [
                  ["compare", "Compare styles"],
                  ["full", "Full page"],
                  ["layout", "Customize (Canva)"],
                  ["review", "Brief & Export"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => onTabChange(k)}
                  className={cx(
                    "rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                    tab === k ? "bg-panel text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "compare" || tab === "full" ? (
              <div className="inline-flex rounded-xl bg-black/5 p-1">
                <button
                  type="button"
                  onClick={() => setDevice("desktop")}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
                    device === "desktop" ? "bg-panel text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink",
                  )}
                >
                  <Monitor size={14} /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setDevice("mobile")}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors",
                    device === "mobile" ? "bg-panel text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink",
                  )}
                >
                  <DeviceMobile size={14} /> Mobile
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* COMPARE STYLES VIEW */}
        {tab === "compare" && homePage && selectedBlock ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="cmp-sec-select" className="text-[13px] font-medium text-ink">
                  Compare section
                </label>
                <Select
                  id="cmp-sec-select"
                  value={selectedBlock.props.id}
                  onChange={(e) => setCompareBlockId(e.target.value)}
                  className="h-9 w-auto min-w-44 text-[13px]"
                >
                  {comparableBlocks.map((b) => (
                    <option key={b.props.id} value={b.props.id}>
                      {b.type === "Hero" ? "Introduction" : sectionMeta[b.type]?.label ?? b.type}
                    </option>
                  ))}
                </Select>
                <span className="text-[12px] text-muted">
                  {variantOf(selectedBlock.type, String(selectedBlock.props.variant ?? ""))?.label ?? ""}
                </span>
              </div>

              {shortlisted.length < 3 ? (
                <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
                  <span>Add style:</span>
                  {visualStyles
                    .filter((s) => !shortlisted.includes(s.id))
                    .slice(0, 3)
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleShortlistStyle(s.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-panel px-2.5 py-1 text-[11px] font-medium text-ink hover:border-ink/40"
                      >
                        <Plus size={10} /> {s.label}
                      </button>
                    ))}
                </div>
              ) : null}
            </div>

            <div className={cx("grid gap-5", shortlisted.length === 1 ? "max-w-3xl" : shortlisted.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3")}>
              {shortlisted.map((sid) => {
                const spec = styleById(sid);
                const sBrief = projectBriefForStyle(brief, sid);
                const sFullPage = projectPageForStyle(homePage, sid, sBrief, false);
                const matchingBlock =
                  ((sFullPage.data.content ?? []) as BlockItem[]).find((b) => b.props.id === selectedBlock.props.id) ??
                  selectedBlock;
                const sOneSectionPage: SitePage = {
                  id: `cmp-${sid}`,
                  name: spec.label,
                  data: { root: { props: {} }, content: [matchingBlock] } as Data,
                };
                return (
                  <div key={sid} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_14px_40px_-28px_rgba(0,0,0,0.25)]">
                    <div className="border-b border-line px-5 py-4">
                      <h2 className="studio-heading text-2xl font-normal text-ink">{spec.label}</h2>
                      <p className="mt-0.5 text-[12px] text-muted">{spec.describe}</p>
                    </div>
                    <div className={cx("flex-1 bg-canvas/60 p-4", device === "mobile" && "flex justify-center")}>
                      <div className={cx("overflow-hidden rounded-xl border border-line bg-white shadow-sm", device === "mobile" ? "w-[290px]" : "w-full")}>
                        <PageFrame page={sOneSectionPage} width={frameWidth} brief={sBrief} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-panel px-4 py-3">
                      <Btn variant="ghost" size="sm" onClick={() => chooseFullPage(sid)}>
                        View full page
                      </Btn>
                      <Btn
                        size="sm"
                        onClick={() => selectStyleAndOpenBrief(sid)}
                        style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
                      >
                        Use {spec.label} &amp; review brief
                      </Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* FULL PAGE PREVIEW */}
        {tab === "full" && activeFullPage ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="mb-1.5 text-[12px] font-medium text-muted">Shortlisted styles</div>
                <div className="inline-flex flex-wrap gap-1 rounded-xl bg-black/5 p-1">
                  {shortlisted.map((sid) => {
                    const st = styleById(sid);
                    const on = sid === activeStyleId;
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => commitVisualStyle(sid)}
                        className={cx(
                          "rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                          on ? "bg-panel text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink",
                        )}
                      >
                        {st.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onEditStep("style")}
                    className="rounded-lg px-3 py-1.5 text-[12px] text-muted hover:text-ink"
                  >
                    + Compare all 6
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Btn variant="ghost" size="sm" onClick={() => onTabChange("layout")}>
                  <PencilSimple size={14} /> Customize in Canva Canvas
                </Btn>
                <Btn
                  size="sm"
                  onClick={() => selectStyleAndOpenBrief(activeStyleId)}
                  style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
                >
                  Use this style &amp; review brief
                </Btn>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_20px_60px_-30px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between border-b border-line bg-canvas/50 px-4 py-2.5 text-[12px] font-medium text-muted">
                <span>Homepage · {activeSpec.label}</span>
                <span>{device === "desktop" ? "1280px Desktop" : "390px Mobile"}</span>
              </div>
              <div className={cx("bg-canvas/40 p-4 md:p-6", device === "mobile" && "flex justify-center")}>
                <div
                  className={cx(
                    "overflow-hidden rounded-xl border border-line bg-white shadow-sm",
                    device === "mobile" ? "w-[370px] max-w-full" : "w-full",
                  )}
                >
                  <PageFrame page={activeFullPage} width={frameWidth} brief={activeBrief} />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* DESIGN BRIEF & EXPORT */}
        {tab === "review" ? (
          <div className="space-y-10">
            {/* Style Studio Visual Summary Card */}
            <section className="rounded-2xl border border-line bg-panel p-6 shadow-[0_20px_60px_-32px_rgba(0,0,0,0.28)]">
              <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
                <div>
                  <div className="text-[12px] font-medium text-muted">
                    Selected style · <strong className="text-ink">{activeSpec.label}</strong>
                  </div>
                  <div className="text-[13px] text-muted">
                    {brief.siteName || "Forma Atelier"} · {preset?.label ?? "Architecture"}
                  </div>
                  <div className="mt-3">
                    <MiniStyleCardPreview brief={activeBrief} styleId={activeStyleId} />
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 text-[12px] font-semibold text-ink">Brand colours</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Primary", hex: pal.accent },
                        { label: "Secondary", hex: pal.secondary },
                        { label: "Accent", hex: pal.surface },
                      ].map((sw) => (
                        <div key={sw.label} className="rounded-lg border border-line bg-canvas/40 p-2">
                          <div className="flex items-center gap-1.5">
                            <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: sw.hex }} />
                            <span className="text-[11px] font-medium text-ink">{sw.label}</span>
                          </div>
                          <div className="mt-1 font-mono text-[10px] uppercase text-muted">{sw.hex}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-5">
                  <div>
                    <div className="mb-2 text-[12px] font-semibold text-ink">Homepage order</div>
                    <div className="divide-y divide-line rounded-xl border border-line bg-canvas/25 text-[13px]">
                      {comparableBlocks.map((b, i) => {
                        const label = b.type === "Hero" ? "Introduction" : sectionMeta[b.type]?.label ?? b.type;
                        const vLabel = b.type === "Hero" ? "" : variantOf(b.type, String(b.props.variant ?? ""))?.label ?? "";
                        return (
                          <div key={b.props.id} className="flex items-center justify-between gap-4 px-3.5 py-2">
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                              <span className="font-medium text-ink">{label}</span>
                            </div>
                            <span className="text-[12px] text-muted">{vLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-3 rounded-xl border border-line bg-canvas/30 p-3.5 text-[12px] sm:grid-cols-3">
                    <div>
                      <div className="text-muted">Headline</div>
                      <div className="mt-0.5 font-medium text-ink">{brief.headline || "Space for better living."}</div>
                    </div>
                    <div>
                      <div className="text-muted">Typeface</div>
                      <div className="mt-0.5 font-medium text-ink">
                        {brief.customTypography
                          ? `${fonts.heading} + ${fonts.body}`
                          : `Template default (${fontPairs.find((f) => f.value === activeSpec.defaultFonts)?.heading ?? fonts.heading})`}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted">Other shortlisted styles</div>
                      <div className="mt-0.5 font-medium text-ink">
                        {shortlisted
                          .filter((id) => id !== activeStyleId)
                          .map((id) => styleById(id).label)
                          .join(", ") || "None"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={downloadPlainTxt}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink underline underline-offset-4 hover:text-muted"
                >
                  <DownloadSimple size={15} /> Download text
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  {copiedBrief ? (
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-accent">
                      <Check size={14} weight="bold" /> Copied. Your brief is ready to paste.
                    </span>
                  ) : null}
                  <Btn variant="ghost" size="sm" onClick={() => window.print()}>
                    <Printer size={14} /> Print / Save PDF
                  </Btn>
                  <Btn
                    size="sm"
                    onClick={copyPlainBrief}
                    style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
                  >
                    <Copy size={14} /> {copiedBrief ? "Copied" : "Copy brief"}
                  </Btn>
                </div>
              </div>
            </section>

            {/* Full Brief Builder Export Pack (AI Prompt + Elementor JSON + Screenshots ZIP) */}
            <div className="no-print border-t border-line pt-6">
              <ReviewStep onBack={() => onTabChange("full")} onEdit={() => onTabChange("layout")} />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
