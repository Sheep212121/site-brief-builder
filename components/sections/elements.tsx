"use client";

/* eslint-disable @next/next/no-img-element */
import {
  TextT,
  TextAa,
  ImageSquare,
  CursorClick,
  Smiley,
  Minus,
  VideoCamera,
  MapPin,
  Play,
  Star,
  Heart,
  Leaf,
  Lightning,
  Sparkle,
  Rocket,
  ShieldCheck,
  Coffee,
  Phone,
  EnvelopeSimple,
  Clock,
  CheckCircle,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { Shell, Button, Photo, rich, type CommonProps } from "./shared";
import { useSite } from "./SiteContext";
import { useAssetUrl, type Attachment } from "@/lib/assets";
import { inkOn, normalizeHex } from "@/lib/brief";

// Free elements: the pieces a client drags onto the page one at a time (a heading, a photo,
// a button...). They stack inside the site's content column, so they always line up with the
// sections around them, and the column's alignment decides left, centre or right.

export type ElKind = "heading" | "text" | "image" | "button" | "icon" | "divider" | "video" | "map";

export type El = {
  id: string;
  kind: ElKind;
  /** Heading, paragraph, button label, icon caption, video caption or map address. */
  text?: string;
  /** heading: small | medium | large. button: solid | outline. divider: line | dots | space. */
  style?: string;
  /** Container width hint for this element inside Your own block. */
  width?: "auto" | "half" | "full";
  /** Free canvas (Canva/Figma) exact position, size, and layer order on tablet/desktop. */
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  z?: number;
  /** Optional per-element style overrides. */
  color?: string;
  fontSize?: number;
  fontWeight?: "400" | "500" | "600" | "700";
  radius?: number;
  padding?: number;
  /** icon: one of iconNames. */
  icon?: string;
  /** image and video: the id of one of the section's uploaded files. */
  fileId?: string;
  /** image: what the photo should show when the client has none yet. */
  hint?: string;
};

export const iconSet: Record<string, PhosphorIcon> = { Star, Heart, Leaf, Lightning, Sparkle, Rocket, ShieldCheck, Coffee, Phone, EnvelopeSimple, Clock, CheckCircle, MapPin };
export const iconNames = Object.keys(iconSet);

export const elementKinds: { kind: ElKind; label: string; hint: string; Icon: PhosphorIcon; make: () => Omit<El, "id"> }[] = [
  { kind: "heading", label: "Heading", hint: "A title", Icon: TextT, make: () => ({ kind: "heading", text: "Write a heading", style: "medium" }) },
  { kind: "text", label: "Text", hint: "A paragraph", Icon: TextAa, make: () => ({ kind: "text", text: "Write a few sentences here." }) },
  { kind: "image", label: "Image", hint: "Photo or GIF", Icon: ImageSquare, make: () => ({ kind: "image", hint: "" }) },
  { kind: "button", label: "Button", hint: "A call to action", Icon: CursorClick, make: () => ({ kind: "button", text: "Click here", style: "solid" }) },
  { kind: "icon", label: "Icon", hint: "A small symbol", Icon: Smiley, make: () => ({ kind: "icon", icon: "Star", text: "" }) },
  { kind: "divider", label: "Divider", hint: "Line or space", Icon: Minus, make: () => ({ kind: "divider", style: "line" }) },
  { kind: "video", label: "Video", hint: "Upload or link", Icon: VideoCamera, make: () => ({ kind: "video", text: "" }) },
  { kind: "map", label: "Map", hint: "Your address", Icon: MapPin, make: () => ({ kind: "map", text: "" }) },
];

export const kindMeta = (k: string) => elementKinds.find((e) => e.kind === k) ?? elementKinds[1];

export const newElement = (kind: ElKind): El => ({ ...kindMeta(kind).make(), id: `el-${Math.random().toString(36).slice(2, 9)}` });

export type ElementsProps = CommonProps & { items: El[]; canvasHeight?: number };

/** Sensible non-overlapping coordinates when an element enters a Free canvas without x/y/w yet. */
export function defaultFreeBox(el: El, index: number): { x: number; y: number; w: number; z: number } {
  const media = el.kind === "image" || el.kind === "video" || el.kind === "map";
  return {
    x: index % 2 === 0 ? 4 : 52,
    y: Math.min(75, 6 + Math.floor(index / 2) * 28),
    w: media ? 44 : el.kind === "button" ? 26 : 44,
    z: index + 1,
  };
}

function FileImage({ file, hint, seed, radius, freeHeight }: { file?: Attachment; hint?: string; seed: string; radius?: number; freeHeight?: number }) {
  const url = useAssetUrl(file?.id);
  const style: CSSProperties = {
    borderRadius: radius !== undefined ? `${radius}px` : "var(--r)",
    ...(freeHeight ? { height: `${freeHeight}px` } : {}),
  };
  if (file && url) return <img src={url} alt={hint || file.name} style={style} className={`block w-full object-cover ${freeHeight ? "wide:h-[var(--fh)]" : "h-auto"}`} />;
  return (
    <div className={freeHeight ? "aspect-[16/9] w-full wide:aspect-auto wide:h-[var(--fh)]" : "aspect-[16/9] w-full"} style={{ ...(radius !== undefined ? { ["--r" as string]: `${radius}px` } : {}), ...(freeHeight ? { ["--fh" as string]: `${freeHeight}px` } : {}) }}>
      <Photo seed={seed} w={1200} h={675} alt={hint} />
    </div>
  );
}

function FileVideo({ file, caption, radius, freeHeight }: { file?: Attachment; caption?: string; radius?: number; freeHeight?: number }) {
  const url = useAssetUrl(file?.id);
  const r = radius !== undefined ? `${radius}px` : "var(--r)";
  if (file && url)
    return (
      <video
        src={url}
        muted
        loop
        playsInline
        autoPlay
        style={{ borderRadius: r, ...(freeHeight ? { ["--fh" as string]: `${freeHeight}px` } : {}) }}
        className={`block aspect-video w-full bg-black object-cover ${freeHeight ? "wide:aspect-auto wide:h-[var(--fh)]" : ""}`}
      />
    );
  return (
    <div
      style={{ borderRadius: r, ...(freeHeight ? { ["--fh" as string]: `${freeHeight}px` } : {}) }}
      className={`grid aspect-video w-full place-items-center bg-[var(--card)] text-[var(--m)] ${freeHeight ? "wide:aspect-auto wide:h-[var(--fh)]" : ""}`}
    >
      <span className="flex flex-col items-center gap-2 text-sm">
        <span className="grid size-14 place-items-center rounded-full bg-[var(--btn)] text-[var(--btn-ink)]">
          <Play size={22} weight="fill" />
        </span>
        {caption || "Video"}
      </span>
    </div>
  );
}

function One({ el, files, align, freeHeight }: { el: El; files: Attachment[]; align: string; freeHeight?: number }) {
  const { businessType } = useSite();
  const file = el.fileId ? files.find((f) => f.id === el.fileId) : undefined;
  const col = normalizeHex(el.color);
  const rad = typeof el.radius === "number" && el.radius >= 0 ? el.radius : undefined;
  const pad = typeof el.padding === "number" && el.padding > 0 ? el.padding : undefined;
  const wrapStyle: CSSProperties = {
    ...(pad ? { padding: `${pad}px` } : {}),
    ...(rad !== undefined ? { ["--r" as string]: `${rad}px`, ["--rb" as string]: `${rad}px` } : {}),
    ...(col ? { ["--btn" as string]: col, ["--btn-ink" as string]: inkOn(col) } : {}),
  };
  const inner = (() => {
    switch (el.kind) {
      case "heading": {
        const size = el.style === "large" ? "text-4xl wide:text-6xl" : el.style === "small" ? "text-2xl" : "text-3xl wide:text-4xl";
        return (
          <h2
            style={{
              fontFamily: "var(--f-head)",
              ...(col ? { color: col } : {}),
              ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}),
              ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}),
            }}
            className={`${size} max-w-[24ch] font-semibold leading-[1.1] tracking-tight`}
          >
            {rich(el.text)}
          </h2>
        );
      }
      case "text":
        return (
          <p
            style={{
              ...(col ? { color: col } : {}),
              ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}),
              ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}),
            }}
            className="max-w-[62ch] whitespace-pre-line text-base leading-relaxed text-[var(--m)] wide:text-lg"
          >
            {rich(el.text)}
          </p>
        );
      case "button":
        return (
          <span style={{ ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}), ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}) }} className="inline-block">
            <Button ghost={el.style === "outline"}>{el.text || "Button"}</Button>
          </span>
        );
      case "icon": {
        const I = iconSet[el.icon ?? "Star"] ?? Star;
        return (
          <span className={`flex items-center gap-3 ${align === "center" ? "flex-col" : ""}`}>
            <span style={{ borderRadius: rad !== undefined ? `${rad}px` : "var(--r)" }} className="grid size-12 place-items-center bg-[color-mix(in_srgb,var(--btn)_14%,transparent)] text-[var(--btn)]">
              <I size={24} />
            </span>
            {el.text ? (
              <span style={{ ...(col ? { color: col } : {}), ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}), ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}) }} className="font-medium">
                {rich(el.text)}
              </span>
            ) : null}
          </span>
        );
      }
      case "divider":
        if (el.style === "space") return <span aria-hidden className="block h-10 w-full" />;
        if (el.style === "dots") return <span aria-hidden style={col ? { color: col } : undefined} className="block w-full text-center tracking-[0.6em] text-[var(--m)]">•••</span>;
        return <hr style={col ? { borderColor: col } : undefined} className="w-full border-0 border-t border-[var(--line)]" />;
      case "image":
        return (
          <div className="w-full">
            <FileImage file={file} hint={el.hint} seed={`${businessType}-${el.id}`} radius={rad} freeHeight={freeHeight} />
          </div>
        );
      case "video":
        return (
          <div className="w-full">
            <FileVideo file={file} caption={el.text} radius={rad} freeHeight={freeHeight} />
          </div>
        );
      case "map":
        return (
          <div
            style={{ borderRadius: rad !== undefined ? `${rad}px` : "var(--r)", ...(freeHeight ? { ["--fh" as string]: `${freeHeight}px` } : {}) }}
            className={`relative grid aspect-[16/7] w-full place-items-center overflow-hidden bg-[var(--card)] ${freeHeight ? "wide:aspect-auto wide:h-[var(--fh)]" : ""}`}
          >
            {/* A drawn street grid stands in for the real map the developer embeds. */}
            <span aria-hidden className="absolute inset-0 opacity-60 [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:44px_44px]" />
            <span className="relative flex flex-col items-center gap-2 px-6 text-center text-sm">
              <MapPin size={34} weight="fill" className="text-[var(--btn)]" />
              <span className="font-medium">{el.text || "Your address"}</span>
            </span>
          </div>
        );
      default:
        return null;
    }
  })();
  return pad || rad !== undefined || col ? <div style={wrapStyle}>{inner}</div> : inner;
}

