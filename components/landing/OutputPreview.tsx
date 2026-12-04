"use client";

import { useMemo, type ComponentType } from "react";
import { FileText, ImageSquare, BracketsCurly } from "@phosphor-icons/react";
import { ThemeRoot } from "@/components/sections/SiteContext";
import * as S from "@/components/sections/sections";
import { buildPrompt } from "@/lib/prompt";
import { ScaledFrame } from "./ScaledFrame";
import { demoBrief, demoPage } from "./demo";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = S as unknown as Record<string, ComponentType<any>>;

export function OutputPreview() {
  const page = useMemo(() => demoPage(), []);
  const prompt = useMemo(() => buildPrompt(demoBrief, [page]), [page]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
      <figure className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel">
        <figcaption className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-4 text-sm font-medium">
          <FileText size={16} className="text-accent" /> prompt.md
          <span className="ml-auto text-[12px] font-normal text-muted">{prompt.split(/\s+/).length} words</span>
        </figcaption>
        <div className="relative h-[520px] overflow-hidden">
          <pre className="whitespace-pre-wrap p-5 font-mono text-[12px] leading-relaxed text-ink">{prompt}</pre>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[var(--app-panel)] to-transparent" />
        </div>
      </figure>

      <div className="flex flex-col gap-5">
        <figure className="overflow-hidden rounded-2xl border border-line bg-panel">
          <figcaption className="flex h-11 items-center gap-2 border-b border-line px-4 text-sm font-medium">
            <ImageSquare size={16} className="text-accent" /> 01-home-desktop.png
          </figcaption>
          <div className="relative">
            <ScaledFrame width={1280} maxHeight={400}>
              <ThemeRoot brief={demoBrief}>
                {page.data.content.map((b) => {
                  const Comp = C[b.type];
                  return Comp ? <Comp key={b.props.id as string} {...b.props} /> : null;
                })}
              </ThemeRoot>
            </ScaledFrame>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--app-panel)] to-transparent" />
          </div>
        </figure>
        <figure className="flex items-start gap-3 rounded-2xl border border-line bg-panel p-4">
          <BracketsCurly size={18} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <figcaption className="text-sm font-medium">brief.json</figcaption>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">Every choice as structured data, with a version number and the client&apos;s approval. Load it into your own tools or keep it as the signed-off record.</p>
          </div>
        </figure>
      </div>
    </div>
  );
}
