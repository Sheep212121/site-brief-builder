// What we suggest for each kind of business: the pages, the goal and three ready-made designs. Everything here is a
// starting point the client can change, so the later steps are never empty.

import type { Data } from "@puckeditor/core";
import { defaultBrief, type Brief, type VisualStyleId } from "./brief";
import { config } from "./puck-config";
import { useBuilder, type SitePage } from "./store";
import { landingSuggest, structureFields, structureOf, structurePages, type PageKind, type Structure } from "./structure";
import { starterTemplates } from "./templates";
import { industryPresets, projectBriefForStyle, projectPageForStyle, type BlockItem } from "./visual-styles";

export type Design = { id: VisualStyleId; label: string; text: string; palette: string };

const designText: Record<VisualStyleId, { label: string; text: string }> = {
  corporate: { label: "Clear", text: "Tidy columns and plain facts. Easy to trust." },
  minimal: { label: "Calm", text: "Lots of space, few colours, centred words." },
  bold: { label: "Bold", text: "A full-width photo and big, heavy type." },
  editorial: { label: "Refined", text: "Magazine-style headings and thin lines." },
  contrast: { label: "Strong colour", text: "Solid blocks of your main colour." },
  spotlight: { label: "Friendly", text: "Rounded shapes and framed photos." },
};

type Suggestion = {
  /** One long page, or a site with these pages. */
  landing?: boolean;
  kinds: PageKind[];
  onePage?: string[];
  goal: string;
  designs: [VisualStyleId, string][];
  /** Stand-in words for the preview only. They never go into the order. */
  headline: string;
  line: string;
};

const suggestions: Record<string, Suggestion> = {
  restaurant: { kinds: ["about", "products", "contact"], onePage: ["Products", "ImageText", "Gallery", "Testimonials", "Contact"], goal: "bookings", designs: [["spotlight", "terracotta"], ["editorial", "olive-grove"], ["bold", "golden-hour"]], headline: "Good food, made fresh every day", line: "Come in for lunch, stay for dessert, or book a table for the family." },
  retail: { kinds: ["about", "products", "faq", "contact"], onePage: ["Products", "ImageText", "Testimonials", "Faq", "Contact"], goal: "sales", designs: [["minimal", "black-sesame"], ["spotlight", "cherry-punch"], ["bold", "cobalt-pop"]], headline: "Things you will use every day", line: "Picked with care, priced fairly and sent to your door." },
  services: { kinds: ["about", "services", "contact"], goal: "leads", designs: [["corporate", "french-blue"], ["minimal", "forest"], ["contrast", "terracotta-slate"]], headline: "The job done properly, first time", line: "Tell us what you need and get a clear quote before any work starts." },
  agency: { kinds: ["about", "services", "portfolio", "contact"], onePage: ["Features", "Portfolio", "ImageText", "Testimonials", "Contact"], goal: "showcase", designs: [["bold", "black-sesame"], ["editorial", "swiss-paper"], ["contrast", "mono-cobalt"]], headline: "Work your customers remember", line: "Branding, websites and campaigns from one small team." },
  health: { kinds: ["about", "services", "faq", "contact"], onePage: ["Features", "Team", "Testimonials", "Faq", "Contact"], goal: "bookings", designs: [["spotlight", "pacific"], ["minimal", "mint-ink"], ["corporate", "ocean"]], headline: "Care that takes its time", line: "Friendly appointments, clear advice and no surprises on the bill." },
  education: { kinds: ["about", "services", "pricing", "contact"], onePage: ["Features", "ImageText", "Testimonials", "Pricing", "Contact"], goal: "leads", designs: [["corporate", "french-blue"], ["spotlight", "cobalt-pop"], ["minimal", "forest"]], headline: "Small classes, steady progress", line: "Patient teachers, regular feedback and a free first lesson." },
  property: { kinds: ["about", "portfolio", "contact"], onePage: ["Portfolio", "ImageText", "Stats", "Testimonials", "Contact"], goal: "leads", designs: [["editorial", "olive-grove"], ["bold", "champagne-noir"], ["corporate", "french-blue"]], headline: "Find a place that feels like home", line: "Homes and spaces in the right area, at a price that makes sense." },
  tech: { kinds: ["products", "pricing", "faq", "contact"], onePage: ["Features", "Process", "Stats", "Faq", "Contact"], goal: "signups", designs: [["minimal", "mono-cobalt"], ["contrast", "cobalt-citrus"], ["bold", "night"]], headline: "Less admin, more work done", line: "One simple tool for the jobs your team repeats every week." },
  events: { landing: true, kinds: ["about", "portfolio", "pricing", "contact"], onePage: ["Features", "Gallery", "Testimonials", "Faq", "Contact"], goal: "bookings", designs: [["bold", "wild-orchid"], ["editorial", "champagne-noir"], ["spotlight", "golden-hour"]], headline: "A venue for the days that matter", line: "Weddings, dinners and company events for 30 to 300 guests." },
  portfolio: { landing: true, kinds: ["about", "portfolio", "contact"], onePage: ["Portfolio", "ImageText", "Testimonials", "Contact"], goal: "showcase", designs: [["minimal", "black-sesame"], ["editorial", "swiss-paper"], ["contrast", "electric-coral"]], headline: "Selected work, made with care", line: "A few recent projects, and how to work with me." },
  nonprofit: { kinds: ["about", "mission", "contact"], onePage: ["ImageText", "Values", "Stats", "Gallery", "Contact"], goal: "inform", designs: [["spotlight", "forest"], ["corporate", "pacific"], ["minimal", "terracotta"]], headline: "Neighbours helping neighbours", line: "See what we do, join an event or lend a hand." },
  other: { kinds: ["about", "services", "contact"], goal: "leads", designs: [["corporate", "french-blue"], ["spotlight", "olive-grove"], ["bold", "black-sesame"]], headline: "What we do, and who we do it for", line: "One short line that gives visitors a reason to get in touch." },
};

