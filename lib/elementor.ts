// Generates native WordPress Elementor 0.4 Flexbox Container JSON templates,
// CSS design tokens, and import instructions directly from the client's brief and pages.

import { attachmentsOf, zipPath } from "./assets";
import { borderPx, fontPairs, gapPx, inkOn, mix, normalizeHex, radiusOf, resolveFonts, resolvePalette, spacingPx, widthPx, type Brief } from "./brief";
import { describeLinks, parseLinks } from "./navlinks";
import { sectionMeta, variantOf } from "./sections-meta";
import type { SitePage } from "./store";
import { photoUrl } from "@/components/sections/shared";
import { formFields, type El } from "@/components/sections/elements";

export type ElWidget = {
  id: string;
  elType: "widget";
  widgetType: string;
  settings: Record<string, unknown>;
  elements: [];
};

export type ElContainer = {
  id: string;
  elType: "container";
  isInner: boolean;
  settings: Record<string, unknown>;
  elements: (ElContainer | ElWidget)[];
};

export type ElementorTemplate = {
  version: "0.4";
  title: string;
  type: "page";
  content: ElContainer[];
  page_settings: Record<string, unknown>;
};

type Props = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const arr = <T = Props>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);
const splitLines = (v: unknown) => str(v).split(/\n|,/).map((x) => x.trim()).filter(Boolean);

function makeIdGen() {
  let n = 1000;
  return () => {
    n += 137;
    return n.toString(16).padStart(7, "0").slice(-7);
  };
}

