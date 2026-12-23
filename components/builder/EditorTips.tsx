"use client";

import { AnimatePresence, motion } from "motion/react";
import { Lightbulb, X } from "@phosphor-icons/react";
import { useBuilder, type EditorMode } from "@/lib/store";
import { Btn } from "@/components/ui";

const tips: Record<EditorMode, string[]> = {
  simple: [
    "Click any text or section on the page to edit words, layout, or colours right away.",
    "Drag the white handles on a section or element to resize its width and height.",
    "Switch between Simple and Advanced in Style & animation, or use Share draft above to send your preview to a partner.",
  ],
  advanced: ["Click a section in the page to change its layout.", "Drag a section from the left panel to add it.", "Press Review when the page looks right. You can come back any time."],
};

/** Three short tips, shown on the first visit to the editor until dismissed. */
export function EditorTips({ mode }: { mode: EditorMode }) {
  const seen = useBuilder((s) => s.tipsSeen);
  const dismiss = useBuilder((s) => s.dismissTips);

  return (
    <AnimatePresence>
      {!seen ? (
        <motion.aside
          aria-label="Tips"
          exit={{ opacity: 0, y: 8, transition: { duration: 0.16 } }}
          className="absolute bottom-4 right-4 z-40 w-[min(340px,calc(100%-2rem))] rounded-2xl border border-line bg-panel p-4 shadow-[0_24px_60px_-24px_rgba(24,24,27,0.4)]"
        >
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb size={18} className="text-accent" />
            <span className="text-sm font-semibold">Quick tips</span>
            <button type="button" aria-label="Close tips" onClick={dismiss} className="ml-auto grid size-7 place-items-center rounded-md text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink">
              <X size={14} />
            </button>
          </div>
          <ol className="flex flex-col gap-2.5">
            {tips[mode].map((t, i) => (
              <li key={i} className="flex gap-2.5 text-[13px] leading-snug text-ink">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-[11px] font-semibold text-accent">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <Btn size="sm" className="mt-4 w-full" onClick={dismiss}>
            Got it
          </Btn>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
