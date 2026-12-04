"use client";

import type { Data } from "@puckeditor/core";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, Trash, Plus, CaretDown, PencilSimple, ArrowCounterClockwise, X, MagnifyingGlass, Monitor, DeviceTablet, DeviceMobile, EyeSlash, ArrowsOutLineVertical, HighlighterCircle, TextB, TextUnderline, UploadSimple, FrameCorners } from "@phosphor-icons/react";
import { config } from "@/lib/puck-config";
import { sectionMeta, topicOf, topics, type SectionMeta, type Topic } from "@/lib/sections-meta";
import { samplePaths } from "@/lib/placeholders";
import { useBuilder, type SitePage } from "@/lib/store";
import { Thumb } from "@/components/editor/fields";
import { Btn, cx } from "@/components/ui";
import { PageFrame } from "./PageFrame";
import { GuidesToggle } from "./GuidesToggle";
import { defaultSpacing, type Spacing } from "@/components/sections/shared";
import { SectionAttachments } from "./SectionAttachments";
import { CompareLayouts } from "./CompareLayouts";
import { addFile, attachmentsOf } from "@/lib/assets";
import { inputCls, markable, seg, TextInput, toggleTextMark } from "./form";
import { ElementsEditor } from "./ElementsEditor";
import { AddRail, CanvasLayer, sectionNodes, type Box, type DragItem, type DropTarget } from "./Canvas";
import { defaultFreeBox, newElement, type El, type ElKind } from "@/components/sections/elements";
import { plain } from "@/components/sections/shared";
import { fontCategories, fontPairs, normalizeHex, quickSwatches, resolvePalette } from "@/lib/brief";

/** Whether a section's chosen layout shows photos, so uploads there replace the sample photos. */
function layoutShowsPhotos(type: string, variant: unknown) {
  switch (type) {
    case "Hero":
      return variant !== "minimal";
    case "Features":
      return variant === "bento";
    case "Cta":
      return variant === "split";
    case "ImageText":
    case "Gallery":
    case "Testimonials":
    case "Team":
    case "Portfolio":
    case "CaseStudy":
    case "Products":
      return true;
    case "Insights":
    case "Locations":
      return variant !== "list" && variant !== "map";
    default:
      return false;
  }
}

type Block = { type: string; props: Record<string, unknown> & { id: string } };
type FieldDef = { type: string; label?: string; arrayFields?: Record<string, FieldDef>; defaultItemProps?: Record<string, unknown>; options?: { label: string; value: unknown }[]; min?: number; max?: number };

const uid = () => Math.random().toString(36).slice(2, 10);
const fieldsOf = (type: string) => (config.components[type as keyof typeof config.components]?.fields ?? {}) as Record<string, FieldDef>;

const groups: { key: SectionMeta["category"]; title: string }[] = [
  { key: "top", title: "Top of page" },
  { key: "content", title: "Content" },
  { key: "proof", title: "Trust" },
  { key: "convert", title: "Get customers to act" },
  { key: "bottom", title: "Bottom" },
];

const alignOpts = [
  { v: "left", label: "Left" },
  { v: "center", label: "Centre" },
  { v: "right", label: "Right" },
] as const;

const titleSizeOpts = [
  { v: "small", label: "Small" },
  { v: "default", label: "Normal" },
  { v: "large", label: "Large" },
  { v: "xlarge", label: "Extra large" },
] as const;

const spacingOpts: { v: Spacing["mode"]; label: string }[] = [
  { v: "theme", label: "Site default" },
  { v: "none", label: "None" },
  { v: "compact", label: "Tight" },
  { v: "comfortable", label: "Normal" },
  { v: "airy", label: "Roomy" },
  { v: "custom", label: "Exact" },
];

