"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowCounterClockwise, CaretDown, ChatText, X } from "@phosphor-icons/react";
import { resolvePalette } from "@/lib/brief";
import { useBuilder, useHydrated, type Step } from "@/lib/store";
import { cx } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { OpenBrief } from "./OpenBrief";
import { TemplateGallery } from "./TemplateGallery";
import { VersionHistory } from "./VersionHistory";
import { PaletteStep } from "./studio/PaletteStep";
import { StyleStep } from "./studio/StyleStep";
import { SectionsStep } from "./studio/SectionsStep";
import { BrandStep } from "./studio/BrandStep";
import { StudioPreviewStep, type StudioPreviewTab } from "./studio/StudioPreviewStep";

const studioSteps: { key: "palette" | "style" | "sections" | "brand"; n: number; label: string }[] = [
  { key: "palette", n: 1, label: "Palette" },
  { key: "style", n: 2, label: "Style" },
  { key: "sections", n: 3, label: "Sections" },
  { key: "brand", n: 4, label: "Brand details" },
];

function Skeleton() {
  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 py-10 md:px-8 lg:grid-cols-[1fr_360px]" aria-busy="true" aria-label="Loading Style Studio">
      <div className="flex flex-col gap-4">
        <div className="h-9 w-72 animate-pulse rounded-lg bg-line" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-line" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="mt-4 h-40 animate-pulse rounded-2xl bg-line/70" />
        ))}
      </div>
      <div className="hidden h-[420px] animate-pulse rounded-2xl bg-line/70 lg:block" />
    </div>
  );
}

export function Builder() {
  const hydrated = useHydrated();
  const step = useBuilder((s) => s.step);
  const brief = useBuilder((s) => s.brief);
  const notes = useBuilder((s) => s.designerNotes);
  const { setStep, reset, clearNotes } = useBuilder.getState();

  const [previewTab, setPreviewTab] = useState<StudioPreviewTab>("compare");
  const [editMenuOpen, setEditMenuOpen] = useState(false);
  const editMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!editMenuRef.current?.contains(e.target as Node)) setEditMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [editMenuOpen]);

  const go = (k: Step) => {
    setStep(k);
    window.scrollTo({ top: 0 });
  };

  const openPreviewTab = (t: StudioPreviewTab) => {
    setPreviewTab(t);
    if (t === "layout") go("layout");
    else if (t === "review") go("review");
    else go("preview");
  };

  const inPreviewShell = step === "preview" || step === "layout" || step === "review";
  const resolvedTab: StudioPreviewTab = step === "layout" ? "layout" : step === "review" ? "review" : previewTab;

  const pal = resolvePalette(brief);
  const brandVars = {
    "--studio-brand": pal.accent,
    "--studio-brand-ink": pal.accentInk,
    "--accent": pal.accent,
    "--accent-ink": pal.accentInk,
  } as CSSProperties;

  return (
    <div style={brandVars} className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-panel px-4 md:px-6 no-print">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Logo />
          <span className="hidden rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted lg:inline-block">
            Style Studio
          </span>
        </Link>

        {!inPreviewShell ? (
          <nav aria-label="Studio steps" className="ml-auto flex items-center gap-1 md:gap-2">
            {studioSteps.map((s) => {
              const active = hydrated && step === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => go(s.key)}
                  aria-current={active ? "step" : undefined}
                  className={cx(
                    "relative flex h-10 items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors",
                    active ? "font-semibold text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  <span
                    className={cx(
                      "grid size-5 place-items-center rounded-full text-[11px] font-semibold transition-colors",
                      active ? "" : "border border-line text-muted",
                    )}
                    style={active ? { background: "var(--studio-brand)", color: "var(--studio-brand-ink)" } : undefined}
                  >
                    {s.n}
                  </span>
                  <span className="hidden sm:inline">{s.label}</span>
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute inset-x-2 -bottom-[12px] h-[2px] rounded-full"
                      style={{ background: "var(--studio-brand)" }}
                    />
                  ) : null}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => openPreviewTab("full")}
              className="ml-1 hidden items-center gap-1.5 rounded-full border border-line bg-canvas/70 px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-ink/40 md:inline-flex"
            >
              5 Preview &amp; Canvas
            </button>
          </nav>
        ) : (
          <div ref={editMenuRef} className="relative ml-auto">
            <button
              type="button"
              onClick={() => setEditMenuOpen(!editMenuOpen)}
              aria-expanded={editMenuOpen}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-panel px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-ink/40"
            >
              Edit a step <CaretDown size={13} className={cx("transition-transform", editMenuOpen && "rotate-180")} />
            </button>
            {editMenuOpen ? (
              <div className="absolute right-0 top-full z-50 mt-1.5 w-52 rounded-xl border border-line bg-panel p-1.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.28)]">
                {studioSteps.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setEditMenuOpen(false);
                      go(s.key);
                    }}
                    className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[13px] text-ink hover:bg-canvas"
                  >
                    <span className="text-[11px] font-semibold text-muted">{s.n}.</span>
                    {s.label}
                  </button>
                ))}
                <div className="my-1 border-t border-line" />
                <button
                  type="button"
                  onClick={() => {
                    setEditMenuOpen(false);
                    openPreviewTab("layout");
                  }}
                  className="flex h-9 w-full items-center rounded-lg px-3 text-left text-[13px] text-ink hover:bg-canvas"
                >
                  Customize in Canva Canvas
                </button>
              </div>
            ) : null}
          </div>
        )}

        <div className="hidden h-5 w-px bg-line md:block" />

        <div className="flex items-center gap-0.5">
          <TemplateGallery trigger="header" />
          <VersionHistory />
          <OpenBrief compact />
          <button
            type="button"
            onClick={() => confirm("Start over? This clears your brief and pages. A copy is kept in History.") && reset()}
            title="Start over"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-muted transition-colors hover:text-ink"
          >
            <ArrowCounterClockwise size={15} />
            <span className="hidden xl:inline">Start over</span>
          </button>
        </div>
      </header>

      {hydrated && notes ? (
        <div role="note" className="border-b border-line bg-panel no-print">
          <div className="mx-auto flex max-w-[1280px] items-start gap-3 px-5 py-3 md:px-8">
            <ChatText size={18} className="mt-0.5 shrink-0 text-accent" />
            <p className="min-w-0 flex-1 whitespace-pre-line text-sm">
              <span className="font-medium">Note from the designer: </span>
              {notes}
            </p>
            <button type="button" aria-label="Hide the note" onClick={clearNotes} className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:text-ink">
              <X size={14} />
            </button>
          </div>
        </div>
      ) : null}

      <main className="flex flex-1 flex-col">
        {!hydrated ? (
          <Skeleton />
        ) : step === "palette" ? (
          <PaletteStep onNext={() => go("style")} />
        ) : step === "style" ? (
          <StyleStep onBack={() => go("palette")} onNext={() => go("sections")} />
        ) : step === "sections" ? (
          <SectionsStep
            onBack={() => go("style")}
            onNext={() => go("brand")}
            onOpenCanvas={() => openPreviewTab("layout")}
          />
        ) : step === "brand" ? (
          <BrandStep
            onBack={() => go("sections")}
            onNext={() => openPreviewTab(brief.shortlistedStyles && brief.shortlistedStyles.length > 1 ? "compare" : "full")}
          />
        ) : (
          <StudioPreviewStep
            tab={resolvedTab}
            onTabChange={openPreviewTab}
            onEditStep={(s) => go(s)}
          />
        )}
      </main>
    </div>
  );
}
