"use client";

// The site structure the client picks first (which pages), and how a template's style is laid over it.
// Templates are style only: their colours, fonts and section layouts are kept, their own pages are not.

import type { Data } from "@puckeditor/core";
import type { Brief } from "./brief";
import { config } from "./puck-config";
import { sectionMeta } from "./sections-meta";
import { anchorName } from "./starters";
import type { SitePage } from "./store";
import type { SiteTemplate } from "./templates";

type Spec = { type: keyof typeof config.components; props?: Record<string, unknown> };

export type PageKind = "home" | "about" | "mission" | "products" | "services" | "portfolio" | "blog" | "careers" | "pricing" | "faq" | "contact";

/** The pages a client can pick, in menu order, with the sections we suggest for each. Nothing is ticked for them. */
export const structurePages: { key: PageKind; label: string; menu: string; hint: string; suggest: string[] }[] = [
  { key: "home", label: "Home", menu: "Home", hint: "Your main page: banner, what you offer, about you and reviews.", suggest: ["Features", "ImageText", "Testimonials", "Cta"] },
  { key: "about", label: "About us", menu: "About us", hint: "Company profile, your story, milestones and your team.", suggest: ["Hero", "ImageText", "Milestones", "Team"] },
  { key: "mission", label: "Mission & Vision", menu: "Mission & Vision", hint: "Your mission, your vision and your values.", suggest: ["Hero", "Values"] },
  { key: "products", label: "Products / Catalogue", menu: "Products", hint: "Your products with photos and short details. An online shop or a catalogue with filters is quoted separately.", suggest: ["Hero", "Products"] },
  { key: "services", label: "Services / Solutions", menu: "Services", hint: "Each service in detail, and how working with you goes.", suggest: ["Hero", "Features", "Process"] },
  { key: "portfolio", label: "Projects / Portfolio", menu: "Projects", hint: "Photos and details of your past work.", suggest: ["Hero", "Portfolio"] },
  { key: "blog", label: "News / Blog", menu: "News", hint: "Your news, updates or articles as a list of posts.", suggest: ["Hero", "Insights"] },
  { key: "careers", label: "Careers", menu: "Careers", hint: "Why work with you and your open jobs. An application form is an add-on.", suggest: ["Hero", "ImageText", "Values"] },
  { key: "pricing", label: "Pricing", menu: "Pricing", hint: "Your plans or price list, and what is included.", suggest: ["Pricing", "Faq"] },
  { key: "faq", label: "FAQ", menu: "FAQ", hint: "Questions clients often ask, with answers.", suggest: ["Faq"] },
  { key: "contact", label: "Contact us & map", menu: "Contact us", hint: "Address, phone, opening hours, a location map and an enquiry form.", suggest: ["Contact"] },
];

/** Every section a client can tick, in the order they appear on a page. */
export const sectionChoices: { type: Spec["type"]; label: string; hint: string }[] = [
  { type: "Navbar", label: "Menu bar", hint: "Your logo, menu links and one button." },
  { type: "Hero", label: "Main banner", hint: "A big headline, one short line, buttons and a photo." },
  { type: "Logos", label: "Client logos", hint: "A row of logos from your clients or partners." },
  { type: "Features", label: "Services / what you offer", hint: "3 to 6 services. Show them as icon cards, photo cards, round photos or a numbered list." },
  { type: "ImageText", label: "About you", hint: "Your story next to a photo." },
  { type: "Values", label: "Mission and values", hint: "Your mission, vision and values in short cards." },
  { type: "Milestones", label: "Milestones", hint: "Key years in your story on a timeline." },
  { type: "Process", label: "How it works", hint: "3 to 5 numbered steps, from first contact to done." },
  { type: "Products", label: "Products", hint: "Product cards with a photo, a name and short details." },
  { type: "Stats", label: "Numbers", hint: "3 or 4 big numbers, such as years in business or happy clients." },
  { type: "Gallery", label: "Photo gallery", hint: "Your photos in a grid or a slider." },
  { type: "Portfolio", label: "Past work", hint: "Project cards with a photo, a name and the result." },
  { type: "Insights", label: "News and articles", hint: "Your latest posts with a photo, a title and a date." },
  { type: "Team", label: "Team", hint: "Photos, names and roles of your people." },
  { type: "Testimonials", label: "Reviews", hint: "What your clients say, with their names." },
  { type: "Pricing", label: "Prices", hint: "Your plans or price list, and what each one includes." },
  { type: "Faq", label: "Questions (FAQ)", hint: "Common questions. Click one to see the answer." },
  { type: "Contact", label: "Contact and map", hint: "Address, phone, opening hours, a map or an enquiry form." },
  { type: "Cta", label: "Call to action", hint: "One last push with a button, such as \"Book now\"." },
  { type: "Footer", label: "Footer", hint: "Your logo, page links, contact details and copyright." },
];

