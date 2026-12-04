/* eslint-disable @next/next/no-img-element */
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { useAssetUrl, type Attachment } from "@/lib/assets";
import { fontPairs, inkOn, mix, normalizeHex } from "@/lib/brief";

export type Align = "left" | "center" | "right";
export type TitleSize = "small" | "default" | "large" | "xlarge";
export const titleScale: Record<TitleSize, number> = { small: 0.82, default: 1, large: 1.2, xlarge: 1.4 };
export type Background = "default" | "surface" | "accent" | "inverse";
export type Spacing = { mode: "theme" | "none" | "compact" | "comfortable" | "airy" | "custom"; top: number; bottom: number; left?: number; right?: number };

export type CommonProps = {
  variant: string;
  titleAlign: Align;
  spacing: Spacing;
  background: Background;
  heading: string;
  subheading: string;
  notes: string;
  titleSize?: TitleSize;
  /** Which screens show this section: all, tablet and desktop only ("wide"), or phones only. */
  showOn?: "all" | "wide" | "phone";
  /** "screen": at least one screen tall with the content centred; it still grows when the content needs more room. */
  height?: "fit" | "screen";
  /** This section's own colours, fonts, typography, radius and entrance animation, over the site's. Empty means "same as the site". */
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  /** Rich section backgrounds: CSS gradient, full-bleed photo, or full-bleed looping video behind the section. */
  bgMediaType?: "none" | "gradient" | "image" | "video";
  bgGradient?: { from: string; to: string; angle: number };
  bgMediaFileId?: string;
  bgMediaUrl?: string;
  bgOverlay?: number;
  bgOverlayColor?: string;
  titleGradient?: { from: string; to: string; angle: number };
  fonts?: string;
  fontWeight?: "site" | "400" | "500" | "600" | "700";
  titlePx?: number;
  bodyPx?: number;
  radius?: number;
  motion?: "site" | "none" | "fade" | "rise" | "zoom";
  attachments?: Attachment[];
};

/**
 * Gives one section its own colours, fonts, typography, corner radius or animation.
 * It swaps the site's theme variables for this section only.
 */
export function SectionLook({ p, children }: { p: Partial<CommonProps>; children: ReactNode }) {
  const bg = normalizeHex(p.bgColor);
  const txt = normalizeHex(p.textColor);
  const accent = normalizeHex(p.accentColor);
  const tFrom = normalizeHex(p.titleGradient?.from);
  const tTo = normalizeHex(p.titleGradient?.to);
  const tAngle = typeof p.titleGradient?.angle === "number" ? p.titleGradient.angle : 90;
  const pair = p.fonts ? fontPairs.find((f) => f.value === p.fonts) : undefined;
  const fw = p.fontWeight && p.fontWeight !== "site" ? p.fontWeight : undefined;
  const tpx = typeof p.titlePx === "number" && p.titlePx > 0 ? Math.max(16, Math.min(120, p.titlePx)) : undefined;
  const bpx = typeof p.bodyPx === "number" && p.bodyPx > 0 ? Math.max(12, Math.min(36, p.bodyPx)) : undefined;
  const rad = typeof p.radius === "number" && p.radius >= 0 ? Math.max(0, Math.min(60, p.radius)) : undefined;
  const motion = p.motion && p.motion !== "site" ? p.motion : undefined;
  const hasTGrad = !!(tFrom && tTo);
  if (!bg && !txt && !accent && !pair && !fw && !tpx && !bpx && rad === undefined && !motion && !hasTGrad) return <>{children}</>;
  const style: Record<string, string> = {};
  if (bg) {
    const text = txt ?? inkOn(bg);
    Object.assign(style, { "--c-bg": bg, "--c-text": text, "--c-surface": mix(bg, text, 0.06), "--c-muted": mix(text, bg, 0.36) });
  } else if (txt) {
    Object.assign(style, { "--c-text": txt, "--c-muted": `color-mix(in srgb, ${txt} 68%, transparent)` });
  }
  if (accent) Object.assign(style, { "--c-accent": accent, "--c-accent-ink": inkOn(accent) });
  if (hasTGrad) style["--title-grad"] = `linear-gradient(${tAngle}deg, ${tFrom}, ${tTo})`;
  if (pair) Object.assign(style, { "--f-head": pair.headVar, "--f-body": pair.bodyVar, fontFamily: pair.bodyVar });
  if (fw) style["--fw-head"] = fw;
  if (tpx) style["--title-px"] = `${tpx}px`;
  if (bpx) style["--body-px"] = `${bpx}px`;
  if (rad !== undefined) {
    style["--r"] = `${rad}px`;
    style["--rb"] = `${Math.round(rad * 0.75)}px`;
  }
  return (
    <div
      className="contents"
      data-smotion={motion}
      data-fw={fw ? "" : undefined}
      data-tpx={tpx ? "" : undefined}
      data-bpx={bpx ? "" : undefined}
      data-tgrad={hasTGrad ? "" : undefined}
      style={style as CSSProperties}
    >
      {children}
    </div>
  );
}

