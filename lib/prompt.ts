import { addonOf, quote as priceQuote, quoteText, sectionEffect, sectionLook } from "./pricing";
import { businessTypes, goals, moods, spacings, textSizes, textScale, labelOf, radiusOf, borderPx, widthPx, gapPx, fontCategories, motions, hovers, resolveFonts, resolvePalette, spacingPx, fontPairs, inkOn, normalizeHex, otherNotesLines, type Brief } from "./brief";
import { sectionMeta, variantOf } from "./sections-meta";
import { industryPresets, styleById, visualStyles } from "./visual-styles";
import type { SitePage } from "./store";
import { ownBrief } from "./designs";
import { findLeftovers } from "./placeholders";
import { attachmentsOf, zipPath } from "./assets";
import { describeLinks } from "./navlinks";
import { boxWidthVar, PARTS } from "@/components/sections/shared";
import { formFields } from "@/components/sections/elements";

type Props = Record<string, unknown>;

export type PromptTarget = "general" | "elementor";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const quote = (v: unknown) => (str(v) ? `"${str(v)}"` : "");

function spacingText(p: Props, brief: Brief) {
  const s = p.spacing as { mode: string; top: number; bottom: number; left?: number; right?: number } | undefined;
  if (!s || s.mode === "theme") return `${spacingPx[brief.spacing]}px top and bottom (site default)`;
  if (s.mode === "custom") {
    const lr = (s.left != null && s.left !== 24) || (s.right != null && s.right !== 24) ? `, ${s.left ?? 24}px left, ${s.right ?? 24}px right` : "";
    return `${s.top}px top, ${s.bottom}px bottom${lr}`;
  }
  const map: Record<string, number> = { none: 0, compact: 48, comfortable: 80, airy: 128 };
  return `${map[s.mode] ?? 80}px top and bottom`;
}

const titleSizeText: Record<string, string> = { small: "smaller than usual (about 80%)", large: "larger than usual (about 120%)", xlarge: "much larger than usual (about 140%)" };

const bgText: Record<string, string> = {
  default: "page background",
  surface: "soft tinted background",
  accent: "brand accent colour background with contrasting text",
};

/** Banners whose photo covers the whole section, so the section background never shows. */
const photoHeroes = new Set(["fullbleed", "giant-word", "word-behind", "grow-photo", "slider"]);

/** "Inverse" swaps the site's text and background colours, so on a dark site it is the light section. */
function backgroundText(type: string, p: Props, brief: Brief) {
  if (str(p.background) !== "inverse") return bgText[str(p.background)] ?? "page background";
  if (type === "Hero" && photoHeroes.has(str(p.variant))) return "the photo, darkened enough for light text to read clearly";
  const pal = resolvePalette(brief);
  return `${pal.text} with ${pal.bg} text (the site's text and background colours swapped)`;
}

function items(p: Props, fmt: (i: Props) => string) {
  const arr = Array.isArray(p.items) ? (p.items as Props[]) : [];
  return arr.map((i) => `     - ${fmt(i)}`).join("\n");
}