function escapeHtml(raw: string) {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Converts **bold**, ==highlight== and __underline__ marks (including nested combinations) into styled HTML for Elementor widgets. */
function richHtml(raw: unknown, keepBreaks = false) {
  let marked = escapeHtml(typeof raw === "string" ? raw : raw == null ? "" : String(raw));
  for (let i = 0; i < 4; i++) {
    const next = marked
      .replace(/\*\*((?:(?!\*\*)[^\n])+)\*\*/g, "<strong>$1</strong>")
      .replace(/==((?:(?!==)[^\n])+)==/g, '<mark class="bb-hl">$1</mark>')
      .replace(/__((?:(?!__)[^\n])+)__/g, '<span class="bb-ul">$1</span>');
    if (next === marked) break;
    marked = next;
  }
  return keepBreaks ? marked.replace(/\n/g, "<br>") : marked;
}

type ResolvedLook = {
  sbg: string;
  text: string;
  muted: string;
  card: string;
  line: string;
  btn: string;
  btnInk: string;
  headFont: string;
  bodyFont: string;
  fontWeight: string;
  titlePx?: number;
  bodyPx?: number;
  radius: number;
  btnRadius: number;
  borderPx: number;
  cw: number;
  gap: number;
  padTop: number;
  padBottom: number;
  padLeft: number;
  padRight: number;
  anim: string;
};

const motionMap: Record<string, string> = { fade: "fadeIn", rise: "fadeInUp", zoom: "zoomIn", slide: "fadeInLeft", blur: "fadeIn", stagger: "fadeInUp", slideRight: "fadeInRight", drop: "fadeInDown", pop: "bounceIn", flip: "flipInX", wipe: "fadeInLeft", tilt: "rotateInUpLeft" };

function resolveSectionLook(p: Props, brief: Brief): ResolvedLook {
  const pal = resolvePalette(brief);
  const fonts = resolveFonts(brief);
  const ownBg = normalizeHex(str(p.bgColor));
  const ownTxt = normalizeHex(str(p.textColor));
  const ownAccent = normalizeHex(str(p.accentColor));
  const ownPair = str(p.fonts) ? fontPairs.find((f) => f.value === str(p.fonts)) : undefined;

  const baseBg = ownBg ?? pal.bg;
  const baseText = ownTxt ?? (ownBg ? inkOn(ownBg) : pal.text);
  const baseSurface = ownBg ? mix(baseBg, baseText, 0.06) : pal.surface;
  const baseMuted = ownBg || ownTxt ? mix(baseText, baseBg, 0.36) : pal.muted;
  const baseAccent = ownAccent ?? pal.accent;
  const baseAccentInk = ownAccent ? inkOn(ownAccent) : pal.accentInk;

  let sbg = baseBg;
  let text = baseText;
  let muted = baseMuted;
  let card = baseSurface;
  let line = mix(baseText, baseBg, 0.88);
  let btn = baseAccent;
  let btnInk = baseAccentInk;

  switch (str(p.background)) {
    case "surface":
      sbg = baseSurface;
      card = baseBg;
      break;
    case "accent":
      sbg = baseAccent;
      text = ownTxt ?? baseAccentInk;
      muted = mix(text, baseAccent, 0.22);
      card = mix(baseAccent, text, 0.12);
      line = mix(text, baseAccent, 0.75);
      btn = baseAccentInk;
      btnInk = baseAccent;
      break;
    case "inverse":
      sbg = ownBg ? baseBg : baseText;
      text = ownTxt ?? (ownBg ? baseText : baseBg);
      muted = mix(text, sbg, 0.3);
      card = mix(sbg, text, 0.08);
      line = mix(text, sbg, 0.82);
      break;
  }

  const sp = p.spacing as { mode?: string; top?: number; bottom?: number; left?: number; right?: number } | undefined;
  const preset: Record<string, number> = { none: 0, compact: 48, comfortable: 80, airy: 128 };
  const padTop = !sp || sp.mode === "theme" ? spacingPx[brief.spacing] ?? 80 : sp.mode === "custom" ? Number(sp.top) || 0 : (preset[sp.mode ?? ""] ?? 80);
  const padBottom = !sp || sp.mode === "theme" ? spacingPx[brief.spacing] ?? 80 : sp.mode === "custom" ? Number(sp.bottom) || 0 : (preset[sp.mode ?? ""] ?? 80);
  const padLeft = sp?.mode === "custom" && sp.left != null ? Number(sp.left) || 0 : 24;
  const padRight = sp?.mode === "custom" && sp.right != null ? Number(sp.right) || 0 : 24;

  const r = typeof p.radius === "number" && p.radius >= 0 ? p.radius : radiusOf(brief);
  const btnRadius = typeof p.radius === "number" ? Math.round(r * 0.75) : brief.buttonShape === "pill" ? 999 : brief.buttonShape === "square" ? 0 : Math.round(r * 0.75);
  const mKey = str(p.motion) && str(p.motion) !== "site" ? str(p.motion) : brief.motion;
  const fw = str(p.fontWeight) && str(p.fontWeight) !== "site" ? str(p.fontWeight) : "600";

  return {
    sbg,
    text,
    muted,
    card,
    line,
    btn,
    btnInk,
    headFont: (ownPair ?? fonts).heading,
    bodyFont: (ownPair ?? fonts).body,
    fontWeight: fw,
    titlePx: typeof p.titlePx === "number" && p.titlePx > 0 ? p.titlePx : undefined,
    bodyPx: typeof p.bodyPx === "number" && p.bodyPx > 0 ? p.bodyPx : undefined,
    radius: r,
    btnRadius,
    borderPx: borderPx[brief.border] ?? 0,
    cw: widthPx[brief.width] ?? 1120,
    gap: gapPx[brief.gap] ?? 24,
    padTop,
    padBottom,
    padLeft,
    padRight,
    anim: motionMap[mKey] ?? "",
  };
}

function parseCounter(raw: string): { prefix: string; ending: number; suffix: string } {
  const m = raw.match(/-?\d[\d,]*(\.\d+)?/);
  if (!m || m.index == null) return { prefix: "", ending: 100, suffix: raw ? ` ${raw}` : "" };
  return {
    prefix: raw.slice(0, m.index),
    ending: Number(m[0].replace(/,/g, "")) || 0,
    suffix: raw.slice(m.index + m[0].length),
  };
}

export function buildElementorTemplate(brief: Brief, page: SitePage): ElementorTemplate {
  const uid = makeIdGen();
  const biz = brief.businessType || "business";
  const siteName = brief.siteName || "Your Brand";
  const blocks = arr<{ type: string; props: Props }>(page.data.content);

  const widget = (widgetType: string, settings: Record<string, unknown>): ElWidget => ({
    id: uid(),
    elType: "widget",
    widgetType,
    settings,
    elements: [],
  });

  const innerBox = (settings: Record<string, unknown>, elements: (ElContainer | ElWidget)[]): ElContainer => ({
    id: uid(),
    elType: "container",
    isInner: true,
    settings,
    elements,
  });

  const rowBox = (gap: number, cols: (ElContainer | ElWidget)[], extra: Record<string, unknown> = {}) =>
    innerBox(
      {
        content_width: "full",
        flex_direction: "row",
        flex_direction_mobile: "column",
        flex_gap: { column: String(gap), row: String(gap), isLinked: true, unit: "px" },
        padding: { unit: "px", top: "0", right: "0", bottom: "0", left: "0", isLinked: true },
        ...extra,
      },
      cols,
    );

  const colBox = (gap: number, items: (ElContainer | ElWidget)[], extra: Record<string, unknown> = {}) =>
    innerBox(
      {
        content_width: "full",
        flex_direction: "column",
        flex_gap: { column: String(gap), row: String(gap), isLinked: true, unit: "px" },
        padding: { unit: "px", top: "0", right: "0", bottom: "0", left: "0", isLinked: true },
        ...extra,
      },
      items,
    );

  const cardBox = (lk: ResolvedLook, items: (ElContainer | ElWidget)[], extra: Record<string, unknown> = {}) =>
    colBox(Math.round(lk.gap * 0.75), items, {
      background_background: "classic",
      background_color: lk.card,
      border_radius: { unit: "px", top: String(lk.radius), right: String(lk.radius), bottom: String(lk.radius), left: String(lk.radius), isLinked: true },
      padding: { unit: "px", top: String(lk.gap), right: String(lk.gap), bottom: String(lk.gap), left: String(lk.gap), isLinked: true },
      ...(lk.borderPx
        ? {
            border_border: "solid",
            border_width: { unit: "px", top: String(lk.borderPx), right: String(lk.borderPx), bottom: String(lk.borderPx), left: String(lk.borderPx), isLinked: true },
            border_color: lk.line,
          }
        : {}),
      ...extra,
    });

  const headingW = (text: unknown, lk: ResolvedLook, tag: "h1" | "h2" | "h3" | "div" = "h2", sizePx = 36, align = "left", color = lk.text) =>
    widget("heading", {
      title: richHtml(text),
      header_size: tag,
      align,
      title_color: color,
      typography_typography: "custom",
      typography_font_family: lk.headFont,
      typography_font_size: { unit: "px", size: (tag === "h1" || tag === "h2") && lk.titlePx ? lk.titlePx : sizePx },
      typography_font_weight: lk.fontWeight,
    });

  const textW = (text: unknown, lk: ResolvedLook, align = "left", color = lk.muted) =>
    widget("text-editor", {
      editor: `<p>${richHtml(text, true)}</p>`,
      align,
      text_color: color,
      typography_typography: "custom",
      typography_font_family: lk.bodyFont,
      ...(lk.bodyPx ? { typography_font_size: { unit: "px", size: lk.bodyPx } } : {}),
    });

  const buttonW = (label: unknown, lk: ResolvedLook, ghost = false, align = "left") =>
    widget("button", {
      text: str(label) || "Button",
      link: { url: "#contact" },
      align,
      background_color: ghost ? "transparent" : lk.btn,
      button_text_color: ghost ? lk.text : lk.btnInk,
      border_radius: { unit: "px", top: String(lk.btnRadius), right: String(lk.btnRadius), bottom: String(lk.btnRadius), left: String(lk.btnRadius), isLinked: true },
      ...(ghost
        ? {
            border_border: "solid",
            border_width: { unit: "px", top: "1", right: "1", bottom: "1", left: "1", isLinked: true },
            border_color: lk.line,
          }
        : {}),
    });

  const imageW = (seed: string, w: number, h: number, lk: ResolvedLook, alt = "", note = "") =>
    widget("image", {
      image: { url: photoUrl(seed, w, h), id: "" },
      image_size: "full",
      image_border_radius: { unit: "px", top: String(lk.radius), right: String(lk.radius), bottom: String(lk.radius), left: String(lk.radius), isLinked: true },
      ...(alt ? { caption_source: "custom", caption: alt } : {}),
      ...(note ? { _title: note } : {}),
    });

  const sectionHeader = (p: Props, lk: ResolvedLook, sizePx = 36) => {
    const out: ElWidget[] = [];
    const align = str(p.titleAlign) || "left";
    if (str(p.heading)) out.push(headingW(p.heading, lk, "h2", sizePx, align));
    if (str(p.subheading)) out.push(textW(p.subheading, lk, align));
    return out;
  };

  const content: ElContainer[] = blocks.map((b, idx) => {
    const p = b.props;
    const lk = resolveSectionLook(p, brief);
    const meta = sectionMeta[b.type];
    const variant = variantOf(b.type, str(p.variant));
    const align = str(p.titleAlign) || "left";
    const files = attachmentsOf(p);
    const fileNote = files.length ? `Replace with client files: ${files.map((f) => zipPath(f)).join(", ")}` : "";

    let children: (ElContainer | ElWidget)[] = [];
    const containerExtra: Record<string, unknown> = {};

    switch (b.type) {
      case "Navbar": {
        const links = parseLinks(p.links);
        const navHtml = `<nav style="display:flex;gap:24px;flex-wrap:wrap;align-items:center">${links.map((l) => `<span>${escapeHtml(l.label)}${l.children.length ? ` (${escapeHtml(l.children.join(", "))})` : ""}</span>`).join("")}</nav>`;
        const logoW = headingW(siteName, lk, "div", 20, "left");
        const navW = widget("html", { html: navHtml, _title: `Menu links: ${describeLinks(p.links)}` });
        const ctaW = str(p.ctaLabel) ? buttonW(p.ctaLabel, lk, false, "right") : null;
        children = [
          rowBox(lk.gap, [logoW, navW, ...(ctaW ? [ctaW] : [])], {
            flex_justify_content: "space-between",
            flex_align_items: "center",
          }),
        ];
        containerExtra.padding = { unit: "px", top: "18", right: "24", bottom: "18", left: "24", isLinked: false };
        break;
      }

      case "Hero": {
        const isFull = p.variant === "fullbleed";
        const textLk = isFull ? { ...lk, text: "#ffffff", muted: "rgba(255,255,255,0.82)" } : lk;
        const btns = [
          ...(str(p.primaryCta) ? [buttonW(p.primaryCta, lk, false, align)] : []),
          ...(str(p.secondaryCta) ? [buttonW(p.secondaryCta, textLk, true, align)] : []),
        ];
        const copy = colBox(lk.gap, [
          headingW(p.heading, textLk, "h1", isFull ? 56 : 48, align),
          ...(str(p.subheading) ? [textW(p.subheading, textLk, align)] : []),
          ...(btns.length ? [rowBox(12, btns, { flex_wrap: "wrap" })] : []),
        ]);
        if (isFull) {
          containerExtra.background_image = { url: photoUrl(`${biz}-hero-wide`, 1800, 1000), id: "" };
          containerExtra.background_position = "center center";
          containerExtra.background_size = "cover";
          if (p.parallax === "on") containerExtra.background_attachment = "fixed";
          containerExtra.background_overlay_background = "classic";
          containerExtra.background_overlay_color = "rgba(0,0,0,0.55)";
          containerExtra.min_height = { unit: "px", size: 560 };
          containerExtra.flex_justify_content = "center";
          children = [copy];
        } else if (p.variant === "spotlight") {
          const img = imageW(`${biz}-hero-wide`, 1600, 900, lk, str(p.imageHint), fileNote);
          const spotlightCard = cardBox(
            { ...lk, card: lk.sbg },
            [
              headingW(p.heading, lk, "h1", 44, align),
              ...(str(p.subheading) ? [textW(p.subheading, lk, align)] : []),
              ...(btns.length ? [rowBox(12, btns, { flex_wrap: "wrap" })] : []),
            ],
            {
              width: { unit: "%", size: 58 },
              _margin: { unit: "px", top: "-80", right: "0", bottom: "0", left: "32", isLinked: false },
              _z_index: 2,
            },
          );
          children = [
            colBox(0, [img, spotlightCard], {
              background_background: "classic",
              background_color: lk.card,
              border_radius: { unit: "px", top: String(lk.radius + 6), right: String(lk.radius + 6), bottom: String(lk.radius + 6), left: String(lk.radius + 6), isLinked: true },
              padding: { unit: "px", top: "20", right: "20", bottom: "28", left: "20", isLinked: false },
            }),
          ];
        } else if (p.variant === "minimal") {
          children = [copy];
        } else if (p.variant === "centered") {
          children = [copy, imageW(`${biz}-hero`, 1600, 700, lk, str(p.imageHint), fileNote)];
        } else {
          const img = imageW(`${biz}-hero`, 900, 1100, lk, str(p.imageHint), fileNote);
          children = [rowBox(lk.gap * 2, p.variant === "split-right" ? [img, copy] : [copy, img], { flex_align_items: "center" })];
        }
        break;
      }

      case "Logos": {
        const names = splitLines(p.names);
        children = [...sectionHeader(p, lk, 16)];
        if (p.variant === "marquee") {
          const spans = names.map((n) => `<span style="font-weight:600;font-size:20px;opacity:.65;white-space:nowrap">${escapeHtml(n)}</span>`).join("");
          children.push(
            widget("html", {
              html: `<div class="bb-marquee"><div class="bb-marquee-track"><div class="bb-marquee-group">${spans}</div><div class="bb-marquee-group" aria-hidden="true">${spans}</div></div></div>`,
            }),
          );
        } else {
          children.push(
            rowBox(
              lk.gap,
              names.map((n) => headingW(n, lk, "div", 20, "center", lk.muted)),
              { flex_wrap: "wrap", flex_justify_content: "space-between", flex_align_items: "center" },
            ),
          );
        }
        break;
      }

      case "Features": {
        const items = arr(p.items);
        const cards = items.map((it) =>
          cardBox(lk, [
            widget("icon-box", {
              title_text: richHtml(it.title),
              description_text: richHtml(it.text, true),
              primary_color: lk.btn,
              title_color: lk.text,
              description_color: lk.muted,
              position: "top",
            }),
          ]),
        );
        if (p.variant === "list" || p.variant === "pinned") {
          children = [
            rowBox(lk.gap * 2, [
              colBox(lk.gap, sectionHeader(p, lk, 36), p.variant === "pinned" ? { _css_classes: "bb-sticky-col", width: { unit: "%", size: 42 } } : { width: { unit: "%", size: 42 } }),
              colBox(lk.gap, cards, { width: { unit: "%", size: 58 } }),
            ]),
          ];
        } else {
          const pct = p.variant === "grid-2" ? 48 : 31;
          children = [
            ...sectionHeader(p, lk),
            rowBox(
              lk.gap,
              cards.map((c) => ({ ...c, settings: { ...c.settings, width: { unit: "%", size: pct }, width_mobile: { unit: "%", size: 100 } } })),
              { flex_wrap: "wrap" },
            ),
          ];
        }
        break;
      }

      case "ImageText": {
        const copy = colBox(lk.gap, [
          headingW(p.heading, lk, "h2", 36, align),
          ...(str(p.subheading) ? [textW(p.subheading, lk, align)] : []),
          textW(p.body, lk, align),
          ...(str(p.ctaLabel) ? [buttonW(p.ctaLabel, lk, true, align)] : []),
        ]);
        const img = imageW(`${biz}-${p.variant === "stacked" ? "story-wide" : "story"}`, p.variant === "stacked" ? 1600 : 1000, p.variant === "stacked" ? 680 : 750, lk, str(p.imageHint), fileNote);
        children = p.variant === "stacked" ? [copy, img] : [rowBox(lk.gap * 2, p.variant === "image-right" ? [copy, img] : [img, copy], { flex_align_items: "center" })];
        break;
      }

      case "Gallery": {
        const n = Math.max(2, Math.min(12, Number(p.count) || 6));
        const cols = Array.from({ length: n }, (_, i) => ({
          ...colBox(0, [imageW(`${biz}-gallery-${i}`, 760, 760, lk, str(p.imageHint), i === 0 ? fileNote : "")], {
            width: { unit: "%", size: 31 },
            width_mobile: { unit: "%", size: 48 },
          }),
        }));
        children = [...sectionHeader(p, lk), rowBox(lk.gap, cols, { flex_wrap: "wrap", ...(p.variant === "sideways" ? { _title: "Sideways scroll gallery" } : {}) })];
        break;
      }

      case "Stats": {
        const items = arr(p.items);
        children = [
          ...sectionHeader(p, lk),
          rowBox(
            lk.gap,
            items.map((it) => {
              const parsed = parseCounter(str(it.value));
              const w = widget("counter", {
                starting_number: p.countUp === "off" ? parsed.ending : 0,
                ending_number: parsed.ending,
                prefix: parsed.prefix,
                suffix: parsed.suffix,
                duration: p.countUp === "off" ? 0 : 1100,
                title: str(it.label),
                number_color: lk.text,
                title_color: lk.muted,
              });
              return p.variant === "cards" ? cardBox(lk, [w], { width: { unit: "%", size: 23 } }) : colBox(8, [w], { width: { unit: "%", size: 23 } });
            }),
            { flex_wrap: "wrap" },
          ),
        ];
        break;
      }

      case "Testimonials": {
        const items = arr(p.items);
        const list = p.variant === "single" ? items.slice(0, 1) : items;
        children = [
          ...(p.variant === "single" ? [] : sectionHeader(p, lk)),
          rowBox(
            lk.gap,
            list.map((q, i) =>
              cardBox(
                lk,
                [
                  widget("testimonial", {
                    testimonial_content: `“${richHtml(q.quote, true)}”`,
                    testimonial_name: str(q.name),
                    testimonial_job: str(q.role),
                    testimonial_image: { url: photoUrl(`${biz}-person-${i}`, 80, 80), id: "" },
                    content_color: lk.text,
                    name_color: lk.text,
                    job_color: lk.muted,
                  }),
                ],
                p.variant === "single" ? {} : { width: { unit: "%", size: 31 }, width_mobile: { unit: "%", size: 100 } },
              ),
            ),
            { flex_wrap: "wrap" },
          ),
        ];
        break;
      }

      case "Pricing": {
        const items = arr(p.items);
        children = [
          ...sectionHeader(p, lk),
          rowBox(
            lk.gap,
            items.map((pl) =>
              cardBox(
                lk,
                [
                  headingW(pl.name, lk, "h3", 18, "left", lk.muted),
                  headingW(`${str(pl.price)} ${str(pl.period)}`.trim(), lk, "div", 32, "left"),
                  textW(splitLines(pl.features).map((f) => `• ${f}`).join("\n"), lk),
                  buttonW(p.ctaLabel, lk, !pl.highlighted),
                ],
                {
                  width: { unit: "%", size: items.length === 2 ? 48 : 31 },
                  width_mobile: { unit: "%", size: 100 },
                  ...(pl.highlighted
                    ? {
                        border_border: "solid",
                        border_width: { unit: "px", top: "2", right: "2", bottom: "2", left: "2", isLinked: true },
                        border_color: lk.btn,
                      }
                    : {}),
                },
              ),
            ),
            { flex_wrap: "wrap" },
          ),
        ];
        break;
      }

      case "Team": {
        const items = arr(p.items);
        children = [
          ...sectionHeader(p, lk),
          rowBox(
            lk.gap,
            items.map((m, i) =>
              colBox(
                8,
                [
                  imageW(`${biz}-team-${i}`, 500, 625, lk, str(m.name)),
                  headingW(m.name, lk, "h3", 18),
                  textW(m.role, lk),
                ],
                { width: { unit: "%", size: p.variant === "list" ? 48 : 23 }, width_mobile: { unit: "%", size: 48 } },
              ),
            ),
            { flex_wrap: "wrap" },
          ),
        ];
        break;
      }

      case "Faq": {
        const items = arr(p.items);
        if (p.variant === "two-column") {
          children = [
            ...sectionHeader(p, lk),
            rowBox(
              lk.gap,
              items.map((f) => colBox(8, [headingW(f.q, lk, "h3", 18), textW(f.a, lk)], { width: { unit: "%", size: 48 }, width_mobile: { unit: "%", size: 100 } })),
              { flex_wrap: "wrap" },
            ),
          ];
        } else {
          const acc = widget("accordion", {
            tabs: items.map((f) => ({ tab_title: str(f.q), tab_content: `<p>${richHtml(f.a, true)}</p>` })),
            title_color: lk.text,
            content_color: lk.muted,
          });
          children = p.variant === "side" ? [rowBox(lk.gap * 2, [colBox(lk.gap, sectionHeader(p, lk), { width: { unit: "%", size: 38 } }), colBox(0, [acc], { width: { unit: "%", size: 62 } })])] : [...sectionHeader(p, lk), acc];
        }
        break;
      }

      case "Cta": {
        const inner = colBox(lk.gap, [
          headingW(p.heading, lk, "h2", 42, align),
          ...(str(p.subheading) ? [textW(p.subheading, lk, align)] : []),
          rowBox(12, [...(str(p.primaryCta) ? [buttonW(p.primaryCta, lk, false, align)] : []), ...(str(p.secondaryCta) ? [buttonW(p.secondaryCta, lk, true, align)] : [])], { flex_wrap: "wrap" }),
        ]);
        children = p.variant === "split" ? [rowBox(lk.gap * 2, [inner, imageW(`${biz}-cta`, 900, 675, lk, "", fileNote)], { flex_align_items: "center" })] : [inner];
        break;
      }

      case "Contact": {
        const details = colBox(16, [
          ...(str(p.address) ? [textW(`Address:\n${str(p.address)}`, lk, "left", lk.text)] : []),
          ...(str(p.phone) ? [textW(`Phone: ${str(p.phone)}`, lk, "left", lk.text)] : []),
          ...(str(p.email) ? [textW(`Email: ${str(p.email)}`, lk, "left", lk.text)] : []),
          ...(str(p.hours) ? [textW(`Hours:\n${str(p.hours)}`, lk, "left", lk.text)] : []),
        ]);
        const formBox = cardBox(lk, [
          textW(`Form fields: ${splitLines(p.formFields).join(", ")}`, lk),
          buttonW(p.submitLabel || "Send enquiry", lk),
        ]);
        const right = p.variant === "details-map" ? widget("google_maps", { address: str(p.address).replace(/\n/g, ", ") || "Kuala Lumpur" }) : formBox;
        children = [...sectionHeader(p, lk), p.variant === "form-only" ? formBox : rowBox(lk.gap * 2, [details, right])];
        break;
      }

      case "Footer": {
        const cols = splitLines(p.columns);
        children = [
          rowBox(lk.gap, [
            colBox(8, [headingW(siteName, lk, "div", p.variant === "big" ? 44 : 20), textW(p.copyright || `© 2026 ${siteName}`, lk)]),
            colBox(8, cols.map((c) => textW(c, lk))),
          ]),
        ];
        break;
      }

      case "Values":
      case "Process":
      case "Milestones": {
        const items = arr(p.items);
        children = [
          ...sectionHeader(p, lk),
          rowBox(
            lk.gap,
            items.map((it, i) =>
              cardBox(
                lk,
                [
                  headingW(it.year ? `${str(it.year)} — ${str(it.title)}` : `${i + 1}. ${str(it.title)}`, lk, "h3", 18),
                  textW(it.text, lk),
                ],
                { width: { unit: "%", size: 31 }, width_mobile: { unit: "%", size: 100 } },
              ),
            ),
            { flex_wrap: "wrap" },
          ),
        ];
        break;
      }

      case "Portfolio":
      case "Insights":
      case "Locations":
      case "Products": {
        const items = arr(p.items);
        const prefix = b.type === "Portfolio" ? "work" : b.type === "Insights" ? "post" : b.type === "Locations" ? "place" : "product";
        children = [
          ...sectionHeader(p, lk),
          rowBox(
            lk.gap,
            items.map((it, i) =>
              cardBox(
                lk,
                [
                  imageW(`${biz}-${prefix}-${i}`, 800, 600, lk, str(it.title ?? it.name)),
                  headingW(it.title ?? it.name, lk, "h3", 18),
                  textW([str(it.category), str(it.date), str(it.price), str(it.note), str(it.address), str(it.hours)].filter(Boolean).join(" · "), lk),
                ],
                { width: { unit: "%", size: 31 }, width_mobile: { unit: "%", size: 100 } },
              ),
            ),
            { flex_wrap: "wrap" },
          ),
          ...(str(p.ctaLabel) ? [buttonW(p.ctaLabel, lk, true, align)] : []),
        ];
        break;
      }

      case "CaseStudy": {
        const img = imageW(`${biz}-case`, 900, 1125, lk, str(p.client), fileNote);
        const body = colBox(lk.gap, [
          ...(str(p.client) ? [textW(p.client, lk)] : []),
          ...sectionHeader(p, lk),
          ...(str(p.challenge) ? [headingW("The challenge", lk, "h3", 16), textW(p.challenge, lk)] : []),
          ...(str(p.solution) ? [headingW("What we did", lk, "h3", 16), textW(p.solution, lk)] : []),
          ...(str(p.result) ? [headingW("The result", lk, "h3", 16), textW(p.result, lk)] : []),
          ...(str(p.resultValue) ? [headingW(`${str(p.resultValue)} ${str(p.resultLabel)}`.trim(), lk, "div", 32, "left", lk.btn)] : []),
        ]);
        children = [rowBox(lk.gap * 2, [img, body], { flex_align_items: "center" })];
        break;
      }

      case "Elements": {
        const els = arr<El>(p.items);
        const variantVal = str(p.variant) || "stack";
        const isFree = variantVal === "free";
        const elWidgets = els.map((e, i) => {
          const elCol = normalizeHex(str(e.color));
          const elLk: ResolvedLook = {
            ...lk,
            ...(elCol ? { text: elCol, muted: elCol, btn: elCol, btnInk: inkOn(elCol) } : {}),
            ...(e.fontWeight ? { fontWeight: e.fontWeight } : {}),
            ...(typeof e.radius === "number" ? { radius: e.radius, btnRadius: e.radius } : {}),
          };
          const widthPct = isFree
            ? e.w ?? (e.kind === "button" ? 26 : 44)
            : e.width === "full"
              ? 100
              : e.width === "half"
                ? 48
                : variantVal === "cols-3"
                  ? 31
                  : variantVal === "cols-2"
                    ? 48
                    : undefined;
          let w: ElWidget;
          switch (e.kind) {
            case "heading":
              w = headingW(e.text, elLk, "h2", e.fontSize || (e.style === "large" ? 48 : e.style === "small" ? 24 : 34), align);
              break;
            case "text":
              w = textW(e.text, { ...elLk, ...(e.fontSize ? { bodyPx: e.fontSize } : {}) }, align);
              if (e.fontWeight) w.settings.typography_font_weight = e.fontWeight;
              break;
            case "button":
              w = buttonW(e.text, elLk, e.style === "outline", align);
              if (e.fontSize) {
                w.settings.typography_typography = "custom";
                w.settings.typography_font_size = { unit: "px", size: e.fontSize };
              }
              if (e.fontWeight) {
                w.settings.typography_typography = "custom";
                w.settings.typography_font_weight = e.fontWeight;
              }
              break;
            case "icon": {
              const iconFile = e.fileId ? files.find((f) => f.id === e.fileId) : undefined;
              w = widget("icon-box", {
                title_text: richHtml(e.text),
                primary_color: elLk.btn,
                title_color: elLk.text,
                ...(e.iconSize ? { icon_size: { unit: "px", size: e.iconSize } } : {}),
                ...(iconFile
                  ? { _title: `Custom SVG/icon file: ${zipPath(iconFile)}` }
                  : e.svgCode
                    ? { _title: "Custom inline SVG icon" }
                    : {}),
              });
              break;
            }
            case "divider":
              w = e.style === "space" ? widget("spacer", { space: { unit: "px", size: 40 } }) : widget("divider", { style: e.style === "dots" ? "dotted" : "solid", color: elCol ?? lk.line });
              break;
            case "image":
              w = imageW(`${biz}-${e.id}`, 1200, 675, elLk, str(e.hint), e.fileId ? `Use uploaded asset id ${e.fileId}` : "");
              if (e.h) w.settings.height = { unit: "px", size: e.h };
              break;
            case "video":
              w = widget("video", {
                video_type: "youtube",
                youtube_url: str(e.text) || "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                ...(e.h ? { height: { unit: "px", size: e.h } } : {}),
              });
              break;
            case "map":
              w = widget("google_maps", { address: str(e.text) || "Kuala Lumpur", ...(e.h ? { height: { unit: "px", size: e.h } } : {}) });
              break;
            case "form":
              // Elementor's Form widget is Pro only, so the fields go in as notes for a form plugin.
              w = textW(`Form fields: ${formFields(e.fields).map((f) => f.label + (f.required ? "*" : "")).join(", ")}\nSend button: ${str(e.text) || "Send"}${str(e.sendTo) ? `\nSend to: ${str(e.sendTo)}` : ""}`, elLk);
              w.settings._title = "Form: build with a form plugin (Elementor's Form widget needs Pro)";
              break;
            default:
              w = textW(e.text, elLk, align);
          }
          if (e.maxWidthPx) {
            w.settings._element_width = "initial";
            w.settings._element_custom_width = { unit: "px", size: e.maxWidthPx };
          } else if (widthPct != null) {
            w.settings._element_width = "initial";
            w.settings._element_custom_width = { unit: "%", size: widthPct };
          }
          if (typeof e.radius === "number") {
            w.settings._border_radius = { unit: "px", top: String(e.radius), right: String(e.radius), bottom: String(e.radius), left: String(e.radius), isLinked: true };
          }
          if (e.gradient?.from && e.gradient?.to) {
            w.settings._background_background = "gradient";
            w.settings._background_color = e.gradient.from;
            w.settings._background_color_b = e.gradient.to;
            w.settings._background_gradient_angle = { unit: "deg", size: e.gradient.angle ?? 135 };
          } else if (normalizeHex(str(e.bgColor))) {
            w.settings._background_background = "classic";
            w.settings._background_color = normalizeHex(str(e.bgColor));
          }
          if (isFree) {
            w.settings._position = "absolute";
            w.settings._offset_x = { unit: "%", size: e.x ?? (i % 2 === 0 ? 4 : 52) };
            w.settings._offset_y = { unit: "%", size: e.y ?? Math.min(75, 6 + Math.floor(i / 2) * 28) };
            w.settings._z_index = e.z ?? i + 1;
          }
          if (typeof e.padding === "number" && e.padding > 0) {
            w.settings._padding = { unit: "px", top: String(e.padding), right: String(e.padding), bottom: String(e.padding), left: String(e.padding), isLinked: true };
          }
          return w;
        });
        if (isFree) {
          containerExtra.min_height = { unit: "px", size: Number(p.canvasHeight) || 520 };
          children = [colBox(0, elWidgets, { min_height: { unit: "px", size: Number(p.canvasHeight) || 520 }, _title: "Free canvas (absolute on desktop, stacked on mobile)" })];
        } else {
          children =
            variantVal === "cols-2" || variantVal === "cols-3" || variantVal === "row"
              ? [rowBox(lk.gap, elWidgets, { flex_wrap: "wrap", flex_align_items: variantVal === "row" ? "center" : "stretch" })]
              : elWidgets;
        }
        break;
      }

      default:
        children = [...sectionHeader(p, lk), ...(str(p.description) ? [textW(p.description, lk)] : [])];
    }

    const bgMedia = str(p.bgMediaType);
    const bgGrad = p.bgGradient as { from?: string; to?: string; angle?: number } | undefined;
    const bgFile = typeof p.bgMediaFileId === "string" ? files.find((f) => f.id === p.bgMediaFileId) : undefined;
    const overlayOpacity = typeof p.bgOverlay === "number" ? Math.max(0, Math.min(85, p.bgOverlay)) / 100 : 0.42;

    const sectionBgSettings: Record<string, unknown> =
      bgMedia === "gradient" && bgGrad?.from && bgGrad?.to
        ? {
            background_background: "gradient",
            background_color: bgGrad.from,
            background_color_b: bgGrad.to,
            background_gradient_angle: { unit: "deg", size: bgGrad.angle ?? 135 },
          }
        : bgMedia === "image"
          ? {
              background_background: "classic",
              background_image: { url: str(p.bgMediaUrl) || photoUrl(`${biz}-bg`, 1800, 1000), id: "" },
              background_position: "center center",
              background_size: "cover",
              background_overlay_background: "classic",
              background_overlay_color: "#000000",
              background_overlay_opacity: { unit: "px", size: overlayOpacity },
              ...(bgFile ? { _title: `${idx + 1}. ${meta?.label ?? b.type} (BG photo: ${zipPath(bgFile)})` } : {}),
            }
          : bgMedia === "video"
            ? {
                background_background: "video",
                background_video_link: str(p.bgMediaUrl) || (bgFile ? zipPath(bgFile) : ""),
                background_overlay_background: "classic",
                background_overlay_color: "#000000",
                background_overlay_opacity: { unit: "px", size: overlayOpacity },
              }
            : {
                background_background: "classic",
                background_color: lk.sbg,
              };

    return {
      id: uid(),
      elType: "container",
      isInner: false,
      settings: {
        _title: `${idx + 1}. ${meta?.label ?? b.type}${variant ? ` (${variant.label})` : ""}`,
        content_width: "boxed",
        boxed_width: { unit: "px", size: lk.cw },
        flex_direction: "column",
        flex_gap: { column: String(lk.gap), row: String(lk.gap), isLinked: true, unit: "px" },
        padding: { unit: "px", top: String(lk.padTop), right: String(lk.padRight), bottom: String(lk.padBottom), left: String(lk.padLeft), isLinked: false },
        ...sectionBgSettings,
        ...(p.height === "screen" && b.type !== "Navbar" && b.type !== "Footer"
          ? { min_height: { unit: "vh", size: 100 }, flex_justify_content: "center" }
          : {}),
        ...(p.showOn === "wide" ? { hide_mobile: "hidden-mobile" } : {}),
        ...(p.showOn === "phone" ? { hide_desktop: "hidden-desktop", hide_tablet: "hidden-tablet" } : {}),
        ...(lk.anim ? { _animation: lk.anim, _animation_duration: "fast" } : {}),
        ...(str(p.notes) ? { _element_id: `note-${idx + 1}` } : {}),
        ...containerExtra,
      },
      elements: children,
    };
  });

  const pal = resolvePalette(brief);
  return {
    version: "0.4",
    title: `${siteName} — ${page.name}`,
    type: "page",
    content,
    page_settings: {
      background_background: "classic",
      background_color: pal.bg,
    },
  };
}

export function buildElementorCss(brief: Brief): string {
  const pal = resolvePalette(brief);
  const fonts = resolveFonts(brief);
  const r = radiusOf(brief);
  const cw = widthPx[brief.width] ?? 1120;
  const g = gapPx[brief.gap] ?? 24;
  return `/* Brief Builder tokens for WordPress Elementor (paste into Site Settings -> Custom CSS) */
:root {
  --bb-bg: ${pal.bg};
  --bb-surface: ${pal.surface};
  --bb-text: ${pal.text};
  --bb-muted: ${pal.muted};
  --bb-accent: ${pal.accent};
  --bb-accent-ink: ${pal.accentInk};
  --bb-head-font: "${fonts.heading}", sans-serif;
  --bb-body-font: "${fonts.body}", sans-serif;
  --bb-radius: ${r}px;
  --bb-content-width: ${cw}px;
  --bb-gap: ${g}px;
}

.bb-hl {
  background: color-mix(in srgb, var(--bb-accent) 28%, transparent);
  color: inherit;
  padding: 0 0.14em;
  border-radius: 0.2em;
}

.bb-ul {
  text-decoration: underline;
  text-decoration-color: var(--bb-accent);
  text-decoration-thickness: 0.09em;
  text-underline-offset: 0.16em;
}

.bb-sticky-col {
  position: sticky;
  top: 96px;
}

.bb-marquee {
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}
.bb-marquee-track {
  display: flex;
  width: max-content;
  animation: bb-marquee-loop 36s linear infinite;
}
.bb-marquee:hover .bb-marquee-track {
  animation-play-state: paused;
}
.bb-marquee-group {
  display: flex;
  align-items: center;
  gap: 56px;
  padding-right: 56px;
  flex-shrink: 0;
}
@keyframes bb-marquee-loop {
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .bb-marquee { mask-image: none; }
  .bb-marquee-track { width: auto; animation: none; }
  .bb-marquee-track > [aria-hidden="true"] { display: none; }
  .bb-marquee-group { flex-wrap: wrap; justify-content: center; gap: 24px; padding-right: 0; }
}
`;
}

export function buildElementorReadme(brief: Brief, pageNames: string[]): string {
  return `How to import "${brief.siteName || "Your site"}" into WordPress Elementor
====================================================================

1. Enable Flexbox Containers (one-time setup):
   In WordPress Admin -> Elementor -> Settings -> Features, make sure
   "Flexbox Container" is Active, then save changes.

2. Add the site's CSS tokens:
   Open Elementor -> Site Settings -> Custom CSS (or Appearance -> Customize -> Additional CSS)
   and paste the contents of elementor/bb-tokens.css. This enables ==highlighted== words (.bb-hl),
   __underlined__ words (.bb-ul), sticky headings (.bb-sticky-col), and moving logo strips (.bb-marquee).

3. Import the page template JSON files:
   Go to Templates -> Saved Templates -> Import Templates, and upload each .json file in elementor/:
   ${pageNames.map((n, i) => `   - ${String(i + 1).padStart(2, "0")}-${n.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json (${n})`).join("\n")}
   Then create or edit each WordPress page with Elementor, click the Folder icon -> My Templates, and Insert.

4. Swap client photos & videos:
   Any custom images or videos uploaded by the client are included inside the assets/ folder.
   Replace the placeholder images in Elementor with the matching files from assets/, or paste
   elementor/prompt-elementor.md into an AI assistant if you want Elementor Pro / custom loop refinements.
`;
}
