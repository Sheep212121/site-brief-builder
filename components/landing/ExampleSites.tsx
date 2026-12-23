"use client";

import { useMemo, useState } from "react";
import type { Data } from "@puckeditor/core";
import { PageFrame } from "@/components/builder/PageFrame";
import { cx } from "@/components/ui";
import { defaultBrief, type Brief } from "@/lib/brief";
import { briefIn, designsFor, pagesIn, previewPage, suggestedGoal, suggestedStructure } from "@/lib/designs";
import type { SitePage } from "@/lib/store";
import { buildSite } from "@/lib/structure";

// Real pages, drawn by the same code as the planner. The business names are made up, and the page says so.
const examples = [
  { type: "restaurant", label: "Café", name: "Kopi Lorong" },
  { type: "health", label: "Clinic", name: "Klinik Seri Bayu" },
  { type: "services", label: "Accounting firm", name: "Rahim & Tan" },
  { type: "property", label: "Property agency", name: "Rumah Timur" },
] as const;

const STILL: Partial<Brief> = { motion: "none", fxSections: {} };

/** The home page the planner suggests for this kind of business, in one of its three designs, without animation. */
function exampleHome(i: number, design: number): { page: SitePage; brief: Brief } {
  const { type, name } = examples[i];
  const base: Brief = { ...defaultBrief, ...STILL, businessType: type, goal: suggestedGoal(type), siteName: name } as Brief;
  const d = designsFor(type)[design];
  const brief = { ...briefIn(d, base), ...STILL } as Brief;
  const page = previewPage(pagesIn(d.id, buildSite(suggestedStructure(type)), brief)[0], brief);
  const content = (page.data.content as { type: string; props: Record<string, unknown> }[]).map((b) => ({
    ...b,
    props: { ...b.props, motion: "none", look: undefined },
  }));
  return { page: { ...page, data: { ...page.data, content } as Data }, brief };
}

const top = (page: SitePage, n: number): SitePage => ({ ...page, data: { ...page.data, content: page.data.content.slice(0, n) } });

/** The first screen's picture: one example site on a computer and on a phone. */
export function HeroExample() {
  const { page, brief } = useMemo(() => exampleHome(0, 0), []);
  const first = useMemo(() => top(page, 3), [page]);
  return (
    <figure className="relative pb-10 pr-6 sm:pr-14" aria-label="An example café website on a computer and on a phone">
      <div aria-hidden inert className="pointer-events-none aspect-[5/4] overflow-hidden rounded-lg border border-line bg-panel">
        <PageFrame page={first} width={1180} brief={brief} />
      </div>
      <div aria-hidden inert className="pointer-events-none absolute bottom-0 right-0 aspect-[9/17] w-[27%] overflow-hidden rounded-lg border border-line bg-panel shadow-[0_16px_36px_-16px_rgba(21,24,29,0.4)]">
        <PageFrame page={first} width={375} brief={brief} />
      </div>
    </figure>
  );
}

const pick = (on: boolean) =>
  cx(
    "h-10 whitespace-nowrap rounded-lg border px-4 text-[14px] transition-colors active:scale-[0.98]",
    on ? "border-accent bg-accent font-medium text-accent-ink" : "border-line bg-panel text-ink hover:border-ink/30",
  );

/** Pick a kind of business and a design, and scroll the page the planner would start you with. */
export function ExampleSites() {
  const [i, setI] = useState(0);
  const [design, setDesign] = useState(1);
  const { page, brief } = useMemo(() => exampleHome(i, design), [i, design]);
  const { type, name, label } = examples[i];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className="text-[14px] font-medium">Kind of business</legend>
          <div className="mt-2.5 flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
            {examples.map((e, n) => (
              <button key={e.type} type="button" aria-pressed={n === i} onClick={() => setI(n)} className={cx(pick(n === i), "lg:text-left")}>
                {e.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-[14px] font-medium">Design</legend>
          <div className="mt-2.5 flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
            {designsFor(type).map((d, n) => (
              <button key={d.id} type="button" aria-pressed={n === design} onClick={() => setDesign(n)} className={cx(pick(n === design), "lg:text-left")}>
                {d.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div
        key={`${i}-${design}`}
        role="region"
        tabIndex={0}
        aria-label={`Example ${label.toLowerCase()} website, ${name}`}
        className="h-[420px] overflow-y-auto rounded-lg border border-line bg-panel md:h-[640px]"
      >
        <div inert className="pointer-events-none max-md:hidden">
          <PageFrame page={page} width={1280} brief={brief} />
        </div>
        <div inert className="pointer-events-none md:hidden">
          <PageFrame page={page} width={375} brief={brief} />
        </div>
      </div>
    </div>
  );
}
