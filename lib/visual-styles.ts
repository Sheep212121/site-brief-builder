import type { Data } from "@puckeditor/core";
import type { Brief, VisualStyleId } from "./brief";
import { config } from "./puck-config";
import type { Background } from "@/components/sections/shared";
import type { SitePage } from "./store";

export type VisualStyleSpec = {
  id: VisualStyleId;
  label: string;
  describe: string;
  mood: string;
  defaultFonts: string;
  radius: string;
  buttonShape: string;
  border: string;
  spacing: string;
  navbarVariant: string;
  heroVariant: string;
  heroTitleAlign: "left" | "center" | "right";
  heroBackground: Background;
  sectionVariants: Partial<Record<string, string>>;
  sectionBgPattern: Background[];
};

export const visualStyles: VisualStyleSpec[] = [
  {
    id: "corporate",
    label: "Corporate",
    describe: "Structured grids and clear service cards.",
    mood: "corporate",
    defaultFonts: "jakarta",
    radius: "soft",
    buttonShape: "match",
    border: "thin",
    spacing: "comfortable",
    navbarVariant: "logo-left",
    heroVariant: "split-left",
    heroTitleAlign: "left",
    heroBackground: "surface",
    sectionVariants: {
      Features: "grid-3",
      ImageText: "image-left",
      Process: "steps",
      Pricing: "cards",
      Faq: "accordion",
      Contact: "details-form",
      Footer: "columns",
    },
    sectionBgPattern: ["default", "surface", "default", "surface"],
  },
  {
    id: "minimal",
    label: "Minimal",
    describe: "Centred type, quiet rules and open space.",
    mood: "minimal",
    defaultFonts: "manrope",
    radius: "soft",
    buttonShape: "match",
    border: "none",
    spacing: "airy",
    navbarVariant: "centered",
    heroVariant: "centered",
    heroTitleAlign: "center",
    heroBackground: "default",
    sectionVariants: {
      Features: "list",
      ImageText: "stacked",
      Process: "steps",
      Pricing: "table",
      Faq: "accordion",
      Contact: "form-only",
      Footer: "simple",
    },
    sectionBgPattern: ["default", "default", "surface", "default"],
  },
  {
    id: "bold",
    label: "Bold",
    describe: "Full-bleed images and high-contrast panels.",
    mood: "bold",
    defaultFonts: "bricolage",
    radius: "soft",
    buttonShape: "square",
    border: "thick",
    spacing: "comfortable",
    navbarVariant: "links-left",
    heroVariant: "fullbleed",
    heroTitleAlign: "left",
    heroBackground: "inverse",
    sectionVariants: {
      Features: "bento",
      ImageText: "image-right",
      Process: "split",
      Pricing: "cards",
      Faq: "side",
      Contact: "details-form",
      Footer: "big",
    },
    sectionBgPattern: ["default", "inverse", "surface", "default"],
  },
  {
    id: "editorial",
    label: "Editorial",
    describe: "Magazine-style headings and asymmetric columns.",
    mood: "elegant",
    defaultFonts: "editorial",
    radius: "sharp",
    buttonShape: "square",
    border: "thin",
    spacing: "airy",
    navbarVariant: "split",
    heroVariant: "minimal",
    heroTitleAlign: "left",
    heroBackground: "default",
    sectionVariants: {
      Features: "pinned",
      ImageText: "image-left",
      Process: "split",
      Testimonials: "single",
      Faq: "two-column",
      Contact: "details-form",
      Footer: "columns",
    },
    sectionBgPattern: ["default", "surface", "default", "surface"],
  },
  {
    id: "contrast",
    label: "Contrast",
    describe: "Split layouts and solid brand-colour panels.",
    mood: "bold",
    defaultFonts: "grotesk",
    radius: "sharp",
    buttonShape: "square",
    border: "thin",
    spacing: "comfortable",
    navbarVariant: "logo-left",
    heroVariant: "split-right",
    heroTitleAlign: "left",
    heroBackground: "accent",
    sectionVariants: {
      Features: "grid-2",
      ImageText: "image-right",
      Process: "split",
      Pricing: "cards",
      Faq: "side",
      Contact: "details-form",
      Footer: "big",
    },
    sectionBgPattern: ["accent", "default", "inverse", "surface"],
  },
  {
    id: "spotlight",
    label: "Spotlight",
    describe: "Framed photography and rounded content panels.",
    mood: "friendly",
    defaultFonts: "fraunces",
    radius: "extra",
    buttonShape: "pill",
    border: "none",
    spacing: "comfortable",
    navbarVariant: "pill",
    heroVariant: "spotlight",
    heroTitleAlign: "left",
    heroBackground: "default",
    sectionVariants: {
      Features: "bento",
      ImageText: "image-left",
      Process: "steps",
      Testimonials: "cards",
      Faq: "accordion",
      Contact: "details-map",
      Footer: "columns",
    },
    sectionBgPattern: ["surface", "default", "surface", "accent"],
  },
];

