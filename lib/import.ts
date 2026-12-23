// Reads a brief.json (the buildSpec output inside the pack) back into a brief and pages,
// so a client can continue on another device and a designer can send a corrected brief.

import { z } from "zod";
import type { Data } from "@puckeditor/core";
import { defaultBrief, type Brief } from "./brief";
import { config } from "./puck-config";
import type { SitePage } from "./store";
import { visualStyles } from "./visual-styles";
import { kindOf, type Attachment } from "./assets";

const spec = z.object({
  schema: z.literal("site-brief/1"),
  version: z.number().int().min(1).catch(1),
  brief: z.record(z.string(), z.unknown()),
  pages: z
    .array(
      z.object({
        name: z.string().min(1),
        sections: z.array(z.object({ type: z.string() }).loose()),
      }),
    )
    .min(1),
  /** Optional message a designer can add before sending the file back. */
  designerNotes: z.string().optional(),
});

export type Opened = { brief: Brief; pages: SitePage[]; version: number; notes: string; skipped: string[]; files: (Attachment & { file: string })[]; missingFiles: number };

/** Keeps only well-formed attachment references whose file is actually in the zip. */
function cleanFiles(raw: unknown, available: Set<string> | undefined, missing: { n: number }) {
  if (!Array.isArray(raw)) return [];
  const out: (Attachment & { file: string })[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const a = r as Record<string, unknown>;
    const type = String(a.type ?? "");
    const kind = kindOf(type);
    const file = String(a.file ?? "");
    if (!kind || typeof a.id !== "string" || !/^[\w-]+$/.test(a.id)) continue;
    if (!available?.has(file)) {
      missing.n++;
      continue;
    }
    out.push({ id: a.id, name: String(a.name ?? "file"), kind, type, size: Number(a.size) || 0, file });
  }
  return out;
}

const uid = () => Math.random().toString(36).slice(2, 10);

/** Keep only known brief fields, of the right type; anything missing falls back to the default. */
function cleanBrief(raw: Record<string, unknown>): Brief {
  const out = { ...defaultBrief } as Record<string, unknown>;
  for (const [k, def] of Object.entries(defaultBrief)) {
    const v = raw[k];
    if (k === "sitePages" || k === "landingSections" || k === "shortlistedStyles" || k === "addons") {
      if (Array.isArray(v)) out[k] = v.filter((x) => typeof x === "string");
    } else if (k === "pageSections" || k === "otherNotes") {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        const keep = Object.entries(v as Record<string, unknown>).map(([key, val]) => [key, k === "otherNotes" ? (typeof val === "string" ? val : "") : Array.isArray(val) ? val.filter((x) => typeof x === "string") : []]);
        out[k] = Object.fromEntries(keep);
      }
    } else if (k === "studioScene") {
      const v2 = v as { savedAt?: unknown; layers?: unknown; scenes?: unknown; data?: unknown } | null;
      if (v2 && typeof v2 === "object" && v2.data && typeof v2.data === "object") out[k] = { savedAt: String(v2.savedAt ?? ""), layers: Number(v2.layers) || 0, scenes: Number(v2.scenes) || 1, data: v2.data, ...(typeof (v2 as { preview?: unknown }).preview === "string" && (v2 as { preview: string }).preview.startsWith("data:image/") ? { preview: (v2 as { preview: string }).preview } : {}) };
    } else if (k === "referenceMotions") {
      if (Array.isArray(v)) out[k] = v.filter((m) => m && typeof m.id === "string").slice(0, 8).map((m) => ({ id: String(m.id), name: String(m.name ?? ""), url: String(m.url ?? "") }));
    } else if (k === "logo" || k === "coverPhoto") {
      continue; // read with the other files below
    } else if (k === "references") {
      if (Array.isArray(v)) out[k] = v.filter((r) => r && typeof r === "object").map((r) => ({ url: String(r.url ?? ""), likes: String(r.likes ?? "") }));
    } else if (def !== null && typeof v === typeof def) out[k] = v;
  }
  if (raw.package === "landing" || raw.package === "business" || raw.package === "enhanced") out.package = raw.package;
  if (raw.snap === "on" || raw.snap === "off") out.snap = raw.snap;
  if (typeof raw.suggestedMotion === "string") out.suggestedMotion = raw.suggestedMotion;
  if (typeof raw.contactPhone === "string") out.contactPhone = raw.contactPhone;
  if (typeof raw.orderNotes === "string") out.orderNotes = raw.orderNotes;
  if (raw.fxSections && typeof raw.fxSections === "object")
    out.fxSections = Object.fromEntries(Object.entries(raw.fxSections as Record<string, unknown>).map(([k, v]) => [k, Array.isArray(v) ? v.filter((x) => typeof x === "string") : []]));
  if (Array.isArray(raw.competitors)) out.competitors = raw.competitors.filter((x: unknown) => typeof x === "string").slice(0, 3);
  if (typeof raw.betterThan === "string") out.betterThan = raw.betterThan;
  if (typeof raw.needLogo === "boolean") out.needLogo = raw.needLogo;
  if (raw.chose && typeof raw.chose === "object") {
    const c = raw.chose as Record<string, unknown>;
    out.chose = {
      ...(c.business === true ? { business: true } : {}),
      ...(c.goal === true ? { goal: true } : {}),
      ...(visualStyles.some((s) => s.id === c.look) ? { look: c.look, lookByClient: c.lookByClient === true } : {}),
      ...(c.motion === "still" || c.motion === "gentle" || c.motion === "standout" ? { motion: c.motion } : {}),
    };
  }
  if (!(out.references as unknown[]).length) out.references = [{ url: "", likes: "" }];
  return out as Brief;
}

