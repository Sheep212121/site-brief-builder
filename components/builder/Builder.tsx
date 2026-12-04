"use client";

import Link from "next/link";
import { ArrowCounterClockwise, Check, ChatText, X } from "@phosphor-icons/react";
import { useBuilder, useHydrated, type Step } from "@/lib/store";
import { briefProblems } from "@/lib/brief";
import { BriefStep } from "./BriefStep";
import { LayoutStep } from "./LayoutStep";
import { ReviewStep } from "./ReviewStep";
import { OpenBrief } from "./OpenBrief";
import { TemplateGallery } from "./TemplateGallery";
import { VersionHistory } from "./VersionHistory";
import { cx } from "@/components/ui";
import { Logo } from "@/components/Logo";

const steps: { key: Step; label: string }[] = [
  { key: "brief", label: "Brief" },
  { key: "layout", label: "Layout" },
  { key: "review", label: "Review & send" },
];

function Skeleton() {
  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 py-10 md:px-8 lg:grid-cols-[1fr_360px]" aria-busy="true" aria-label="Loading your brief">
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
  const pages = useBuilder((s) => s.pages);
  const notes = useBuilder((s) => s.designerNotes);
  const { setStep, reset, clearNotes } = useBuilder.getState();
  const briefOk = briefProblems(brief).length === 0;
  const current = steps.findIndex((s) => s.key === step);

  const canOpen = (k: Step) => k === "brief" || (k === "layout" && briefOk) || (k === "review" && briefOk && pages.length > 0);

  const go = (k: Step) => {
    setStep(k);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-4 border-b border-line bg-panel px-4 md:px-6">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Progress" className="mx-auto">
          <ol className="flex items-center gap-1 md:gap-2">
            {steps.map((s, i) => {
              const done = hydrated && i < current;
              const active = hydrated && i === current;
              const open = hydrated && canOpen(s.key);
              return (
                <li key={s.key} className="flex items-center gap-1 md:gap-2">
                  {i > 0 ? <span aria-hidden className={cx("h-px w-4 transition-colors duration-300 md:w-8", done || active ? "bg-[color-mix(in_srgb,var(--app-text)_40%,transparent)]" : "bg-line")} /> : null}
                  <button
                    type="button"
                    disabled={!open}
                    aria-current={active ? "step" : undefined}
                    aria-label={`Step ${i + 1}: ${s.label}${done ? " (done)" : ""}`}
                    onClick={() => go(s.key)}
                    className={cx(
                      "flex h-9 items-center gap-2 rounded-full px-2 text-sm transition-colors duration-150 md:px-3",
                      active ? "font-medium text-ink" : "text-muted",
                      open && !active && "hover:text-ink",
                      !open && "cursor-not-allowed opacity-50",
                    )}
                  >
                    <span
                      className={cx(
                        "grid size-6 place-items-center rounded-full text-[12px] font-semibold transition-all duration-300",
                        active ? "bg-primary text-primary-ink" : done ? "bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-accent" : "border border-line",
                      )}
                    >
                      {done ? <Check size={12} weight="bold" /> : i + 1}
                    </span>
                    <span className={cx(active ? "inline" : "hidden sm:inline")}>{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <TemplateGallery trigger="header" />
        <VersionHistory />
        <OpenBrief compact />
        <button
          type="button"
          onClick={() => confirm("Start over? This clears your brief and pages. A copy is kept in History.") && reset()}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] text-muted transition-colors hover:text-ink"
        >
          <ArrowCounterClockwise size={15} />
          <span className="hidden md:inline">Start over</span>
        </button>
      </header>

      {hydrated && notes ? (
        <div role="note" className="border-b border-line bg-panel">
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
        ) : step === "brief" ? (
          <BriefStep onNext={() => go("layout")} />
        ) : step === "layout" ? (
          <LayoutStep onNext={() => go("review")} />
        ) : (
          <ReviewStep onBack={() => go("layout")} onEdit={() => go("layout")} />
        )}
      </main>
    </div>
  );
}
