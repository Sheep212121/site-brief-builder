"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CaretUp,
  ChatText,
  Check,
  CheckCircle,
  LockSimple,
  LockSimpleOpen,
  ShareNetwork,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { decodeUrlSnapshot, encodeDraftSnapshot } from "@/lib/share";
import { useStudio } from "@/lib/studio";
import { useBuilder, useHydrated, useVersion, type Step } from "@/lib/store";
import { cx } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { WhatsAppHelp } from "@/components/WhatsAppHelp";
import { OpenBrief } from "./OpenBrief";
import { DMStudio } from "./DMStudio";
import { StudioUnlock } from "./StudioUnlock";
import { VersionHistory } from "./VersionHistory";
import { applyStructure, priceOf, StructureStep } from "./StructureStep";
import { quote, quotedItems, rm } from "@/lib/pricing";
import {
  structureFields,
  structureOf,
  structureProblems,
  syncSite,
} from "@/lib/structure";
import { BusinessStep } from "./BusinessStep";
import { LookStep } from "./LookStep";
import { ConfirmStep, ReviewPriceStep } from "./SendStep";
import { leadDone, LeadModal } from "./LeadCapture";

/**
 * The client flow: four steps. The company details ("confirm") are the second half of step 4. The older six-step
 * screens (FeaturesStep, ArrangeStep, AnimationShowcase and the ones before them) stay in the code, not reachable.
 */
const clientSteps: { key: ClientStep; n: number; label: string }[] = [
  { key: "business", n: 1, label: "Your business" },
  { key: "structure", n: 2, label: "Your pages" },
  { key: "look", n: 3, label: "Your look" },
  { key: "review", n: 4, label: "Price and send" },
];
type ClientStep = "business" | "structure" | "look" | "review" | "confirm";
const isClientStep = (s: string): s is ClientStep =>
  s === "confirm" || clientSteps.some((c) => c.key === s);

/**
 * Every step, every screen: Back, the estimated total and Next sit in one bar at the bottom, so the way on is never
 * below the fold or on top of a step's own buttons, and the price is never a surprise. Tap the total for what makes it up.
 */
