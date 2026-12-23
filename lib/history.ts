// Plain-language list of what changed between two saved versions, for the history playback.

import { borders, fontPairs, gaps, labelOf, moods, motions, palettes, radii, snaps, spacings, textSizes, widths, type Brief } from "./brief";
import { sectionMeta, variantOf } from "./sections-meta";
import { packageOf } from "./pricing";
import type { SitePage } from "./store";
import { attachmentsOf } from "./assets";

type Block = { type: string; props: Record<string, unknown> & { id: string } };

const blocksOf = (p: SitePage) => (p.data.content ?? []) as Block[];
const label = (type: string) => sectionMeta[type]?.label ?? type;
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const styleKeys = ["titleAlign", "titleSize", "background", "spacing", "showOn", "height"];
const lookKeys = ["bgColor", "textColor", "accentColor", "fonts", "fontWeight", "titlePx", "bodyPx", "radius", "motion"];
const effectKeys = ["parallax", "countUp"];
const ignored = new Set(["id", "variant", "notes", "attachments", ...styleKeys, ...lookKeys, ...effectKeys]);

function briefChanges(a: Brief, b: Brief): string[] {
  const out: string[] = [];
  if (!!a.packageChosen !== !!b.packageChosen || (b.packageChosen && a.package !== b.package)) out.push(b.packageChosen ? `Now the ${packageOf(b).label} package` : "Now the best-value package");
  if (!same(a.logo, b.logo) || a.logoHeight !== b.logoHeight) out.push(b.logo ? "Logo image updated" : "Logo set as words");
  if (a.siteName !== b.siteName) out.push(`Site name: "${b.siteName || "(empty)"}"`);
  if (a.businessType !== b.businessType || a.goal !== b.goal) out.push("Business type or main goal changed");
  if (a.description !== b.description || a.audience !== b.audience) out.push("Business description edited");
  if (a.mood !== b.mood) out.push(`Mood: ${labelOf(moods, b.mood)}`);
  if (a.palette !== b.palette || a.customAccent !== b.customAccent || a.customBg !== b.customBg || a.customText !== b.customText)
    out.push(`Colours: ${b.palette === "custom" ? "your own colours" : (palettes.find((p) => p.value === b.palette)?.label ?? b.palette)}${b.palette !== "custom" && b.customAccent ? " with brand colour" : ""}`);
  if (a.fonts !== b.fonts) out.push(`Fonts: ${labelOf(fontPairs, b.fonts)}`);
  if (a.textSize !== b.textSize) out.push(`Text size: ${labelOf(textSizes, b.textSize || "medium")}`);
  if (a.radius !== b.radius || a.radiusCustom !== b.radiusCustom || a.buttonShape !== b.buttonShape) out.push(`Corners: ${labelOf(radii, b.radius)}`);
  if (a.border !== b.border) out.push(`Card border: ${labelOf(borders, b.border)}`);
  if (a.width !== b.width) out.push(`Page width: ${labelOf(widths, b.width)}`);
  if (a.gap !== b.gap) out.push(`Gap between items: ${labelOf(gaps, b.gap)}`);
  if (a.motion !== b.motion || a.hover !== b.hover) out.push(`Animation: ${labelOf(motions, b.motion)}`);
  if (a.spacing !== b.spacing) out.push(`Spacing between sections: ${labelOf(spacings, b.spacing)}`);
  if ((a.snap ?? "off") !== (b.snap ?? "off")) out.push(`Scrolling: ${labelOf(snaps, b.snap ?? "off")}`);
  if (a.hasContent !== b.hasContent || a.hasImages !== b.hasImages || a.mustHave !== b.mustHave || a.avoid !== b.avoid) out.push("Content and photo notes changed");
  if (!same(a.references, b.references)) out.push("Reference sites changed");
  return out;
}