/** Hides a section on phones or on larger screens. display: contents keeps sticky and layout as they were. */
export function ShowOn({ value, children }: { value?: CommonProps["showOn"]; children: ReactNode }) {
  if (!value || value === "all") return <>{children}</>;
  return <div className={value === "wide" ? "contents narrow:hidden" : "contents wide:hidden"}>{children}</div>;
}

export const defaultSpacing: Spacing = { mode: "theme", top: 80, bottom: 80 };

const presetPx: Record<string, number> = { none: 0, compact: 48, comfortable: 80, airy: 128 };

export function spacingStyle(s: Spacing | undefined): CSSProperties {
  const sp = s ?? defaultSpacing;
  if (sp.mode === "theme") return { paddingTop: "var(--s)", paddingBottom: "var(--s)" };
  if (sp.mode === "custom") return { paddingTop: sp.top, paddingBottom: sp.bottom };
  const v = presetPx[sp.mode] ?? 80;
  return { paddingTop: v, paddingBottom: v };
}

/** Swap the local colour tokens so every child reads correctly on any background. */
export function backgroundVars(bg: Background | undefined): CSSProperties {
  switch (bg) {
    case "surface":
      return { "--sbg": "var(--c-surface)", "--t": "var(--c-text)", "--m": "var(--c-muted)", "--card": "var(--c-bg)", "--line": "color-mix(in srgb, var(--c-text) 12%, transparent)", "--btn": "var(--c-accent)", "--btn-ink": "var(--c-accent-ink)" } as CSSProperties;
    case "accent":
      return { "--sbg": "var(--c-accent)", "--t": "var(--c-accent-ink)", "--m": "color-mix(in srgb, var(--c-accent-ink) 78%, transparent)", "--card": "color-mix(in srgb, var(--c-accent-ink) 12%, transparent)", "--line": "color-mix(in srgb, var(--c-accent-ink) 25%, transparent)", "--btn": "var(--c-accent-ink)", "--btn-ink": "var(--c-accent)" } as CSSProperties;
    case "inverse":
      return { "--sbg": "var(--c-text)", "--t": "var(--c-bg)", "--m": "color-mix(in srgb, var(--c-bg) 70%, transparent)", "--card": "color-mix(in srgb, var(--c-bg) 8%, transparent)", "--line": "color-mix(in srgb, var(--c-bg) 18%, transparent)", "--btn": "var(--c-accent)", "--btn-ink": "var(--c-accent-ink)" } as CSSProperties;
    default:
      return { "--sbg": "var(--c-bg)", "--t": "var(--c-text)", "--m": "var(--c-muted)", "--card": "var(--c-surface)", "--line": "color-mix(in srgb, var(--c-text) 12%, transparent)", "--btn": "var(--c-accent)", "--btn-ink": "var(--c-accent-ink)" } as CSSProperties;
  }
}

