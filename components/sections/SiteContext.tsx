"use client";

import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { borderPx, gapPx, radiusOf, resolveFonts, resolvePalette, spacingPx, textScale, widthPx, type Brief } from "@/lib/brief";
import { useBuilder } from "@/lib/store";
import { Guides } from "./Guides";
import { fontVariables } from "@/lib/fonts";

type SiteInfo = { siteName: string; businessType: string; logo: Brief["logo"]; logoHeight: number; coverPhoto: Brief["coverPhoto"] };

const SiteCtx = createContext<SiteInfo>({ siteName: "Your Brand", businessType: "business", logo: null, logoHeight: 32, coverPhoto: null });

export const useSite = () => useContext(SiteCtx);

/** Applies the client's chosen theme as CSS variables around the whole site preview. */
/** `guides` draws the alignment guides when the client has them switched on (editors only, never exports). */
export function ThemeRoot({ brief, children, guides = false }: { brief: Brief; children: ReactNode; guides?: boolean }) {
  const showGuides = useBuilder((s) => s.showGuides);
  const pal = resolvePalette(brief);
  const fonts = resolveFonts(brief);
  const style = {
    "--c-bg": pal.bg,
    "--c-surface": pal.surface,
    "--c-text": pal.text,
    "--c-muted": pal.muted,
    "--c-accent": pal.accent,
    "--c-secondary": pal.secondary,
    "--c-accent-ink": pal.accentInk,
    "--f-head": fonts.headVar,
    "--f-body": fonts.bodyVar,
    "--r": `${radiusOf(brief)}px`,
    "--rb": brief.buttonShape === "pill" ? "999px" : brief.buttonShape === "square" ? "0px" : `${radiusOf(brief) * 0.75}px`,
    "--bw": `${borderPx[brief.border] ?? 0}px`,
    "--cw": `${widthPx[brief.width] ?? 1120}px`,
    "--g": `${gapPx[brief.gap] ?? 24}px`,
    "--g2": `${(gapPx[brief.gap] ?? 24) * 2}px`,
    "--s": `${spacingPx[brief.spacing] ?? 80}px`,
    "--ts": textScale[brief.textSize] ?? 1,
    background: pal.bg,
    color: pal.text,
    fontFamily: fonts.bodyVar,
    minHeight: "100%",
  } as CSSProperties;
  return (
    <SiteCtx.Provider value={{ siteName: brief.siteName || "Your Brand", businessType: brief.businessType || "business", logo: brief.logo ?? null, logoHeight: brief.logoHeight || 32, coverPhoto: brief.coverPhoto ?? null }}>
      <div className={`${fontVariables} site-type site-root relative antialiased`} data-vstyle={brief.visualStyle || "corporate"} data-motion={brief.motion || "none"} data-hover={brief.hover || "none"} style={style}>
        {children}
        {guides && showGuides ? <Guides /> : null}
      </div>
    </SiteCtx.Provider>
  );
}