const suggestionFor = (businessType: string) => suggestions[businessType] ?? suggestions.other;

export const suggestedGoal = (businessType: string) => suggestionFor(businessType).goal;
export const suggestedSections = (businessType: string) => suggestionFor(businessType).onePage ?? landingSuggest;

const pagesFor = (kinds: PageKind[]): Structure => ({
  landing: false,
  kinds: structurePages.map((p) => p.key).filter((k) => kinds.includes(k)),
  sections: Object.fromEntries(structurePages.filter((p) => p.key === "home" || kinds.includes(p.key)).map((p) => [p.key, p.suggest])),
});

/** The suggested set for a business, as one page or as several. */
export const suggestedStructure = (businessType: string, landing = !!suggestionFor(businessType).landing): Structure =>
  landing ? { landing: true, kinds: [], sections: { home: suggestedSections(businessType) } } : pagesFor(suggestionFor(businessType).kinds);

/** Both sets are filled in, so switching between one page and several never shows an empty list. */
export const suggestedFields = (businessType: string): Partial<Brief> => ({
  ...structureFields(suggestedStructure(businessType, true)),
  ...structureFields(suggestedStructure(businessType, false)),
  siteKind: suggestedStructure(businessType).landing ? "landing" : "basic",
});

/** The ticks of a structure, in an order that does not matter. */
const ticks = (st: Structure) =>
  JSON.stringify([st.landing, [...st.kinds].sort(), (["home", ...st.kinds] as PageKind[]).sort().map((k) => [k, [...(st.sections[k] ?? [])].sort()])]);

/** True while the client has not changed our suggested pages, so a new kind of business may bring its own. */
export function pagesUntouched(brief: Brief): boolean {
  const now = ticks(structureOf(brief));
  return now === ticks(structureOf(defaultBrief)) || (!!brief.chose?.business && now === ticks(suggestedStructure(brief.businessType)));
}

export const designsFor = (businessType: string): Design[] => suggestionFor(businessType).designs.map(([id, palette]) => ({ id, palette, ...designText[id] }));
export const designLabel = (id: VisualStyleId) => designText[id].label;

/** The brief in a design's fonts, shapes and colours. */
export const briefIn = (d: Design, brief: Brief): Brief => ({ ...projectBriefForStyle(brief, d.id), palette: d.palette, customAccent: "" });

