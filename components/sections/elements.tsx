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
  Textbox,
  CaretDown,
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
  ArrowRight,
  Globe,
  ShoppingBag,
  Calendar,
  Camera,
  Crown,
  Fire,
  Palette,
  Users,
  Trophy,
  Briefcase,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { Shell, Button, Photo, rich, type CommonProps } from "./shared";
import { useSite } from "./SiteContext";
import { useAssetUrl, type Attachment } from "@/lib/assets";
import { inkOn, normalizeHex } from "@/lib/brief";

export type ElKind = "heading" | "text" | "image" | "button" | "icon" | "divider" | "video" | "map" | "form";

export type ElGradient = {
  from: string;
  to: string;
  angle: number;
  target?: "text" | "bg" | "overlay";
  opacity?: number;
};

export type El = {
  id: string;
  kind: ElKind;
  /** Heading, paragraph, button label, icon caption, video caption, map address or form send-button label. */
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
  /** Optional explicit width (px) across all layouts & optional box background/gradient/radius/SVG controls. */
  maxWidthPx?: number;
  color?: string;
  bgColor?: string;
  borderColor?: string;
  hoverEffect?: "none" | "lift" | "dim" | "grow" | "fill" | "glow";
  hoverBg?: string;
  hoverColor?: string;
  gradient?: ElGradient;
  fontSize?: number;
  fontWeight?: "400" | "500" | "600" | "700";
  radius?: number;
  padding?: number;
  /** icon: built-in icon name, uploaded SVG/PNG fileId, pasted svgCode, or custom iconSize (px). */
  icon?: string;
  iconSize?: number;
  svgCode?: string;
  /** image, video and uploaded SVG icon: the id of one of the section's uploaded files. */
  fileId?: string;
  /** image: what the photo should show when the client has none yet. */
  hint?: string;
  /** form: one field per line. "*" at the end makes it required; "Name: a, b" is a dropdown; "[ ] words" a tick box; message/details lines are big boxes. */
  fields?: string;
  /** form: the email address the answers go to. */
  sendTo?: string;
  /** form: a title above the fields, fields in 1 or 2 columns, box size, full-width button, and a logo on top. */
  formTitle?: string;
  cols?: 1 | 2;
  fieldSize?: "s" | "m" | "l";
  btnFull?: boolean;
  /** form: "site" shows the site's logo, "file" shows an uploaded picture (fileId). */
  logo?: "none" | "site" | "file";
  logoPx?: number;
  /** Which screens show this element: all, tablet and desktop only ("wide"), or phones only. */
  showOn?: "all" | "wide" | "phone";
};

/** Hides one element on phones, or shows it on phones only. */
const showOnClass = (el: El) => (el.showOn === "wide" ? "narrow:hidden" : el.showOn === "phone" ? "wide:hidden" : "");

export const iconSet: Record<string, PhosphorIcon> = {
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
  MapPin,
  ArrowRight,
  Globe,
  ShoppingBag,
  Calendar,
  Camera,
  Crown,
  Fire,
  Palette,
  Users,
  Trophy,
  Briefcase,
};
export const iconNames = Object.keys(iconSet);

export const elementKinds: { kind: ElKind; label: string; hint: string; Icon: PhosphorIcon; make: () => Omit<El, "id"> }[] = [
  { kind: "heading", label: "Heading", hint: "A title", Icon: TextT, make: () => ({ kind: "heading", text: "Write a heading", style: "medium" }) },
  { kind: "text", label: "Text", hint: "A paragraph", Icon: TextAa, make: () => ({ kind: "text", text: "Write a few sentences here." }) },
  { kind: "image", label: "Image", hint: "Photo or GIF", Icon: ImageSquare, make: () => ({ kind: "image", hint: "" }) },
  { kind: "button", label: "Button", hint: "A call to action", Icon: CursorClick, make: () => ({ kind: "button", text: "Click here", style: "solid" }) },
  { kind: "icon", label: "Icon / SVG", hint: "Icon or upload SVG", Icon: Smiley, make: () => ({ kind: "icon", icon: "Star", text: "" }) },
  { kind: "divider", label: "Divider", hint: "Line or space", Icon: Minus, make: () => ({ kind: "divider", style: "line" }) },
  { kind: "video", label: "Video", hint: "Upload or link", Icon: VideoCamera, make: () => ({ kind: "video", text: "" }) },
  { kind: "map", label: "Map", hint: "Your address", Icon: MapPin, make: () => ({ kind: "map", text: "" }) },
  { kind: "form", label: "Form", hint: "Fields + send", Icon: Textbox, make: () => ({ kind: "form", fields: "Name*\nEmail*\nPhone\nMessage", text: "Send", style: "card" }) },
];

