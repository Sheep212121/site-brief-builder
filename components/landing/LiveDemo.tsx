"use client";

import { useState, type ComponentType } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { TextAlignLeft, TextAlignCenter } from "@phosphor-icons/react";
import { ThemeRoot } from "@/components/sections/SiteContext";
import * as S from "@/components/sections/sections";
import { Thumb } from "@/components/editor/fields";
import { palettes, fontPairs, resolvePalette, resolveFonts } from "@/lib/brief";
import { sectionMeta, variantOf } from "@/lib/sections-meta";
import { cx } from "@/components/ui";
import { ScaledFrame } from "./ScaledFrame";
import { demoBrief, propsFor } from "./demo";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C = S as unknown as Record<string, ComponentType<any>>;

const heroVariants = ["split-left", "centered", "fullbleed", "minimal"];
const demoPalettes = ["forest", "terracotta-slate", "night", "rose"];
const demoFonts = ["geist", "editorial", "friendly"];

const chip = (on: boolean) =>
  cx(
    "rounded-xl border transition-[border-color,background-color,transform] duration-150 active:scale-[0.96]",
    on ? "border-accent bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]" : "border-line bg-panel hover:border-[color-mix(in_srgb,var(--app-text)_22%,transparent)]",
  );

export function LiveDemo() {
  const [variant, setVariant] = useState("split-left");
  const [palette, setPalette] = useState("forest");
  const [fonts, setFonts] = useState("geist");
  const [align, setAlign] = useState<"left" | "center">("left");
  const reduce = useReducedMotion();
  const brief = { ...demoBrief, palette, fonts };
  const pal = resolvePalette(brief);
  const fp = resolveFonts(brief);
  const key = `${variant}-${align}`;

  const promptLine = `Hero: ${variantOf("Hero", variant)?.describe}. Title aligned ${align}. Accent ${pal.accent}, headings in ${fp.heading}.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_40px_80px_-48px_rgba(24,24,27,0.5)]">
        <div className="flex h-8 items-center gap-1.5 border-b border-line px-3">
          <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <span className="ml-3 text-[11px] text-muted">crumbandco.com</span>
        </div>
        <ScaledFrame width={1280} maxHeight={430}>
          <ThemeRoot brief={brief}>
            <div style={{ transition: "background-color 300ms, color 300ms" }}>
              <C.Navbar {...propsFor("Navbar")} />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={key} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}>
                  <C.Hero {...propsFor("Hero", { variant, titleAlign: align })} />
                </motion.div>
              </AnimatePresence>
              <C.Features {...propsFor("Features", { background: "surface" })} />
            </div>
          </ThemeRoot>
        </ScaledFrame>
      </div>

      <div className="grid gap-3 rounded-2xl border border-line bg-panel p-3 sm:grid-cols-[1fr_auto]">
        <div>
          <div className="mb-1.5 px-1 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Hero layout</div>
          <div className="grid grid-cols-4 gap-1.5">
            {heroVariants.map((v) => (
              <button key={v} type="button" aria-pressed={variant === v} aria-label={sectionMeta.Hero.variants.find((x) => x.value === v)?.label} onClick={() => setVariant(v)} className={cx(chip(variant === v), "p-1.5")}>
                <Thumb rects={variantOf("Hero", v)!.thumb} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-4 sm:flex-col sm:gap-2">
          <div>
            <div className="mb-1.5 px-1 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Colours</div>
            <div className="flex gap-1.5">
              {demoPalettes.map((p) => {
                const pp = palettes.find((x) => x.value === p)!;
                return (
                  <button key={p} type="button" aria-pressed={palette === p} aria-label={pp.label} onClick={() => setPalette(p)} className={cx(chip(palette === p), "grid size-9 place-items-center")}>
                    <span className="flex size-5 overflow-hidden rounded-full ring-1 ring-black/10">
                      <span className="w-1/2" style={{ background: pp.bg }} />
                      <span className="w-1/2" style={{ background: pp.accent }} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-1.5 self-end sm:self-auto">
            {demoFonts.map((f) => {
              const ff = fontPairs.find((x) => x.value === f)!;
              return (
                <button key={f} type="button" aria-pressed={fonts === f} aria-label={ff.label} onClick={() => setFonts(f)} className={cx(chip(fonts === f), "grid size-9 place-items-center text-[15px] font-semibold")} style={{ fontFamily: ff.headVar }}>
                  Aa
                </button>
              );
            })}
            <button type="button" aria-label={align === "left" ? "Centre the title" : "Align the title left"} onClick={() => setAlign(align === "left" ? "center" : "left")} className={cx(chip(false), "grid size-9 place-items-center text-muted")}>
              {align === "left" ? <TextAlignLeft size={17} /> : <TextAlignCenter size={17} />}
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-start gap-2 px-1 font-mono text-[11.5px] leading-relaxed text-muted" aria-live="polite">
        <span className="mt-[5px] size-1.5 shrink-0 rounded-full bg-accent" />
        {promptLine}
      </p>
    </div>
  );
}