/**
 * The client's name for a section, the same on every step ("Main banner", not "Hero"). On pages other than Home the
 * banner is the smaller page banner.
 */
export const sectionName = (type: string, home = true) =>
  type === "Hero" && !home ? "Page banner" : (sectionChoices.find((c) => c.type === type)?.label ?? sectionMeta[type]?.label ?? type);

/** What we suggest for a one-page landing page. */
export const landingSuggest: string[] = ["Features", "ImageText", "Testimonials", "Contact"];

/** Sections every page has: the navigation bar and footer, and the main banner on Home. */
export const fixedSections = (kind: PageKind) => (kind === "home" ? ["Navbar", "Hero", "Footer"] : ["Navbar", "Footer"]);

/**
 * How many sections a page may hold, not counting the navigation bar and footer (the main banner counts).
 * Keeps a page readable: past the maximum the client adds another page instead of a very long one.
 */
export function sectionLimits(kind: PageKind, landing: boolean): { min: number; max: number } {
  if (landing) return { min: 3, max: 6 };
  return kind === "home" ? { min: 2, max: 8 } : { min: 1, max: 6 };
}

/** The sections on a page that count towards its limits. */
export function contentCount(st: Structure, kind: PageKind): number {
  const all = new Set([...fixedSections(kind), ...(st.sections[kind] ?? [])]);
  all.delete("Navbar");
  all.delete("Footer");
  return [...all].filter((t) => sectionChoices.some((c) => c.type === t)).length;
}

/** What stops the client going on: a page with too few or too many sections. */
export function structureProblems(st: Structure): string[] {
  const kinds = st.landing ? (["home"] as PageKind[]) : structurePages.filter((p) => p.key === "home" || st.kinds.includes(p.key)).map((p) => p.key);
  return kinds.flatMap((k) => {
    const { min, max } = sectionLimits(k, st.landing);
    const n = contentCount(st, k);
    const name = st.landing ? "Your page" : (structurePages.find((p) => p.key === k)?.label ?? k);
    if (n < min) return [`${name}: pick at least ${min} section${min > 1 ? "s" : ""}${k === "home" ? " (the main banner counts)" : ""}.`];
    if (n > max) return [`${name}: up to ${max} sections. Untick ${n - max}${st.landing ? " or switch to a website with pages" : " or move some to another page"}.`];
    return [];
  });
}

/** The largest standard site (the Professional package). Bigger sites are not blocked, but are quoted separately. */
export const SITE_MAX = { pages: 10, sections: 35 };

/** How big the site is: pages, and sections counted the way the packages count them (not the navbar or footer). */
export function siteSize(st: Structure): { pages: number; sections: number; max: { pages: number; sections: number } } {
  const kinds = st.landing ? (["home"] as PageKind[]) : structurePages.filter((p) => p.key === "home" || st.kinds.includes(p.key)).map((p) => p.key);
  return { pages: kinds.length, sections: kinds.reduce((n, k) => n + contentCount(st, k), 0), max: st.landing ? { pages: 1, sections: 6 } : SITE_MAX };
}

