"use client";

import { useState } from "react";
import { Check, Copy, LinkSimple } from "@phosphor-icons/react";
import { encodeDraftSnapshot } from "@/lib/share";
import { quote, rm } from "@/lib/pricing";
import { buildPrompt } from "@/lib/prompt";
import { useBuilder, useVersion } from "@/lib/store";
import { cx } from "@/components/ui";
import { AnimationShowcase } from "./AnimationShowcase";
import { ArrangeStep } from "./ArrangeStep";
import { StyleBriefStep } from "./StyleBriefStep";

const TABS = [
  { id: "layouts", label: "Layouts" },
  { id: "animation", label: "Animation and effects" },
  { id: "style", label: "Colours and fonts" },
] as const;

/**
 * For the designer, never for clients: every layout, animation, effect, colour and font we have, tried on the plan
 * that is open. Used after an order comes in, to prepare the first prototype and talk it through with the client.
 */
export function DesignLibrary() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("layouts");
  const [done, setDone] = useState<"" | "prompt" | "link" | "failed">("");
  const { version } = useVersion();
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const name = brief.siteName;

  const copy = async (what: "prompt" | "link") => {
    try {
      const text =
        what === "prompt"
          ? buildPrompt(brief, pages)
          : (await encodeDraftSnapshot(brief, pages, version)).url;
      await navigator.clipboard.writeText(text);
      setDone(what);
    } catch {
      setDone("failed");
    }
    window.setTimeout(() => setDone(""), 3000);
  };

  if (!pages.length)
    return (
      <div className="flex-1 px-5 py-10 md:px-8">
        <h1 className="text-[24px] font-semibold tracking-tight">
          Open a plan first
        </h1>
        <p className="mt-2 max-w-[60ch] text-[15px] text-muted">
          Close this, then open the order link the client sent you, or start a
          plan yourself. The library tries every option on that plan.
        </p>
      </div>
    );

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[1760px] flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 pt-6 md:px-8">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight">
            Design library
          </h1>
          <p className="mt-1 max-w-[65ch] text-[14px] text-muted">
            Trying options on the plan for {name || "a new site"}. Send the
            client the link to agree on the look, then copy the AI prompt to
            build the website. Price now:{" "}
            <strong className="font-semibold text-ink">
              {rm(quote(brief, pages).total)}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {done === "failed" ? (
            <p role="alert" className="text-[14px] text-red-700">
              Could not copy. Please try again.
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => copy("link")}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-panel px-4 text-[14px] font-medium text-ink hover:border-ink/30"
          >
            {done === "link" ? <Check size={16} /> : <LinkSimple size={16} />}
            <span aria-live="polite">
              {done === "link" ? "Link copied" : "Copy client link"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => copy("prompt")}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-4 text-[14px] font-medium text-white"
          >
            {done === "prompt" ? <Check size={16} /> : <Copy size={16} />}
            <span aria-live="polite">
              {done === "prompt" ? "AI prompt copied" : "Copy AI prompt"}
            </span>
          </button>
        </div>
      </div>
      <div
        role="group"
        aria-label="Library"
        className="mx-auto mt-5 flex w-full max-w-[1760px] flex-wrap gap-1.5 px-5 md:px-8"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              "h-10 rounded-lg border px-4 text-[14px]",
              tab === t.id
                ? "border-accent font-semibold text-accent"
                : "border-line bg-panel text-ink hover:border-ink/30",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "layouts" ? (
        <ArrangeStep library />
      ) : tab === "animation" ? (
        <AnimationShowcase library />
      ) : (
        <StyleBriefStep library />
      )}
    </div>
  );
}
