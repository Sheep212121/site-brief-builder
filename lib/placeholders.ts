// Finds sample text the client has not replaced yet, so Review can list it.
// It only warns: a designer can still work from a brief that has some left.

import type { SitePage } from "./store";
import { config } from "./puck-config";
import { sectionMeta } from "./sections-meta";

/** Words that only ever appear as starter text. Matching is exact, after trimming. */
const samples = new Set(
  [
    "Say what you do and who it is for",
    "One short sentence that gives a visitor a reason to stay and take the next step.",
    "Main action",
    "First service",
    "Second service",
    "Third service",
    "New item",
    "One or two sentences on what it is and why it helps.",
    "One or two sentences about it.",
    "Tell the story of the business here: who started it, why, and what makes it different.",
    "Paste a real review here. Short ones read best.",
    "A second review, ideally about a different service.",
    "A third review that answers a common doubt.",
    "Short quote from a customer.",
    "Aisyah Rahman",
    "Daniel Tan",
    "Priya Nair",
    "Mei Lin Wong",
    "Hafiz Osman",
    "Grace Lim",
    "Arjun Pillai",
    "Name",
    "Role",
    "What is included\nSecond item",
    "Everything in Basic\nMore of it\nPriority support",
    "Everything in Standard\nThe extras",
    "Feature one\nFeature two",
    "RM 99",
    "RM 199",
    "RM 399",
    "A question customers often ask?",
    "A short, direct answer.",
    "Question?",
    "Answer.",
    "12 Jalan Bangsar\n59100 Kuala Lumpur",
    "+60 3-2284 1937",
    "hello@example.com",
    "Partner One\nPartner Two\nPartner Three\nPartner Four\nPartner Five",
    "8 yrs",
    "1,200+",
    "4.8",
    "120+",
    "First value",
    "Second value",
    "Third value",
    "New value",
    "One sentence on what this means in practice.",
    "Where it started",
    "A big step",
    "Growing",
    "Where we are now",
    "What happened",
    "One sentence on how the business began.",
    "One sentence on what changed.",
    "One sentence on the business today.",
    "One sentence about it.",
    "New step",
    "One sentence on what happens here.",
    "One sentence on the first contact.",
    "One sentence on what happens next.",
    "One sentence on the main work.",
    "One sentence on what the customer ends up with.",
    "First project",
    "Second project",
    "Third project",
    "Fourth project",
    "Project name",
    "Type of work",
    "Client name",
    "One or two sentences on the problem the client had.",
    "One or two sentences on what was done about it.",
    "One or two sentences on what changed for the client.",
    "Article title",
    "A useful tip your customers ask about",
    "News about the business",
    "A short guide to a common problem",
    "Branch name",
    "Street and city",
    "12 Jalan Telawi\n59100 Kuala Lumpur",
    "8 Jalan SS 21/37\n47400 Petaling Jaya",
    "3 Jalan Kiara\n50480 Kuala Lumpur",
    "First product",
    "Second product",
    "Third product",
    "Fourth product",
    "Product name",
    "Short note",
  ].map((s) => s.trim()),
);

export const isSample = (v: unknown) => typeof v === "string" && samples.has(v.trim());

type FieldDef = { type: string; label?: string; arrayFields?: Record<string, FieldDef> };

/** Every placeholder path in one section, e.g. ["heading", "items.1.text"]. */
export function samplePaths(type: string, props: Record<string, unknown>): string[] {
  const fields = (config.components[type as keyof typeof config.components]?.fields ?? {}) as Record<string, FieldDef>;
  const out: string[] = [];
  for (const [key, f] of Object.entries(fields)) {
    if (f.type === "text" || f.type === "textarea") {
      if (isSample(props[key])) out.push(key);
    } else if (f.type === "array" && Array.isArray(props[key])) {
      (props[key] as Record<string, unknown>[]).forEach((item, i) => {
        for (const sub of Object.keys(f.arrayFields ?? {})) if (isSample(item?.[sub])) out.push(`${key}.${i}.${sub}`);
      });
    }
  }
  if (type === "Custom" && !String(props.description ?? "").trim()) out.push("description");
  return out;
}

/** "items.1.text" → "Items 2: Text", using the labels the editor shows. */
export function pathLabel(type: string, path: string) {
  const fields = (config.components[type as keyof typeof config.components]?.fields ?? {}) as Record<string, FieldDef>;
  const [key, index, sub] = path.split(".");
  const f = fields[key];
  if (!f) return key;
  if (index === undefined) return f.label ?? key;
  return `${f.label ?? key} ${Number(index) + 1}: ${f.arrayFields?.[sub]?.label ?? sub}`;
}

export type Leftover = { pageId: string; pageName: string; sectionId: string; sectionLabel: string; fields: string[] };

/** One entry per section that still has starter text, in page order. */
export function findLeftovers(pages: SitePage[]): Leftover[] {
  const out: Leftover[] = [];
  for (const p of pages) {
    for (const c of (p.data.content ?? []) as { type: string; props: Record<string, unknown> }[]) {
      const paths = samplePaths(c.type, c.props);
      if (!paths.length) continue;
      // Collapse "Items 1: Text", "Items 2: Text" into "Items" so a row stays short.
      const labels = [...new Set(paths.map((x) => (x.includes(".") ? pathLabel(c.type, x).replace(/ \d+:.*$/, "") : pathLabel(c.type, x))))];
      out.push({ pageId: p.id, pageName: p.name, sectionId: String(c.props.id), sectionLabel: sectionMeta[c.type]?.label ?? c.type, fields: labels });
    }
  }
  return out;
}