export const styleById = (id?: string): VisualStyleSpec => visualStyles.find((s) => s.id === id) ?? visualStyles[0];

export type IndustryPreset = {
  id: string;
  label: string;
  businessType: string;
  siteName: string;
  headline: string;
  description: string;
  cta: string;
  goal: string;
};

export const industryPresets: IndustryPreset[] = [
  {
    id: "architecture",
    label: "Architecture",
    businessType: "property",
    siteName: "Forma Atelier",
    headline: "Space for better living.",
    description: "Architecture and interiors shaped by light, material and the way you live.",
    cta: "Get in touch",
    goal: "leads",
  },
  {
    id: "logistics",
    label: "Freight & logistics",
    businessType: "services",
    siteName: "Atlas Freight",
    headline: "Freight without borders.",
    description: "Reliable air, ocean and customs logistics connecting regional hubs on schedule.",
    cta: "Request a quote",
    goal: "leads",
  },
  {
    id: "dining",
    label: "Food & dining",
    businessType: "restaurant",
    siteName: "Table Nine",
    headline: "A seat at our table.",
    description: "Seasonal small plates, natural wines and wood-fired bread baked every morning.",
    cta: "Book a table",
    goal: "bookings",
  },
  {
    id: "wellness",
    label: "Beauty & wellness",
    businessType: "health",
    siteName: "Bloom Ritual",
    headline: "Make time for yourself.",
    description: "Personalised skincare and considered treatments for everyday wellbeing.",
    cta: "Book a visit",
    goal: "bookings",
  },
  {
    id: "saas",
    label: "Software & SaaS",
    businessType: "tech",
    siteName: "Pulseboard",
    headline: "Clarity for every release.",
    description: "Turn customer conversations and telemetry into focused product decisions.",
    cta: "Start free trial",
    goal: "signups",
  },
  {
    id: "agency",
    label: "Creative studio",
    businessType: "agency",
    siteName: "Atelier Noor",
    headline: "Brands built to last.",
    description: "Identity systems, digital flagships and editorial campaigns for ambitious founders.",
    cta: "Start a project",
    goal: "showcase",
  },
];

export type BlockItem = { type: string; props: Record<string, unknown> & { id: string } };

/** Applies a Visual Style's typography, corner radius, spacing and button grammar onto a Brief while preserving user palette & identity. */
export function projectBriefForStyle(brief: Brief, styleId: VisualStyleId): Brief {
  const spec = styleById(styleId);
  return {
    ...brief,
    visualStyle: spec.id,
    mood: spec.mood,
    fonts: brief.customTypography ? brief.fonts : spec.defaultFonts,
    radius: spec.radius,
    buttonShape: spec.buttonShape,
    border: spec.border,
    spacing: spec.spacing,
  };
}