export type FormField = { label: string; required: boolean; type: "text" | "email" | "phone" | "long" | "select" | "check" | "date"; options: string[] };

/** Reads the field lines of a Form element. */
export function formFields(raw: unknown): FormField[] {
  return String(raw ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      if (/^\[\s?\]/.test(line)) {
        const label = line.replace(/^\[\s?\]\s*/, "");
        const required = label.endsWith("*");
        return { label: label.replace(/\*$/, "").trim(), required, type: "check" as const, options: [] };
      }
      const [head, ...rest] = line.split(":");
      const opts = rest.join(":").split(",").map((o) => o.trim()).filter(Boolean);
      const required = /\*\s*$/.test(head) || line.endsWith("*");
      const label = head.replace(/\*\s*$/, "").trim();
      const type: FormField["type"] = opts.length
        ? "select"
        : /e-?mail/i.test(label)
          ? "email"
          : /phone|whatsapp|mobile|tel/i.test(label)
            ? "phone"
            : /date|day|when/i.test(label)
              ? "date"
              : /message|details|tell|note|question|enquiry|inquiry|comment/i.test(label)
                ? "long"
                : "text";
      return { label, required, type, options: opts.map((o) => o.replace(/\*$/, "")) };
    });
}

export const kindMeta = (k: string) => elementKinds.find((e) => e.kind === k) ?? elementKinds[1];

export const newElement = (kind: ElKind): El => ({ ...kindMeta(kind).make(), id: `el-${Math.random().toString(36).slice(2, 9)}` });

export type ElementsProps = CommonProps & { items: El[]; canvasHeight?: number };