/** `available` lists the file paths inside the zip; a plain brief.json has none. */
export function readBrief(text: string, available?: Set<string>): Opened {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("This file is not a brief. Choose the brief.json from inside the downloaded zip.");
  }
  const parsed = spec.safeParse(json);
  if (!parsed.success) throw new Error("This file is not a brief from Brief Builder, or it was changed in a way it cannot read.");

  const skipped: string[] = [];
  const missing = { n: 0 };
  const files: Opened["files"] = [];
  /** "@page.section" to the id that section gets here. */
  const idAt = new Map<string, string>();
  const pages = parsed.data.pages.map((p, i) => {
    const content = p.sections.flatMap((sec, j) => {
      const { type, ...props } = sec as { type: string } & Record<string, unknown>;
      const def = config.components[type as keyof typeof config.components];
      if (!def) {
        skipped.push(`${p.name}: ${type}`);
        return [];
      }
      const own = cleanFiles(props.attachments, available, missing);
      files.push(...own);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const attachments = own.map(({ file, ...a }) => a);
      const id = `${type}-${uid()}`;
      idAt.set(`@${i}.${j}`, id);
      return [{ type, props: { ...(def.defaultProps as object), ...props, attachments, id } }];
    });
    return { id: i === 0 ? "home" : uid(), name: p.name, data: { root: { props: {} }, content } as Data };
  });

  const brief = cleanBrief(parsed.data.brief);
  if (brief.fxSections) brief.fxSections = Object.fromEntries(Object.entries(brief.fxSections).map(([fx, ids]) => [fx, ids.map((id) => idAt.get(id) ?? id)]));
  const logo = cleanFiles([(parsed.data.brief as Record<string, unknown>).logo].filter(Boolean), available, missing)[0];
  if (logo && logo.kind === "image") {
    files.push(logo);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { file, ...a } = logo;
    brief.logo = a;
  }
  return { brief, pages, version: parsed.data.version, notes: parsed.data.designerNotes?.trim() ?? "", skipped, files, missingFiles: missing.n };
}