/** Ready-made picks for common kinds of business. */
export const structurePresets: { label: string; pages: PageKind[] }[] = [
  { label: "Company", pages: ["about", "services", "portfolio", "contact"] },
  { label: "Manufacturer or trader", pages: ["about", "products", "portfolio", "contact"] },
  { label: "Clinic or salon", pages: ["about", "services", "pricing", "contact"] },
  { label: "Café or restaurant", pages: ["about", "portfolio", "contact"] },
  { label: "Studio or agency", pages: ["about", "services", "portfolio", "contact"] },
];

const pageName = (k: PageKind) => structurePages.find((p) => p.key === k)?.menu ?? k;

/** The page kinds a template page stands for, read from its name. */
function kindOfName(name: string): PageKind | null {
  const n = name.toLowerCase();
  if (n === "home") return "home";
  if (n.includes("about") || n.includes("story")) return "about";
  if (n.includes("mission") || n.includes("vision") || n.includes("value")) return "mission";
  if (n.includes("product") || n.includes("catalog") || n.includes("shop")) return "products";
  if (n.includes("service") || n.includes("solution") || n.includes("treatment") || n.includes("what we do")) return "services";
  if (n.includes("news") || n.includes("blog") || n.includes("insight") || n.includes("article")) return "blog";
  if (n.includes("career") || n.includes("job")) return "careers";
  if (n.includes("work") || n.includes("portfolio") || n.includes("project") || n.includes("case")) return "portfolio";
  if (n.includes("pric") || n.includes("plan")) return "pricing";
  if (n.includes("faq") || n.includes("question")) return "faq";
  if (n.includes("contact") || n.includes("visit")) return "contact";
  return null;
}

type Block = { type: string; props: Record<string, unknown> };
const blocksOf = (p: SitePage) => (p.data.content ?? []) as Block[];

/** The template's own section of this type, the one on the matching page first, so its layout and look carry over. */
function sourceProps(tpl: SiteTemplate | undefined, type: string, kind: PageKind): Record<string, unknown> | undefined {
  if (!tpl) return undefined;
  const same = tpl.pages.filter((p) => kindOfName(p.name) === kind);
  const home = tpl.pages.filter((p) => kindOfName(p.name) === "home" || p.id === "home");
  // A sub-page's top banner should look like a sub-page banner, not the big home one.
  const order = type === "Hero" && kind !== "home" ? [...same, ...tpl.pages.filter((p) => !home.includes(p))] : [...same, ...home, ...tpl.pages];
  for (const p of order) {
    const b = blocksOf(p).find((x) => x.type === type);
    if (b) return b.props;
  }
  return undefined;
}

const SUB_HERO = { variant: "minimal", primaryCta: "", secondaryCta: "" };

/** What the client picked on step 1: one landing page or several pages, and the sections they ticked on each page. */
export type Structure = { landing: boolean; kinds: PageKind[]; sections: Partial<Record<PageKind, string[]>> };

/** Builds the client's pages in the template's style, each with the sections they ticked. */
export function buildSite(st: Structure, tpl?: SiteTemplate): SitePage[] {
  const chosen = structurePages.filter((p) => p.key === "home" || (!st.landing && st.kinds.includes(p.key)));
  const pages: SitePage[] = chosen.map((def) => {
    const id = def.key === "home" ? "home" : def.key;
    const keep = new Set([...fixedSections(def.key), ...(st.sections[def.key] ?? [])]);
    // A sub-page banner carries the page's own name, never the template's home headline.
    const specs: Spec[] = sectionChoices.filter((c) => keep.has(c.type)).map((c) => (c.type === "Hero" && def.key !== "home" ? { type: c.type, props: { heading: def.label } } : { type: c.type }));
    const content = specs.map((s, i) => {
      const src = sourceProps(tpl, s.type, def.key);
      const base = config.components[s.type].defaultProps as Record<string, unknown>;
      // A banner borrowed from another kind of page keeps its look but not its words.
      const sameKind = !!tpl?.pages.some((p) => kindOfName(p.name) === def.key && blocksOf(p).some((b) => b.type === s.type));
      const subHero = s.type === "Hero" && def.key !== "home" ? { ...SUB_HERO, ...(sameKind ? {} : { subheading: base.subheading }) } : {};
      const own: Record<string, unknown> = s.props ?? {};
      const props: Record<string, unknown> = { ...base, ...(src ?? {}), ...subHero, ...own };
      return { type: s.type, props: { ...props, id: `${id}-${s.type}-${i + 1}` } };
    });
    return { id, name: pageName(def.key), data: { root: { props: {} }, content } as Data };
  });
  return withMenus(pages);
}

