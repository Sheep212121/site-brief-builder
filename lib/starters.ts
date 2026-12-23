"use client";

import type { Data } from "@puckeditor/core";
import { config } from "./puck-config";

type Block = { type: keyof typeof config.components; props?: Record<string, unknown> };

const uid = () => Math.random().toString(36).slice(2, 10);

function build(blocks: Block[]): Data {
  return {
    root: { props: {} },
    content: blocks.map((b) => ({
      type: b.type,
      props: { ...(config.components[b.type].defaultProps as object), ...b.props, id: `${b.type}-${uid()}` },
    })),
  } as Data;
}

const homeByGoal: Record<string, Block[]> = {
  leads: [{ type: "Navbar" }, { type: "Hero" }, { type: "Logos" }, { type: "Features" }, { type: "ImageText" }, { type: "Testimonials" }, { type: "Cta" }, { type: "Footer" }],
  bookings: [{ type: "Navbar" }, { type: "Hero", props: { variant: "fullbleed" } }, { type: "Features", props: { variant: "list" } }, { type: "Gallery", props: { variant: "masonry" } }, { type: "Testimonials", props: { variant: "single", titleAlign: "center" } }, { type: "Contact", props: { variant: "details-map" } }, { type: "Footer" }],
  sales: [{ type: "Navbar", props: { variant: "split", ctaLabel: "Shop now" } }, { type: "Hero", props: { variant: "centered", titleAlign: "center" } }, { type: "Features", props: { variant: "bento" } }, { type: "Gallery", props: { variant: "carousel" } }, { type: "Testimonials" }, { type: "Faq" }, { type: "Footer", props: { variant: "big" } }],
  showcase: [{ type: "Navbar" }, { type: "Hero", props: { variant: "minimal" } }, { type: "Gallery", props: { variant: "masonry" } }, { type: "ImageText", props: { variant: "image-right" } }, { type: "Logos", props: { variant: "grid" } }, { type: "Cta", props: { variant: "split", titleAlign: "left" } }, { type: "Footer" }],
  inform: [{ type: "Navbar" }, { type: "Hero", props: { variant: "split-right" } }, { type: "Features", props: { variant: "grid-2" } }, { type: "Stats" }, { type: "Faq", props: { variant: "side" } }, { type: "Contact" }, { type: "Footer" }],
  signups: [{ type: "Navbar", props: { ctaLabel: "Sign up" } }, { type: "Hero", props: { primaryCta: "Sign up free" } }, { type: "Logos" }, { type: "Features", props: { variant: "bento" } }, { type: "Pricing" }, { type: "Faq" }, { type: "Cta", props: { variant: "boxed" } }, { type: "Footer" }],
};

const pageTemplates: Record<string, Block[]> = {
  about: [{ type: "Navbar" }, { type: "Hero", props: { variant: "minimal", heading: "About us", primaryCta: "", secondaryCta: "" } }, { type: "ImageText" }, { type: "Milestones" }, { type: "Values" }, { type: "Team" }, { type: "Cta" }, { type: "Footer" }],
  services: [{ type: "Navbar" }, { type: "Hero", props: { variant: "minimal", heading: "Services", primaryCta: "", secondaryCta: "" } }, { type: "Features", props: { variant: "list" } }, { type: "Process" }, { type: "Pricing" }, { type: "Faq" }, { type: "Cta", props: { variant: "boxed" } }, { type: "Footer" }],
  pricing: [{ type: "Navbar" }, { type: "Pricing", props: { titleAlign: "center" } }, { type: "Faq" }, { type: "Cta" }, { type: "Footer" }],
  gallery: [{ type: "Navbar" }, { type: "Hero", props: { variant: "minimal", heading: "Our work", primaryCta: "", secondaryCta: "" } }, { type: "Portfolio" }, { type: "CaseStudy" }, { type: "Testimonials" }, { type: "Footer" }],
  contact: [{ type: "Navbar" }, { type: "Contact", props: { heading: "Contact us" } }, { type: "Faq", props: { variant: "two-column" } }, { type: "Footer", props: { variant: "simple" } }],
};

export const pagePresets = [
  { key: "about", label: "About" },
  { key: "services", label: "Services" },
  { key: "pricing", label: "Pricing" },
  { key: "gallery", label: "Gallery / Portfolio" },
  { key: "contact", label: "Contact" },
  { key: "blank", label: "Blank page" },
];

/** Menu link names for a landing page: each points at a section further down the same page. */
export const anchorName: Partial<Record<string, string>> = {
  Features: "Services",
  ImageText: "About",
  Gallery: "Gallery",
  Testimonials: "Reviews",
  Pricing: "Pricing",
  Faq: "FAQ",
  Contact: "Contact",
  Stats: "Results",
  Team: "Team",
};

/**
 * The first pages, from the brief's first answer: one landing page whose menu jumps down the page,
 * or Home plus the chosen basic pages, with every navigation bar listing the pages.
 */
export function starterSite(brief: { siteKind: string; sitePages: string[]; goal: string; description: string }): { name: string; data: Data }[] {
  const home = starterPage("home", brief.goal, brief.description);
  const extra = brief.siteKind === "basic" ? pagePresets.filter((p) => p.key !== "blank" && brief.sitePages.includes(p.key)) : [];
  const pages = [{ name: "Home", data: home }, ...extra.map((p) => ({ name: p.label.split(" /")[0], data: starterPage(p.key, brief.goal) }))];
  const links =
    brief.siteKind === "basic" && extra.length
      ? extra.map((p) => p.label.split(" /")[0]).join("\n")
      : [...new Set(((home.content ?? []) as { type: string }[]).map((c) => anchorName[c.type]).filter(Boolean))].join("\n");
  if (links)
    for (const p of pages)
      for (const c of (p.data.content ?? []) as { type: string; props: Record<string, unknown> }[]) if (c.type === "Navbar") c.props.links = links;
  return pages;
}

/** Button label that matches the site's main goal, so the first preview already asks for the right thing. */
const ctaByGoal: Record<string, string> = {
  leads: "Get in touch",
  bookings: "Book now",
  sales: "Shop now",
  showcase: "See our work",
  inform: "Find out more",
  signups: "Sign up free",
};

export function starterPage(kind: string, goal: string, description = ""): Data {
  if (kind === "home") {
    // Seed the hero with the client's own words from the brief; the headline stays theirs to write.
    const blocks = (homeByGoal[goal] ?? homeByGoal.leads).map((b) =>
      b.type === "Hero"
        ? { ...b, props: { ...(description.trim() ? { subheading: description.trim() } : {}), primaryCta: ctaByGoal[goal] ?? "Get in touch", ...b.props } }
        : b.type === "Navbar" && !b.props?.ctaLabel && ctaByGoal[goal]
          ? { ...b, props: { ...b.props, ctaLabel: ctaByGoal[goal] } }
          : b,
    );
    return build(blocks);
  }
  if (kind === "blank") return build([{ type: "Navbar" }, { type: "Footer" }]);
  return build(pageTemplates[kind] ?? [{ type: "Navbar" }, { type: "Footer" }]);
}