/** Strips unsafe tags/attributes so pasted SVG markup renders safely inline. */
export function sanitizeSvg(raw: string): string {
  const m = raw.match(/<svg\b[^>]*>[\s\S]*<\/svg>/i);
  if (!m) return "";
  return m[0]
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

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

/** Saves each free element's place and layer, so changing the list order never moves anything on the canvas. */
export function pinFree(items: El[]): El[] {
  return items.map((el, i) => {
    const box = defaultFreeBox(el, i);
    return { ...el, x: el.x ?? box.x, y: el.y ?? box.y, w: el.w ?? box.w, z: el.z ?? box.z };
  });
}

export type LayerMove = "forward" | "backward" | "front" | "back";

/** Element ids from the back layer to the front one. On a tie the later element is in front, as the browser draws it. */
export function layerOrder(items: El[]): string[] {
  return items
    .map((el, i) => ({ id: el.id, z: el.z ?? defaultFreeBox(el, i).z, i }))
    .sort((a, b) => a.z - b.z || a.i - b.i)
    .map((x) => x.id);
}

/** Moves one element through the layers and numbers every layer 1, 2, 3…, so each move is visible. */
export function restack(items: El[], id: string, move: LayerMove): El[] {
  const order = layerOrder(items);
  const from = order.indexOf(id);
  if (from < 0) return items;
  const last = order.length - 1;
  const to = move === "front" ? last : move === "back" ? 0 : Math.max(0, Math.min(last, from + (move === "forward" ? 1 : -1)));
  order.splice(to, 0, order.splice(from, 1)[0]);
  return pinFree(items).map((el) => ({ ...el, z: order.indexOf(el.id) + 1 }));
}

function OverlayGradient({ gradient, radius }: { gradient?: ElGradient; radius?: number }) {
  const from = normalizeHex(gradient?.from);
  const to = normalizeHex(gradient?.to);
  if (!from || !to) return null;
  const opacity = typeof gradient?.opacity === "number" ? Math.max(0, Math.min(100, gradient.opacity)) / 100 : 0.45;
  return (
    <span
      aria-hidden
      style={{
        backgroundImage: `linear-gradient(${gradient?.angle ?? 135}deg, ${from}, ${to})`,
        opacity,
        borderRadius: radius !== undefined ? `${radius}px` : "var(--r)",
      }}
      className="pointer-events-none absolute inset-0"
    />
  );
}

function FileImage({ file, hint, seed, radius, heightPx, gradient }: { file?: Attachment; hint?: string; seed: string; radius?: number; heightPx?: number; gradient?: ElGradient }) {
  const url = useAssetUrl(file?.id);
  const style: CSSProperties = {
    borderRadius: radius !== undefined ? `${radius}px` : "var(--r)",
    ...(heightPx ? { height: `${heightPx}px` } : {}),
  };
  return (
    <div
      className="relative overflow-hidden w-full"
      style={{ borderRadius: radius !== undefined ? `${radius}px` : "var(--r)" }}
    >
      {file && url ? (
        <img src={url} alt={hint || file.name} style={style} className={`block w-full object-cover ${heightPx ? "" : "h-auto"}`} />
      ) : (
        <div
          className={heightPx ? "w-full" : "aspect-[16/9] w-full"}
          style={{ ...(radius !== undefined ? { ["--r" as string]: `${radius}px` } : {}), ...(heightPx ? { height: `${heightPx}px` } : {}) }}
        >
          <Photo seed={seed} w={1200} h={675} alt={hint} />
        </div>
      )}
      <OverlayGradient gradient={gradient} radius={radius} />
    </div>
  );
}

function FileVideo({ file, caption, radius, heightPx, gradient }: { file?: Attachment; caption?: string; radius?: number; heightPx?: number; gradient?: ElGradient }) {
  const url = useAssetUrl(file?.id);
  const r = radius !== undefined ? `${radius}px` : "var(--r)";
  return (
    <div className="relative overflow-hidden w-full" style={{ borderRadius: r }}>
      {file && url ? (
        <video
          src={url}
          muted
          loop
          playsInline
          autoPlay
          style={{ borderRadius: r, ...(heightPx ? { height: `${heightPx}px` } : {}) }}
          className={`block w-full bg-black object-cover ${heightPx ? "" : "aspect-video"}`}
        />
      ) : (
        <div
          style={{ borderRadius: r, ...(heightPx ? { height: `${heightPx}px` } : {}) }}
          className={`grid w-full place-items-center bg-[var(--card)] text-[var(--m)] ${heightPx ? "" : "aspect-video"}`}
        >
          <span className="flex flex-col items-center gap-2 text-sm">
            <span className="grid size-14 place-items-center rounded-full bg-[var(--btn)] text-[var(--btn-ink)]">
              <Play size={22} weight="fill" />
            </span>
            {caption || "Video"}
          </span>
        </div>
      )}
      <OverlayGradient gradient={gradient} radius={radius} />
    </div>
  );
}

const fieldH = { s: "h-9", m: "h-11", l: "h-[52px]" } as const;
const longH = { s: "h-20", m: "h-28", l: "h-36" } as const;

/** A form: optional logo and title, then the fields and the send button. Fields only look real; the developer wires them up. */
function FormEl({ el, file, col, rad }: { el: El; file?: Attachment; col?: string | null; rad?: number }) {
  const { siteName, logo: siteLogo } = useSite();
  const siteUrl = useAssetUrl(el.logo === "site" ? siteLogo?.id : undefined);
  const fileUrl = useAssetUrl(el.logo === "file" ? file?.id : undefined);
  const fields = formFields(el.fields);
  const two = (el.cols ?? 2) === 2;
  const size = el.fieldSize ?? "m";
  const card = el.style !== "plain";
  const logoH = Math.max(16, Math.min(160, Number(el.logoPx) || 40));
  const logoUrl = el.logo === "site" ? siteUrl : el.logo === "file" ? fileUrl : null;
  const boxR = { borderRadius: "var(--rb)" };
  const full = two ? "wide:col-span-2" : "";
  return (
    <div
      style={{
        ...(card ? { borderRadius: rad !== undefined ? `${rad}px` : "var(--r)" } : {}),
        ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}),
        ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}),
        ...(col ? { color: col } : {}),
      }}
      className={`grid w-full gap-[var(--g)] text-left text-sm ${two ? "wide:grid-cols-2" : ""} ${card ? "site-card bg-[var(--card)] p-[var(--g)]" : ""}`}
    >
      {el.logo && el.logo !== "none" ? (
        <div className={full}>
          {logoUrl ? (
            <img src={logoUrl} alt={el.logo === "site" ? siteName : file?.name ?? "Logo"} style={{ height: logoH }} className="block w-auto max-w-[260px] object-contain" />
          ) : el.logo === "site" ? (
            <span style={{ fontFamily: "var(--f-head)", fontSize: Math.round(logoH * 0.55) }} className="font-semibold tracking-tight">
              {siteName}
            </span>
          ) : (
            <span style={{ height: logoH, width: logoH * 2.5 }} className="grid place-items-center rounded-md border border-dashed border-[var(--line)] text-xs text-[var(--m)]">
              Logo
            </span>
          )}
        </div>
      ) : null}
      {el.formTitle ? (
        <h3 style={{ fontFamily: "var(--f-head)" }} className={`${full} text-balance text-2xl font-semibold leading-tight tracking-tight`}>
          {rich(el.formTitle)}
        </h3>
      ) : null}
      {fields.map((f, i) =>
        f.type === "check" ? (
          <span key={i} className={`flex items-start gap-2.5 ${full}`}>
            <span aria-hidden style={{ borderRadius: "4px" }} className="mt-0.5 size-4 shrink-0 border border-[var(--line)] bg-[var(--sbg)]" />
            <span className="text-[var(--m)]">
              {f.label}
              {f.required ? <span className="text-[var(--btn)]"> *</span> : null}
            </span>
          </span>
        ) : (
          <span key={i} className={`flex flex-col gap-2 font-medium ${f.type === "long" || fields.length < 3 ? full : ""}`}>
            <span>
              {f.label}
              {f.required ? <span className="text-[var(--btn)]"> *</span> : null}
            </span>
            <span style={boxR} className={`flex justify-between border border-[var(--line)] bg-[var(--sbg)] px-3 font-normal text-[var(--m)] ${f.type === "long" ? `${longH[size]} items-start py-2.5` : `${fieldH[size]} items-center`}`}>
              <span className="truncate opacity-70">{f.type === "select" ? f.options[0] ?? "Choose" : f.type === "date" ? "dd / mm / yyyy" : f.type === "email" ? "you@email.com" : f.type === "phone" ? "+60" : ""}</span>
              {f.type === "select" ? <CaretDown size={14} className="shrink-0" /> : null}
            </span>
          </span>
        ),
      )}
      <div className={`${full} ${el.btnFull ? "[&>*]:w-full [&>*]:justify-center" : ""}`}>
        <Button>{el.text || "Send"}</Button>
      </div>
    </div>
  );
}