export function Shell({ p, children, className = "", label }: { p: Partial<CommonProps>; children: ReactNode; className?: string; label?: string }) {
  const padX = p.spacing?.mode === "custom" && (p.spacing.left != null || p.spacing.right != null);
  const bgFileUrl = useAssetUrl(p.bgMediaFileId);
  const mediaSrc = bgFileUrl || (typeof p.bgMediaUrl === "string" && p.bgMediaUrl.trim() ? p.bgMediaUrl.trim() : "");
  const mediaType = p.bgMediaType ?? "none";
  const gFrom = normalizeHex(p.bgGradient?.from);
  const gTo = normalizeHex(p.bgGradient?.to);
  const gAngle = typeof p.bgGradient?.angle === "number" ? p.bgGradient.angle : 135;
  const hasGradient = mediaType === "gradient" && !!gFrom && !!gTo;
  const hasPhotoOrVideo = (mediaType === "image" || mediaType === "video") && !!mediaSrc;
  const overlayAlpha = typeof p.bgOverlay === "number" ? Math.max(0, Math.min(85, p.bgOverlay)) / 100 : 0.42;
  const overlayHex = normalizeHex(p.bgOverlayColor) ?? "#000000";

  const mediaReadableVars: CSSProperties =
    hasPhotoOrVideo && !normalizeHex(p.textColor)
      ? ({
          "--t": "#ffffff",
          "--m": "rgba(255,255,255,0.82)",
          "--line": "rgba(255,255,255,0.28)",
          "--card": "rgba(255,255,255,0.12)",
          color: "#ffffff",
        } as CSSProperties)
      : hasGradient && !normalizeHex(p.textColor)
        ? ({
            "--t": inkOn(gFrom!),
            "--m": `color-mix(in srgb, ${inkOn(gFrom!)} 78%, transparent)`,
            "--line": `color-mix(in srgb, ${inkOn(gFrom!)} 25%, transparent)`,
            color: inkOn(gFrom!),
          } as CSSProperties)
        : {};

  return (
    <section
      data-section={label}
      data-hs
      data-height={p.height === "screen" ? "screen" : undefined}
      style={{
        ...backgroundVars(p.background),
        ...spacingStyle(p.spacing),
        "--hs": titleScale[p.titleSize ?? "default"] ?? 1,
        background: hasGradient ? `linear-gradient(${gAngle}deg, ${gFrom}, ${gTo})` : "var(--sbg)",
        color: "var(--t)",
        ...mediaReadableVars,
        ...(p.height === "screen" ? { minHeight: "var(--vh, 100svh)" } : null),
      } as CSSProperties}
      className={`relative ${hasGradient || hasPhotoOrVideo ? "isolate overflow-hidden" : ""} ${p.height === "screen" ? "flex flex-col justify-center" : ""} ${className}`}
    >
      {hasPhotoOrVideo ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          {mediaType === "video" ? (
            <video src={mediaSrc} muted loop playsInline autoPlay className="h-full w-full object-cover" />
          ) : (
            <img src={mediaSrc} crossOrigin="anonymous" alt="" className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0" style={{ background: overlayHex, opacity: overlayAlpha }} />
        </div>
      ) : null}
      <div
        data-col
        style={padX ? { paddingLeft: p.spacing?.left ?? 24, paddingRight: p.spacing?.right ?? 24 } : undefined}
        className={padX ? "relative z-10 mx-auto w-full max-w-[calc(var(--cw)+48px)]" : "relative z-10 mx-auto w-full max-w-[calc(var(--cw)+48px)] px-6"}
      >
        {children}
      </div>
    </section>
  );
}

export const alignText: Record<Align, string> = { left: "text-left items-start", center: "text-center items-center", right: "text-right items-end" };

export function Heading({ p, className = "", size = "md" }: { p: Partial<CommonProps>; className?: string; size?: "md" | "lg" }) {
  if (!p.heading && !p.subheading) return null;
  const a = alignText[p.titleAlign ?? "left"];
  return (
    <div data-stack className={`mb-[var(--g2)] flex flex-col gap-[var(--g)] ${a} ${className}`}>
      {p.heading ? (
        <h2 style={{ fontFamily: "var(--f-head)" }} className={`${size === "lg" ? "text-4xl wide:text-5xl" : "text-3xl wide:text-4xl"} max-w-[28ch] text-balance font-semibold leading-[1.1] tracking-tight`}>
          {rich(p.heading)}
        </h2>
      ) : null}
      {p.subheading ? <p className="max-w-[64ch] text-pretty text-base leading-relaxed text-[var(--m)] wide:text-lg">{rich(p.subheading)}</p> : null}
    </div>
  );
}

export function Button({ children, ghost = false, style }: { children: ReactNode; ghost?: boolean; style?: CSSProperties }) {
  if (!children) return null;
  return (
    <span
      data-btn
      style={{ borderRadius: "var(--rb)", ...style }}
      className={
        ghost
          ? "inline-flex h-11 items-center whitespace-nowrap border border-[var(--line)] px-5 text-sm font-medium text-[var(--t)]"
          : "inline-flex h-11 items-center whitespace-nowrap bg-[var(--btn)] px-5 text-sm font-medium text-[var(--btn-ink)]"
      }
    >
      {children}
    </span>
  );
}

/*
 * Placeholder photography from picsum.photos (free, CORS-enabled, so page images can be exported).
 * Picsum has no search, so each business type gets a hand-picked pool of fitting photo ids.
 * Seeds look like "<businessType>-<slot>", e.g. "restaurant-hero" or "health-gallery-3".
 */
const photoPools: Record<string, number[]> = {
  restaurant: [431, 1060, 513, 425, 835, 225, 292, 999, 766, 429, 312, 488, 493, 1080, 63, 365],
  retail: [1059, 21, 26, 758, 437, 531, 250, 96, 175, 395, 535, 1073],
  services: [6, 1, 445, 180, 2, 7, 366, 504, 4, 0, 160, 832],
  agency: [526, 20, 529, 60, 528, 119, 36, 527, 532, 534, 252, 3],
  health: [306, 785, 152, 940, 225, 360, 189, 696, 777, 312, 1011, 976],
  education: [24, 1010, 367, 832, 998, 193, 885, 486, 403, 20, 445, 1073],
  property: [946, 625, 42, 947, 534, 775, 948, 1029, 445, 208, 437, 1065],
  tech: [48, 0, 60, 119, 180, 201, 366, 370, 668, 816, 341, 160],
  events: [158, 452, 395, 453, 195, 390, 828, 56, 223, 407, 692, 800],
  portfolio: [250, 454, 823, 628, 91, 319, 1027, 64, 22, 531, 36, 526],
  nonprofit: [785, 674, 838, 822, 492, 103, 1012, 17, 1001, 839, 686, 590],
  business: [42, 48, 201, 445, 534, 0, 6, 625, 180, 1059, 366, 946],
};
const peoplePool = [64, 1027, 823, 65, 1005, 454, 669, 832, 836, 839, 777, 628, 996, 1012, 447, 856];
const slotOrder = ["hero", "hero-wide", "feature-main", "story", "story-wide", "cta"];

export function photoUrl(seed: string, w: number, h: number) {
  const s = seed.toLowerCase().replace(/\s+/g, "-");
  const dash = s.indexOf("-");
  const biz = dash > 0 ? s.slice(0, dash) : s;
  const slot = dash > 0 ? s.slice(dash + 1) : "hero";
  const n = Number(slot.match(/-(\d+)$/)?.[1] ?? 0);
  if (/^(person|team)/.test(slot)) return `https://picsum.photos/id/${peoplePool[n % peoplePool.length]}/${w}/${h}`;
  const pool = photoPools[biz] ?? photoPools.business;
  const fixed = slotOrder.indexOf(slot);
  const i = fixed >= 0 ? fixed : slot.startsWith("gallery") ? slotOrder.length + n : [...slot].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `https://picsum.photos/id/${pool[i % pool.length]}/${w}/${h}`;
}

/** The photos a client attached to the section being rendered; they replace the stock photos. */
const FilesCtx = createContext<Attachment[]>([]);

export function SectionFiles({ files, children }: { files: unknown; children: ReactNode }) {
  const images = Array.isArray(files) ? (files as Attachment[]).filter((f) => f?.kind === "image") : [];
  return <FilesCtx.Provider value={images}>{children}</FilesCtx.Provider>;
}

/** Numbered slots (gallery-2, team-1) take the matching upload; single slots take the first. */
function ownPhoto(images: Attachment[], seed: string) {
  if (!images.length) return undefined;
  const n = seed.match(/-(\d+)$/);
  if (!n) return images[0];
  return images[Number(n[1])];
}

export function Photo({ seed, w = 1200, h = 800, className = "", alt = "" }: { seed: string; w?: number; h?: number; className?: string; alt?: string }) {
  const own = ownPhoto(useContext(FilesCtx), seed);
  const ownUrl = useAssetUrl(own?.id);
  const src = own ? ownUrl : photoUrl(seed, w, h);
  return src ? (
    <img
      src={src}
      crossOrigin="anonymous"
      alt={alt || own?.name || ""}
      width={w}
      height={h}
      loading="lazy"
      style={{ borderRadius: "var(--r)" }}
      className={`block h-full w-full bg-[var(--card)] object-cover ${className}`}
    />
  ) : (
    <div style={{ borderRadius: "var(--r)", aspectRatio: `${w} / ${h}` }} className={`block h-full w-full bg-[var(--card)] ${className}`} />
  );
}

const MARK_RE = /(\*\*(?:(?!\*\*)[^\n])+\*\*|==(?:(?!==)[^\n])+==|__(?:(?!__)[^\n])+__)/g;
const STRIP_RE = /\*\*((?:(?!\*\*)[^\n])+)\*\*|==((?:(?!==)[^\n])+)==|__((?:(?!__)[^\n])+)__/g;

/**
 * Marks the client can put in their text: **words** are bold, ==words== are highlighted and __words__ are underlined.
 * Supports nested combinations and renders anything else as typed.
 */
export function rich(text: unknown, depth = 0): ReactNode {
  const s = typeof text === "string" ? text : text == null ? "" : String(text);
  if (depth >= 6 || (!s.includes("**") && !s.includes("==") && !s.includes("__"))) return s;
  const parts = s.split(MARK_RE);
  if (parts.length === 1) return s;
  return parts.map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**"))
      return (
        <strong key={i} data-mark="b" className="font-bold">
          {rich(part.slice(2, -2), depth + 1)}
        </strong>
      );
    if (part.length > 4 && part.startsWith("==") && part.endsWith("=="))
      return (
        <mark key={i} data-mark="hl">
          {rich(part.slice(2, -2), depth + 1)}
        </mark>
      );
    if (part.length > 4 && part.startsWith("__") && part.endsWith("__"))
      return (
        <span key={i} data-mark="ul">
          {rich(part.slice(2, -2), depth + 1)}
        </span>
      );
    return part;
  });
}

/** The client's text with the marks taken out, for places that need plain words (alt text, labels). */
export const plain = (text: unknown) => {
  let s = String(text ?? "");
  for (let i = 0; i < 6; i++) {
    const next = s.replace(STRIP_RE, "$1$2$3");
    if (next === s) break;
    s = next;
  }
  return s;
};

export const lines = (s: string | undefined) => (s ?? "").split(/\n|,/).map((x) => x.trim()).filter(Boolean);
