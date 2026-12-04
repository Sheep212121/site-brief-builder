// Reads a brief.json (the buildSpec output inside the pack) back into a brief and pages,
// so a client can continue on another device and a designer can send a corrected brief.

import { z } from "zod";
import type { Data } from "@puckeditor/core";
import { defaultBrief, type Brief } from "./brief";
import { config } from "./puck-config";
import type { SitePage } from "./store";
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
    if (k === "sitePages" || k === "shortlistedStyles") {
      if (Array.isArray(v)) out[k] = v.filter((x) => typeof x === "string");
    } else if (k === "logo" || k === "coverPhoto") {
      continue; // read with the other files below
    } else if (k === "references") {
      if (Array.isArray(v)) out[k] = v.filter((r) => r && typeof r === "object").map((r) => ({ url: String(r.url ?? ""), likes: String(r.likes ?? "") }));
    } else if (def !== null && typeof v === typeof def) out[k] = v;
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
  const pages = parsed.data.pages.map((p, i) => {
    const content = p.sections.flatMap((sec) => {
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
      return [{ type, props: { ...(def.defaultProps as object), ...props, attachments, id: `${type}-${uid()}` } }];
    });
    return { id: i === 0 ? "home" : uid(), name: p.name, data: { root: { props: {} }, content } as Data };
  });

  const brief = cleanBrief(parsed.data.brief);
  const logo = cleanFiles([(parsed.data.brief as Record<string, unknown>).logo].filter(Boolean), available, missing)[0];
  if (logo && logo.kind === "image") {
    files.push(logo);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { file, ...a } = logo;
    brief.logo = a;
  }
  return { brief, pages, version: parsed.data.version, notes: parsed.data.designerNotes?.trim() ?? "", skipped, files, missingFiles: missing.n };
}
