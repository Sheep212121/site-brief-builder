"use client";

import type { Brief } from "@/lib/brief";
import { labelOf, businessTypes } from "@/lib/brief";
import { ThemeRoot } from "@/components/sections/SiteContext";
import { Photo } from "@/components/sections/shared";

/** A small live sample of the chosen style, so every pick gets instant visual feedback. */
export function StylePreview({ brief }: { brief: Brief }) {
  const biz = brief.businessType || "business";
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_20px_50px_-30px_rgba(24,24,27,0.35)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[12px] text-muted">
        <span>Live style preview</span>
        <span>{brief.businessType ? labelOf(businessTypes, brief.businessType) : "Pick a business type"}</span>
      </div>
      <ThemeRoot brief={brief}>
        <div className="transition-colors duration-300" style={{ background: "var(--c-bg)", color: "var(--c-text)", ["--btn" as string]: "var(--c-accent)", ["--btn-ink" as string]: "var(--c-accent-ink)", ["--card" as string]: "var(--c-surface)" }}>
          <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid color-mix(in srgb, var(--c-text) 10%, transparent)" }}>
            <span style={{ fontFamily: "var(--f-head)" }} className="text-sm font-semibold">
              {brief.siteName || "Your Brand"}
            </span>
            <span className="flex gap-3 text-[11px]" style={{ color: "var(--c-muted)" }}>
              <span>About</span>
              <span>Services</span>
              <span>Contact</span>
            </span>
          </div>
          <div className="flex flex-col gap-4 px-5 pt-7" style={{ paddingBottom: `calc(var(--s) * 0.35)` }}>
            <h3 style={{ fontFamily: "var(--f-head)" }} className="text-[26px] font-semibold leading-[1.1] tracking-tight">
              {brief.description ? brief.description.split(/[.!?]/)[0].slice(0, 70) : "Your headline goes here"}
            </h3>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--c-muted)" }}>
              {brief.audience ? `Made for ${brief.audience.charAt(0).toLowerCase()}${brief.audience.slice(1)}.` : "A supporting line that explains the offer in one breath."}
            </p>
            <div className="flex gap-2">
              <span style={{ background: "var(--c-accent)", color: "var(--c-accent-ink)", borderRadius: "calc(var(--r) * 0.75)" }} className="inline-flex h-9 items-center px-4 text-[12px] font-medium transition-colors duration-300">
                Get started
              </span>
              <span style={{ border: "1px solid color-mix(in srgb, var(--c-text) 18%, transparent)", borderRadius: "calc(var(--r) * 0.75)" }} className="inline-flex h-9 items-center px-4 text-[12px] font-medium">
                Learn more
              </span>
            </div>
            <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-2">
              <div className="aspect-[4/3]">
                <Photo seed={`${biz}-hero`} w={480} h={360} />
              </div>
              <div className="flex flex-col gap-2">
                <div style={{ background: "var(--c-surface)", borderRadius: "var(--r)" }} className="flex-1 p-3 transition-colors duration-300">
                  <div style={{ fontFamily: "var(--f-head)" }} className="text-[13px] font-semibold">
                    Service
                  </div>
                  <div className="mt-1 h-1.5 w-4/5 rounded" style={{ background: "color-mix(in srgb, var(--c-text) 15%, transparent)" }} />
                  <div className="mt-1 h-1.5 w-3/5 rounded" style={{ background: "color-mix(in srgb, var(--c-text) 15%, transparent)" }} />
                </div>
                <div style={{ background: "var(--c-accent)", borderRadius: "var(--r)" }} className="h-10 transition-colors duration-300" />
              </div>
            </div>
          </div>
        </div>
      </ThemeRoot>
    </div>
  );
}
