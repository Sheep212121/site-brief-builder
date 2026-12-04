"use client";

import { Check, Sparkle } from "@phosphor-icons/react";
import { fontPairs, palettes, type VisualStyleId } from "@/lib/brief";
import { useBuilder } from "@/lib/store";
import { visualStyles } from "@/lib/visual-styles";
import { Btn, cx } from "@/components/ui";
import { MiniStyleCardPreview } from "./MiniPreviews";

export function StyleStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const toggleShortlistStyle = useBuilder((s) => s.toggleShortlistStyle);

  const shortlisted = (brief.shortlistedStyles ?? []) as VisualStyleId[];
  const capReached = shortlisted.length >= 3;

  const surpriseCombo = () => {
    const studioPals = palettes.filter((p) => p.category === "studio");
    const pal = studioPals[Math.floor(Math.random() * studioPals.length)] ?? palettes[0];
    const shuffled = [...visualStyles].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, 2).map((s) => s.id);
    const font = fontPairs[Math.floor(Math.random() * fontPairs.length)] ?? fontPairs[0];
    setBrief({
      palette: pal.value,
      customAccent: "",
      customBg: pal.bg,
      customText: pal.text,
      customSecondary: pal.secondary ?? pal.surface,
      shortlistedStyles: picked,
      visualStyle: picked[0],
      fonts: font.value,
      customTypography: false,
    });
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-28 pt-9 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="studio-heading text-4xl font-normal text-ink md:text-[2.75rem]">
              Choose your <em>visual direction.</em>
            </h1>
            <p className="mt-2.5 max-w-[58ch] text-[15px] text-muted">
              Pick up to three styles. Shortlist two or three to compare them side by side with your own brand.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Btn variant="ghost" size="sm" onClick={surpriseCombo}>
              <Sparkle size={14} weight="duotone" /> Surprise combo
            </Btn>
            <button
              type="button"
              onClick={onNext}
              className="text-[13px] font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink"
            >
              Skip this step
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visualStyles.map((st) => {
            const on = shortlisted.includes(st.id);
            const disabled = !on && capReached;
            return (
              <button
                key={st.id}
                type="button"
                disabled={disabled}
                onClick={() => toggleShortlistStyle(st.id)}
                className={cx(
                  "group flex flex-col rounded-2xl border bg-panel p-2.5 text-left transition-all",
                  on
                    ? "border-ink ring-1 ring-ink shadow-[0_12px_30px_-20px_rgba(0,0,0,0.35)]"
                    : disabled
                      ? "cursor-not-allowed border-line opacity-55"
                      : "border-line hover:border-ink/35",
                )}
              >
                <div className="rounded-xl bg-canvas/60 p-2">
                  <MiniStyleCardPreview brief={brief} styleId={st.id} />
                </div>
                <div className="mt-3 flex items-start justify-between gap-3 px-1.5 pb-1">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-ink">{st.label}</div>
                    <p className="mt-0.5 text-[12px] text-muted">{st.describe}</p>
                  </div>
                  <span
                    className={cx(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                      on ? "border-transparent" : "border-line text-transparent",
                    )}
                    style={on ? { background: "var(--studio-brand, var(--accent))", color: "var(--studio-brand-ink, #fff)" } : undefined}
                  >
                    <Check size={11} weight="bold" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {capReached ? (
          <p className="mt-4 text-center text-[12px] text-muted">
            3 of 3 styles shortlisted — deselect any checked style if you want to try a different one.
          </p>
        ) : null}
      </div>

      <div className="studio-footer sticky bottom-0 z-30 border-t border-line bg-panel/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="hidden gap-1 sm:inline-flex" aria-hidden>
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full bg-line" />
              <span className="h-1 w-4 rounded-full bg-line" />
              <span className="h-1 w-4 rounded-full bg-line" />
            </span>
            <span>
              Step 2 of 5 · {shortlisted.length} of 3 styles shortlisted
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBack} className="text-[13px] font-medium text-muted underline underline-offset-4 hover:text-ink">
              Back
            </button>
            <Btn
              onClick={onNext}
              style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
            >
              Build homepage
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