/** Projects any SitePage into a target Visual Style non-destructively (keeps user copy, uploads, and Free Canvas elements). */
export function projectPageForStyle(page: SitePage, styleId: VisualStyleId, brief: Brief, respectSectionVariants = false): SitePage {
  const spec = styleById(styleId);
  const content = (page.data.content ?? []) as BlockItem[];
  let middleIndex = 0;

  const nextContent = content.map((b) => {
    const props = { ...b.props } as Record<string, unknown>;
    if (b.type === "Navbar") {
      props.variant = spec.navbarVariant;
    } else if (b.type === "Hero") {
      props.variant = spec.heroVariant;
      props.titleAlign = spec.heroTitleAlign;
      props.background = spec.heroBackground;
      if (brief.headline?.trim()) props.heading = brief.headline.trim();
      if (brief.description?.trim()) props.subheading = brief.description.trim();
    } else if (b.type === "Footer") {
      if (!respectSectionVariants && spec.sectionVariants.Footer) props.variant = spec.sectionVariants.Footer;
    } else if (b.type !== "Elements") {
      if (!respectSectionVariants) {
        const mapped = spec.sectionVariants[b.type];
        if (mapped) props.variant = mapped;
      }
      props.background = spec.sectionBgPattern[middleIndex % spec.sectionBgPattern.length] ?? "default";
      middleIndex += 1;
    }
    return { ...b, props };
  });

  return {
    ...page,
    data: { ...page.data, content: nextContent } as Data,
  };
}

const uid = () => Math.random().toString(36).slice(2, 10);

export function createSectionBlock(type: keyof typeof config.components, overrides: Record<string, unknown> = {}, id?: string): BlockItem {
  const def = config.components[type]?.defaultProps as Record<string, unknown> | undefined;
  return {
    type,
    props: {
      ...(def ?? {}),
      ...overrides,
      id: id ?? `${type}-${uid()}`,
    },
  };
}

/** Builds a clean Studio starter homepage so Steps 3–5 always have live sections ready to compose. */
export function buildDefaultStudioHome(brief: Brief): SitePage {
  const spec = styleById(brief.visualStyle);
  const preset = industryPresets.find((p) => p.id === brief.industryPreset);
  const cta = preset?.cta ?? "Get in touch";
  const blocks: BlockItem[] = [
    createSectionBlock("Navbar", {
      variant: spec.navbarVariant,
      links: "About\nServices\nProcess\nContact",
      ctaLabel: cta,
    }),
    createSectionBlock("Hero", {
      variant: spec.heroVariant,
      titleAlign: spec.heroTitleAlign,
      background: spec.heroBackground,
      heading: brief.headline?.trim() || "Space for better living.",
      subheading: brief.description?.trim() || "Thoughtful work shaped by clarity, craft and detail.",
      primaryCta: cta,
      secondaryCta: "Learn more",
    }),
    createSectionBlock("Features", {
      variant: spec.sectionVariants.Features ?? "grid-3",
      heading: "Services",
      subheading: "Focused capabilities tailored to every stage of the project.",
      background: spec.sectionBgPattern[0] ?? "default",
    }),
    createSectionBlock("ImageText", {
      variant: spec.sectionVariants.ImageText ?? "image-left",
      heading: "About",
      subheading: `${brief.siteName || "Our studio"} works closely with clients from first conversation through final delivery.`,
      background: spec.sectionBgPattern[1] ?? "surface",
    }),
    createSectionBlock("Process", {
      variant: spec.sectionVariants.Process ?? "steps",
      heading: "Process",
      background: spec.sectionBgPattern[2] ?? "default",
    }),
    createSectionBlock("Contact", {
      variant: spec.sectionVariants.Contact ?? "details-form",
      heading: "Get in touch",
    }),
    createSectionBlock("Footer", {
      variant: spec.sectionVariants.Footer ?? "columns",
      columns: "About\nServices\nProcess\nContact",
    }),
  ];
  return {
    id: "home",
    name: "Home",
    data: { root: { props: {} }, content: blocks } as Data,
  };
}