/** The client's pages in a design. Only the look changes: sections, words and animation stay. */
export function pagesIn(id: VisualStyleId, pages: SitePage[], brief: Brief): SitePage[] {
  // Without the sample headline, which would otherwise be written into every page's banner.
  const plain = { ...brief, headline: "", description: "" };
  return pages.map((p) => {
    // Back to each section's own default layout first, so nothing is left over from the last design.
    const content = ((p.data.content ?? []) as BlockItem[]).map((b) => {
      const variant = (config.components[b.type as keyof typeof config.components]?.defaultProps as { variant?: unknown } | undefined)?.variant;
      return variant ? { ...b, props: { ...b.props, variant } } : b;
    });
    const next = projectPageForStyle({ ...p, data: { ...p.data, content } as Data }, id, plain);
    if (p.id === "home") return next;
    // Other pages keep the small page banner, not the big one from Home.
    return { ...next, data: { ...next.data, content: ((next.data.content ?? []) as BlockItem[]).map((b) => (b.type === "Hero" ? { ...b, props: { ...b.props, variant: "minimal" } } : b)) } as Data };
  });
}

/**
 * The sample company names and blurbs a new brief starts with. They show as empty fields, so nobody sends the sample
 * studio as their own company by mistake.
 */
const SAMPLE_TEXT = new Set([defaultBrief, ...industryPresets, ...starterTemplates.map((t) => t.brief)].flatMap((b) => [b.siteName, b.description, b.headline, "audience" in b ? b.audience : ""]).filter(Boolean));
export const ownText = (v?: string) => (v && !SAMPLE_TEXT.has(v) ? v : "");

/** The brief with only what the client gave us, so the sample studio's words never reach the person building the site. */
export const ownBrief = (brief: Brief): Brief => ({
  ...brief,
  siteName: ownText(brief.siteName),
  headline: ownText(brief.headline),
  description: ownText(brief.description),
  audience: ownText(brief.audience),
});

/** For previews: the client's own name, or a plain stand-in, never the sample studio's. */
export const previewBrief = (brief: Brief): Brief => ({ ...brief, siteName: ownText(brief.siteName) || "Your business" });

const heroDefaults = config.components.Hero.defaultProps as { heading?: string; subheading?: string; primaryCta?: string };
const goalButton: Record<string, string> = { leads: "Get a quote", bookings: "Book now", sales: "Shop now", showcase: "See our work", inform: "Find out more", signups: "Sign up" };

/** For previews: a banner nobody has written yet shows words that suit the business. */
export function previewPage(page: SitePage, brief: Brief): SitePage {
  if (page.id !== "home") return page;
  const s = suggestionFor(brief.businessType);
  const content = ((page.data.content ?? []) as BlockItem[]).map((b) => {
    if (b.type !== "Hero" || b.props.heading !== heroDefaults.heading) return b;
    const own = b.props.subheading !== heroDefaults.subheading;
    const button = b.props.primaryCta === heroDefaults.primaryCta ? { primaryCta: goalButton[brief.goal] ?? "Contact us" } : {};
    return { ...b, props: { ...b.props, heading: s.headline, ...button, ...(own ? {} : { subheading: s.line }) } };
  });
  return { ...page, data: { ...page.data, content } as Data };
}

/** The layout each section has in the chosen design, by section id: what it was before the client picked another. */
export function designLayouts(pages: SitePage[], brief: Brief): Record<string, string> {
  if (!brief.chose?.look) return {};
  return Object.fromEntries(
    pagesIn(brief.chose.look, pages, brief).flatMap((p) => ((p.data.content ?? []) as BlockItem[]).map((b) => [String(b.props.id), String(b.props.variant ?? "")])),
  );
}

/** Puts a design on the whole site. Layouts the client picked for single sections stay. `byClient`: they tapped it, rather than getting our suggestion. */
export function applyDesign(d: Design, byClient: boolean) {
  const { brief, pages, saveVersion } = useBuilder.getState();
  // A site styled before the ready-made designs existed: keep a copy of its look in History.
  if (pages.length && !brief.chose?.look) saveVersion("Before changing the design");
  const next = briefIn(d, brief);
  const before = designLayouts(pages, brief);
  const picked = new Map(
    pages.flatMap((p) => ((p.data.content ?? []) as BlockItem[]).filter((b) => before[String(b.props.id)] && before[String(b.props.id)] !== b.props.variant).map((b) => [b.props.id, b.props.variant] as const)),
  );
  useBuilder.setState({
    brief: { ...next, chose: { ...brief.chose, look: d.id, lookByClient: byClient } },
    pages: pagesIn(d.id, pages, next).map((p) => ({
      ...p,
      data: { ...p.data, content: ((p.data.content ?? []) as BlockItem[]).map((b) => (picked.has(b.props.id) ? { ...b, props: { ...b.props, variant: picked.get(b.props.id) } } : b)) } as Data,
    })),
  });
}
