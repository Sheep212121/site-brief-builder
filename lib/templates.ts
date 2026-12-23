"use client";

import type { Data } from "@puckeditor/core";
import { defaultBrief, type Brief } from "./brief";
import { config } from "./puck-config";
import type { SitePage } from "./store";
import type { El } from "@/components/sections/elements";

export type TemplateCategory = "hospitality" | "business" | "tech" | "agency" | "retail" | "portfolio";

export type SiteTemplate = {
  id: string;
  name: string;
  category: TemplateCategory | "mine";
  summary: string;
  brief: Brief;
  pages: SitePage[];
  custom?: boolean;
};

export const templateCategories: { value: "all" | TemplateCategory | "mine"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "hospitality", label: "Café & Food" },
  { value: "business", label: "Services & Clinic" },
  { value: "tech", label: "Tech & SaaS" },
  { value: "agency", label: "Agency & Studio" },
  { value: "retail", label: "Shop & Brand" },
  { value: "portfolio", label: "Portfolio" },
  { value: "mine", label: "My templates" },
];

type BlockSpec = { type: keyof typeof config.components; props?: Record<string, unknown> };

const uid = () => Math.random().toString(36).slice(2, 10);

function sec(type: keyof typeof config.components, props: Record<string, unknown> = {}, id?: string) {
  return {
    type,
    props: {
      ...(config.components[type].defaultProps as object),
      ...props,
      id: id ?? `${type}-${uid()}`,
    },
  };
}

function pg(id: string, name: string, blocks: BlockSpec[]): SitePage {
  return {
    id,
    name,
    data: {
      root: { props: {} },
      content: blocks.map((b, i) => sec(b.type, b.props, `${id}-${b.type}-${i + 1}`)),
    } as Data,
  };
}

function briefWith(patch: Partial<Brief>): Brief {
  return { ...defaultBrief, ...patch };
}