/** Menu links: the page names on a site with pages, or the sections further down on a one-page site. */
export function menuLinks(pages: SitePage[]): string {
  if (pages.length > 1) return pages.map((p) => p.name).join("\n");
  return [...new Set(blocksOf(pages[0] ?? ({ data: { content: [] } } as unknown as SitePage)).map((b) => anchorName[b.type]).filter(Boolean))].join("\n");
}

/** Every navigation bar lists the site's menu; every footer lists the pages. */
export function withMenus(pages: SitePage[]): SitePage[] {
  const links = menuLinks(pages);
  return pages.map((p) => ({
    ...p,
    data: {
      ...p.data,
      content: blocksOf(p).map((b) =>
        b.type === "Navbar" ? { ...b, props: { ...b.props, links } } : b.type === "Footer" && pages.length > 1 ? { ...b, props: { ...b.props, columns: pages.map((x) => x.name).join("\n") } } : b,
      ),
    } as Data,
  }));
}

/** The client's structure in the template's style, as a template the store can apply. Animation starts off. */
export function styledTemplate(tpl: SiteTemplate, st: Structure): SiteTemplate {
  const suggested = tpl.brief.motion && tpl.brief.motion !== "none" ? tpl.brief.motion : tpl.brief.suggestedMotion;
  const brief: Brief = {
    ...tpl.brief,
    ...structureFields(st),
    packageChosen: false,
    motion: "none",
    suggestedMotion: suggested,
  };
  return { ...tpl, brief, pages: buildSite(st, tpl) };
}

/** The brief fields that hold a structure. */
// Each mode keeps its own picks, so switching between a landing page and pages loses nothing.
export const structureFields = (st: Structure): Partial<Brief> =>
  st.landing ? { siteKind: "landing", landingSections: st.sections.home ?? [] } : { siteKind: "basic", sitePages: st.kinds, pageSections: st.sections };

/** The client's structure, read from the brief. */
export function structureOf(brief: Pick<Brief, "siteKind" | "sitePages" | "landingSections" | "pageSections">): Structure {
  const landing = brief.siteKind !== "basic";
  const kinds = landing ? [] : (brief.sitePages ?? []).filter((k): k is PageKind => structurePages.some((p) => p.key === k && k !== "home"));
  const known = (list: string[] | undefined) => (list ?? []).filter((t) => sectionChoices.some((c) => c.type === t));
  const sections: Structure["sections"] = landing ? { home: known(brief.landingSections) } : Object.fromEntries(Object.entries(brief.pageSections ?? {}).map(([k, v]) => [k, known(v)]));
  return { landing, kinds, sections };
}

/**
 * Keeps menus in step when pages are added, removed or renamed. Going between one page and several
 * rewrites the menu (section links become page links, or back); otherwise only the changed names move,
 * so links the client typed themselves stay.
 */