function itemClass(el: El, variant: string) {
  const media = el.kind === "image" || el.kind === "video" || el.kind === "map";
  if (variant === "cols-2") return el.width === "full" ? "w-full wide:col-span-2" : "w-full";
  if (variant === "cols-3") {
    if (el.width === "full") return "w-full wide:col-span-3";
    if (el.width === "half") return "w-full wide:col-span-2";
    return "w-full";
  }
  if (variant === "row") {
    if (el.width === "full") return "w-full";
    if (el.width === "half") return "w-full wide:w-[calc(50%-var(--g)/2)]";
    return media ? "w-full wide:w-[calc(50%-var(--g)/2)]" : "";
  }
  if (el.width === "half") return "w-full wide:w-1/2";
  if (el.width === "full" || el.kind === "divider" || media) return "w-full";
  return "";
}

export function Elements(p: ElementsProps) {
  const items = Array.isArray(p.items) ? p.items : [];
  const files = Array.isArray(p.attachments) ? p.attachments : [];
  const align = p.titleAlign ?? "left";
  const flex = align === "center" ? "items-center text-center" : align === "right" ? "items-end text-right" : "items-start text-left";
  const variant = p.variant || "stack";
  const isFree = variant === "free";
  const ch = Math.max(260, Math.min(1200, Number(p.canvasHeight) || 520));
  const containerClass = isFree
    ? "relative flex flex-col gap-[var(--g)] wide:block wide:h-[var(--ch)] wide:overflow-hidden rounded-[var(--r)]"
    : variant === "cols-2"
      ? "grid items-start gap-[var(--g)] wide:grid-cols-2"
      : variant === "cols-3"
        ? "grid items-start gap-[var(--g)] wide:grid-cols-3"
        : variant === "row"
          ? `flex flex-wrap items-center gap-[var(--g)] ${align === "center" ? "justify-center" : align === "right" ? "justify-end" : ""}`
          : `flex flex-col gap-[var(--g)] ${flex}`;
  return (
    <Shell p={p} label="elements">
      {items.length ? (
        <div
          data-stack
          data-elements={isFree ? "free" : ""}
          style={isFree ? ({ ["--ch" as string]: `${ch}px` } as CSSProperties) : undefined}
          className={containerClass}
        >
          {items.map((el, i) => {
            if (isFree) {
              const box = defaultFreeBox(el, i);
              return (
                <div
                  key={el.id}
                  data-el={el.id}
                  data-free-el
                  style={
                    {
                      ["--fx" as string]: `${el.x ?? box.x}%`,
                      ["--fy" as string]: `${el.y ?? box.y}%`,
                      ["--fw" as string]: `${el.w ?? box.w}%`,
                      zIndex: el.z ?? box.z,
                    } as CSSProperties
                  }
                  className="wide:absolute wide:left-[var(--fx)] wide:top-[var(--fy)] wide:w-[var(--fw)]"
                >
                  <One el={el} files={files} align={align} freeHeight={el.h} />
                </div>
              );
            }
            return (
              <div key={el.id} data-el={el.id} className={itemClass(el, variant)}>
                <One el={el} files={files} align={align} />
              </div>
            );
          })}
        </div>
      ) : (
        <div
          data-elements={isFree ? "free" : ""}
          style={{ borderRadius: "var(--r)", ...(isFree ? { ["--ch" as string]: `${ch}px` } : {}) } as CSSProperties}
          className={`grid place-items-center border-2 border-dashed border-[var(--line)] p-6 text-center text-sm text-[var(--m)] ${isFree ? "min-h-[260px] wide:h-[var(--ch)]" : "min-h-[120px]"}`}
        >
          {isFree ? "Free canvas: drag headings, photos, buttons anywhere inside here." : "Drag a heading, text, image or button here."}
        </div>
      )}
    </Shell>
  );
}