function StepBar({
  view,
  problems,
  go,
}: {
  view: ClientStep;
  problems: string[];
  go: (k: Step) => void;
}) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const [open, setOpen] = useState(false);
  const i = clientSteps.findIndex((s) => s.key === view);
  const prev = clientSteps[i - 1];
  const next = clientSteps[i + 1];
  // On the first two steps the pages aren't rebuilt yet: price them as they will be when the client moves on.
  const st = structureOf(brief);
  const q = !pages.length
    ? priceOf(brief, st)
    : view === "structure" || view === "business"
      ? quote({ ...brief, ...structureFields(st) }, syncSite(st, pages))
      : quote(brief, pages);
  const quoted = quotedItems(brief, q);
  // Before the first answer there is nothing to price yet.
  const unanswered = !pages.length && !brief.chose?.business;
  const blocked =
    view === "business"
      ? unanswered
      : view === "structure" && problems.length > 0;
  const lines = [
    [q.pkg.label, q.pkg.price],
    ["Extra pages and sections", q.extraPagesTotal + q.extraSectionsTotal],
    ["Features", q.addonsTotal],
    ["Animation, video and effects", q.animationsTotal + q.looksTotal],
  ].filter(([, v], n) => n === 0 || (v as number) > 0) as [
    string,
    number | null,
  ][];
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-panel px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 md:px-8 no-print">
      <div className="mx-auto max-w-[1696px]">
        {open && !unanswered ? (
          <div
            id="price-breakdown"
            className="mb-2.5 border-b border-line pb-2.5 text-[12.5px] md:ml-auto md:max-w-sm"
          >
            <dl className="flex flex-col gap-1">
              {lines.map(([label, v]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular-nums text-ink">
                    {v === null ? "To confirm" : rm(v)}
                  </dd>
                </div>
              ))}
              {quoted.length ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Quoted separately</dt>
                  <dd className="text-right text-ink">{quoted.join(", ")}</dd>
                </div>
              ) : null}
            </dl>
            <p className="mt-1.5 text-[11.5px] text-muted">
              An estimate while you build. The full price list is on the last
              step.
            </p>
          </div>
        ) : null}
        {blocked && !unanswered ? (
          <p className="mb-1.5 truncate text-[12px] text-amber-800">
            {problems[0]}
          </p>
        ) : null}
        <div className="flex items-center gap-2">
          {prev ? (
            <button
              type="button"
              onClick={() => go(prev.key)}
              aria-label={`Back to ${prev.label}`}
              className="flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line px-3.5 text-[13.5px] text-ink transition-colors hover:border-ink/30 max-md:w-11 max-md:px-0"
            >
              <ArrowLeft size={16} />
              <span className="hidden md:inline">{prev.label}</span>
            </button>
          ) : null}
          {unanswered ? (
            <p className="min-w-0 flex-1 text-[12.5px] text-muted md:text-right">
              Pick your kind of business to go on.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="price-breakdown"
              className="min-w-0 flex-1 rounded-lg px-1 text-left leading-tight md:flex md:items-center md:justify-end md:gap-3 md:text-right"
            >
              <span className="block truncate text-[11px] text-muted md:text-[12px]">
                {/* Phones: the step is in the header already, and the price line has no room for the note. */}
                <span className="md:hidden">
                  Est. total{quoted.length ? " + quoted items" : ""}
                </span>
                <span className="hidden md:inline">Estimated total</span>
              </span>
              <span className="flex items-baseline gap-1.5 md:justify-end">
                <span className="whitespace-nowrap text-[17px] font-semibold tabular-nums text-ink md:text-[19px]">
                  {q.priceConfirmed ? rm(q.total) : "To confirm"}
                </span>
                {quoted.length ? (
                  <span className="hidden whitespace-nowrap text-[11.5px] text-muted md:inline">
                    + quoted items
                  </span>
                ) : null}
                <CaretUp
                  size={12}
                  className={cx(
                    "shrink-0 self-center text-muted transition-transform",
                    !open && "rotate-180",
                  )}
                />
              </span>
            </button>
          )}
          {next || view === "review" ? (
            <button
              type="button"
              disabled={blocked}
              onClick={() => go(next?.key ?? "confirm")}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg px-4 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-45 md:px-5"
              style={{
                background: "var(--studio-brand)",
                color: "var(--studio-brand-ink)",
              }}
            >
              <span className="md:hidden">{next?.label ?? "Continue"}</span>
              <span className="hidden md:inline">
                {next ? `Next: ${next.label}` : "Continue to send"}
              </span>
              <ArrowRight size={15} weight="bold" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div
      className="mx-auto grid w-full max-w-[1760px] gap-6 px-5 py-10 md:px-8 lg:grid-cols-[1fr_360px]"
      aria-busy="true"
      aria-label="Loading your plan"
    >
      <div className="flex flex-col gap-4">
        <div className="h-9 w-72 animate-pulse rounded-lg bg-line" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-line" />
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="mt-4 h-40 animate-pulse rounded-lg bg-line/70"
          />
        ))}
      </div>
      <div className="hidden h-[420px] animate-pulse rounded-lg bg-line/70 lg:block" />
    </div>
  );
}