function One({ el, files, align, heightPx, isFree }: { el: El; files: Attachment[]; align: string; heightPx?: number; isFree?: boolean }) {
  const { businessType } = useSite();
  const file = el.fileId ? files.find((f) => f.id === el.fileId) : undefined;
  const iconFileUrl = useAssetUrl(el.kind === "icon" ? file?.id : undefined);
  const col = normalizeHex(el.color);
  const bgCol = normalizeHex(el.bgColor);
  const gFrom = normalizeHex(el.gradient?.from);
  const gTo = normalizeHex(el.gradient?.to);
  const gAngle = el.gradient?.angle ?? 135;
  const gTarget = el.gradient?.target ?? (el.kind === "image" || el.kind === "video" || el.kind === "map" ? "overlay" : "text");
  const gradCss = gFrom && gTo ? `linear-gradient(${gAngle}deg, ${gFrom}, ${gTo})` : "";

  const rad = typeof el.radius === "number" && el.radius >= 0 ? el.radius : undefined;
  const pad = typeof el.padding === "number" && el.padding > 0 ? el.padding : undefined;
  const maxW = typeof el.maxWidthPx === "number" && el.maxWidthPx > 0 ? Math.max(40, Math.min(1400, el.maxWidthPx)) : undefined;

  const isButton = el.kind === "button";
  const bCol = normalizeHex(el.borderColor);
  const hBg = normalizeHex(el.hoverBg);
  const hCol = normalizeHex(el.hoverColor);

  const boxHasBg = !isButton && (!!bgCol || (!!gradCss && gTarget === "bg"));
  const wrapStyle: CSSProperties = isButton
    ? {
        ...(maxW ? { width: "100%", maxWidth: `${maxW}px` } : {}),
      }
    : {
        ...(pad !== undefined ? { padding: `${pad}px` } : boxHasBg ? { padding: "14px 18px" } : {}),
        ...(rad !== undefined ? { borderRadius: `${rad}px`, ["--r" as string]: `${rad}px`, ["--rb" as string]: `${rad}px`, overflow: "hidden" } : {}),
        ...(maxW ? { width: "100%", maxWidth: `${maxW}px` } : {}),
        ...(heightPx && el.kind !== "image" && el.kind !== "video" && el.kind !== "map" ? { minHeight: `${heightPx}px` } : {}),
        ...(bgCol ? { background: bgCol, color: col ?? inkOn(bgCol) } : {}),
        ...(gradCss && gTarget === "bg" && el.kind !== "icon" ? { backgroundImage: gradCss, color: col ?? inkOn(gFrom!) } : {}),
        ...(col ? { ["--btn" as string]: col, ["--btn-ink" as string]: inkOn(col) } : {}),
      };

  const textGradStyle: CSSProperties =
    gradCss && gTarget === "text"
      ? { backgroundImage: gradCss, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
      : {};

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
              ...textGradStyle,
            }}
            className={`${size} ${isFree || maxW ? "max-w-none" : "max-w-[28ch]"} text-balance font-semibold leading-[1.1] tracking-tight`}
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
              ...textGradStyle,
            }}
            className={`${isFree || maxW ? "max-w-none" : "max-w-[64ch]"} text-pretty whitespace-pre-line text-base leading-relaxed text-[var(--m)] wide:text-lg`}
          >
            {rich(el.text)}
          </p>
        );
      case "button": {
        const isOutline = el.style === "outline";
        const btnStyle: CSSProperties = {
          ...(bgCol ? { background: bgCol, color: col ?? inkOn(bgCol) } : {}),
          ...(bCol ? { borderColor: bCol, borderWidth: "1px", borderStyle: "solid", ...(isOutline && !col ? { color: bCol } : {}) } : {}),
          ...(col ? { color: col } : {}),
          ...(gradCss ? { backgroundImage: gradCss, color: col ?? inkOn(gFrom!), ...(isOutline && !bCol ? { borderColor: "transparent" } : {}) } : {}),
          ...(rad !== undefined ? { borderRadius: `${rad}px` } : {}),
          ...(pad !== undefined ? { paddingLeft: `${pad}px`, paddingRight: `${pad}px` } : {}),
          ...(maxW ? { width: "100%", justifyContent: "center" } : {}),
          ...(heightPx ? { minHeight: `${heightPx}px`, height: "auto", paddingTop: "8px", paddingBottom: "8px" } : {}),
          ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}),
          ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}),
        };
        const hoverStyle = {
          ...(hBg ? { ["--el-hbg" as string]: hBg } : {}),
          ...(hCol ? { ["--el-hink" as string]: hCol } : {}),
        } as CSSProperties;
        return (
          <span
            className={maxW ? "flex w-full max-w-full" : "inline-flex max-w-full"}
            data-el-hover={el.hoverEffect}
            data-el-hbg={hBg ? "" : undefined}
            data-el-hink={hCol ? "" : undefined}
            style={hoverStyle}
          >
            <Button ghost={isOutline} style={btnStyle}>
              {el.text || "Button"}
            </Button>
          </span>
        );
      }
      case "icon": {
        const I = iconSet[el.icon ?? "Star"] ?? Star;
        const iconPx = Math.max(16, Math.min(160, Number(el.iconSize) || 24));
        const boxSize = Math.max(40, iconPx + 18);
        const cleanSvg = el.svgCode ? sanitizeSvg(el.svgCode) : "";
        const badgeStyle: CSSProperties = {
          width: boxSize,
          height: boxSize,
          borderRadius: rad !== undefined ? `${rad}px` : "var(--r)",
          ...(gradCss ? { backgroundImage: gradCss, color: inkOn(gFrom!) } : {}),
        };
        const glyph =
          file && iconFileUrl ? (
            <img src={iconFileUrl} alt={el.text || file.name} style={{ width: iconPx, height: iconPx, borderRadius: rad !== undefined ? `${Math.min(rad, 999)}px` : undefined }} className="object-contain" />
          ) : cleanSvg ? (
            <span style={{ width: iconPx, height: iconPx, color: col || (gradCss ? inkOn(gFrom!) : "var(--btn)") }} className="inline-flex items-center justify-center [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: cleanSvg }} />
          ) : (
            <I size={iconPx} />
          );
        return (
          <span className={`flex items-center gap-3 ${align === "center" ? "flex-col" : ""}`}>
            <span style={badgeStyle} className="grid shrink-0 place-items-center bg-[color-mix(in_srgb,var(--btn)_14%,transparent)] text-[var(--btn)] overflow-hidden">
              {glyph}
            </span>
            {el.text ? (
              <span
                style={{
                  ...(col ? { color: col } : {}),
                  ...(el.fontSize ? { fontSize: `${el.fontSize}px` } : {}),
                  ...(el.fontWeight ? { fontWeight: el.fontWeight } : {}),
                  ...textGradStyle,
                }}
                className="font-medium"
              >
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
            <FileImage file={file} hint={el.hint} seed={`${businessType}-${el.id}`} radius={rad} heightPx={heightPx} gradient={el.gradient} />
          </div>
        );
      case "video":
        return (
          <div className="w-full">
            <FileVideo file={file} caption={el.text} radius={rad} heightPx={heightPx} gradient={el.gradient} />
          </div>
        );
      case "map":
        return (
          <div
            style={{ borderRadius: rad !== undefined ? `${rad}px` : "var(--r)", ...(heightPx ? { height: `${heightPx}px` } : {}) }}
            className={`relative grid w-full place-items-center overflow-hidden bg-[var(--card)] ${heightPx ? "" : "aspect-[16/7]"}`}
          >
            {/* A drawn street grid stands in for the real map the developer embeds. */}
            <span aria-hidden className="absolute inset-0 opacity-60 [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:44px_44px]" />
            <OverlayGradient gradient={el.gradient} radius={rad} />
            <span className="relative flex flex-col items-center gap-2 px-6 text-center text-sm">
              <MapPin size={34} weight="fill" className="text-[var(--btn)]" />
              <span className="font-medium">{el.text || "Your address"}</span>
            </span>
          </div>
        );
      case "form":
        return <FormEl el={el} file={file} col={col} rad={rad} />;
      default:
        return null;
    }
  })();
  return (isButton ? !!maxW : pad || rad !== undefined || col || bgCol || gradCss || maxW || heightPx) ? <div style={wrapStyle}>{inner}</div> : inner;
}

