"use client";

import type { Data } from "@puckeditor/core";
import { useRef, useState } from "react";
import { Check, Columns, X } from "@phosphor-icons/react";
import { sectionMeta } from "@/lib/sections-meta";
import type { SitePage } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { PageFrame } from "./PageFrame";

type Block = { type: string; props: Record<string, unknown> & { id: string } };

/** Every layout of one section, drawn live with the client's own text, side by side. */
export function CompareLayouts({ block, onPick }: { block: Block; onPick: (variant: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const meta = sectionMeta[block.type];
  if (!meta || meta.variants.length < 2) return null;
  const current = String(block.props.variant ?? meta.variants[0].value);

  const pageFor = (variant: string): SitePage =>
    ({ id: `compare-${variant}`, name: variant, data: { root: { props: {} }, content: [{ type: block.type, props: { ...block.props, variant, id: `${block.props.id}-${variant}` } }] } as Data }) as SitePage;

  const open = () => {
    setIsOpen(true);
    dialog.current?.showModal();
  };
  const pick = (v: string) => {
    onPick(v);
    dialog.current?.close();
  };
  const two = meta.variants.length <= 2;

  return (
    <>
      <button type="button" onClick={open} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-muted hover:text-ink">
        <Columns size={14} /> Compare layouts
      </button>
      <dialog
        ref={dialog}
        onClose={() => setIsOpen(false)}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        aria-labelledby={`compare-${block.props.id}`}
        className="m-auto h-[min(860px,calc(100dvh-2rem))] w-[min(1280px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop:bg-black/35"
      >
        {isOpen ? (
          <div className="flex h-full flex-col">
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0 flex-1">
                <h2 id={`compare-${block.props.id}`} className="text-base font-semibold">
                  Compare layouts: {meta.label}
                </h2>
                <p className="mt-0.5 text-[13px] text-muted">Each layout is drawn with your own text and photos. Pick the one that reads best.</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink">
                <X size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-4">
              <ul className={cx("grid gap-4", two ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3")}>
                {meta.variants.map((v) => {
                  const on = v.value === current;
                  return (
                    <li key={v.value} className={cx("flex flex-col overflow-hidden rounded-xl border bg-panel", on ? "border-accent shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_12%,transparent)]" : "border-line")}>
                      <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-sm font-medium">
                            {v.label}
                            {on ? <span className="rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] px-1.5 py-px text-[11px] text-accent">In use</span> : null}
                          </div>
                          <p className="truncate text-[12px] text-muted" title={v.describe}>
                            {v.describe}
                          </p>
                        </div>
                        <Btn size="sm" variant={on ? "ghost" : undefined} onClick={() => pick(v.value)} disabled={on}>
                          {on ? <Check size={14} /> : null} {on ? "Chosen" : "Use this"}
                        </Btn>
                      </div>
                      <button type="button" onClick={() => pick(v.value)} aria-label={`Use the ${v.label} layout`} className="block max-h-[420px] overflow-hidden text-left">
                        <PageFrame page={pageFor(v.value)} width={1280} animated />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