export function Builder() {
  const hydrated = useHydrated();
  const step = useBuilder((s) => s.step);
  const brief = useBuilder((s) => s.brief);
  const notes = useBuilder((s) => s.designerNotes);
  const { setStep, reset, clearNotes } = useBuilder.getState();
  const studioUnlocked = useStudio((s) => s.unlocked);
  const { version } = useVersion();
  const [orderBanner, setOrderBanner] = useState<{
    kind: "ok" | "err";
    text: string;
  } | null>(null);
  const [draftCopied, setDraftCopied] = useState(false);

  const pages = useBuilder((s) => s.pages);
  const problems = structureProblems(structureOf(brief));
  /** Where the client was going when we stopped to ask for their name and WhatsApp. */
  const [leadNext, setLeadNext] = useState<Step | null>(null);
  const go = (k: Step) => {
    const from = useBuilder.getState().step;
    // Leaving the first two steps builds the site, or updates it to the pages and sections picked there.
    if (
      k !== from &&
      (from === "structure" ||
        (from === "business" && useBuilder.getState().pages.length))
    )
      applyStructure();
    // Right before the full price, ask how to reach them: by then the plan is theirs and worth saving.
    const toPrice =
      (k === "review" || k === "confirm") &&
      from !== "review" &&
      from !== "confirm";
    if (toPrice && !leadDone() && !useStudio.getState().unlocked) {
      setLeadNext(k);
      return;
    }
    setStep(k);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (!hydrated) return;
    useStudio.getState().init();

    let cancelled = false;
    const handleHash = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("studio") === "1" && !useStudio.getState().unlocked) {
        useStudio.getState().openModal();
      }

      const hash = window.location.hash;
      if (!hash || (!hash.includes("order=") && !hash.includes("draft=")))
        return;
      decodeUrlSnapshot(hash)
        .then((res) => {
          if (cancelled || !res) return;
          const { kind, opened } = res;
          useBuilder
            .getState()
            .load(opened.brief, opened.pages, opened.version, opened.notes);
          useBuilder.getState().setStep(kind === "draft" ? "look" : "confirm");
          setOrderBanner({
            kind: "ok",
            text:
              kind === "draft"
                ? `Opened the shared plan for ${opened.brief.siteName || "a new site"}.`
                : `Opened the order for ${opened.brief.siteName || "a new site"} (version ${opened.version}).`,
          });
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search,
          );
        })
        .catch((err) => {
          if (cancelled) return;
          setOrderBanner({
            kind: "err",
            text:
              err instanceof Error ? err.message : "Could not open this link.",
          });
        });
    };

    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", handleHash);
    };
  }, [hydrated]);

  const shareDraft = async () => {
    try {
      const { url } = await encodeDraftSnapshot(brief, pages, version);
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("data-allow-copy", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setDraftCopied(true);
      window.setTimeout(() => setDraftCopied(false), 2000);
    } catch {
      setOrderBanner({
        kind: "err",
        text: "Could not make a link just now. Please try again.",
      });
    }
  };

  // Lock clients to the four steps: any older screen opens "Your look", or the first question when there is no site.
  const view: ClientStep = isClientStep(step)
    ? step
    : pages.length
      ? "look"
      : "business";

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <StudioUnlock />
      <header className="sticky top-0 z-40 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-panel px-5 pt-2 md:px-[max(2rem,calc((100%_-_1696px)/2))] lg:h-16 lg:flex-nowrap lg:pt-0 no-print">
        <div className="flex shrink-0 items-center gap-2.5">
          <Link href="/">
            <Logo />
          </Link>
          {/* No Studio entry for clients: the designer opens /build?studio=1 and unlocks it there. */}
        </div>

        <nav
          aria-label="Steps"
          className="order-last flex w-full items-center justify-between lg:order-none lg:ml-auto lg:w-auto lg:justify-start lg:gap-2"
        >
          {clientSteps.map((s) => {
            const active =
              hydrated &&
              (view === s.key || (view === "confirm" && s.key === "review"));
            // "Your pages" needs the first answer; the steps after it need sound pages.
            const locked =
              hydrated &&
              s.key !== "business" &&
              (s.key === "structure"
                ? !pages.length && !brief.chose?.business
                : view === "structure"
                  ? problems.length > 0
                  : !pages.length);
            return (
              <button
                key={s.key}
                type="button"
                disabled={locked}
                onClick={() => go(s.key)}
                aria-current={active ? "step" : undefined}
                title={
                  locked
                    ? s.key === "structure"
                      ? "Pick your kind of business first"
                      : view === "structure"
                        ? "Fix the sections on this step first"
                        : "Pick your pages first"
                    : undefined
                }
                className={cx(
                  "relative flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-[13px] sm:px-2.5 sm:text-[14px] transition-colors disabled:cursor-not-allowed disabled:opacity-45",
                  active
                    ? "font-semibold text-ink"
                    : "text-muted hover:text-ink",
                )}
              >
                {s.label}
                {active ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-2 bottom-0 h-[2px] lg:-bottom-[12px]"
                    style={{ background: "var(--studio-brand)" }}
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="hidden h-5 w-px bg-line lg:block" />

        <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
          {hydrated && pages.length > 0 ? (
            <button
              type="button"
              onClick={shareDraft}
              title="Copy a link to continue on another device or share with a partner"
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-muted transition-colors hover:text-ink"
            >
              {draftCopied ? (
                <Check size={15} className="text-accent" />
              ) : (
                <ShareNetwork size={15} />
              )}
              <span className={cx("hidden", hydrated && studioUnlocked ? "2xl:inline" : "xl:inline")}>Share draft</span>
            </button>
          ) : null}
          <DMStudio />
          <VersionHistory />
          {hydrated && studioUnlocked ? (
            <>
              <OpenBrief compact />
              <div className="mx-1 flex h-9 items-center gap-1 rounded-lg border border-line pl-2.5 pr-1.5 text-[13px] text-ink">
                <LockSimpleOpen size={13} />
                <button
                  type="button"
                  onClick={() => go("confirm")}
                  className="hover:underline"
                >
                  Studio
                </button>
                <button
                  type="button"
                  onClick={() => useStudio.getState().lock()}
                  title="Lock Designer Studio"
                  aria-label="Lock Designer Studio"
                  className="ml-0.5 grid size-5 place-items-center rounded-md hover:bg-canvas"
                >
                  <LockSimple size={11} />
                </button>
              </div>
            </>
          ) : null}
          <WhatsAppHelp variant="header" />
          <button
            type="button"
            onClick={() =>
              confirm(
                "Start over? This clears your brief and pages. A copy is kept in History.",
              ) && reset()
            }
            title="Start over"
            aria-label="Start over"
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-muted transition-colors hover:text-ink"
          >
            <ArrowCounterClockwise size={15} />
            <span className={cx("hidden", hydrated && studioUnlocked ? "2xl:inline" : "xl:inline")}>Start over</span>
          </button>
        </div>
      </header>

      {hydrated && orderBanner ? (
        <div
          role="status"
          className={cx(
            "border-b border-line no-print",
            orderBanner.kind === "err"
              ? "bg-red-500/10 text-red-700 dark:text-red-300"
              : "bg-panel text-ink",
          )}
        >
          <div className="mx-auto flex max-w-[1760px] items-center gap-3 px-5 py-2.5 text-[13px] md:px-8">
            {orderBanner.kind === "err" ? (
              <WarningCircle size={17} className="shrink-0" />
            ) : (
              <CheckCircle size={17} className="shrink-0" />
            )}
            <span className="min-w-0 flex-1">{orderBanner.text}</span>
            <button
              type="button"
              aria-label="Dismiss status"
              onClick={() => setOrderBanner(null)}
              className="grid size-6 shrink-0 place-items-center rounded-md opacity-70 hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : null}

      {hydrated && notes ? (
        <div role="note" className="border-b border-line bg-panel no-print">
          <div className="mx-auto flex max-w-[1760px] items-start gap-3 px-5 py-3 md:px-8">
            <ChatText size={18} className="mt-0.5 shrink-0 text-accent" />
            <p className="min-w-0 flex-1 whitespace-pre-line text-sm">
              <span className="font-medium">Note from the designer: </span>
              {notes}
            </p>
            <button
              type="button"
              aria-label="Hide the note"
              onClick={clearNotes}
              className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:text-ink"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : null}

      {draftCopied ? (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-lg bg-ink px-4 py-2 text-[13px] font-medium text-canvas no-print"
        >
          <Check size={14} weight="bold" /> Draft link copied
        </div>
      ) : null}

      {leadNext ? (
        <LeadModal
          onClose={() => {
            setStep(leadNext);
            setLeadNext(null);
            window.scrollTo({ top: 0 });
          }}
        />
      ) : null}

      <main className="flex flex-1 flex-col pb-20">
        {!hydrated ? (
          <Skeleton />
        ) : view === "business" ? (
          <BusinessStep />
        ) : view === "structure" ? (
          <StructureStep />
        ) : view === "look" ? (
          <LookStep />
        ) : view === "review" ? (
          <ReviewPriceStep onConfirm={() => go("confirm")} />
        ) : (
          <ConfirmStep onBack={() => go("review")} />
        )}
      </main>
      {hydrated && view !== "confirm" && !leadNext ? (
        <StepBar view={view} problems={problems} go={go} />
      ) : null}
    </div>
  );
}