function contentLines(type: string, p: Props): string[] {
  const out: string[] = [];
  const add = (label: string, v: unknown) => {
    if (str(v)) out.push(`   ${label}: ${quote(v)}`);
  };
  add("Title", p.heading);
  add("Subtitle", p.subheading);
  switch (type) {
    case "Navbar":
      add("Menu links", describeLinks(p.links));
      if (p.variant === "topbar") add("Info strip above the bar", p.topText);
      add("Button", p.ctaLabel);
      {
        const opens = p.mobileMenu === "drawer" ? "a panel that slides in from the right over a dimmed page" : "a panel that drops down under the bar";
        const look = p.burgerLabel === "label" ? 'a menu button showing a hamburger icon and the word "Menu" (it reads "Close" while open)' : "an icon-only hamburger button";
        out.push(
          p.desktopMenu === "burger"
            ? `   On every screen size the links are hidden behind ${look} at the right of the bar. It opens ${opens}, with the links stacked in large text. On desktop and tablet the main button stays visible beside the hamburger; on phones it moves into the menu, full width.`
            : `   On phones (below 768px): the links and button fold into ${look} at the right of the bar. It opens ${opens}, with the links stacked and the button full width.`,
        );
      }
      break;
    case "Hero":
      add("Main button", p.primaryCta);
      add("Second button", p.secondaryCta);
      add("Image should show", p.imageHint);
      break;
    case "Logos":
      add("Logos", str(p.names).split("\n").filter(Boolean).join(", "));
      break;
    case "Features":
      out.push(`   Items:\n${items(p, (i) => `${str(i.title)}: ${str(i.text)}`)}`);
      break;
    case "ImageText":
      add("Body", p.body);
      add("Link", p.ctaLabel);
      add("Image should show", p.imageHint);
      break;
    case "Gallery":
      out.push(`   Photos: ${Number(p.count) || 6}`);
      add("Photos should show", p.imageHint);
      break;
    case "Stats":
      out.push(`   Numbers:\n${items(p, (i) => `${str(i.value)} (${str(i.label)})`)}`);
      break;
    case "Testimonials":
      out.push(`   Quotes:\n${items(p, (i) => `"${str(i.quote)}" (${str(i.name)}, ${str(i.role)})`)}`);
      break;
    case "Pricing":
      out.push(`   Plans:\n${items(p, (i) => `${str(i.name)}: ${str(i.price)} ${str(i.period)}${i.highlighted ? " [highlighted]" : ""}; includes ${str(i.features).split("\n").filter(Boolean).join(", ")}`)}`);
      add("Button", p.ctaLabel);
      break;
    case "Team":
      out.push(`   People:\n${items(p, (i) => `${str(i.name)}, ${str(i.role)}`)}`);
      break;
    case "Faq":
      out.push(`   Questions:\n${items(p, (i) => `Q: ${str(i.q)} A: ${str(i.a)}`)}`);
      break;
    case "Cta":
      add("Main button", p.primaryCta);
      add("Second button", p.secondaryCta);
      break;
    case "Contact":
      add("Address", str(p.address).replace(/\n/g, ", "));
      add("Phone", p.phone);
      add("Email", p.email);
      add("Hours", str(p.hours).replace(/\n/g, ", "));
      if (p.variant !== "details-map") add("Form fields", str(p.formFields).split("\n").filter(Boolean).join(", "));
      add("Form button", p.submitLabel);
      break;
    case "Footer":
      add("Links", str(p.columns).split("\n").filter(Boolean).join(", "));
      add("Copyright", p.copyright);
      break;
    case "Values":
      out.push(`   Values:\n${items(p, (i) => `${str(i.title)}: ${str(i.text)}`)}`);
      break;
    case "Milestones":
      out.push(`   Milestones:\n${items(p, (i) => `${str(i.year)}: ${str(i.title)}. ${str(i.text)}`)}`);
      break;
    case "Process":
      out.push(`   Steps in order:\n${items(p, (i) => `${str(i.title)}: ${str(i.text)}`)}`);
      break;
    case "Portfolio":
      out.push(`   Projects:\n${items(p, (i) => `${str(i.title)} (${str(i.category)})`)}`);
      break;
    case "CaseStudy":
      add("Client", p.client);
      add("Challenge", p.challenge);
      add("What was done", p.solution);
      add("Result", p.result);
      if (str(p.resultValue)) out.push(`   Headline number: ${quote(p.resultValue)} ${str(p.resultLabel)}`);
      break;
    case "Insights":
      out.push(`   Articles (link each to its own article page):\n${items(p, (i) => `${str(i.title)} (${str(i.category)}, ${str(i.date)})`)}`);
      add("Button", p.ctaLabel);
      break;
    case "Locations":
      out.push(`   Locations:\n${items(p, (i) => `${str(i.name)}: ${str(i.address).replace(/\n/g, ", ")}; ${str(i.hours)}`)}`);
      break;
    case "Products":
      out.push(`   Products:\n${items(p, (i) => `${str(i.name)}, ${str(i.price)}${str(i.note) ? ` (${str(i.note)})` : ""}`)}`);
      add("Button", p.ctaLabel);
      break;
    case "Custom":
      add("Description", p.description);
      break;
    case "Elements": {
      const files = attachmentsOf(p);
      const els = Array.isArray(p.items) ? (p.items as Props[]) : [];
      const containerDesc =
        p.variant === "free"
          ? `freeform Canva/Figma canvas (${Number(p.canvasHeight) || 520}px tall on tablet and desktop, stacking into one clean column on phones)`
          : p.variant === "cols-2"
            ? "two equal columns on tablet and desktop, stacking to one column on phones"
            : p.variant === "cols-3"
              ? "three equal columns on tablet and desktop, stacking to one column on phones"
              : p.variant === "row"
                ? "side by side, wrapping to one column on phones"
                : "stacked in one column";
      out.push(`   Free elements placed by the client, in this order (${containerDesc}, aligned ${str(p.titleAlign) || "left"}, inside the same content column as every other section):`);
      els.forEach((e, i) => {
        const file = files.find((f) => f.id === e.fileId);
        const wNote = p.variant === "free" ? "" : e.width === "full" ? ", full container width" : e.width === "half" ? ", half container width on desktop" : "";
        const freeNote =
          p.variant === "free"
            ? ` at left ${typeof e.x === "number" ? e.x : 4}%, top ${typeof e.y === "number" ? e.y : 6}%, width ${typeof e.w === "number" ? e.w : 44}%${typeof e.h === "number" ? `, height ${e.h}px` : ""}${typeof e.z === "number" ? `, layer ${e.z}` : ""}`
            : "";
        const grad = e.gradient as { from?: string; to?: string; angle?: number; target?: string; opacity?: number } | undefined;
        const gFrom = normalizeHex(str(grad?.from));
        const gTo = normalizeHex(str(grad?.to));
        const styleParts = [
          e.maxWidthPx ? `${e.maxWidthPx}px max-width` : "",
          typeof e.h === "number" && p.variant !== "free" ? `${e.h}px height` : "",
          e.fontSize ? `${e.fontSize}px font` : "",
          e.fontWeight ? `weight ${e.fontWeight}` : "",
          normalizeHex(str(e.color)) ? `colour ${normalizeHex(str(e.color))}` : "",
          normalizeHex(str(e.bgColor)) ? `box bg ${normalizeHex(str(e.bgColor))}` : "",
          normalizeHex(str(e.borderColor)) ? `border ${normalizeHex(str(e.borderColor))}` : "",
          e.hoverEffect ? `hover ${e.hoverEffect}` : "",
          normalizeHex(str(e.hoverBg)) ? `hover bg ${normalizeHex(str(e.hoverBg))}` : "",
          normalizeHex(str(e.hoverColor)) ? `hover text ${normalizeHex(str(e.hoverColor))}` : "",
          gFrom && gTo ? `${grad?.target ?? "gradient"} ${gFrom} -> ${gTo} (${grad?.angle ?? 135}deg)` : "",
          typeof e.radius === "number" ? `${e.radius}px radius` : "",
          typeof e.padding === "number" && e.padding > 0 ? `${e.padding}px padding` : "",
          e.iconSize ? `${e.iconSize}px icon` : "",
        ].filter(Boolean);
        const sNote = `${freeNote}${styleParts.length ? ` [${styleParts.join(", ")}]` : ""}`;
        const n = `     ${i + 1}.`;
        switch (e.kind) {
          case "heading":
            out.push(`${n} Heading (${str(e.style) || "medium"} size${wNote})${sNote}: ${quote(e.text)}`);
            break;
          case "text":
            out.push(`${n} Paragraph${wNote ? ` (${wNote.slice(2)})` : ""}${sNote}: ${quote(e.text)}`);
            break;
          case "button":
            out.push(`${n} Button (${e.style === "outline" ? "outline" : "solid accent"}${wNote})${sNote}: ${quote(e.text)}`);
            break;
          case "icon":
            out.push(`${n} Icon: ${file ? `custom SVG/icon file ${zipPath(file)}` : str(e.svgCode) ? "custom inline SVG graphic" : `${str(e.icon) || "Star"}`} in a soft accent tile${str(e.text) ? `, with the words ${quote(e.text)}` : ""}${wNote}${sNote}`);
            break;
          case "divider":
            out.push(`${n} ${e.style === "space" ? "Empty space (about 40px)" : e.style === "dots" ? "Divider of three dots" : "Thin divider line"}${wNote}${sNote}`);
            break;
          case "image":
            out.push(`${n} Image${wNote || ", full column width"}${sNote}: ${file ? `the client's file ${zipPath(file)}${file.type === "image/gif" ? " (animated GIF, keep it moving)" : ""}` : `stock photo${str(e.hint) ? ` showing ${str(e.hint)}` : ""}`}`);
            break;
          case "video":
            out.push(`${n} Video, 16:9${wNote}${sNote}: ${file ? `the client's file ${zipPath(file)}` : str(e.text) ? `embed ${quote(e.text)}` : "placeholder for a video the client will send"}`);
            break;
          case "map":
            out.push(`${n} Map${wNote || ", wide"}${sNote}: embed a map of ${quote(e.text) || "the business address"} (OpenStreetMap or Google Maps embed)`);
            break;
          case "form": {
            const fl = formFields(e.fields)
              .map((f) => `${f.label}${f.type === "select" ? ` (dropdown: ${f.options.join(" / ")})` : f.type === "check" ? " (tick box)" : f.type === "long" ? " (big text box)" : f.type !== "text" ? ` (${f.type})` : ""}${f.required ? " *required" : ""}`)
              .join("; ");
            const formLook = [
              e.cols === 1 ? "one column" : "two columns",
              e.fieldSize === "s" ? "small boxes" : e.fieldSize === "l" ? "large boxes" : "",
              e.btnFull ? "full-width send button" : "",
              e.logo === "site" ? `site logo on top${e.logoPx ? ` (${e.logoPx}px tall)` : ""}` : e.logo === "file" ? `logo on top: ${file ? zipPath(file) : "the client's logo"}${e.logoPx ? ` (${e.logoPx}px tall)` : ""}` : "",
              str(e.formTitle) ? `title ${quote(e.formTitle)}` : "",
            ].filter(Boolean).join(", ");
            out.push(`${n} Form${e.style === "plain" ? "" : " in a card"}${wNote || ", wide"}${sNote} (${formLook}): fields ${fl || "Name; Email; Message"}. Send button ${quote(e.text) || "\"Send\""}. Answers go to ${str(e.sendTo) || "the client's email"}; show a thank-you message after sending and check required fields before it sends.`);
            break;
          }
        }
      });
      break;
    }
  }
  return out;
}

export function describeSection(type: string, p: Props, brief: Brief, n: number): string {
  const meta = sectionMeta[type];
  const variant = variantOf(type, str(p.variant));
  const lines = [
    `${n}. ${meta?.label ?? type}: ${variant?.describe ?? "default layout"}.`,
    `   Title position: ${str(p.titleAlign) || "left"}.${titleSizeText[str(p.titleSize)] ? ` Title size: ${titleSizeText[str(p.titleSize)]}.` : ""} Background: ${backgroundText(type, p, brief)}. Spacing: ${spacingText(p, brief)}.`,
    ...contentLines(type, p),
  ];
  if (p.height === "screen" && type !== "Navbar" && type !== "Footer")
    lines.push("   Height: full screen. At least one screen tall (min-height: 100svh, so phone address bars do not break it), content centred top to bottom. If the content needs more room, the section grows taller; never cut text off or make the section scroll inside itself.");
  else if (typeof p.minHeightPx === "number" && p.minHeightPx > 0 && type !== "Navbar" && type !== "Footer")
    lines.push(`   Height: at least ${p.minHeightPx}px tall, content centred vertically.`);
  // This section's own look, over the site's colours, fonts, typography, radius and animation.
  const ownBg = normalizeHex(str(p.bgColor));
  const ownText = normalizeHex(str(p.textColor));
  const ownAccent = normalizeHex(str(p.accentColor));
  const ownBtnText = normalizeHex(str(p.btnTextColor));
  const ownBtnGrad = p.btnGradient as { from?: string; to?: string; angle?: number } | undefined;
  const ownBtnGradFrom = normalizeHex(str(ownBtnGrad?.from));
  const ownBtnGradTo = normalizeHex(str(ownBtnGrad?.to));
  const ownBtnOutline = normalizeHex(str(p.btnOutlineColor));
  const ownBtnOutlineBg = normalizeHex(str(p.btnOutlineBg));
  const ownBtnHover = str(p.btnHover) && str(p.btnHover) !== "site" ? str(p.btnHover) : "";
  const ownBtnHoverBg = normalizeHex(str(p.btnHoverBg));
  const ownBtnHoverText = normalizeHex(str(p.btnHoverText));
  const ownBtnSize = str(p.btnSize) && str(p.btnSize) !== "site" ? str(p.btnSize) : "";
  const ownBtnHeight = typeof p.btnHeightPx === "number" && p.btnHeightPx > 0 ? p.btnHeightPx : null;
  const ownBtnPadX = typeof p.btnPadXPx === "number" && p.btnPadXPx >= 0 ? p.btnPadXPx : null;
  const ownBtnFont = typeof p.btnFontPx === "number" && p.btnFontPx > 0 ? p.btnFontPx : null;
  const ownFonts = str(p.fonts) ? fontPairs.find((f) => f.value === str(p.fonts)) : undefined;
  const ownFw = str(p.fontWeight) && str(p.fontWeight) !== "site" ? str(p.fontWeight) : "";
  const ownTitlePx = typeof p.titlePx === "number" && p.titlePx > 0 ? p.titlePx : null;
  const ownBodyPx = typeof p.bodyPx === "number" && p.bodyPx > 0 ? p.bodyPx : null;
  const ownRadius = typeof p.radius === "number" && p.radius >= 0 ? p.radius : null;
  const bgMedia = str(p.bgMediaType);
  const bgGrad = p.bgGradient as { from?: string; to?: string; angle?: number } | undefined;
  const tGrad = p.titleGradient as { from?: string; to?: string; angle?: number } | undefined;
  const sectionFiles = attachmentsOf(p);
  const bgFile = typeof p.bgMediaFileId === "string" ? sectionFiles.find((f) => f.id === p.bgMediaFileId) : undefined;

  const hasBtnCustom = !!(
    ownBtnSize ||
    ownBtnHeight ||
    ownBtnPadX !== null ||
    ownBtnFont ||
    ownBtnText ||
    (ownBtnGradFrom && ownBtnGradTo) ||
    ownBtnOutline ||
    ownBtnOutlineBg ||
    ownBtnHover ||
    ownBtnHoverBg ||
    ownBtnHoverText
  );

  if (ownBg || ownText || ownAccent || ownFonts || ownFw || ownTitlePx || ownBodyPx || ownRadius !== null || (bgMedia && bgMedia !== "none") || tGrad || hasBtnCustom) {
    const parts = [
      ownBg ? `background ${ownBg} with ${ownText ?? inkOn(ownBg)} text` : ownText ? `text colour ${ownText}` : "",
      ownAccent ? `buttons and accents ${ownAccent} with ${ownBtnText ?? inkOn(ownAccent)} text on them` : ownBtnText ? `solid button text ${ownBtnText}` : "",
      ownBtnSize ? `button size ${ownBtnSize}` : "",
      ownBtnHeight ? `button height ${ownBtnHeight}px` : "",
      ownBtnPadX !== null ? `button horizontal padding ${ownBtnPadX}px` : "",
      ownBtnFont ? `button font size ${ownBtnFont}px` : "",
      ownBtnGradFrom && ownBtnGradTo ? `solid button gradient ${ownBtnGradFrom} -> ${ownBtnGradTo} (${ownBtnGrad?.angle ?? 135}deg)` : "",
      ownBtnOutline ? `outline/frame button border & text ${ownBtnOutline}` : "",
      ownBtnOutlineBg ? `outline/frame button fill ${ownBtnOutlineBg}` : "",
      ownBtnHover ? `button hover effect ${ownBtnHover}` : "",
      ownBtnHoverBg ? `button hover background ${ownBtnHoverBg}` : "",
      ownBtnHoverText ? `button hover text ${ownBtnHoverText}` : "",
      bgMedia === "gradient" && bgGrad?.from && bgGrad?.to ? `background gradient ${bgGrad.from} -> ${bgGrad.to} (${bgGrad.angle ?? 135}deg)` : "",
      bgMedia === "image" ? `background photo (${bgFile ? zipPath(bgFile) : str(p.bgMediaUrl) || "uploaded photo"}, ${typeof p.bgOverlay === "number" ? p.bgOverlay : 42}% overlay)` : "",
      bgMedia === "video" ? `looping background video (${bgFile ? zipPath(bgFile) : str(p.bgMediaUrl) || "uploaded video"}, ${typeof p.bgOverlay === "number" ? p.bgOverlay : 42}% overlay)` : "",
      tGrad?.from && tGrad?.to ? `heading text gradient ${tGrad.from} -> ${tGrad.to} (${tGrad.angle ?? 90}deg)` : "",
      ownFonts ? `fonts ${ownFonts.heading} for headings and ${ownFonts.body} for text` : "",
      ownFw ? `heading weight ${ownFw}` : "",
      ownTitlePx ? `heading size ${ownTitlePx}px` : "",
      ownBodyPx ? `body size ${ownBodyPx}px` : "",
      ownRadius !== null ? `corner radius ${ownRadius}px` : "",
    ].filter(Boolean);
    lines.push(`   This section only: ${parts.join("; ")}. The rest of the site keeps its own styling.`);
  }
  const effect = addonOf(sectionEffect(str(p.id), brief) ?? "");
  const look = sectionLook(p, brief);
  if (effect) lines.push(`   Special effect for this section: ${effect.label}. ${effect.text} Build this effect here, in place of a simple scroll animation. Show the finished, still state with prefers-reduced-motion, and keep it light on phones.`);
  else if (look === "video")
    lines.push(`   Moving background: a muted, looping video behind this section, with an overlay so the text stays easy to read. ${p.videoFrom === "own" ? "The client sends their own clip; leave a clearly named slot for it." : "Use free stock footage that suits this business."} Add a poster image, playsinline, and show only the poster with prefers-reduced-motion.`);
  else if (look === "static" && brief.motion && brief.motion !== "none" && p.motion !== "none") lines.push("   Animation: none for this section, even if the rest of the site animates.");
  if (p.motion && p.motion !== "site" && !effect && look !== "video")
    lines.push(p.motion === "none" ? "   Animation: none for this section, even if the rest of the site animates." : `   Animation for this section: ${labelOf(motions, str(p.motion)).toLowerCase()} as it scrolls into view, instead of the site-wide choice.`);
  const bw = boxWidthVar(p as Record<string, unknown>);
  if (bw) lines.push(bw === "100%" ? "   Content width: full width, edge to edge (24px side margin), not the site's content width." : `   Content width: at most ${bw} for this section, instead of the site's content width.`);
  const partMotions = Object.entries((p.parts ?? {}) as Record<string, string>);
  if (partMotions.length)
    lines.push(
      `   Animation for single parts of this section (each plays as that part scrolls into view, overriding the section animation): ${partMotions
        .map(([part, m]) => `${PARTS.find((x) => x.id === part)?.label.toLowerCase() ?? part}: ${m === "none" ? "stays still" : labelOf(motions, m).toLowerCase()}${m === "stagger" ? " (one after another)" : ""}`)
        .join("; ")}.`,
    );
  if (type === "Hero" && p.parallax === "on" && p.variant === "fullbleed")
    lines.push("   Parallax: the background photo moves a little slower than the page while scrolling (a small translateY driven by scroll position, photo scaled up so no edge shows). Off on phones and with prefers-reduced-motion.");
  if (type === "Stats" && p.countUp === "on")
    lines.push("   The numbers count up from zero (about 1 second, ease-out) the first time they scroll into view, keeping any prefix or suffix such as + or %. Show the final numbers at once with prefers-reduced-motion, and in the HTML, so search engines and screen readers read the real values.");
  if (type === "Logos" && p.variant === "marquee")
    lines.push("   Build the moving strip with two copies of the logo row and a CSS transform loop (no JavaScript); hide the second copy from screen readers.");
  if (type === "Gallery" && p.variant === "sideways")
    lines.push("   Build the sideways scroll with a tall wrapper and a sticky inner panel whose photo row moves with scroll position (CSS scroll-driven animation, or a small script as a fallback). It must never trap the scroll: scrolling on simply carries past it.");
  if (type === "Features" && p.variant === "pinned") lines.push("   Use position: sticky for the pinned title column, below the menu bar if the menu bar is sticky.");
  if (p.showOn === "wide") lines.push("   Show on tablet and desktop only; hide this section on phones.");
  if (p.showOn === "phone") lines.push("   Show on phones only; hide this section on tablet and desktop.");
  if (str(p.notes)) lines.push(`   Client comment: ${quote(p.notes)}`);
  const files = attachmentsOf(p);
  const photos = files.filter((f) => f.kind === "image");
  const videos = files.filter((f) => f.kind === "video");
  if (photos.length && type !== "Elements") lines.push(`   Client photos for this section (use these, in this order, instead of stock): ${photos.map((f) => zipPath(f)).join(", ")}`);
  if (photos.some((f) => f.type === "image/gif")) lines.push("   Some of these are animated GIFs: keep them moving (as an image, or converted to a muted looping video for speed), never a still frame.");
  if (videos.length) lines.push(`   Client video for this section (see the client comment for where it goes): ${videos.map((f) => zipPath(f)).join(", ")}`);
  return lines.join("\n");
}

export function buildPrompt(fullBrief: Brief, pages: SitePage[], target: PromptTarget = "general"): string {
  const brief = ownBrief(fullBrief);
  const leftovers = findLeftovers(pages);
  const pal = resolvePalette(brief);
  const fonts = resolveFonts(brief);
  const refs = brief.references.filter((r) => r.url.trim());
  const content =
    brief.hasContent === "ready" ? "Use the exact text provided below." : brief.hasContent === "partial" ? "Use the text provided below and write the missing parts in the same tone." : "Placeholder text is provided below; rewrite it into final, specific copy for this business.";
  const images =
    brief.hasImages === "ready" ? "The client will supply all photos; leave correctly sized image slots." : brief.hasImages === "partial" ? "The client has some photos; use high-quality stock for the rest." : "Use high-quality, relevant stock photography.";

  const marked = /\*\*[^*\n]+\*\*|==[^=\n]+==|__[^_\n]+__/.test(JSON.stringify(pages.map((pg) => pg.data.content)));
  const hasFiles = pages.some((pg) => ((pg.data.content ?? []) as { props: Props }[]).some((c) => attachmentsOf(c.props).length));
  const pageBlocks = pages
    .map((pg) => {
      const content = (pg.data.content ?? []) as { type: string; props: Props }[];
      const body = content.map((c, i) => describeSection(c.type, c.props, brief, i + 1)).join("\n\n");
      return `## Page: ${pg.name}\nSections in this exact order:\n\n${body || "(no sections)"}`;
    })
    .join("\n\n");

  const features = (brief.addons ?? []).flatMap((id) => addonOf(id) ?? []).filter((a) => a.group !== "Special effects");

  const intro =
    target === "elementor"
      ? `You are a senior WordPress + Elementor developer. Build or refine this complete, responsive Elementor Flexbox Container website from the brief below (companion Elementor 0.4 JSON templates and bb-tokens.css are included in the pack under elementor/).`
      : `You are a senior web designer and front-end developer. Build a complete, responsive website from this brief. Follow the structure exactly: do not add, remove or reorder sections unless a rule below allows it.`;

  const elementorBlock =
    target === "elementor"
      ? `\n# WordPress Elementor Setup (Site Settings & Containers)\n- Enable Flexbox Containers (Elementor -> Settings -> Features -> Flexbox Container: Active).\n- Site Settings -> Layout: Content Width ${widthPx[brief.width] ?? 1120}px (Boxed), Container Padding 24px left/right, Gaps ${gapPx[brief.gap] ?? 24}px.\n- Global Colors: Primary/Text ${pal.text}, Secondary/Muted ${pal.muted}, Accent ${pal.accent} (button text ${pal.accentInk}), Background ${pal.bg}, Surface ${pal.surface}.\n- Global Fonts: Headings "${fonts.heading}", Body "${fonts.body}" (base ${Math.round(16 * (textScale[brief.textSize] ?? 1))}px).\n- Global Buttons: border-radius ${brief.buttonShape === "pill" ? "999px" : brief.buttonShape === "square" ? "0px" : `${Math.round(radiusOf(brief) * 0.75)}px`}.\n- Build every top-level section as a Boxed Flexbox Container (${widthPx[brief.width] ?? 1120}px) using core Elementor widgets (Heading, Text Editor, Button, Image, Icon Box, Counter, Accordion, Testimonial, Divider, Spacer, Video, Google Maps). Use Responsive -> Hide On Desktop/Tablet/Mobile where sections specify screen visibility, and Motion Effects -> Entrance Animation where animation is set.\n`
      : "";

  const styleSpec = styleById(brief.visualStyle);
  const shortlistedNames = (brief.shortlistedStyles ?? [])
    .map((id) => visualStyles.find((s) => s.id === id)?.label ?? id)
    .filter(Boolean);

  return `${intro}

# Project
- Site name: ${brief.siteName || "(not given)"}
- Contact: ${[brief.contactName, brief.contactPhone, brief.contactEmail].filter(Boolean).join(", ") || "(not given)"}
- Logo: ${brief.logo ? `the client's logo file ${zipPath(brief.logo)}. Use it in the navigation bar at about ${brief.logoHeight || 32}px tall and in the footer; do not redraw it${brief.logo.type === "image/gif" ? ". It is an animated GIF; keep the animation" : ""}` : "no logo file. Set the site name as a simple wordmark in the heading font"}.
- Homepage headline: ${brief.headline || "(from Hero section below)"}
- Business type: ${labelOf(businessTypes, brief.businessType)}
- What they do: ${brief.description || "(not given)"}
- Target audience: ${brief.audience || "(not given)"}
- Site type: ${pages.length <= 1 ? "one landing page. The menu links scroll down to the matching section on the same page; there are no other pages" : `a basic website with ${pages.length} ${pages.length === 1 ? "page" : "pages"} (${pages.map((p) => p.name).join(", ")}). The menu links go to these pages`}.
- Main goal of the site: ${labelOf(goals, brief.goal)}. Every page should guide visitors toward this.

# Package and price (Malaysia, RM)
${quoteText(priceQuote(brief, pages), (id) => labelOf(motions, id))}

# Visual style
- Visual direction: ${styleSpec.label} (${styleSpec.describe})${shortlistedNames.length > 1 ? `\n- Other shortlisted styles compared: ${shortlistedNames.join(", ")}` : ""}
- Mood: ${labelOf(moods, brief.mood)}
- Colours${brief.palette === "custom" ? " (the client's own colours; surface and secondary text are mixed from them)" : ""}: background ${pal.bg}, soft surface ${pal.surface}, secondary ${pal.secondary}, text ${pal.text}, muted text ${pal.muted}, accent ${pal.accent} (text on accent ${pal.accentInk}). Use the accent sparingly for buttons, links and highlights.
- Fonts: headings in ${fonts.heading}, body text in ${fonts.body}.
- Text size: ${labelOf(textSizes, brief.textSize || "medium")} (body text about ${Math.round(16 * (textScale[brief.textSize] ?? 1))}px; scale headings to match).
- Font style: ${labelOf(fontCategories, fonts.category)}.
- Corners: ${radiusOf(brief)}px radius on cards, images and form fields. Buttons: ${brief.buttonShape === "pill" ? "fully rounded pills" : brief.buttonShape === "square" ? "square corners" : `${Math.round(radiusOf(brief) * 0.75)}px radius`}.
- Card border: ${borderPx[brief.border] ? `${borderPx[brief.border]}px solid line in a light tint of the text colour` : "none, cards use the soft surface colour"}.
- Layout grid: one content column ${widthPx[brief.width] ?? 1120}px wide, centred, with 24px side padding. Every section, including the navigation and footer, uses this same column so the left and right edges line up exactly down the page.
- Spacing rhythm: ${gapPx[brief.gap] ?? 24}px between stacked items (title to subtitle to text to buttons), inside cards and between cards; ${(gapPx[brief.gap] ?? 24) * 2}px between a section title and its content and between columns. Use these two values everywhere instead of one-off spacing.
- Animation: ${brief.motion && brief.motion !== "none" ? `${labelOf(motions, brief.motion).toLowerCase()} as each section scrolls into view, short and subtle (300 to 500ms)` : "none on scroll"}. Hover: ${brief.hover && brief.hover !== "none" ? (hovers.find((h) => h.value === brief.hover)?.hint ?? brief.hover).toLowerCase() : "colour change only"}.
- Default section spacing: ${labelOf(spacings, brief.spacing)} (${spacingPx[brief.spacing]}px top and bottom) unless a section says otherwise.
- Scrolling: ${brief.snap === "on" ? "one section per screen on tablet and desktop. Use CSS scroll snap (scroll-snap-type: y proximity on the page, scroll-snap-align: start on each section), never a scroll-jacking script, so the mouse wheel, keyboard and screen readers still work. Below 768px wide, turn snapping off and let the page scroll freely. If the menu bar is sticky, add scroll-padding-top equal to its height so it does not cover the top of each section." : "free, like most sites. Sections marked full screen are one screen tall but do not snap."}
${brief.studioScene ? `- Page scene made in the editor: ${brief.studioScene.layers} layers in ${brief.studioScene.scenes} scene(s), saved in brief.json under brief.studioScene (open it in the D.M studio editor with Import)\n` : ""}${brief.referenceMotions?.length ? `- Motion references the client likes (study how these animate; not part of the price): ${brief.referenceMotions.map((m) => `${m.name} (${m.url})`).join("; ")}\n` : ""}${brief.mustHave.trim() ? `- Must have: ${brief.mustHave.trim()}\n` : ""}${brief.avoid.trim() ? `- Avoid: ${brief.avoid.trim()}\n` : ""}${otherNotesLines(brief).map((l) => `- Client also asked for: ${l}
`).join("")}${brief.orderNotes?.trim() ? `- Additional client requests / notes: ${brief.orderNotes.trim()}\n` : ""}${elementorBlock}
# Content and images
- ${content}${leftovers.length ? `\n- Still sample text, not from the client: ${leftovers.map((l) => `${pages.length > 1 ? `${l.pageName}, ` : ""}${l.sectionLabel} (${l.fields.join(", ")})`).join("; ")}. Write new wording for these. Never present sample numbers, ratings, reviews, names, prices, addresses, phone numbers or emails as real: leave a clearly marked gap such as [client to confirm] and list every gap at the end.` : ""}
- ${images}${marked ? "\n- Marked words: text written **like this** is bold, text written ==like this== is highlighted with a soft band of the accent colour behind the words, and text written __like this__ is underlined in the accent colour. Show the words without the marks." : ""}${hasFiles ? "\n- The client attached their own photos and videos to some sections (in the assets folder). Use them where each section says." : ""}
${refs.length ? `\n# Reference sites the client likes\n${refs.map((r) => `- ${r.url.trim()}${r.likes.trim() ? `: likes ${r.likes.trim()}` : ""}`).join("\n")}\n` : ""}
${features.length ? `# Extra features to build\n${features.map((a) => `- ${a.label}: ${a.text}`).join("\n")}\n\n` : ""}# Pages and sections
${pageBlocks}

# Technical rules
- Mobile-first and responsive from 375px to 1440px, with one breakpoint at 768px. Multi-column layouts collapse to one column on phones. The phone images in the pack show the intended phone layout.
- Semantic HTML, one h1 per page, alt text on every image, WCAG AA colour contrast.
- Keep the navigation bar and footer consistent across all pages.
- Motion only as described under Visual style and in each section. A section's own animation, video or effect wins over the site-wide choice. Respect prefers-reduced-motion.
- Fast loading: optimised images, no unnecessary libraries.

When finished, list any assumptions you made.`;
}

/** The machine-readable version of the same brief. */
export function buildSpec(brief: Brief, pages: SitePage[], version: number) {
  // Sections get new ids when a brief is opened again, so an effect points at its section by place: "@page.section".
  const places = new Map(pages.flatMap((p, i) => ((p.data.content ?? []) as { props: Props }[]).map((c, j) => [String(c.props.id), `@${i}.${j}`] as const)));
  const fxSections = brief.fxSections && Object.fromEntries(Object.entries(brief.fxSections).map(([fx, ids]) => [fx, ids.flatMap((id) => places.get(id) ?? [])]));
  return {
    schema: "site-brief/1",
    version,
    createdAt: new Date().toISOString(),
    brief: { ...brief, fxSections, logo: brief.logo ? { ...brief.logo, file: zipPath(brief.logo) } : null },
    quote: (() => {
      const q = priceQuote(brief, pages);
      return { currency: "MYR", package: { id: q.pkg.id, label: q.pkg.label, price: q.pkg.price, pagesIncluded: q.pkg.pages, sectionsIncluded: q.pkg.sections }, pages: q.pages, sections: q.sections, extraPages: q.extraPages, extraPagesTotal: q.extraPagesTotal, extraSections: q.extraSections, extraSectionsTotal: q.extraSectionsTotal, animations: q.animations, animationsTotal: q.animationsTotal, sectionLooks: q.looks, sectionLooksTotal: q.looksTotal, total: q.total, priceConfirmed: q.priceConfirmed };
    })(),
    theme: { palette: resolvePalette(brief), fonts: resolveFonts(brief), textSize: brief.textSize, radiusPx: radiusOf(brief), buttonShape: brief.buttonShape, borderPx: borderPx[brief.border] ?? 0, contentWidthPx: widthPx[brief.width] ?? 1120, sidePaddingPx: 24, gapPx: gapPx[brief.gap] ?? 24, sectionSpacingPx: spacingPx[brief.spacing], motion: brief.motion, hover: brief.hover },
    pages: pages.map((p) => ({
      name: p.name,
      sections: ((p.data.content ?? []) as { type: string; props: Props }[]).map((c) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...props } = c.props;
        const files = attachmentsOf(props);
        return { type: c.type, ...props, attachments: files.length ? files.map((f) => ({ ...f, file: zipPath(f) })) : undefined };
      }),
    })),
  };
}

/** Crisp 10-line Style Studio brief summary for `website-design-brief.txt` and Copy brief. */
export function buildPlainDesignBrief(fullBrief: Brief, pages: SitePage[]): string {
  const brief = ownBrief(fullBrief);
  const pal = resolvePalette(brief);
  const fonts = resolveFonts(brief);
  const spec = styleById(brief.visualStyle);
  const preset = industryPresets.find((i) => i.id === brief.industryPreset);
  const home = pages.find((p) => p.id === "home") ?? pages[0];
  const blocks = (home?.data.content ?? []) as { type: string; props: Record<string, unknown> }[];
  const filtered = blocks.filter((b) => b.type !== "Navbar" && b.type !== "Footer");

  const orderList = filtered.map((b) => sectionMeta[b.type]?.label ?? b.type).join(", ");
  const layoutList = filtered
    .map((b) => {
      const label = sectionMeta[b.type]?.label ?? b.type;
      const vLabel = variantOf(b.type, str(b.props.variant))?.label ?? (str(b.props.variant) || "Default");
      return `${label}: ${vLabel}`;
    })
    .join("; ");
  const others = (brief.shortlistedStyles ?? [])
    .filter((id) => id !== spec.id)
    .map((id) => styleById(id).label)
    .join(", ");

  return [
    `Company: ${brief.siteName || "(not given)"}`,
    `Contact: ${[brief.contactName, brief.contactPhone, brief.contactEmail].filter(Boolean).join(", ") || "Not given"}`,
    `Industry: ${preset?.label ?? labelOf(businessTypes, brief.businessType)}`,
    `Final style: ${spec.label} (${spec.describe})`,
    `Headline: ${brief.headline || "(not given)"}`,
    `Palette: ${pal.label} — Primary ${pal.accent}, Secondary ${pal.secondary}, Background ${pal.bg}`,
    `Typeface: ${brief.customTypography ? `${fonts.heading} + ${fonts.body}` : `Template default (${fonts.heading})`}`,
    `Section order: ${orderList || "Introduction, Contact"}`,
    `Section layouts: ${layoutList || "Default"}`,
    `Animation: ${labelOf(motions, brief.motion || "none")}`,
    `Other shortlisted styles: ${others || "None"}`,
  ].join("\n");
}