function pageChanges(a: SitePage, b: SitePage): string[] {
  const out: string[] = [];
  const before = blocksOf(a);
  const after = blocksOf(b);
  const oldIds = new Map(before.map((x) => [x.props.id, x]));
  const newIds = new Set(after.map((x) => x.props.id));
  const prefix = (s: string) => `${b.name}: ${s}`;

  for (const x of after) if (!oldIds.has(x.props.id)) out.push(prefix(`added ${label(x.type)}`));
  for (const x of before) if (!newIds.has(x.props.id)) out.push(prefix(`removed ${label(x.type)}`));

  const keptOld = before.filter((x) => newIds.has(x.props.id)).map((x) => x.props.id);
  const keptNew = after.filter((x) => oldIds.has(x.props.id)).map((x) => x.props.id);
  if (!same(keptOld, keptNew)) out.push(prefix("sections reordered"));

  for (const x of after) {
    const o = oldIds.get(x.props.id);
    if (!o) continue;
    const name = label(x.type);
    if (o.props.variant !== x.props.variant) out.push(prefix(`${name} layout changed to ${variantOf(x.type, String(x.props.variant))?.label ?? x.props.variant}`));
    if (x.type === "Elements") {
      // Free elements: say which were added or removed, then whether any were edited or moved.
      type It = { id: string; kind: string };
      const ia = (Array.isArray(o.props.items) ? o.props.items : []) as It[];
      const ib = (Array.isArray(x.props.items) ? x.props.items : []) as It[];
      const had = new Set(ia.map((e) => e.id));
      const has = new Set(ib.map((e) => e.id));
      for (const e of ib) if (!had.has(e.id)) out.push(prefix(`${name}: added ${e.kind}`));
      for (const e of ia) if (!has.has(e.id)) out.push(prefix(`${name}: removed ${e.kind}`));
      const kept = ib.filter((e) => had.has(e.id));
      if (!same(ia.filter((e) => has.has(e.id)).map((e) => e.id), kept.map((e) => e.id))) out.push(prefix(`${name}: elements reordered`));
      if (kept.some((e) => !same(e, ia.find((y) => y.id === e.id)))) out.push(prefix(`${name}: element edited`));
    }
    const textChanged = Object.keys({ ...o.props, ...x.props }).some((k) => !ignored.has(k) && !(x.type === "Elements" && k === "items") && !same(o.props[k], x.props[k]));
    if (textChanged) out.push(prefix(`${name} text edited`));
    if (styleKeys.some((k) => !same(o.props[k], x.props[k]))) out.push(prefix(`${name} style changed (size, spacing, height, background or which screens show it)`));
    const lookNow = lookKeys.filter((k) => !same(o.props[k] || undefined, x.props[k] || undefined));
    if (lookNow.length) {
      const lookLabel: Record<string, string> = {
        bgColor: "colour",
        textColor: "text colour",
        accentColor: "button colour",
        fonts: "fonts",
        fontWeight: "font weight",
        titlePx: "heading size",
        bodyPx: "body size",
        radius: "corner radius",
        motion: "animation",
      };
      const what = lookNow.map((k) => lookLabel[k] ?? k);
      out.push(prefix(`${name} own look changed (${what.join(", ")})`));
    }
    if (o.props.parallax !== x.props.parallax) out.push(prefix(`${name} parallax ${x.props.parallax === "on" ? "on" : "off"}`));
    if (o.props.countUp !== x.props.countUp) out.push(prefix(`${name} count-up numbers ${x.props.countUp === "on" ? "on" : "off"}`));
    if (o.props.notes !== x.props.notes) out.push(prefix(`${name} comment ${x.props.notes ? "updated" : "removed"}`));
    const fa = attachmentsOf(o.props).length;
    const fb = attachmentsOf(x.props).length;
    if (fa !== fb) out.push(prefix(`${name} ${fb > fa ? `${fb - fa} file${fb - fa > 1 ? "s" : ""} added` : `${fa - fb} file${fa - fb > 1 ? "s" : ""} removed`}`));
  }
  return out;
}

/** What changed from `prev` to `next`; null `prev` means this is the first saved version. */
export function describeChanges(prev: { brief: Brief; pages: SitePage[] } | null, next: { brief: Brief; pages: SitePage[] }): string[] {
  if (!prev) return [`First saved version: ${next.pages.length} ${next.pages.length === 1 ? "page" : "pages"}, ${next.pages.reduce((n, p) => n + blocksOf(p).length, 0)} sections`];
  const out = briefChanges(prev.brief, next.brief);
  const oldPages = new Map(prev.pages.map((p) => [p.id, p]));
  const newPageIds = new Set(next.pages.map((p) => p.id));
  for (const p of next.pages) {
    const o = oldPages.get(p.id);
    if (!o) out.push(`Page added: ${p.name}`);
    else {
      if (o.name !== p.name) out.push(`Page renamed: ${o.name} to ${p.name}`);
      out.push(...pageChanges(o, p));
    }
  }
  for (const p of prev.pages) if (!newPageIds.has(p.id)) out.push(`Page removed: ${p.name}`);
  return out.length ? out : ["No changes"];
}