export const starterTemplates: SiteTemplate[] = [
  {
    id: "cafe-roastery",
    name: "Artisan Café & Roastery",
    category: "hospitality",
    summary: "Warm editorial serif look, centred menu, photo-right hero, sideways gallery, single quote and map.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["about", "contact"],
      siteName: "Kopi & Crumb",
      businessType: "restaurant",
      description: "Small-batch neighbourhood coffee roastery and all-day sourdough bakery in Bangsar.",
      audience: "Coffee lovers, remote workers, and weekend brunch regulars",
      goal: "bookings",
      mood: "elegant",
      palette: "forest",
      fonts: "editorial",
      visualStyle: "editorial",
      radius: "round",
      spacing: "comfortable",
      motion: "rise",
      hover: "lift",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "centered", links: "Home\nAbout\nMenu\nContact", ctaLabel: "Book a table" } },
        {
          type: "Hero",
          props: {
            variant: "split-right",
            heading: "Roasted ==fresh== every morning",
            subheading: "Single-origin pour-overs, warm sourdough loaves, and a quiet corner to stay awhile.",
            primaryCta: "Book a table",
            secondaryCta: "See the menu",
          },
        },
        {
          type: "Features",
          props: {
            variant: "grid-3",
            heading: "Morning rituals",
            items: [
              { title: "House-roasted beans", text: "Light and medium roasts brewed to order from ethical micro-lots." },
              { title: "Naturally leavened bread", text: "36-hour fermented country loaves and flaky pastries baked at dawn." },
              { title: "All-day brunch", text: "Seasonal plates using local farm eggs, cultured butter, and roasted herbs." },
            ],
          },
        },
        { type: "Gallery", props: { variant: "sideways", heading: "Inside the roastery", subheading: "Fresh from the bar and oven.", count: 6 } },
        {
          type: "Testimonials",
          props: {
            variant: "single",
            titleAlign: "center",
            items: [{ quote: "The best flat white and warm cardamom bun in town. I come here every Saturday morning.", name: "Nadia Aziz", role: "Regular guest" }],
          },
        },
        { type: "Contact", props: { variant: "details-map", heading: "Visit us", address: "18 Jalan Telawi 3\n59100 Kuala Lumpur", hours: "Daily, 7:30am to 6pm" } },
        { type: "Footer", props: { columns: "Home\nAbout\nContact\nInstagram\nWhatsApp" } },
      ]),
      pg("about", "About", [
        { type: "Navbar", props: { links: "Home\nAbout\nMenu\nContact", ctaLabel: "Book a table" } },
        { type: "Hero", props: { variant: "minimal", heading: "Our story", subheading: "Started around one cast-iron roaster in 2019.", primaryCta: "", secondaryCta: "" } },
        { type: "ImageText", props: { variant: "image-left", heading: "Slow craft, simple ingredients", ctaLabel: "Meet the team" } },
        { type: "Footer", props: { columns: "Home\nAbout\nContact\nInstagram\nWhatsApp" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { links: "Home\nAbout\nMenu\nContact", ctaLabel: "Book a table" } },
        { type: "Contact", props: { heading: "Reserve or ask a question" } },
        { type: "Footer", props: { columns: "Home\nAbout\nContact\nInstagram\nWhatsApp" } },
      ]),
    ],
  },
  {
    id: "wellness-clinic",
    name: "Dental & Wellness Clinic",
    category: "business",
    summary: "Soft, rounded clinic site with pill buttons, centred hero, count-up trust numbers, team and FAQ.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["services", "about", "contact"],
      siteName: "Harbour Dental Care",
      businessType: "health",
      description: "Gentle family dentistry, preventive check-ups, and clear aligner care in a calm setting.",
      audience: "Families and working adults looking for gentle, transparent dental care",
      goal: "bookings",
      mood: "friendly",
      palette: "ocean",
      fonts: "manrope",
      visualStyle: "spotlight",
      radius: "round",
      buttonShape: "pill",
      spacing: "comfortable",
      motion: "fade",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "logo-left", links: "Home\nServices\nAbout\nContact", ctaLabel: "Book appointment" } },
        {
          type: "Hero",
          props: {
            variant: "centered",
            titleAlign: "center",
            heading: "Gentle dental care you can __actually relax__ in",
            subheading: "Honest treatment plans, transparent pricing, and unhurried appointments for the whole family.",
            primaryCta: "Book a visit",
            secondaryCta: "Our treatments",
          },
        },
        {
          type: "Stats",
          props: {
            countUp: "on",
            items: [
              { value: "12 yrs", label: "Serving local families" },
              { value: "4,800+", label: "Happy patients" },
              { value: "4.9", label: "Google rating" },
              { value: "6", label: "Care specialists" },
            ],
          },
        },
        {
          type: "Features",
          props: {
            variant: "pinned",
            heading: "Treatments tailored to you",
            subheading: "We explain every option clearly before we begin.",
            items: [
              { title: "Routine check-ups & hygiene", text: "Thorough cleaning, digital X-rays, and gentle preventive advice." },
              { title: "Clear aligners", text: "Discreet orthodontic straightening planned with 3D digital scans." },
              { title: "Restorative care", text: "Tooth-coloured fillings, crowns, and gentle root canal treatment." },
              { title: "Children's dentistry", text: "Friendly first visits designed to build lifelong confidence." },
            ],
          },
        },
        { type: "Team", props: { heading: "Meet your clinicians" } },
        { type: "Faq", props: { variant: "side", heading: "Patient questions" } },
        { type: "Footer", props: { columns: "Home\nServices\nAbout\nContact\nPrivacy" } },
      ]),
      pg("services", "Services", [
        { type: "Navbar", props: { links: "Home\nServices\nAbout\nContact", ctaLabel: "Book appointment" } },
        { type: "Features", props: { variant: "list", heading: "All treatments" } },
        { type: "Pricing", props: { heading: "Transparent guide prices", ctaLabel: "Book visit" } },
        { type: "Footer", props: { columns: "Home\nServices\nAbout\nContact\nPrivacy" } },
      ]),
      pg("about", "About", [
        { type: "Navbar", props: { links: "Home\nServices\nAbout\nContact", ctaLabel: "Book appointment" } },
        { type: "ImageText", props: { heading: "A calmer kind of clinic" } },
        { type: "Team", props: { heading: "Our team" } },
        { type: "Footer", props: { columns: "Home\nServices\nAbout\nContact\nPrivacy" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { links: "Home\nServices\nAbout\nContact", ctaLabel: "Book appointment" } },
        { type: "Contact", props: { heading: "Book your visit" } },
        { type: "Footer", props: { columns: "Home\nServices\nAbout\nContact\nPrivacy" } },
      ]),
    ],
  },
  {
    id: "saas-launch",
    name: "SaaS & App Launch",
    category: "tech",
    summary: "High-contrast dark product landing page with floating pill bar, moving logo strip, bento features, and pricing.",
    brief: briefWith({
      siteKind: "landing",
      siteName: "Pulseboard",
      businessType: "tech",
      description: "Real-time team dashboard that turns customer support tickets into clear product insights.",
      audience: "Product teams and SaaS founders",
      goal: "signups",
      mood: "bold",
      palette: "night",
      fonts: "grotesk",
      visualStyle: "contrast",
      radius: "round",
      spacing: "comfortable",
      motion: "zoom",
      hover: "lift",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "pill", links: "Features\nPricing\nFAQ", ctaLabel: "Start free" } },
        {
          type: "Hero",
          props: {
            variant: "spotlight",
            titleAlign: "center",
            heading: "Turn customer feedback into ==clear roadmap== bets",
            subheading: "Connect Intercom, Zendesk, and Slack in two minutes. Spot rising bugs and feature requests automatically.",
            primaryCta: "Start 14-day free trial",
            secondaryCta: "Watch 2-min demo",
          },
        },
        { type: "Logos", props: { variant: "marquee", heading: "Trusted by fast-moving product teams", names: "Northstar\nKinetix\nVerve Labs\nLinearly\nCinder Cloud\nFieldwork" } },
        { type: "Features", props: { variant: "bento", heading: "Built for product clarity" } },
        { type: "Pricing", props: { titleAlign: "center", heading: "Simple team pricing", ctaLabel: "Start free trial" } },
        { type: "Cta", props: { variant: "boxed", heading: "Ship what users actually ask for", primaryCta: "Create free workspace", secondaryCta: "" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "creative-studio",
    name: "Creative Studio & Agency",
    category: "agency",
    summary: "Bold black-and-tan studio site with typography hero, featured portfolio, case study, and client marquee.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["gallery", "about", "contact"],
      siteName: "Atelier Noor",
      businessType: "agency",
      description: "Brand identity, packaging, and web design studio helping independent founders stand out.",
      audience: "Consumer brands, hospitality groups, and design-led startups",
      goal: "showcase",
      mood: "bold",
      palette: "black-tan",
      fonts: "bricolage",
      visualStyle: "bold",
      radius: "soft",
      spacing: "airy",
      motion: "rise",
      hover: "lift",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "links-left", links: "Home\nWork\nAbout\nContact", ctaLabel: "Start a project" } },
        {
          type: "Hero",
          props: {
            variant: "minimal",
            heading: "Brand systems and websites with __staying power__",
            subheading: "We partner with ambitious founders from first sketch to launch.",
            primaryCta: "See selected work",
            secondaryCta: "Book a discovery call",
          },
        },
        { type: "Portfolio", props: { variant: "featured", heading: "Selected work" } },
        { type: "Logos", props: { variant: "marquee", heading: "Clients and collaborators", names: "Onda Coffee\nSuri Skincare\nForm Studio\nBumi Goods\nKanso Hotel" } },
        { type: "CaseStudy", props: { heading: "Case study: SURI Botanicals", client: "SURI Botanicals", resultValue: "+64%", resultLabel: "online store conversion after rebrand" } },
        { type: "Footer", props: { variant: "big", columns: "Home\nWork\nAbout\nContact\nBehance\nInstagram" } },
      ]),
      pg("work", "Work", [
        { type: "Navbar", props: { links: "Home\nWork\nAbout\nContact", ctaLabel: "Start a project" } },
        { type: "Portfolio", props: { variant: "grid", heading: "All projects" } },
        { type: "Footer", props: { columns: "Home\nWork\nAbout\nContact" } },
      ]),
      pg("about", "About", [
        { type: "Navbar", props: { links: "Home\nWork\nAbout\nContact", ctaLabel: "Start a project" } },
        { type: "Values", props: { variant: "numbered", heading: "How we think" } },
        { type: "Process", props: { heading: "Our 4-week sprint" } },
        { type: "Footer", props: { columns: "Home\nWork\nAbout\nContact" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { links: "Home\nWork\nAbout\nContact", ctaLabel: "Start a project" } },
        { type: "Contact", props: { heading: "Tell us about your brand" } },
        { type: "Footer", props: { columns: "Home\nWork\nAbout\nContact" } },
      ]),
    ],
  },
  {
    id: "boutique-shop",
    name: "Boutique Online Store",
    category: "retail",
    summary: "Soft rose lifestyle store with split navigation, full-photo hero, featured products, masonry gallery and reviews.",
    brief: briefWith({
      siteKind: "landing",
      siteName: "Sera Linen",
      businessType: "retail",
      description: "Breathable stonewashed linen bedding and homewear crafted for tropical climates.",
      audience: "Homeowners and gift shoppers who value natural fabrics",
      goal: "sales",
      mood: "elegant",
      palette: "rose",
      fonts: "magazine",
      visualStyle: "minimal",
      radius: "round",
      spacing: "comfortable",
      motion: "fade",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "split", links: "Shop\nGallery\nReviews\nFAQ", ctaLabel: "Shop now" } },
        {
          type: "Hero",
          props: {
            variant: "fullbleed",
            heading: "Cool, airy ==linen== made for warm nights",
            subheading: "Pre-washed European flax woven in small batches. Gets softer with every wash.",
            primaryCta: "Shop bedding",
            secondaryCta: "Order fabric swatches",
          },
        },
        { type: "Products", props: { variant: "featured", heading: "Customer favourites", ctaLabel: "Add to bag" } },
        { type: "Gallery", props: { variant: "masonry", heading: "In real homes", count: 6 } },
        { type: "Testimonials", props: { heading: "Loved by sleepers" } },
        { type: "Faq", props: { heading: "Shipping & care" } },
        { type: "Footer", props: { variant: "columns" } },
      ]),
    ],
  },
  {
    id: "local-contractor",
    name: "Home & Trade Services",
    category: "business",
    summary: "Practical service business layout with info bar, count-up proof, 4-step process, and branch locations.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["services", "contact"],
      siteName: "Prima Solar & Cooling",
      businessType: "services",
      description: "Residential solar panel installation, battery backup, and inverter servicing across Klang Valley.",
      audience: "Homeowners looking to lower electricity bills reliably",
      goal: "leads",
      mood: "corporate",
      palette: "terracotta-slate",
      fonts: "archivo",
      visualStyle: "corporate",
      radius: "soft",
      border: "thin",
      spacing: "comfortable",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "topbar", topText: "Free roof assessment · Call +60 3-5555 0192", links: "Home\nServices\nContact", ctaLabel: "Get free quote" } },
        {
          type: "Hero",
          props: {
            variant: "split-left",
            heading: "Cut your monthly power bill by ==up to 70%==",
            subheading: "Clean installation in two days, 25-year panel warranty, and full NEM paperwork handled for you.",
            primaryCta: "Request free quote",
            secondaryCta: "See how it works",
          },
        },
        {
          type: "Stats",
          props: {
            countUp: "on",
            variant: "cards",
            items: [
              { value: "950+", label: "Roofs installed" },
              { value: "2 days", label: "Typical install time" },
              { value: "25 yrs", label: "Panel warranty" },
              { value: "100%", label: "NEM approval rate" },
            ],
          },
        },
        { type: "Process", props: { variant: "split", heading: "From quote to switch-on" } },
        { type: "Locations", props: { heading: "Service hubs" } },
        { type: "Footer", props: { columns: "Home\nServices\nContact\nWarranty\nFAQ" } },
      ]),
      pg("services", "Services", [
        { type: "Navbar", props: { links: "Home\nServices\nContact", ctaLabel: "Get free quote" } },
        { type: "Features", props: { variant: "grid-2", heading: "What we install and service" } },
        { type: "Pricing", props: { heading: "Popular home packages", ctaLabel: "Get quote" } },
        { type: "Footer", props: { columns: "Home\nServices\nContact" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { links: "Home\nServices\nContact", ctaLabel: "Get free quote" } },
        { type: "Contact", props: { heading: "Book your free roof assessment" } },
        { type: "Footer", props: { columns: "Home\nServices\nContact" } },
      ]),
    ],
  },
  {
    id: "property-arch",
    name: "Architecture & Property",
    category: "agency",
    summary: "Refined serif architectural showcase with parallax hero, sideways gallery, milestones, and interactive map.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["gallery", "about", "contact"],
      siteName: "Senja Architects",
      businessType: "property",
      description: "Tropical residential architecture and boutique commercial spaces designed for natural light and airflow.",
      audience: "Private homeowners and boutique developers",
      goal: "showcase",
      mood: "elegant",
      palette: "olive-brick",
      fonts: "classic",
      visualStyle: "editorial",
      radius: "sharp",
      buttonShape: "square",
      spacing: "airy",
      motion: "fade",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { links: "Home\nProjects\nPractice\nContact", ctaLabel: "Enquire" } },
        {
          type: "Hero",
          props: {
            variant: "fullbleed",
            parallax: "on",
            heading: "Spaces shaped by __shade, timber and light__",
            subheading: "Residential homes and cultural spaces built for the Malaysian climate.",
            primaryCta: "View projects",
            secondaryCta: "Our practice",
          },
        },
        { type: "Gallery", props: { variant: "sideways", heading: "Recent residences", count: 6 } },
        { type: "Milestones", props: { variant: "row", heading: "Practice milestones" } },
        { type: "Footer", props: { columns: "Home\nProjects\nPractice\nContact" } },
      ]),
      pg("projects", "Projects", [
        { type: "Navbar", props: { links: "Home\nProjects\nPractice\nContact", ctaLabel: "Enquire" } },
        { type: "Portfolio", props: { heading: "Built work" } },
        { type: "Footer", props: { columns: "Home\nProjects\nPractice\nContact" } },
      ]),
      pg("about", "Practice", [
        { type: "Navbar", props: { links: "Home\nProjects\nPractice\nContact", ctaLabel: "Enquire" } },
        { type: "ImageText", props: { heading: "Passive cooling first" } },
        { type: "Team", props: { heading: "Principals" } },
        { type: "Footer", props: { columns: "Home\nProjects\nPractice\nContact" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { links: "Home\nProjects\nPractice\nContact", ctaLabel: "Enquire" } },
        { type: "Locations", props: { variant: "map", heading: "Our studios" } },
        { type: "Footer", props: { columns: "Home\nProjects\nPractice\nContact" } },
      ]),
    ],
  },
  {
    id: "personal-portfolio",
    name: "Consultant & Portfolio",
    category: "portfolio",
    summary: "Crisp one-page personal site with centred menu and hero, 2-column intro, selected work and writing list.",
    brief: briefWith({
      siteKind: "landing",
      siteName: "Daniel Lim",
      businessType: "portfolio",
      description: "Independent product strategist and fractional design lead helping B2B startups sharpen onboarding.",
      audience: "Seed to Series B founders and product leads",
      goal: "leads",
      mood: "minimal",
      palette: "mono-cobalt",
      fonts: "geist",
      visualStyle: "minimal",
      radius: "soft",
      spacing: "comfortable",
      motion: "fade",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "centered", links: "Services\nWork\nWriting\nContact", ctaLabel: "Book 20-min chat" } },
        {
          type: "Hero",
          props: {
            variant: "centered",
            titleAlign: "center",
            heading: "I help software teams fix ==first-week onboarding==",
            subheading: "Twelve years designing B2B products. Available for 4-week product audits and hands-on redesigns.",
            primaryCta: "Book a 20-min chat",
            secondaryCta: "Read case studies",
          },
        },
        {
          type: "Elements",
          props: {
            variant: "cols-2",
            items: [
              { id: "el-p1", kind: "heading", text: "How we can work together", style: "medium" },
              { id: "el-p2", kind: "text", text: "Whether you need a focused onboarding tear-down before your next fundraise or a partner to ship a cleaner core flow, engagements stay small, fast, and practical." },
            ] as El[],
          },
        },
        { type: "Portfolio", props: { heading: "Recent client work" } },
        { type: "Insights", props: { variant: "list", heading: "Notes & writing" } },
        { type: "Contact", props: { variant: "form-only", heading: "Say hello" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "fitness-gym",
    name: "Gym & Fitness Studio",
    category: "business",
    summary: "Dark, loud poster look with lime accents, tall headings, count-up stats, bento classes and membership plans.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["services", "contact"],
      siteName: "Ironhouse KL",
      businessType: "services",
      description: "Strength and conditioning gym with small-group classes and personal coaching in Petaling Jaya.",
      audience: "Working adults who want coached, structured training",
      goal: "signups",
      mood: "bold",
      palette: "obsidian-neon",
      fonts: "oswald",
      visualStyle: "bold",
      radius: "sharp",
      buttonShape: "square",
      border: "thick",
      spacing: "compact",
      motion: "pop",
      hover: "lift",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "pill", links: "Classes\nPlans\nCoaches\nContact", ctaLabel: "Free trial" } },
        {
          type: "Hero",
          props: {
            variant: "fullbleed",
            heading: "Train hard. ==Train smart.==",
            subheading: "Coached strength classes, six days a week. Your first session is on us.",
            primaryCta: "Book a free trial",
            secondaryCta: "See the timetable",
          },
        },
        {
          type: "Stats",
          props: {
            countUp: "on",
            variant: "row",
            items: [
              { value: "40+", label: "Classes a week" },
              { value: "12", label: "Certified coaches" },
              { value: "1,500+", label: "Members" },
              { value: "6am", label: "Earliest class" },
            ],
          },
        },
        { type: "Features", props: { variant: "bento", heading: "Pick your training" } },
        { type: "Pricing", props: { variant: "cards", titleAlign: "center", heading: "Memberships", ctaLabel: "Join now" } },
        { type: "Testimonials", props: { variant: "carousel", heading: "Members talk" } },
        { type: "Cta", props: { variant: "band", heading: "Your first class is free", primaryCta: "Claim free trial", secondaryCta: "" } },
        { type: "Footer", props: { variant: "big", columns: "Classes\nPlans\nCoaches\nContact\nInstagram\nTikTok" } },
      ]),
      pg("services", "Classes", [
        { type: "Navbar", props: { variant: "pill", links: "Classes\nPlans\nCoaches\nContact", ctaLabel: "Free trial" } },
        { type: "Features", props: { variant: "grid-3", heading: "Every class we run" } },
        { type: "Team", props: { heading: "Your coaches" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { variant: "pill", links: "Classes\nPlans\nCoaches\nContact", ctaLabel: "Free trial" } },
        { type: "Contact", props: { variant: "details-map", heading: "Come train with us" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "beauty-spa",
    name: "Beauty Salon & Spa",
    category: "retail",
    summary: "Luxurious plum and silk look with a thin elegant serif, spotlight hero, price table and photo masonry.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["services", "contact"],
      siteName: "Lumière Spa",
      businessType: "health",
      description: "Facials, massage and bridal beauty packages in a quiet day spa in Mont Kiara.",
      audience: "Women and brides-to-be looking for a calm, premium treat",
      goal: "bookings",
      mood: "elegant",
      palette: "plum-silk",
      fonts: "cormorant",
      visualStyle: "spotlight",
      radius: "extra",
      buttonShape: "pill",
      border: "none",
      spacing: "airy",
      motion: "blur",
      hover: "dim",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "centered", links: "Home\nTreatments\nBridal\nContact", ctaLabel: "Book now" } },
        {
          type: "Hero",
          props: {
            variant: "spotlight",
            titleAlign: "center",
            heading: "Slow down. You __deserve__ this.",
            subheading: "Facials, massage and bridal beauty by therapists with ten years of care behind them.",
            primaryCta: "Book a treatment",
            secondaryCta: "View price list",
          },
        },
        { type: "Features", props: { variant: "grid-2", heading: "Signature treatments" } },
        { type: "Gallery", props: { variant: "masonry", heading: "Inside the spa", count: 6 } },
        { type: "Pricing", props: { variant: "table", heading: "Price list", ctaLabel: "Book" } },
        { type: "Testimonials", props: { variant: "single", titleAlign: "center" } },
        { type: "Footer", props: { variant: "columns", columns: "Home\nTreatments\nBridal\nContact\nInstagram" } },
      ]),
      pg("services", "Treatments", [
        { type: "Navbar", props: { variant: "centered", links: "Home\nTreatments\nBridal\nContact", ctaLabel: "Book now" } },
        { type: "Features", props: { variant: "list", heading: "All treatments" } },
        { type: "Faq", props: { variant: "accordion", heading: "Before your visit" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { variant: "centered", links: "Home\nTreatments\nBridal\nContact", ctaLabel: "Book now" } },
        { type: "Contact", props: { variant: "details-form", heading: "Book your visit" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "tuition-centre",
    name: "Tuition & Learning Centre",
    category: "business",
    summary: "Bright, playful cobalt and citrus colours, rounded type, step-by-step process, teachers and two-column FAQ.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["about", "contact"],
      siteName: "BrightPath Learning",
      businessType: "education",
      description: "SPM and primary tuition in small classes, with weekly progress reports for parents.",
      audience: "Parents of primary and secondary school students",
      goal: "leads",
      mood: "playful",
      palette: "cobalt-citrus",
      fonts: "fredoka",
      visualStyle: "spotlight",
      radius: "extra",
      buttonShape: "pill",
      spacing: "comfortable",
      motion: "stagger",
      hover: "lift",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "topbar", topText: "New term starts in January · WhatsApp +60 11-2345 6789", links: "Home\nClasses\nTeachers\nContact", ctaLabel: "Book a trial class" } },
        {
          type: "Hero",
          props: {
            variant: "split-left",
            heading: "Small classes. ==Big grades.==",
            subheading: "Maths, Science and English for Standard 4 to Form 5, with a progress report every week.",
            primaryCta: "Book a free trial class",
            secondaryCta: "See subjects",
          },
        },
        { type: "Features", props: { variant: "grid-3", heading: "Subjects we teach" } },
        { type: "Process", props: { variant: "steps", heading: "How it works" } },
        { type: "Team", props: { variant: "grid", heading: "Meet the teachers" } },
        { type: "Faq", props: { variant: "two-column", heading: "Parents ask" } },
        { type: "Cta", props: { variant: "boxed", heading: "Try a class free this week", primaryCta: "Book a trial", secondaryCta: "" } },
        { type: "Footer", props: { variant: "columns", columns: "Home\nClasses\nTeachers\nContact\nFacebook" } },
      ]),
      pg("about", "About", [
        { type: "Navbar", props: { variant: "logo-left", links: "Home\nClasses\nTeachers\nContact", ctaLabel: "Book a trial class" } },
        { type: "ImageText", props: { variant: "image-right", heading: "Why parents choose us" } },
        { type: "Stats", props: { variant: "cards", countUp: "on" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { variant: "logo-left", links: "Home\nClasses\nTeachers\nContact", ctaLabel: "Book a trial class" } },
        { type: "Contact", props: { variant: "details-form", heading: "Ask about a class" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "event-venue",
    name: "Wedding & Event Venue",
    category: "hospitality",
    summary: "Champagne and noir luxury with a warm serif, full-photo parallax hero, sideways gallery and a timeline.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["gallery", "contact"],
      siteName: "The Glasshouse",
      businessType: "events",
      description: "Garden glasshouse venue for weddings, engagements and private dinners of up to 250 guests.",
      audience: "Couples and event planners",
      goal: "bookings",
      mood: "elegant",
      palette: "champagne-noir",
      fonts: "fraunces",
      visualStyle: "editorial",
      radius: "sharp",
      buttonShape: "square",
      spacing: "airy",
      motion: "wipe",
      hover: "none",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "split", links: "Venue\nGallery\nPackages\nContact", ctaLabel: "Arrange a viewing" } },
        {
          type: "Hero",
          props: {
            variant: "fullbleed",
            parallax: "on",
            heading: "Say yes under a __glass sky__",
            subheading: "A garden glasshouse for weddings and dinners of up to 250 guests, 20 minutes from KL.",
            primaryCta: "Arrange a viewing",
            secondaryCta: "See packages",
          },
        },
        { type: "ImageText", props: { variant: "image-left", heading: "One wedding a day, only yours" } },
        { type: "Gallery", props: { variant: "carousel", heading: "Real celebrations", count: 8 } },
        { type: "Milestones", props: { variant: "timeline", heading: "Your day, hour by hour" } },
        { type: "Testimonials", props: { variant: "cards", heading: "From our couples" } },
        { type: "Footer", props: { variant: "big", columns: "Venue\nGallery\nPackages\nContact\nInstagram" } },
      ]),
      pg("gallery", "Gallery", [
        { type: "Navbar", props: { variant: "split", links: "Venue\nGallery\nPackages\nContact", ctaLabel: "Arrange a viewing" } },
        { type: "Gallery", props: { variant: "masonry", heading: "Gallery", count: 12 } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { variant: "split", links: "Venue\nGallery\nPackages\nContact", ctaLabel: "Arrange a viewing" } },
        { type: "Contact", props: { variant: "details-map", heading: "Come and see it" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "law-firm",
    name: "Law & Accounting Firm",
    category: "business",
    summary: "Formal, structured Nordic blue with a bookish serif, photo-right hero, practice list, case study and partners.",
    brief: briefWith({
      siteKind: "basic",
      sitePages: ["services", "about", "contact"],
      siteName: "Tan & Ismail Advocates",
      businessType: "services",
      description: "Corporate, property and family law practice serving SMEs and families since 1998.",
      audience: "SME owners, property buyers and families",
      goal: "leads",
      mood: "corporate",
      palette: "nordic-ice",
      fonts: "merriweather",
      visualStyle: "corporate",
      radius: "soft",
      border: "thin",
      spacing: "comfortable",
      motion: "slide",
      hover: "dim",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "logo-left", links: "Practice areas\nPartners\nInsights\nContact", ctaLabel: "Book a consultation" } },
        {
          type: "Hero",
          props: {
            variant: "split-right",
            heading: "Clear legal advice for businesses and families",
            subheading: "Corporate, property and family law. A fixed-fee first consultation, in plain language.",
            primaryCta: "Book a consultation",
            secondaryCta: "Our practice areas",
          },
        },
        {
          type: "Stats",
          props: {
            variant: "row",
            items: [
              { value: "25 yrs", label: "In practice" },
              { value: "3,000+", label: "Matters handled" },
              { value: "8", label: "Partners" },
              { value: "3", label: "Languages" },
            ],
          },
        },
        { type: "Features", props: { variant: "list", heading: "Practice areas" } },
        { type: "CaseStudy", props: { variant: "stacked", heading: "Recent matter", client: "Regional F&B group", resultValue: "RM 4.2m", resultLabel: "dispute settled out of court in 5 months" } },
        { type: "Cta", props: { variant: "split", heading: "Talk to a partner this week", primaryCta: "Book a consultation", secondaryCta: "Call us" } },
        { type: "Footer", props: { variant: "columns", columns: "Practice areas\nPartners\nInsights\nContact\nPrivacy" } },
      ]),
      pg("services", "Practice areas", [
        { type: "Navbar", props: { variant: "logo-left", links: "Practice areas\nPartners\nInsights\nContact", ctaLabel: "Book a consultation" } },
        { type: "Features", props: { variant: "grid-2", heading: "How we can help" } },
        { type: "Faq", props: { variant: "side", heading: "Common questions" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
      pg("about", "Partners", [
        { type: "Navbar", props: { variant: "logo-left", links: "Practice areas\nPartners\nInsights\nContact", ctaLabel: "Book a consultation" } },
        { type: "Team", props: { variant: "list", heading: "Our partners" } },
        { type: "Insights", props: { variant: "cards", heading: "Insights" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
      pg("contact", "Contact", [
        { type: "Navbar", props: { variant: "logo-left", links: "Practice areas\nPartners\nInsights\nContact", ctaLabel: "Book a consultation" } },
        { type: "Contact", props: { variant: "details-form", heading: "Book a consultation" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
  {
    id: "homestay-travel",
    name: "Homestay & Travel",
    category: "hospitality",
    summary: "Fresh Pacific teal and sunshine, crisp rounded type, centred hero, photo grid, guest reviews and a map.",
    brief: briefWith({
      siteKind: "landing",
      siteName: "Rumah Pantai Cherating",
      businessType: "other",
      description: "Beachfront family homestay in Cherating with four rooms, a garden and surf lessons nearby.",
      audience: "Families and groups of friends on a beach holiday",
      goal: "bookings",
      mood: "friendly",
      palette: "pacific",
      fonts: "outfit",
      visualStyle: "minimal",
      radius: "round",
      buttonShape: "pill",
      spacing: "comfortable",
      motion: "drop",
      hover: "lift",
    }),
    pages: [
      pg("home", "Home", [
        { type: "Navbar", props: { variant: "links-left", links: "Rooms\nGallery\nReviews\nLocation", ctaLabel: "Check dates" } },
        {
          type: "Hero",
          props: {
            variant: "centered",
            titleAlign: "center",
            heading: "Wake up ==30 steps== from the sea",
            subheading: "A four-room beach house for families and friends, with a garden, BBQ and surf lessons down the road.",
            primaryCta: "Check dates on WhatsApp",
            secondaryCta: "See the rooms",
          },
        },
        { type: "Gallery", props: { variant: "grid", heading: "The house", count: 6 } },
        { type: "Features", props: { variant: "grid-3", heading: "What is included" } },
        { type: "Testimonials", props: { variant: "cards", heading: "Guest reviews" } },
        { type: "Locations", props: { variant: "map", heading: "Getting here" } },
        { type: "Faq", props: { variant: "accordion", heading: "Good to know" } },
        { type: "Footer", props: { variant: "simple" } },
      ]),
    ],
  },
];

/** Deep-clones a template with fresh section/element IDs, optionally preserving the client's name, logo & contact info. */
export function cloneTemplateForUse(tpl: SiteTemplate, currentBrief?: Brief, keepIdentity = false): { brief: Brief; pages: SitePage[] } {
  const brief: Brief = JSON.parse(JSON.stringify({ ...defaultBrief, ...tpl.brief }));
  if (keepIdentity && currentBrief) {
    if (currentBrief.siteName.trim()) brief.siteName = currentBrief.siteName;
    if (currentBrief.logo) {
      brief.logo = currentBrief.logo;
      brief.logoHeight = currentBrief.logoHeight;
    }
    if (currentBrief.audience.trim()) brief.audience = currentBrief.audience;
    if (currentBrief.contactName.trim()) brief.contactName = currentBrief.contactName;
    if (currentBrief.contactEmail.trim()) brief.contactEmail = currentBrief.contactEmail;
    if (currentBrief.contactPhone?.trim()) brief.contactPhone = currentBrief.contactPhone;
  } else {
    brief.logo = null;
  }

  const pages: SitePage[] = tpl.pages.map((p, idx) => {
    const content = ((p.data.content ?? []) as { type: string; props: Record<string, unknown> }[]).map((b) => {
      const nextProps = JSON.parse(JSON.stringify(b.props)) as Record<string, unknown>;
      nextProps.id = `${b.type}-${uid()}`;
      if (Array.isArray(nextProps.items)) {
        nextProps.items = (nextProps.items as Record<string, unknown>[]).map((it) =>
          it && typeof it === "object" && "kind" in it ? { ...it, id: `el-${uid()}` } : it,
        );
      }
      if (b.type === "Navbar" && brief.siteKind === "basic" && tpl.pages.length > 1) {
        // Keep template's links as provided
      }
      return { type: b.type, props: nextProps };
    });
    return {
      id: idx === 0 ? "home" : uid(),
      name: p.name,
      data: { root: { props: {} }, content } as Data,
    };
  });

  return { brief, pages };
}

/** Saves the current builder state as a reusable local template (stripping device-only file blobs). */
export function makeCustomTemplate(name: string, summary: string, brief: Brief, pages: SitePage[]): SiteTemplate {
  const cleanBrief: Brief = JSON.parse(JSON.stringify({ ...brief, logo: null }));
  const cleanPages: SitePage[] = pages.map((p, idx) => ({
    id: idx === 0 ? "home" : uid(),
    name: p.name,
    data: {
      root: { props: {} },
      content: ((p.data.content ?? []) as { type: string; props: Record<string, unknown> }[]).map((b) => {
        const props = JSON.parse(JSON.stringify(b.props)) as Record<string, unknown>;
        props.attachments = [];
        if (Array.isArray(props.items)) {
          props.items = (props.items as Record<string, unknown>[]).map((it) => {
            if (!it || typeof it !== "object" || !("fileId" in it)) return it;
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { fileId, ...rest } = it;
            return rest;
          });
        }
        return { type: b.type, props };
      }),
    } as Data,
  }));

  return {
    id: `tpl-${uid()}`,
    name: name.trim() || "My custom template",
    category: "mine",
    summary: summary.trim() || `${cleanPages.length} ${cleanPages.length === 1 ? "page" : "pages"} saved from your brief.`,
    brief: cleanBrief,
    pages: cleanPages,
    custom: true,
  };
}