export function syncMenus(before: SitePage[], after: SitePage[]): SitePage[] {
  if ((before.length > 1) !== (after.length > 1)) return withMenus(after);
  if (after.length <= 1) return after;
  const was = new Map(before.map((p) => [p.id, p.name]));
  const now = new Map(after.map((p) => [p.id, p.name]));
  const fix = (raw: unknown) => {
    let lines = String(raw ?? "").split("\n").filter(Boolean);
    for (const [id, name] of was) {
      const next = now.get(id);
      if (next === undefined) lines = lines.filter((l) => l !== name);
      else if (next !== name) lines = lines.map((l) => (l === name ? next : l));
    }
    for (const [id, name] of now) if (!was.has(id) && !lines.includes(name)) lines.push(name);
    return lines.join("\n");
  };
  // A new page takes the site's menu from an existing page, not the default one it was made with.
  const ref = after.find((p) => was.has(p.id));
  const refOf = (type: string, key: string) => blocksOf(ref ?? after[0]).find((b) => b.type === type)?.props[key];
  return after.map((p) => {
    const fresh = !was.has(p.id) && !!ref;
    const links = (b: Block) => fix(fresh ? (refOf("Navbar", "links") ?? b.props.links) : b.props.links);
    const columns = (b: Block) => fix(fresh ? (refOf("Footer", "columns") ?? b.props.columns) : b.props.columns);
    return {
      ...p,
      data: {
        ...p.data,
        content: blocksOf(p).map((b) => (b.type === "Navbar" ? { ...b, props: { ...b.props, links: links(b) } } : b.type === "Footer" ? { ...b, props: { ...b.props, columns: columns(b) } } : b)),
      } as Data,
    };
  });
}

/** Which picked page a built page stands for: Home by its id, the others by their name. */
export const kindOfPage = (p: SitePage): PageKind | null => (p.id === "home" ? "home" : kindOfName(p.name));
const isChoice = (t: string) => sectionChoices.some((c) => c.type === t);

/**
 * Brings the client's pages in line with the structure they picked, keeping everything they already
 * wrote: sections they keep stay where they are, new ones go to their usual place, unticked ones go.
 * Pages the client added themselves in Customize, and their own free-form blocks, are left alone.
 */
export function syncSite(st: Structure, current: SitePage[]): SitePage[] {
  const built = buildSite(st);
  const order = sectionChoices.map((c) => c.type as string);
  const pages = built.map((bp) => {
    const kind = (bp.id === "home" ? "home" : bp.id) as PageKind;
    const cur = current.find((c) => kindOfPage(c) === kind);
    if (!cur) return bp;
    const want = blocksOf(bp);
    const wanted = new Set(want.map((b) => b.type));
    const content = blocksOf(cur).filter((b) => !isChoice(b.type) || wanted.has(b.type));
    for (const b of want) {
      if (content.some((x) => x.type === b.type)) continue;
      // Before the next section that normally follows it, or before the footer.
      const later = order.slice(order.indexOf(b.type) + 1);
      let at = content.findIndex((x) => later.includes(x.type));
      if (at < 0) at = content.length;
      content.splice(at, 0, b);
    }
    return { ...cur, data: { ...cur.data, content } as Data };
  });
  const own = current.filter((c) => !kindOfPage(c));
  return withMenus([...pages, ...own]);
}

/** The structure the pages show now, so sections added or removed in Customize show up on step 1. */
export function structureFromPages(pages: SitePage[], brief: Pick<Brief, "siteKind" | "sitePages" | "landingSections" | "pageSections">): Structure {
  const st = structureOf(brief);
  if (!pages.length) return st;
  const sections: Structure["sections"] = { ...st.sections };
  const kinds: PageKind[] = [];
  for (const p of pages) {
    const kind = kindOfPage(p);
    if (!kind) continue;
    if (kind !== "home") kinds.push(kind);
    const fixed = fixedSections(kind);
    sections[kind] = [...new Set(blocksOf(p).map((b) => b.type))].filter((t) => isChoice(t) && !fixed.includes(t));
  }
  return { landing: st.landing, kinds: st.landing ? [] : structurePages.map((p) => p.key).filter((k) => kinds.includes(k)), sections };
}
