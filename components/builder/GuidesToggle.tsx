"use client";

import { Ruler } from "@phosphor-icons/react";
import { useBuilder } from "@/lib/store";
import { cx } from "@/components/ui";

/** Turns the alignment guides on the preview on and off. */
export function GuidesToggle({ className = "" }: { className?: string }) {
  const on = useBuilder((s) => s.showGuides);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => useBuilder.getState().setShowGuides(!on)}
      title="Show the edges, padding and gaps on the preview"
      className={cx(
        "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors active:scale-[0.98]",
        on ? "bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-accent" : "text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink",
        className,
      )}
    >
      <Ruler size={14} /> {on ? "Guides on" : "Show guides"}
    </button>
  );
}