/** Space above and below one section: a preset, or exact pixels. */
function SpacingControl({ value, onChange }: { value: Spacing | undefined; onChange: (v: Spacing) => void }) {
  const v = value ?? defaultSpacing;
  const [linkTB, setLinkTB] = useState((v.top ?? 80) === (v.bottom ?? 80));
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink">Space above and below</span>
      <div role="radiogroup" aria-label="Space above and below" className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
        {spacingOpts.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={v.mode === o.v} onClick={() => onChange({ ...v, mode: o.v })} className={seg(v.mode === o.v)}>
            {o.label}
          </button>
        ))}
      </div>
      {v.mode === "custom" ? (
        <div className="mt-1 space-y-2">
          <label className="inline-flex items-center gap-2 text-[12px] text-ink">
            <input
              type="checkbox"
              checked={linkTB}
              onChange={(e) => {
                const on = e.target.checked;
                setLinkTB(on);
                if (on) onChange({ ...v, bottom: v.top ?? 80 });
              }}
              className="size-3.5 accent-[var(--accent)]"
            />
            Keep top &amp; bottom gaps equal
          </label>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {(
              [
                ["top", "Top", 400, 0],
                ["bottom", "Bottom", 400, 0],
                ["left", "Left", 160, 24],
                ["right", "Right", 160, 24],
              ] as const
            ).map(([k, lbl, max, def]) => (
              <label key={k} className="flex flex-col gap-1 text-[12px] text-muted">
                {lbl} (px)
                <input
                  type="number"
                  min={0}
                  max={max}
                  step={4}
                  value={v[k] ?? def}
                  onChange={(e) => {
                    const num = Math.max(0, Math.min(max, Number(e.target.value) || 0));
                    if (linkTB && k === "top") onChange({ ...v, top: num, bottom: num });
                    else if (linkTB && k === "bottom") onChange({ ...v, top: num, bottom: num });
                    else onChange({ ...v, [k]: num });
                  }}
                  className={cx(inputCls, "h-9 w-full")}
                />
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

const bgOpts = [
  { v: "default", label: "Page", swatch: "bg-white ring-1 ring-inset ring-zinc-300" },
  { v: "surface", label: "Soft", swatch: "bg-zinc-200" },
  { v: "accent", label: "Brand", swatch: "bg-[var(--accent)]" },
  { v: "inverse", label: "Dark", swatch: "bg-zinc-900" },
] as const;

const showOnOpts = [
  { v: "all", label: "All screens" },
  { v: "wide", label: "Hide on phones" },
  { v: "phone", label: "Phones only" },
] as const;

/** Preview sizes: desktop, a tablet held upright, and a common phone width. */
const devices = [
  { v: "desktop", label: "Desktop", width: 1280, Icon: Monitor },
  { v: "tablet", label: "Tablet", width: 768, Icon: DeviceTablet },
  { v: "phone", label: "Phone", width: 390, Icon: DeviceMobile },
] as const;

/** Shared look and style choices; the text list above skips them and they get their own controls. */
const styleFields = new Set([
  "variant",
  "titleAlign",
  "titleSize",
  "background",
  "spacing",
  "showOn",
  "height",
  "notes",
  "bgColor",
  "textColor",
  "accentColor",
  "bgMediaType",
  "bgGradient",
  "bgMediaFileId",
  "bgMediaUrl",
  "bgOverlay",
  "bgOverlayColor",
  "titleGradient",
  "fonts",
  "fontWeight",
  "titlePx",
  "bodyPx",
  "radius",
  "motion",
  "canvasHeight",
]);

/** One colour for this section only: a picker, swatches, the hex, and a way back to the site's colour. */
function ColourPick({ label, value, fallback, swatches, onChange }: { label: string; value: string | undefined; fallback: string; swatches?: string[]; onChange: (v: string) => void }) {
  const hex = normalizeHex(value);
  const [draft, setDraft] = useState(value ?? "");
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setDraft(value ?? "");
  }
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${label} picker`} value={hex ?? fallback} onChange={(e) => onChange(e.target.value)} className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-line bg-panel p-1" />
        <input
          aria-label={`${label} hex`}
          value={draft}
          placeholder="Same as the site"
          onChange={(e) => {
            setDraft(e.target.value);
            const n = normalizeHex(e.target.value);
            if (n || !e.target.value.trim()) onChange(n ?? "");
          }}
          className={cx(inputCls, "h-9 min-w-0 flex-1 font-mono text-[12.5px]")}
        />
        {hex ? (
          <button type="button" onClick={() => onChange("")} className="shrink-0 text-[12px] text-muted underline underline-offset-2 hover:text-ink">
            Reset
          </button>
        ) : null}
      </div>
      {swatches?.length ? (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {swatches.map((s) => (
            <button
              key={s}
              type="button"
              aria-label={`${label} swatch ${s}`}
              title={s}
              onClick={() => onChange(s)}
              style={{ background: s }}
              className={cx("size-4 rounded-full ring-1 ring-black/15 transition-transform hover:scale-110", hex === s && "ring-2 ring-[var(--accent)] ring-offset-1")}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

const motionOpts = [
  { v: "site", label: "Same as the site" },
  { v: "none", label: "None" },
  { v: "fade", label: "Fade in" },
  { v: "rise", label: "Rise up" },
  { v: "zoom", label: "Zoom in" },
] as const;

const weightOpts = [
  { v: "site", label: "Site" },
  { v: "400", label: "Normal" },
  { v: "500", label: "Medium" },
  { v: "600", label: "Semibold" },
  { v: "700", label: "Bold" },
] as const;

const bgGradientPresets = [
  { label: "Forest dawn", from: "#344B37", to: "#1B2840", angle: 135 },
  { label: "Warm sand", from: "#FAF5EE", to: "#E9D8B7", angle: 135 },
  { label: "Sunset", from: "#984E3E", to: "#D97706", angle: 135 },
  { label: "Violet night", from: "#1E1B4B", to: "#7E22CE", angle: 135 },
];

/** This section's own colours, background media, gradients, fonts, typography, corner radius and entrance animation. */
function LookControl({ p, onProps }: { p: Record<string, unknown>; onProps: (patch: Record<string, unknown>) => void }) {
  const brief = useBuilder((s) => s.brief);
  const pal = resolvePalette(brief);
  const swatches = Array.from(new Set([pal.bg, pal.surface, pal.text, pal.accent, ...quickSwatches]));
  const cur = (p.motion as string | undefined) ?? "site";
  const curFw = (p.fontWeight as string | undefined) ?? "site";
  const [fontCat, setFontCat] = useState("all");
  const bgFileRef = useRef<HTMLInputElement>(null);
  const [bgMediaBusy, setBgMediaBusy] = useState(false);
  const curFont = (p.fonts as string | undefined) ?? "";
  const shownFonts = fontPairs.filter((f) => fontCat === "all" || f.category === fontCat || f.value === curFont);

  const bgMediaType = (p.bgMediaType as string | undefined) ?? "none";
  const bgGrad = (p.bgGradient as { from?: string; to?: string; angle?: number } | undefined) ?? { from: pal.accent, to: pal.secondary, angle: 135 };
  const tGrad = (p.titleGradient as { from?: string; to?: string; angle?: number } | undefined) ?? null;

  const uploadSectionBg = async (file: File | undefined) => {
    if (!file) return;
    setBgMediaBusy(true);
    const a = await addFile(file).catch(() => null);
    setBgMediaBusy(false);
    if (!a || typeof a === "string") return;
    const files = attachmentsOf(p);
    onProps({
      attachments: [...files, a],
      bgMediaType: a.kind === "video" ? "video" : "image",
      bgMediaFileId: a.id,
    });
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line p-3">
      <div>
        <span className="block text-[13px] font-medium text-ink">This section&apos;s own look &amp; background</span>
        <span className="block text-[12px] leading-snug text-muted">Leave empty to follow the colours, fonts, size and animation from the Brief.</span>
      </div>

      {/* Section Background Style (Solid / Gradient / Image / Video) */}
      <div className="flex flex-col gap-2 rounded-lg border border-line bg-canvas/40 p-2.5">
        <span className="text-[12.5px] font-medium text-ink">Background layer</span>
        <div role="radiogroup" aria-label="Section background type" className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] p-1">
          {(
            [
              ["none", "Solid"],
              ["gradient", "Gradient"],
              ["image", "Image"],
              ["video", "Video"],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={bgMediaType === k}
              onClick={() =>
                onProps({
                  bgMediaType: k,
                  ...(k === "gradient" && !p.bgGradient ? { bgGradient: { from: pal.accent, to: pal.secondary, angle: 135 } } : {}),
                })
              }
              className={seg(bgMediaType === k)}
            >
              {lbl}
            </button>
          ))}
        </div>

        {bgMediaType === "gradient" ? (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {bgGradientPresets.map((pr) => (
                <button
                  key={pr.label}
                  type="button"
                  onClick={() => onProps({ bgGradient: { from: pr.from, to: pr.to, angle: pr.angle } })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-1 text-[11px] text-ink hover:border-ink/40"
                >
                  <span className="size-3 rounded-full" style={{ backgroundImage: `linear-gradient(${pr.angle}deg, ${pr.from}, ${pr.to})` }} />
                  {pr.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                From
                <div className="flex items-center gap-1">
                  <input type="color" aria-label="Section gradient from" value={normalizeHex(bgGrad.from) ?? pal.accent} onChange={(e) => onProps({ bgGradient: { ...bgGrad, from: e.target.value, to: bgGrad.to ?? pal.secondary, angle: bgGrad.angle ?? 135 } })} className="h-7 w-7 shrink-0 cursor-pointer rounded border border-line bg-panel p-0.5" />
                  <input value={bgGrad.from ?? ""} onChange={(e) => onProps({ bgGradient: { ...bgGrad, from: e.target.value, to: bgGrad.to ?? pal.secondary, angle: bgGrad.angle ?? 135 } })} className={cx(inputCls, "h-7 min-w-0 flex-1 px-1.5 font-mono text-[10.5px]")} />
                </div>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                To
                <div className="flex items-center gap-1">
                  <input type="color" aria-label="Section gradient to" value={normalizeHex(bgGrad.to) ?? pal.secondary} onChange={(e) => onProps({ bgGradient: { ...bgGrad, from: bgGrad.from ?? pal.accent, to: e.target.value, angle: bgGrad.angle ?? 135 } })} className="h-7 w-7 shrink-0 cursor-pointer rounded border border-line bg-panel p-0.5" />
                  <input value={bgGrad.to ?? ""} onChange={(e) => onProps({ bgGradient: { ...bgGrad, from: bgGrad.from ?? pal.accent, to: e.target.value, angle: bgGrad.angle ?? 135 } })} className={cx(inputCls, "h-7 min-w-0 flex-1 px-1.5 font-mono text-[10.5px]")} />
                </div>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                Angle ({bgGrad.angle ?? 135}°)
                <input type="number" min={0} max={360} step={15} value={bgGrad.angle ?? 135} onChange={(e) => onProps({ bgGradient: { ...bgGrad, from: bgGrad.from ?? pal.accent, to: bgGrad.to ?? pal.secondary, angle: Math.max(0, Math.min(360, Number(e.target.value) || 0)) } })} className={cx(inputCls, "h-7 px-1.5 text-[11.5px]")} />
              </label>
            </div>
          </div>
        ) : null}

        {bgMediaType === "image" || bgMediaType === "video" ? (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={bgMediaBusy}
                onClick={() => bgFileRef.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-dashed border-[color-mix(in_srgb,var(--app-text)_30%,transparent)] bg-panel px-2.5 text-[12px] font-medium text-ink hover:border-accent hover:text-accent"
              >
                <UploadSimple size={14} /> {bgMediaBusy ? "Uploading…" : p.bgMediaFileId ? `Replace ${bgMediaType}` : `Upload ${bgMediaType}`}
              </button>
              <input
                ref={bgFileRef}
                type="file"
                accept={bgMediaType === "video" ? "video/*" : "image/*"}
                className="hidden"
                onChange={(e) => {
                  uploadSectionBg(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {p.bgMediaFileId || p.bgMediaUrl ? (
                <button type="button" onClick={() => onProps({ bgMediaType: "none", bgMediaFileId: undefined, bgMediaUrl: "" })} className="text-[11.5px] text-muted underline hover:text-ink">
                  Clear background
                </button>
              ) : null}
            </div>
            <input
              aria-label={`Background ${bgMediaType} URL`}
              value={String(p.bgMediaUrl ?? "")}
              placeholder={bgMediaType === "video" ? "Or paste MP4 / WebM URL…" : "Or paste photo URL (https://...)"}
              onChange={(e) => onProps({ bgMediaUrl: e.target.value })}
              className={cx(inputCls, "h-8 text-[12px]")}
            />
            <div className="flex items-center justify-between gap-2 text-[11.5px] text-muted">
              <span>Overlay tint ({typeof p.bgOverlay === "number" ? p.bgOverlay : 42}%)</span>
              <input type="range" min={0} max={85} aria-label="Section background overlay opacity" value={typeof p.bgOverlay === "number" ? p.bgOverlay : 42} onChange={(e) => onProps({ bgOverlay: Number(e.target.value) })} className="w-32 accent-[var(--accent)]" />
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ColourPick label="Section colour" value={p.bgColor as string | undefined} fallback={pal.bg} swatches={swatches} onChange={(bgColor) => onProps({ bgColor })} />
        <ColourPick label="Text colour" value={p.textColor as string | undefined} fallback={pal.text} swatches={swatches} onChange={(textColor) => onProps({ textColor })} />
        <ColourPick label="Button colour" value={p.accentColor as string | undefined} fallback={pal.accent} swatches={swatches} onChange={(accentColor) => onProps({ accentColor })} />
      </div>

      {/* Heading text gradient */}
      <div className="rounded-lg border border-line bg-canvas/30 p-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-ink">Heading text gradient</span>
          {tGrad ? (
            <button type="button" onClick={() => onProps({ titleGradient: undefined })} className="text-[11px] text-muted underline hover:text-ink">
              Reset
            </button>
          ) : (
            <button type="button" onClick={() => onProps({ titleGradient: { from: pal.accent, to: pal.secondary, angle: 90 } })} className="text-[11px] font-medium text-accent underline underline-offset-2">
              + Add gradient
            </button>
          )}
        </div>
        {tGrad ? (
          <div className="mt-2 grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-1 text-[11px] text-muted">
              From
              <div className="flex items-center gap-1">
                <input type="color" aria-label="Heading gradient from" value={normalizeHex(tGrad.from) ?? pal.accent} onChange={(e) => onProps({ titleGradient: { ...tGrad, from: e.target.value, to: tGrad.to ?? pal.secondary, angle: tGrad.angle ?? 90 } })} className="h-7 w-7 shrink-0 cursor-pointer rounded border border-line bg-panel p-0.5" />
                <input value={tGrad.from ?? ""} onChange={(e) => onProps({ titleGradient: { ...tGrad, from: e.target.value, to: tGrad.to ?? pal.secondary, angle: tGrad.angle ?? 90 } })} className={cx(inputCls, "h-7 min-w-0 flex-1 px-1.5 font-mono text-[10.5px]")} />
              </div>
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-muted">
              To
              <div className="flex items-center gap-1">
                <input type="color" aria-label="Heading gradient to" value={normalizeHex(tGrad.to) ?? pal.secondary} onChange={(e) => onProps({ titleGradient: { ...tGrad, from: tGrad.from ?? pal.accent, to: e.target.value, angle: tGrad.angle ?? 90 } })} className="h-7 w-7 shrink-0 cursor-pointer rounded border border-line bg-panel p-0.5" />
                <input value={tGrad.to ?? ""} onChange={(e) => onProps({ titleGradient: { ...tGrad, from: tGrad.from ?? pal.accent, to: e.target.value, angle: tGrad.angle ?? 90 } })} className={cx(inputCls, "h-7 min-w-0 flex-1 px-1.5 font-mono text-[10.5px]")} />
              </div>
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-muted">
              Angle ({tGrad.angle ?? 90}°)
              <input type="number" min={0} max={360} step={15} value={tGrad.angle ?? 90} onChange={(e) => onProps({ titleGradient: { ...tGrad, from: tGrad.from ?? pal.accent, to: tGrad.to ?? pal.secondary, angle: Math.max(0, Math.min(360, Number(e.target.value) || 0)) } })} className={cx(inputCls, "h-7 px-1.5 text-[11.5px]")} />
            </label>
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink">Fonts</span>
        <div role="tablist" aria-label="Section font category" className="flex flex-wrap gap-1">
          {[{ value: "all", label: "All" }, ...fontCategories].map((c) => (
            <button
              key={c.value}
              type="button"
              role="tab"
              aria-selected={fontCat === c.value}
              onClick={() => setFontCat(c.value)}
              className={cx("h-6 rounded-full border px-2 text-[11px] transition-colors", fontCat === c.value ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "border-line text-muted hover:text-ink")}
            >
              {c.label}
            </button>
          ))}
        </div>
        <select aria-label="Fonts" value={curFont} onChange={(e) => onProps({ fonts: e.target.value })} className={cx(inputCls, "h-9 text-[13px]")}>
          <option value="">Same as the site</option>
          {shownFonts.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label} ({f.heading}
              {f.body !== f.heading ? ` + ${f.body}` : ""})
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink">Heading weight</span>
        <div role="radiogroup" aria-label="Heading weight" className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
          {weightOpts.map((o) => (
            <button key={o.v} type="button" role="radio" aria-checked={curFw === o.v} onClick={() => onProps({ fontWeight: o.v })} className={seg(curFw === o.v)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <label className="flex flex-col gap-1 text-[12px] font-medium text-ink">
          Heading size (px)
          <input
            type="number"
            min={16}
            max={120}
            placeholder="Auto"
            value={(p.titlePx as number | undefined) ?? ""}
            onChange={(e) => onProps({ titlePx: e.target.value ? Math.max(16, Math.min(120, Number(e.target.value) || 36)) : undefined })}
            className={cx(inputCls, "h-9 text-[13px]")}
          />
        </label>
        <label className="flex flex-col gap-1 text-[12px] font-medium text-ink">
          Body size (px)
          <input
            type="number"
            min={12}
            max={36}
            placeholder="Auto"
            value={(p.bodyPx as number | undefined) ?? ""}
            onChange={(e) => onProps({ bodyPx: e.target.value ? Math.max(12, Math.min(36, Number(e.target.value) || 16)) : undefined })}
            className={cx(inputCls, "h-9 text-[13px]")}
          />
        </label>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-ink">Corner radius (px)</span>
          {typeof p.radius === "number" ? (
            <button type="button" onClick={() => onProps({ radius: undefined })} className="text-[12px] text-muted underline underline-offset-2 hover:text-ink">
              Reset
            </button>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={60}
            aria-label="Corner radius slider"
            value={typeof p.radius === "number" ? p.radius : 8}
            onChange={(e) => onProps({ radius: Number(e.target.value) })}
            className="flex-1 accent-[var(--accent)]"
          />
          <input
            type="number"
            min={0}
            max={60}
            aria-label="Corner radius (px)"
            placeholder="Site"
            value={typeof p.radius === "number" ? p.radius : ""}
            onChange={(e) => onProps({ radius: e.target.value === "" ? undefined : Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
            className={cx(inputCls, "h-9 w-20 text-[13px]")}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink">Animation when it scrolls in</span>
        <div role="radiogroup" aria-label="Animation when it scrolls in" className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
          {motionOpts.map((o) => (
            <button key={o.v} type="button" role="radio" aria-checked={cur === o.v} onClick={() => onProps({ motion: o.v })} className={seg(cur === o.v)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** How tall the section is, and the site-wide choice to stop on each section while scrolling. */
function HeightControl({ value, onChange }: { value: string | undefined; onChange: (v: "fit" | "screen") => void }) {
  const snap = useBuilder((s) => s.brief.snap ?? "off");
  const setBrief = useBuilder((s) => s.setBrief);
  const cur = value === "screen" ? "screen" : "fit";
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink">Section height</span>
      <div role="radiogroup" aria-label="Section height" className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
        {(
          [
            ["fit", "Fit the content"],
            ["screen", "Full screen"],
          ] as const
        ).map(([v, label]) => (
          <button key={v} type="button" role="radio" aria-checked={cur === v} onClick={() => onChange(v)} className={seg(cur === v)}>
            {label}
          </button>
        ))}
      </div>
      <p className="text-[12px] leading-snug text-muted">{cur === "screen" ? "At least one screen tall, content in the middle. If the words need more room it grows taller, so nothing is cut off on phones." : "As tall as its content needs."}</p>
      <label className="mt-1 flex cursor-pointer items-start gap-2.5 rounded-lg border border-line p-2.5 text-[13px] text-ink">
        <input type="checkbox" checked={snap === "on"} onChange={(e) => setBrief({ snap: e.target.checked ? "on" : "off" })} className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]" />
        <span>
          <span className="block font-medium">One section per screen (whole site)</span>
          <span className="block text-[12px] leading-snug text-muted">Scrolling stops at the top of each section on tablets and computers. Phones always scroll freely.</span>
        </span>
      </label>
    </div>
  );
}

/** Every text the section shows, in the order the editor lists them. */
function ContentFields({ block, onProps }: { block: Block; onProps: (patch: Record<string, unknown>) => void }) {
  const fields = fieldsOf(block.type);
  const samples = new Set(samplePaths(block.type, block.props));
  const p = block.props;
  const base = `f-${p.id}`;

  return (
    <div className="flex flex-col gap-4">
      {Object.entries(fields).map(([key, f]) => {
        if (styleFields.has(key)) return null;
        if (block.type === "Elements" && key === "items") return <ElementsEditor key={key} blockId={p.id} props={p} onProps={onProps} />;
        if (f.type === "radio" && f.options) {
          const cur = p[key] ?? f.options[0].value;
          return (
            <div key={key} className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-ink">{f.label}</span>
              <div role="radiogroup" aria-label={f.label} className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
                {f.options.map((o) => (
                  <button key={String(o.value)} type="button" role="radio" aria-checked={cur === o.value} onClick={() => onProps({ [key]: o.value })} className={seg(cur === o.value)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          );
        }
        if (f.type === "text" || f.type === "textarea") {
          return <TextInput key={key} id={`${base}-${key}`} marks={markable.has(key)} label={f.label ?? key} area={f.type === "textarea"} value={String(p[key] ?? "")} sample={samples.has(key)} onChange={(v) => onProps({ [key]: v })} />;
        }
        if (f.type === "number") {
          return (
            <label key={key} className="flex items-center justify-between gap-3 text-[13px] font-medium text-ink">
              {f.label}
              <input type="number" min={f.min} max={f.max} value={Number(p[key] ?? 0)} onChange={(e) => onProps({ [key]: Math.max(f.min ?? 0, Math.min(f.max ?? 99, Number(e.target.value) || 0)) })} className={cx(inputCls, "h-10 w-20")} />
            </label>
          );
        }
        if (f.type === "array") {
          const items = (Array.isArray(p[key]) ? p[key] : []) as Record<string, unknown>[];
          const set = (next: Record<string, unknown>[]) => onProps({ [key]: next });
          return (
            <fieldset key={key} className="flex flex-col gap-3">
              <legend className="mb-2 text-[13px] font-medium text-ink">{f.label}</legend>
              {items.map((item, i) => (
                <div key={i} className="relative flex flex-col gap-3 rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-muted">
                      {f.label?.replace(/s$/, "")} {i + 1}
                    </span>
                    <button type="button" aria-label={`Remove ${f.label?.replace(/s$/, "").toLowerCase()} ${i + 1}`} onClick={() => set(items.filter((_, j) => j !== i))} className="grid size-7 place-items-center rounded-md text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink">
                      <X size={14} />
                    </button>
                  </div>
                  {Object.entries(f.arrayFields ?? {}).map(([sub, sf]) =>
                    sf.type === "radio" ? (
                      <label key={sub} className="flex items-center gap-2 text-[13px] text-ink">
                        <input type="checkbox" checked={!!item[sub]} onChange={(e) => set(items.map((x, j) => (j === i ? { ...x, [sub]: e.target.checked } : x)))} className="size-4 accent-[var(--accent)]" />
                        {sf.label}
                      </label>
                    ) : (
                      <TextInput
                        key={sub}
                        id={`${base}-${key}-${i}-${sub}`}
                        marks={markable.has(sub)}
                        label={sf.label ?? sub}
                        area={sf.type === "textarea"}
                        value={String(item[sub] ?? "")}
                        sample={samples.has(`${key}.${i}.${sub}`)}
                        onChange={(v) => set(items.map((x, j) => (j === i ? { ...x, [sub]: v } : x)))}
                      />
                    ),
                  )}
                </div>
              ))}
              {items.length < 12 ? (
                <Btn variant="ghost" size="sm" className="self-start" onClick={() => set([...items, { ...(f.defaultItemProps ?? {}) }])}>
                  <Plus size={14} /> Add {f.label?.replace(/s$/, "").toLowerCase()}
                </Btn>
              ) : null}
            </fieldset>
          );
        }
        return null;
      })}

      {"titleAlign" in p ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink">Title position</span>
          <div role="radiogroup" aria-label="Title position" className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
            {alignOpts.map((o) => (
              <button key={o.v} type="button" role="radio" aria-checked={p.titleAlign === o.v} onClick={() => onProps({ titleAlign: o.v })} className={seg(p.titleAlign === o.v)}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink">Title size</span>
        <div role="radiogroup" aria-label="Title size" className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
          {titleSizeOpts.map((o) => (
            <button key={o.v} type="button" role="radio" aria-checked={(p.titleSize ?? "default") === o.v} onClick={() => onProps({ titleSize: o.v })} className={seg((p.titleSize ?? "default") === o.v)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <SpacingControl value={p.spacing as Spacing | undefined} onChange={(spacing) => onProps({ spacing })} />
      {block.type !== "Navbar" && block.type !== "Footer" ? <HeightControl value={p.height as string | undefined} onChange={(height) => onProps({ height })} /> : null}
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink">Background</span>
        <div role="radiogroup" aria-label="Background" className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
          {bgOpts.map((o) => (
            <button key={o.v} type="button" role="radio" aria-checked={(p.background ?? "default") === o.v} onClick={() => onProps({ background: o.v })} className={cx(seg((p.background ?? "default") === o.v), "flex items-center gap-1.5")}>
              <span className={cx("size-3 rounded-full", o.swatch)} /> {o.label}
            </button>
          ))}
        </div>
      </div>
      <LookControl p={p} onProps={onProps} />
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-ink">Show on</span>
        <div role="radiogroup" aria-label="Show on" className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
          {showOnOpts.map((o) => (
            <button key={o.v} type="button" role="radio" aria-checked={(p.showOn ?? "all") === o.v} onClick={() => onProps({ showOn: o.v })} className={seg((p.showOn ?? "all") === o.v)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const singlePhotoTypes = new Set(["Hero", "ImageText", "Cta", "CaseStudy"]);

type InlineTarget = { label: string; value: string; marks: boolean; area: boolean; apply: (next: string) => void };

/** Matches clicked preview words to a specific editable field on a block (or free element). */
function resolveInlineTarget(block: Block, elId: string | null, words: string, onProps: (patch: Record<string, unknown>) => void): InlineTarget | null {
  const p = block.props;
  if (block.type === "Elements" && elId) {
    const items = (Array.isArray(p.items) ? p.items : []) as El[];
    const el = items.find((x) => x.id === elId);
    if (!el) return null;
    if (!["heading", "text", "button", "icon", "map"].includes(el.kind)) return null;
    return {
      label: el.kind === "map" ? "Map address" : el.kind[0].toUpperCase() + el.kind.slice(1),
      value: String(el.text ?? ""),
      marks: el.kind === "heading" || el.kind === "text" || el.kind === "icon",
      area: el.kind === "text",
      apply: (next) => onProps({ items: items.map((x) => (x.id === elId ? { ...x, text: next } : x)) }),
    };
  }
  const fields = fieldsOf(block.type);
  const w = plain(words).replace(/\s+/g, " ").trim().toLowerCase();
  const norm = (v: unknown) => plain(v).replace(/\s+/g, " ").trim().toLowerCase();
  const match = (v: unknown) => {
    const nv = norm(v);
    if (!nv || !w) return false;
    return nv === w || (nv.length > 2 && (w.includes(nv) || nv.includes(w)));
  };

  for (const [k, f] of Object.entries(fields)) {
    if (styleFields.has(k) || (f.type !== "text" && f.type !== "textarea")) continue;
    if (match(p[k])) {
      return { label: f.label ?? k, value: String(p[k] ?? ""), marks: markable.has(k), area: f.type === "textarea", apply: (next) => onProps({ [k]: next }) };
    }
  }
  for (const [k, f] of Object.entries(fields)) {
    if (f.type !== "array" || !Array.isArray(p[k])) continue;
    const arr = p[k] as Record<string, unknown>[];
    for (let i = 0; i < arr.length; i++) {
      for (const [sub, sf] of Object.entries(f.arrayFields ?? {})) {
        if (sf.type !== "text" && sf.type !== "textarea") continue;
        if (match(arr[i][sub])) {
          return {
            label: `${sf.label ?? sub} (${i + 1})`,
            value: String(arr[i][sub] ?? ""),
            marks: markable.has(sub),
            area: sf.type === "textarea",
            apply: (next) => onProps({ [k]: arr.map((it, j) => (j === i ? { ...it, [sub]: next } : it)) }),
          };
        }
      }
    }
  }
  const fallbackKey = Object.entries(fields).find(([k, f]) => !styleFields.has(k) && (f.type === "text" || f.type === "textarea"))?.[0];
  if (!fallbackKey) return null;
  const ff = fields[fallbackKey];
  return { label: ff.label ?? fallbackKey, value: String(p[fallbackKey] ?? ""), marks: markable.has(fallbackKey), area: ff.type === "textarea", apply: (next) => onProps({ [fallbackKey]: next }) };
}

function InlinePopover({ target, anchor, scrollerWidth, onClose }: { target: InlineTarget; anchor: Box; scrollerWidth: number; onClose: () => void }) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const [hint, setHint] = useState(false);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  const mark = (m: string) => {
    const el = ref.current;
    if (!el) return;
    const res = toggleTextMark(target.value, el.selectionStart ?? 0, el.selectionEnd ?? 0, m);
    if (!res) {
      setHint(true);
      el.focus();
      return;
    }
    setHint(false);
    target.apply(res.next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(res.start, res.end);
    });
  };
  const width = Math.min(360, Math.max(260, scrollerWidth - 32));
  const left = Math.max(16, Math.min(anchor.left, Math.max(16, scrollerWidth - width - 16)));
  const top = Math.max(12, anchor.top + anchor.height + 10);
  return (
    <div
      data-canvas-ui
      style={{ top, left, width }}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="absolute z-30 flex flex-col gap-2 rounded-2xl border border-line bg-panel p-3 text-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
    >
      <div className="flex items-center gap-1.5">
        <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-ink">{target.label}</span>
        {target.marks ? (
          <>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => mark("**")} className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink" title="Bold selected words">
              <TextB size={14} weight="bold" /> Bold
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => mark("==")} className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink" title="Highlight selected words">
              <HighlighterCircle size={14} /> Highlight
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => mark("__")} className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink" title="Underline selected words">
              <TextUnderline size={14} /> Underline
            </button>
          </>
        ) : null}
        <button type="button" onClick={onClose} className="inline-flex h-7 items-center rounded-md bg-primary px-2.5 text-[11.5px] font-medium text-primary-ink">
          Done
        </button>
      </div>
      {target.area ? (
        <textarea ref={ref} rows={3} value={target.value} onChange={(e) => target.apply(e.target.value)} onSelect={() => hint && setHint(false)} className={cx(inputCls, "resize-y py-2 text-sm leading-relaxed")} />
      ) : (
        <input ref={ref} value={target.value} onChange={(e) => target.apply(e.target.value)} onSelect={() => hint && setHint(false)} className={cx(inputCls, "h-9 text-sm")} />
      )}
      {hint ? <p className="text-[11.5px] text-muted">Select words in the box above first, then click Bold, Highlight or Underline.</p> : null}
    </div>
  );
}

/** Section types where a single upload replaces slot 0, rather than appending to a gallery. */
export function SimpleEditor({ page, onAdvanced }: { page: SitePage; onAdvanced: () => void }) {
  const setPageData = useBuilder((s) => s.setPageData);
  const focus = useBuilder((s) => s.focus);
  const setFocus = useBuilder((s) => s.setFocus);
  const blocks = (page.data.content ?? []) as Block[];
  // Arriving from Review's "still to fill in" list opens that section straight away.
  const arrival = focus && focus.pageId === page.id ? focus.sectionId : null;
  const [open, setOpen] = useState<string | null>(arrival);
  const [selected, setSelected] = useState<string | null>(arrival);
  const [arrivedAt] = useState(arrival);
  const [adding, setAdding] = useState(false);
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [query, setQuery] = useState("");
  const [removed, setRemoved] = useState<{ block: Block; index: number } | null>(null);
  const device = useBuilder((s) => s.previewDevice);
  const snapOn = useBuilder((s) => s.brief.snap === "on");
  const setDevice = useBuilder((s) => s.setPreviewDevice);
  const dev = devices.find((d) => d.v === device) ?? devices[0];
  const preview = useRef<HTMLDivElement>(null);

  const save = (content: Block[]) => setPageData(page.id, { ...page.data, content } as Data);
  // Read the latest page from the store: uploads finish later and must not undo typing done meanwhile.
  const patch = (id: string, props: Record<string, unknown>) => {
    const now = useBuilder.getState().pages.find((x) => x.id === page.id);
    const current = ((now?.data.content ?? blocks) as Block[]).map((b) => (b.props.id === id ? { ...b, props: { ...b.props, ...props } } : b));
    save(current);
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...blocks];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    save(next);
  };
  const remove = (i: number) => {
    setRemoved({ block: blocks[i], index: i });
    save(blocks.filter((_, j) => j !== i));
  };
  const add = (type: string) => {
    const block = { type, props: { ...(config.components[type as keyof typeof config.components].defaultProps as object), id: `${type}-${uid()}` } } as Block;
    // New sections go above the footer, where a client expects them.
    const at = blocks.length && blocks[blocks.length - 1].type === "Footer" ? blocks.length - 1 : blocks.length;
    save([...blocks.slice(0, at), block, ...blocks.slice(at)]);
    setAdding(false);
    setOpen(block.props.id);
    setSelected(block.props.id);
  };

  // --- The canvas: click a part of the page to edit it beside, drag things in from the bar.
  const [selectedEl, setSelectedEl] = useState<string | null>(null);
  const [inlineEdit, setInlineEdit] = useState<{ sectionId: string; elId: string | null; words: string; anchor: Box; scrollerWidth: number } | null>(null);
  const quickImgRef = useRef<HTMLInputElement>(null);
  const quickImgTarget = useRef<{ sectionId: string; elId: string | null } | null>(null);
  const current = () => ((useBuilder.getState().pages.find((x) => x.id === page.id)?.data.content ?? blocks) as Block[]);
  const reveal = (sectionId: string, elId: string | null, words = "", isImage = false) => {
    setSelected(sectionId);
    setSelectedEl(elId);
    setOpen(sectionId);
    // Wait for the panel to open, then bring the matching field into view and put the cursor in it.
    setTimeout(() => {
      if (isImage && !elId) {
        const att = document.getElementById(`attachments-${sectionId}`);
        if (att) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          att.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
          return;
        }
      }
      const card = document.getElementById(elId ? `el-card-${elId}` : `card-${sectionId}`) ?? document.getElementById(`card-${sectionId}`);
      if (!card) return;
      const fields = [...card.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[type=text], input:not([type]), textarea")];
      const w = words.replace(/\s+/g, " ").trim().toLowerCase();
      const norm = (v: string) => plain(v).replace(/\s+/g, " ").trim().toLowerCase();
      const hit = w ? (fields.find((f) => f.value && norm(f.value) === w) ?? fields.find((f) => f.value && norm(f.value).length > 2 && (w.includes(norm(f.value)) || norm(f.value).includes(w)))) : undefined;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (hit) {
        hit.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
        hit.focus({ preventScroll: true });
      } else card.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }, 260);
  };
  const pick = (sectionId: string, elId: string | null, words: string, opts?: { isImage?: boolean }) => {
    setInlineEdit(null);
    reveal(sectionId, elId, words, !!opts?.isImage);
  };
  const openInline = (sectionId: string, elId: string | null, words: string, anchor: Box) => {
    setSelected(sectionId);
    setSelectedEl(elId);
    setOpen(sectionId);
    setInlineEdit({ sectionId, elId, words, anchor, scrollerWidth: preview.current?.clientWidth ?? 720 });
  };
  const triggerQuickImage = (sectionId: string, elId: string | null) => {
    quickImgTarget.current = { sectionId, elId };
    quickImgRef.current?.click();
  };
  const onQuickImgPick = async (file: File | undefined) => {
    const tgt = quickImgTarget.current;
    if (!file || !tgt) return;
    const a = await addFile(file).catch(() => null);
    if (!a || typeof a === "string" || a.kind !== "image") return;
    const b = current().find((x) => x.props.id === tgt.sectionId);
    if (!b) return;
    const files = attachmentsOf(b.props);
    if (tgt.elId && b.type === "Elements") {
      const items = ((b.props.items as El[] | undefined) ?? []).map((it) => (it.id === tgt.elId ? { ...it, fileId: a.id } : it));
      patch(b.props.id, { attachments: [...files, a], items });
    } else if (singlePhotoTypes.has(b.type)) {
      const firstImg = files.findIndex((f) => f.kind === "image");
      const next = firstImg >= 0 ? files.map((f, j) => (j === firstImg ? a : f)) : [a, ...files];
      patch(b.props.id, { attachments: next });
    } else {
      patch(b.props.id, { attachments: [...files, a] });
    }
  };
  const moveEl = (sectionId: string, elIndex: number, d: -1 | 1) => {
    const b = current().find((x) => x.props.id === sectionId);
    if (!b) return;
    const items = [...((b.props.items as El[] | undefined) ?? [])];
    const to = elIndex + d;
    if (to < 0 || to >= items.length) return;
    [items[elIndex], items[to]] = [items[to], items[elIndex]];
    patch(sectionId, { items });
  };
  const duplicateEl = (sectionId: string, elIndex: number) => {
    const b = current().find((x) => x.props.id === sectionId);
    if (!b) return;
    const items = [...((b.props.items as El[] | undefined) ?? [])];
    const src = items[elIndex];
    if (!src) return;
    const copy: El = { ...src, id: newElement(src.kind).id };
    items.splice(elIndex + 1, 0, copy);
    patch(sectionId, { items });
    setSelectedEl(copy.id);
  };
  const removeEl = (sectionId: string, elIndex: number) => {
    const b = current().find((x) => x.props.id === sectionId);
    if (!b) return;
    const items = ((b.props.items as El[] | undefined) ?? []).filter((_, j) => j !== elIndex);
    patch(sectionId, { items });
    setSelectedEl(null);
    if (inlineEdit?.sectionId === sectionId) setInlineEdit(null);
  };
  const freeTransform = (sectionId: string, elId: string, elPatch: Partial<El>) => {
    const b = current().find((x) => x.props.id === sectionId);
    if (!b) return;
    const items = ((b.props.items as El[] | undefined) ?? []).map((it) => (it.id === elId ? { ...it, ...elPatch } : it));
    patch(sectionId, { items });
  };
  const layerEl = (sectionId: string, elId: string, dir: 1 | -1) => {
    const b = current().find((x) => x.props.id === sectionId);
    if (!b) return;
    const list = (b.props.items as El[] | undefined) ?? [];
    const items = list.map((it, i) => (it.id === elId ? { ...it, z: Math.max(1, Math.min(50, (it.z ?? i + 1) + dir)) } : it));
    patch(sectionId, { items });
  };
  const addFreeCanvas = () => {
    const h = { ...newElement("heading"), text: "Design ==your way==", style: "large", x: 4, y: 12, w: 46, z: 2 } as El;
    const t = { ...newElement("text"), text: "Drag text, photos and buttons anywhere on this canvas, resize from any corner, and layer them cleanly.", x: 4, y: 40, w: 44, z: 2 } as El;
    const btn = { ...newElement("button"), text: "Get started", x: 4, y: 68, w: 24, z: 3 } as El;
    const img = { ...newElement("image"), x: 54, y: 8, w: 42, h: 360, z: 1 } as El;
    const blk = makeBlock("Elements", { variant: "free", canvasHeight: 460, items: [h, t, btn, img] });
    const i = current().findIndex((x) => x.props.id === selected);
    insertAt(blk, i >= 0 ? Math.min(i + 1, footerIndex()) : footerIndex());
  };
  const convertToFreeCanvas = (sectionId: string) => {
    const now = current();
    const b = now.find((x) => x.props.id === sectionId);
    if (!b || b.type === "Navbar" || b.type === "Footer") return;
    if (b.type === "Elements" && b.props.variant === "free") return;

    const p = b.props;
    const preservedStyle: Record<string, unknown> = {};
    for (const k of styleFields) {
      if (k !== "variant" && p[k] !== undefined) preservedStyle[k] = p[k];
    }
    if (Array.isArray(p.attachments)) preservedStyle.attachments = p.attachments;

    let nextItems: El[] = [];
    if (b.type === "Elements") {
      nextItems = ((p.items as El[] | undefined) ?? []).map((it, idx) => {
        const box = defaultFreeBox(it, idx);
        return { ...it, x: it.x ?? box.x, y: it.y ?? box.y, w: it.w ?? box.w, z: it.z ?? box.z };
      });
    } else {
      const hasRightMedia = b.type === "Hero" ? p.variant !== "minimal" && p.variant !== "fullbleed" : b.type === "ImageText" || b.type === "Cta" || b.type === "CaseStudy";
      const copyW = hasRightMedia ? 46 : 62;
      const firstFile = attachmentsOf(p).find((f) => f.kind === "image");
      if (b.type === "Hero" && p.variant === "fullbleed" && !p.bgMediaFileId && firstFile) {
        preservedStyle.bgMediaType = "image";
        preservedStyle.bgMediaFileId = firstFile.id;
      }
      const headTxt = typeof p.heading === "string" && p.heading.trim() ? p.heading : "";
      const subTxt = typeof p.subheading === "string" && p.subheading.trim() ? p.subheading : typeof p.body === "string" && p.body.trim() ? p.body : "";
      const cta1 = typeof p.primaryCta === "string" && p.primaryCta.trim() ? p.primaryCta : typeof p.ctaLabel === "string" && p.ctaLabel.trim() ? p.ctaLabel : "";
      const cta2 = typeof p.secondaryCta === "string" && p.secondaryCta.trim() ? p.secondaryCta : "";

      if (headTxt) nextItems.push({ ...newElement("heading"), text: headTxt, style: b.type === "Hero" ? "large" : "medium", x: 4, y: 10, w: copyW, z: 3 });
      if (subTxt) nextItems.push({ ...newElement("text"), text: subTxt, x: 4, y: headTxt ? 38 : 12, w: copyW, z: 3 });
      if (cta1) nextItems.push({ ...newElement("button"), text: cta1, style: "solid", x: 4, y: 66, w: 22, z: 4 });
      if (cta2) nextItems.push({ ...newElement("button"), text: cta2, style: "outline", x: 28, y: 66, w: 22, z: 4 });

      if (hasRightMedia) {
        nextItems.push({
          ...newElement("image"),
          fileId: firstFile?.id,
          hint: typeof p.imageHint === "string" ? p.imageHint : "",
          x: 54,
          y: 8,
          w: 42,
          h: 360,
          z: 1,
        });
      } else if (Array.isArray(p.items)) {
        (p.items as Record<string, unknown>[]).slice(0, 3).forEach((it, idx) => {
          const line = [it.title, it.text, it.value, it.label, it.name, it.price].filter((v) => typeof v === "string" && v.trim()).join(" — ");
          if (line) nextItems.push({ ...newElement("text"), text: line, x: 68, y: 12 + idx * 24, w: 28, z: 2 });
        });
      }
      if (!nextItems.length) {
        nextItems.push({ ...newElement("heading"), text: "Drag any words here", style: "medium", x: 6, y: 18, w: 48, z: 2 });
      }
    }

    const freeBlock: Block = {
      type: "Elements",
      props: {
        ...(config.components.Elements.defaultProps as object),
        ...preservedStyle,
        id: b.props.id,
        variant: "free",
        canvasHeight: 480,
        items: nextItems,
      },
    };
    save(now.map((x) => (x.props.id === sectionId ? freeBlock : x)));
    setSelected(b.props.id);
    setOpen(b.props.id);
    setSelectedEl(nextItems[0]?.id ?? null);
    setInlineEdit(null);
  };
  const makeBlock = (type: string, extra: Record<string, unknown> = {}) =>
    ({ type, props: { ...(config.components[type as keyof typeof config.components].defaultProps as object), ...extra, id: `${type}-${uid()}` } }) as Block;
  const insertAt = (block: Block, index: number) => {
    const now = current();
    save([...now.slice(0, index), block, ...now.slice(index)]);
    setAdding(false);
    reveal(block.props.id, null);
  };
  const footerIndex = () => {
    const now = current();
    return now.length && now[now.length - 1].type === "Footer" ? now.length - 1 : now.length;
  };
  /** Puts one element into a free-element block, or into a new one when none is given. */
  const putElement = (kind: ElKind, at: DropTarget) => {
    const el = newElement(kind);
    if (at.kind === "into") {
      const b = current().find((x) => x.props.id === at.sectionId);
      if (!b) return;
      const items = [...((b.props.items as El[]) ?? [])];
      if (b.props.variant === "free") {
        const box = defaultFreeBox(el, items.length);
        el.x = at.x ?? box.x;
        el.y = at.y ?? box.y;
        el.w = box.w;
        el.z = box.z;
      }
      items.splice(at.index, 0, el);
      patch(at.sectionId, { items });
      reveal(at.sectionId, el.id);
      return;
    }
    insertAt(makeBlock("Elements", { items: [el] }), at.index);
    setTimeout(() => setSelectedEl(el.id), 0);
  };
  const dropped = (item: DragItem, at: DropTarget) => {
    if (item.kind === "element") return putElement(item.el, at);
    if (item.kind === "move-el") {
      const now = [...current()];
      const fromSecIdx = now.findIndex((x) => x.props.id === item.fromSectionId);
      if (fromSecIdx < 0) return;
      const fromSec = now[fromSecIdx];
      const fromItems = [...((fromSec.props.items as El[] | undefined) ?? [])];
      const [moved] = fromItems.splice(item.fromIndex, 1);
      if (!moved) return;
      const fromFiles = attachmentsOf(fromSec.props);
      const movedFile = moved.fileId ? fromFiles.find((f) => f.id === moved.fileId) : undefined;
      if (at.kind === "into") {
        if (at.sectionId === item.fromSectionId) {
          const to = at.index > item.fromIndex ? at.index - 1 : at.index;
          if (to === item.fromIndex) return;
          fromItems.splice(to, 0, moved);
          patch(item.fromSectionId, { items: fromItems });
          setSelectedEl(moved.id);
          return;
        }
        const toSecIdx = now.findIndex((x) => x.props.id === at.sectionId);
        if (toSecIdx < 0) return;
        const toSec = now[toSecIdx];
        const toItems = [...((toSec.props.items as El[] | undefined) ?? [])];
        const nextMoved: El = toSec.props.variant === "free" ? { ...moved, x: at.x ?? moved.x ?? 10, y: at.y ?? moved.y ?? 10, w: moved.w ?? defaultFreeBox(moved, toItems.length).w, z: moved.z ?? toItems.length + 1 } : moved;
        toItems.splice(at.index, 0, nextMoved);
        const toFiles = movedFile ? [...attachmentsOf(toSec.props), movedFile] : attachmentsOf(toSec.props);
        let updated = now.map((b) =>
          b.props.id === item.fromSectionId
            ? { ...b, props: { ...b.props, items: fromItems } }
            : b.props.id === at.sectionId
              ? { ...b, props: { ...b.props, items: toItems, attachments: toFiles } }
              : b,
        );
        if (fromItems.length === 0) updated = updated.filter((b) => b.props.id !== item.fromSectionId);
        save(updated);
        setSelected(at.sectionId);
        setSelectedEl(moved.id);
        setOpen(at.sectionId);
        return;
      }
      // Dropped onto a section gap: move into a brand-new Elements block there.
      const newBlock = makeBlock("Elements", { items: [moved], ...(movedFile ? { attachments: [movedFile] } : {}) });
      let updated = now.map((b) => (b.props.id === item.fromSectionId ? { ...b, props: { ...b.props, items: fromItems } } : b));
      let insertIndex = at.index;
      if (fromItems.length === 0) {
        updated = updated.filter((b) => b.props.id !== item.fromSectionId);
        if (fromSecIdx < insertIndex) insertIndex--;
      }
      updated.splice(insertIndex, 0, newBlock);
      save(updated);
      setSelected(newBlock.props.id);
      setSelectedEl(moved.id);
      setOpen(newBlock.props.id);
      return;
    }
    if (item.kind === "move") {
      if (at.kind !== "gap") return;
      const now = [...current()];
      const to = at.index > item.from ? at.index - 1 : at.index;
      if (to === item.from) return;
      const [b] = now.splice(item.from, 1);
      now.splice(to, 0, b);
      save(now);
      setSelected(b.props.id);
      return;
    }
    insertAt(makeBlock(item.type), at.kind === "gap" ? at.index : footerIndex());
  };
  /** Clicking an element in the bar adds it to the block being edited, or starts a new block. */
  const clickElement = (kind: ElKind) => {
    const b = current().find((x) => x.props.id === selected);
    if (b?.type === "Elements") return putElement(kind, { kind: "into", sectionId: b.props.id, index: ((b.props.items as unknown[]) ?? []).length });
    const i = current().findIndex((x) => x.props.id === selected);
    putElement(kind, { kind: "gap", index: i >= 0 ? Math.min(i + 1, footerIndex()) : footerIndex() });
  };
  const duplicate = (i: number) => {
    const now = current();
    const copy = JSON.parse(JSON.stringify(now[i])) as Block;
    copy.props.id = `${copy.type}-${uid()}`;
    if (Array.isArray(copy.props.items)) copy.props.items = (copy.props.items as { id?: string }[]).map((x) => (x && typeof x === "object" && "kind" in x ? { ...x, id: newElement("text").id } : x));
    insertAt(copy, i + 1);
  };

  // The undo offer fades after a while; it is not needed forever.
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), 8000);
    return () => clearTimeout(t);
  }, [removed]);

  // ...and puts the cursor in its first sample line.
  useEffect(() => {
    if (!focus || focus.pageId !== page.id) return;
    setFocus(null);
    requestAnimationFrame(() => {
      const card = document.getElementById(`card-${focus.sectionId}`);
      card?.scrollIntoView({ block: "start" });
      const first = card?.querySelector<HTMLElement>("input.border-amber-400\\/80, textarea.border-amber-400\\/80");
      first?.focus({ preventScroll: true });
    });
  }, [focus, page.id, setFocus]);

  // Keep the picture on the section being worked on. Only a new selection moves it, never typing.
  const latest = useRef(blocks);
  useEffect(() => {
    latest.current = blocks;
  });
  useEffect(() => {
    const go = (smooth: boolean) => {
      const blocks = latest.current;
      if (!selected || !preview.current) return;
      const i = blocks.findIndex((b) => b.props.id === selected);
      const frame = preview.current.querySelector("[data-page-frame]");
      if (i < 0 || !frame) return;
      const found = sectionNodes(frame, blocks.length)[i];
      // Sections with showOn or own-look wrappers sit inside nested display: contents elements with zero height.
      let node: Element | undefined = found;
      while (node && node.getBoundingClientRect().height === 0 && node.firstElementChild) node = node.firstElementChild;
      if (!node || node.getBoundingClientRect().height === 0) return;
      const box = preview.current.getBoundingClientRect();
      const top = node.getBoundingClientRect().top - box.top + preview.current.scrollTop;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      preview.current.scrollTo({ top: Math.max(0, top - 12), behavior: smooth && !reduce ? "smooth" : "auto" });
    };
    // On arrival the scaled page is still measuring itself, so wait a moment; after that, follow at once.
    if (selected === arrivedAt) {
      const t = setTimeout(() => go(false), 400);
      return () => clearTimeout(t);
    }
    go(true);
  }, [selected, arrivedAt, device]);

  const selectedIndex = blocks.findIndex((b) => b.props.id === selected);

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,520px)_minmax(0,1fr)]">
        <div className="min-h-0 overflow-y-auto border-line bg-canvas lg:border-r">
          <div className="px-4 py-5 md:px-6">
            <p className="mb-4 text-[13px] leading-relaxed text-muted">
              Your page from top to bottom. Click any part of the page on the right to edit it here, or drag a section or a single element (a heading, photo, button) from the bar onto the page. Click a picture below to change how a section is laid out.
            </p>
            <ol className="flex flex-col gap-3">
              {blocks.map((b, i) => {
                const meta = sectionMeta[b.type];
                const isOpen = open === b.props.id;
                const left = samplePaths(b.type, b.props).length;
                const files = attachmentsOf(b.props).length;
                return (
                  <motion.li
                    layout="position"
                    transition={{ type: "spring", stiffness: 520, damping: 42 }}
                    key={b.props.id}
                    id={`card-${b.props.id}`}
                    onFocusCapture={(e) => {
                      setSelected(b.props.id);
                      const elCard = (e.target as Element).closest("[id^=el-card-]");
                      setSelectedEl(elCard ? elCard.id.slice(8) : null);
                    }}
                    onPointerDown={() => {
                      if (selected !== b.props.id) setSelectedEl(null);
                      setSelected(b.props.id);
                    }}
                    className={cx(
                      "scroll-mt-4 rounded-2xl border bg-panel transition-[border-color,box-shadow] duration-150",
                      selected === b.props.id ? "border-[color-mix(in_srgb,var(--accent)_55%,var(--app-line))] shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_10%,transparent)]" : "border-line",
                    )}
                  >
                    <div className="flex items-start gap-3 px-4 pb-3 pt-4">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] text-[12px] font-semibold tabular-nums text-muted">{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                          {meta?.label ?? b.type}
                          {b.props.height === "screen" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--app-text)_7%,transparent)] px-2 py-0.5 text-[11px] font-medium text-muted">
                              <ArrowsOutLineVertical size={12} /> Full screen
                            </span>
                          ) : null}
                          {b.props.showOn === "wide" || b.props.showOn === "phone" ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--app-text)_7%,transparent)] px-2 py-0.5 text-[11px] font-medium text-muted">
                              <EyeSlash size={12} /> {b.props.showOn === "wide" ? "Hidden on phones" : "Phones only"}
                            </span>
                          ) : null}
                        </h3>
                        <p className="mt-0.5 text-[12px] leading-snug text-muted">{meta?.purpose}</p>
                      </div>
                      <div className="flex shrink-0 items-center">
                        <button type="button" aria-label={`Move ${meta?.label} up`} disabled={i === 0} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink disabled:opacity-30">
                          <ArrowUp size={15} />
                        </button>
                        <button type="button" aria-label={`Move ${meta?.label} down`} disabled={i === blocks.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink disabled:opacity-30">
                          <ArrowDown size={15} />
                        </button>
                        <button type="button" aria-label={`Remove ${meta?.label}`} onClick={() => remove(i)} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400">
                          <Trash size={15} />
                        </button>
                      </div>
                    </div>

                    {meta && meta.variants.length > 1 ? (
                      <div role="radiogroup" aria-label={`${meta.label} layout`} className="grid grid-cols-3 gap-2 px-4 sm:grid-cols-4">
                        {meta.variants.map((v) => {
                          const on = (b.props.variant ?? meta.variants[0].value) === v.value;
                          return (
                            <button
                              key={v.value}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              title={v.describe}
                              onClick={() => patch(b.props.id, { variant: v.value })}
                              className={cx(
                                "flex flex-col gap-1.5 rounded-xl border p-1.5 text-left text-[11px] font-medium transition-[border-color,background-color,transform] duration-150 active:scale-[0.97]",
                                on ? "border-accent bg-[color-mix(in_srgb,var(--accent)_7%,transparent)] text-ink" : "border-line text-muted hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)] hover:text-ink",
                              )}
                            >
                              <Thumb rects={v.thumb} className="ring-1 ring-line" />
                              <span className="truncate px-0.5">{v.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                    {meta && meta.variants.length > 1 ? (
                      <div className="flex flex-wrap items-center justify-end gap-2 px-3 pt-1">
                        {b.type !== "Navbar" && b.type !== "Footer" && b.props.variant !== "free" ? (
                          <button
                            type="button"
                            onClick={() => convertToFreeCanvas(b.props.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-accent hover:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]"
                          >
                            <FrameCorners size={14} /> Free drag words &amp; boxes (Canva)
                          </button>
                        ) : null}
                        <CompareLayouts block={b} onPick={(variant) => patch(b.props.id, { variant })} />
                      </div>
                    ) : null}

                    <div className="px-4 pb-3 pt-2">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`edit-${b.props.id}`}
                        onClick={() => setOpen(isOpen ? null : b.props.id)}
                        className="flex h-9 w-full items-center gap-2 rounded-lg px-1 text-[13px] font-medium text-ink hover:text-accent"
                      >
                        <PencilSimple size={15} />
                        Edit text and photos
                        {files ? <span className="rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] px-2 py-0.5 text-[11px] text-accent">{files} {files === 1 ? "file" : "files"}</span> : null}
                        {left ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">{left} sample {left === 1 ? "line" : "lines"} left</span> : null}
                        <CaretDown size={14} className={cx("ml-auto transition-transform duration-200", isOpen && "rotate-180")} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            id={`edit-${b.props.id}`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pb-2 pt-3">
                              <ContentFields block={b} onProps={(pp) => patch(b.props.id, pp)} />
                              <div className="mt-5">
                                <SectionAttachments id={b.props.id} props={b.props} usesPhotos={layoutShowsPhotos(b.type, b.props.variant)} onProps={(pp) => patch(b.props.id, pp)} />
                              </div>
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </motion.li>
                );
              })}
            </ol>

            <AnimatePresence>
              {removed ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  role="status"
                  className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-line bg-panel px-4 py-2.5 text-[13px]"
                >
                  <span className="text-muted">Removed {sectionMeta[removed.block.type]?.label ?? removed.block.type}.</span>
                  <Btn
                    variant="quiet"
                    size="sm"
                    onClick={() => {
                      const next = [...blocks];
                      next.splice(Math.min(removed.index, next.length), 0, removed.block);
                      save(next);
                      setRemoved(null);
                    }}
                  >
                    <ArrowCounterClockwise size={14} /> Undo
                  </Btn>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <div className="mt-4">
              {adding ? (
                <div className="rounded-2xl border border-line bg-panel p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold">Add a section</span>
                    <Btn variant="quiet" size="sm" onClick={() => setAdding(false)}>
                      Cancel
                    </Btn>
                  </div>
                  <div className="mb-3 flex flex-col gap-2.5">
                    <label className="relative block">
                      <span className="sr-only">Search sections</span>
                      <MagnifyingGlass size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search, for example team, prices, map" className={cx(inputCls, "h-10 pl-9")} />
                    </label>
                    <div role="radiogroup" aria-label="Show sections about" className="flex flex-wrap gap-1.5">
                      {[{ value: "all" as const, label: "All" }, ...topics].map((t) => (
                        <button key={t.value} type="button" role="radio" aria-checked={topic === t.value} onClick={() => setTopic(t.value)} className={cx("h-8 rounded-full border px-3 text-[12px] font-medium transition-colors", topic === t.value ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-accent" : "border-line text-muted hover:text-ink")}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {(() => {
                    const q = query.trim().toLowerCase();
                    const match = ([type, m]: [string, SectionMeta]) =>
                      (topic === "all" || (topicOf[type] ?? []).includes(topic)) && (!q || `${m.label} ${m.purpose} ${m.variants.map((v) => v.label).join(" ")}`.toLowerCase().includes(q));
                    const list = (Object.entries(sectionMeta) as [string, SectionMeta][]).filter(match);
                    const card = ([type, m]: [string, SectionMeta]) => (
                      <button key={type} type="button" onClick={() => add(type)} className="flex items-start gap-3 rounded-xl border border-line p-2.5 text-left transition-[border-color,transform] duration-150 hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)] active:scale-[0.98]">
                        <Thumb rects={m.variants[0].thumb} className="!w-14 shrink-0 ring-1 ring-line" />
                        <span className="min-w-0">
                          <span className="block text-[13px] font-medium text-ink">{m.label}</span>
                          <span className="block text-[11px] leading-snug text-muted">{m.purpose}</span>
                          {m.variants.length > 1 ? <span className="mt-0.5 block text-[11px] text-muted">{m.variants.length} layouts</span> : null}
                        </span>
                      </button>
                    );
                    if (!list.length) return <p className="py-4 text-center text-[13px] text-muted">No section matches. Try another word, or add a Custom section and describe it.</p>;
                    if (topic !== "all" || q) return <div className="grid gap-1.5 sm:grid-cols-2">{list.map(card)}</div>;
                    return (
                      <div className="flex flex-col gap-4">
                        {groups.map((g) => (
                          <div key={g.key}>
                            <div className="mb-1.5 text-[12px] font-medium uppercase tracking-wide text-muted">{g.title}</div>
                            <div className="grid gap-1.5 sm:grid-cols-2">{list.filter(([, m]) => m.category === g.key).map(card)}</div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <button type="button" onClick={() => setAdding(true)} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[color-mix(in_srgb,var(--app-text)_22%,transparent)] text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent">
                  <Plus size={16} /> Add section
                </button>
              )}
            </div>

            <p className="mt-6 text-[12px] leading-relaxed text-muted">
              Need exact padding or drag and drop?{" "}
              <button type="button" onClick={onAdvanced} className="font-medium text-ink underline underline-offset-2 hover:text-accent">
                Switch to Advanced
              </button>
              .
            </p>
          </div>
        </div>

        <div className="relative hidden min-h-0 bg-[color-mix(in_srgb,var(--app-text)_4%,var(--app-bg))] lg:flex">
          <AddRail onAddSection={(type) => insertAt(makeBlock(type), footerIndex())} onAddElement={clickElement} onAddFreeCanvas={addFreeCanvas} />
          <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center justify-between gap-3 px-5 text-[12px] text-muted">
            <div role="radiogroup" aria-label="Preview size" className="inline-flex rounded-lg bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] p-0.5">
              {devices.map((d) => (
                <button key={d.v} type="button" role="radio" aria-checked={device === d.v} onClick={() => setDevice(d.v)} title={`${d.label}, ${d.width}px wide`} className={cx("flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12px] transition-colors duration-150", device === d.v ? "bg-panel font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line" : "text-muted hover:text-ink")}>
                  <d.Icon size={14} /> {d.label}
                </button>
              ))}
            </div>
            <span className="flex items-center gap-3">
              <span className="hidden truncate 2xl:inline">{selectedIndex >= 0 ? `Editing section ${selectedIndex + 1}: ${sectionMeta[blocks[selectedIndex].type]?.label}` : "Click any part of the page to edit it"}</span>
              <GuidesToggle />
            </span>
          </div>
          <div ref={preview} className={cx(snapOn && device !== "phone" && "bb-snap", "relative min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-9 [&_[data-page-frame]]:cursor-default")}>
            <input
              ref={quickImgRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                onQuickImgPick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <CanvasLayer
              scroller={preview}
              blocks={blocks}
              selected={selected}
              selectedEl={selectedEl}
              onPick={pick}
              onDrop={dropped}
              onMove={move}
              onDuplicate={duplicate}
              onRemove={remove}
              onInlineOpen={openInline}
              onMoveEl={moveEl}
              onDuplicateEl={duplicateEl}
              onRemoveEl={removeEl}
              onQuickImage={triggerQuickImage}
              canQuickImage={(b) => layoutShowsPhotos(b.type, b.props.variant)}
              onFreeTransform={freeTransform}
              onLayerEl={layerEl}
              onConvertToFree={convertToFreeCanvas}
            />
            {inlineEdit
              ? (() => {
                  const blk = blocks.find((b) => b.props.id === inlineEdit.sectionId);
                  const tgt = blk ? resolveInlineTarget(blk, inlineEdit.elId, inlineEdit.words, (pp) => patch(blk.props.id, pp)) : null;
                  return tgt ? (
                    <InlinePopover
                      key={`${inlineEdit.sectionId}-${inlineEdit.elId ?? ""}-${tgt.label}`}
                      target={tgt}
                      anchor={inlineEdit.anchor}
                      scrollerWidth={inlineEdit.scrollerWidth}
                      onClose={() => setInlineEdit(null)}
                    />
                  ) : null;
                })()
              : null}
            <div
              className={cx("mx-auto overflow-hidden bg-white shadow-[0_20px_50px_-36px_rgba(24,24,27,0.45)]", dev.v === "phone" ? "rounded-[28px] border-[6px] border-zinc-800 dark:border-zinc-600" : "rounded-xl border border-line")}
              style={{ maxWidth: dev.v === "desktop" ? undefined : dev.width + (dev.v === "phone" ? 12 : 2) }}
            >
              <PageFrame key={dev.v} page={page} width={dev.width} guides />
            </div>
          </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