function itemClass(el: El, variant: string) {
  const media = el.kind === "image" || el.kind === "video" || el.kind === "map" || el.kind === "form";
  if (variant === "cols-2") return el.width === "full" ? "w-full wide:col-span-2" : "w-full";
  if (variant === "cols-3") {
    if (el.width === "full") return "w-full wide:col-span-3";
    if (el.width === "half") return "w-full wide:col-span-2";
    return "w-full";
  }
  if (variant === "cols-4") {
    if (el.width === "full") return "w-full wide:col-span-4";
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
        : variant === "cols-4"
          ? "grid items-start gap-[var(--g)] grid-cols-2 wide:grid-cols-4"
        : variant === "row"
          ? `flex flex-wrap items-center gap-[var(--g)] ${align === "center" ? "justify-center" : align === "right" ? "justify-end" : ""}`
          : `flex flex-col gap-[var(--g)] ${flex}`;
  return (
    <Shell p={p} label="elements">
      {items.length ? (
        <div
          data-stack
          data-elements={isFree ? "free" : ""}
          data-items={variant === "cols-2" || variant === "cols-3" || variant === "cols-4" ? "" : undefined}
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
                  className={`wide:absolute wide:left-[var(--fx)] wide:top-[var(--fy)] wide:w-[var(--fw)] ${showOnClass(el)}`}
                >
                  <One el={el} files={files} align={align} heightPx={el.h} isFree />
                </div>
              );
            }
            return (
              <div
                key={el.id}
                data-el={el.id}
                style={el.maxWidthPx ? { width: `${Math.max(40, Math.min(1400, el.maxWidthPx))}px`, maxWidth: "100%" } : undefined}
                className={`${itemClass(el, variant)} ${showOnClass(el)}`}
              >
                <One el={el} files={files} align={align} heightPx={el.h} />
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
