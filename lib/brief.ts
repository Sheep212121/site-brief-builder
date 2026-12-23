// The brief: everything the client tells us about the site before arranging sections.
// It is the single source of truth for the theme, the prompt and the export.

export type Option<T extends string = string> = { value: T; label: string; hint?: string };

export const businessTypes: Option[] = [
  { value: "restaurant", label: "Restaurant / Café" },
  { value: "retail", label: "Shop / E-commerce" },
  { value: "services", label: "Professional services" },
  { value: "agency", label: "Agency / Studio" },
  { value: "health", label: "Health / Wellness" },
  { value: "education", label: "Education / Training" },
  { value: "property", label: "Property / Real estate" },
  { value: "tech", label: "Software / Tech" },
  { value: "events", label: "Events / Venue" },
  { value: "portfolio", label: "Personal / Portfolio" },
  { value: "nonprofit", label: "Non-profit / Community" },
  { value: "other", label: "Something else" },
];

export const goals: Option[] = [
  { value: "leads", label: "Get enquiries", hint: "Contact form, calls, WhatsApp" },
  { value: "bookings", label: "Take bookings", hint: "Reservations, appointments" },
  { value: "sales", label: "Sell online", hint: "Products and checkout" },
  { value: "showcase", label: "Show our work", hint: "Portfolio, case studies" },
  { value: "inform", label: "Inform people", hint: "Services, opening hours, news" },
  { value: "signups", label: "Grow sign-ups", hint: "Newsletter, waitlist, app" },
];

export const moods: Option[] = [
  { value: "minimal", label: "Minimal", hint: "Lots of space, few colours" },
  { value: "bold", label: "Bold", hint: "Big type, strong contrast" },
  { value: "elegant", label: "Elegant", hint: "Refined, premium, calm" },
  { value: "friendly", label: "Friendly", hint: "Warm, rounded, approachable" },
  { value: "corporate", label: "Corporate", hint: "Trustworthy, structured" },
  { value: "playful", label: "Playful", hint: "Colourful, energetic" },
];

export type PaletteCategory = "studio" | "clean" | "warm" | "dark" | "luxury" | "vibrant" | "saved";

export type PaletteArtKind = "arcs" | "stripes" | "horizon" | "blocks" | "orbs" | "sun" | "split" | "dots" | "waves";

export type Palette = {
  value: string;
  label: string;
  category?: PaletteCategory;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentInk: string;
  secondary?: string;
  art?: PaletteArtKind;
};

export const paletteCategories: { value: "all" | PaletteCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "studio", label: "Studio" },
  { value: "clean", label: "Clean" },
  { value: "warm", label: "Warm & Earthy" },
  { value: "dark", label: "Dark & Bold" },
  { value: "luxury", label: "Luxury" },
  { value: "vibrant", label: "Vibrant" },
  { value: "saved", label: "Saved" },
];

export const palettes: Palette[] = [
  { value: "olive-grove", label: "Olive grove", category: "studio", bg: "#F8F6F1", surface: "#ECE9E0", text: "#1D241E", muted: "#5A635B", accent: "#344B37", secondary: "#AAB996", accentInk: "#ffffff", art: "arcs" },
  { value: "french-blue", label: "French blue", category: "studio", bg: "#F7F6F2", surface: "#E8E4D7", text: "#1B2840", muted: "#54637B", accent: "#274B81", secondary: "#8BAECE", accentInk: "#ffffff", art: "stripes" },
  { value: "terracotta", label: "Terracotta", category: "studio", bg: "#FAF5EE", surface: "#F1DBBF", text: "#2C1D19", muted: "#6B524A", accent: "#984E3E", secondary: "#D89676", accentInk: "#ffffff", art: "horizon" },
  { value: "black-sesame", label: "Black sesame", category: "studio", bg: "#F5F4F0", surface: "#E0DED3", text: "#1E2222", muted: "#5E6463", accent: "#2D3333", secondary: "#929997", accentInk: "#ffffff", art: "blocks" },
  { value: "wild-orchid", label: "Wild orchid", category: "studio", bg: "#FAF6F4", surface: "#F2DBCE", text: "#2A1F2D", muted: "#6B5A6E", accent: "#59415E", secondary: "#B493B2", accentInk: "#ffffff", art: "orbs" },
  { value: "golden-hour", label: "Golden hour", category: "studio", bg: "#FBF8F0", surface: "#F1DFA9", text: "#2E2017", muted: "#6E5A4B", accent: "#6D4834", secondary: "#DAA545", accentInk: "#ffffff", art: "sun" },
  { value: "cobalt-pop", label: "Cobalt pop", category: "studio", bg: "#FDF9F3", surface: "#FAEEDC", text: "#13204F", muted: "#4F5A82", accent: "#233EA8", secondary: "#CADF4E", accentInk: "#ffffff", art: "split" },
  { value: "cherry-punch", label: "Cherry punch", category: "studio", bg: "#FCF6F2", surface: "#FADCC7", text: "#2D131C", muted: "#6E4A56", accent: "#942445", secondary: "#F17871", accentInk: "#ffffff", art: "dots" },
  { value: "pacific", label: "Pacific", category: "studio", bg: "#F7FAF8", surface: "#FFE19D", text: "#0C2B2A", muted: "#466866", accent: "#0C625F", secondary: "#6EC9BD", accentInk: "#ffffff", art: "waves" },
  { value: "mono-cobalt", label: "Mono + Cobalt", category: "clean", bg: "#fafafa", surface: "#f0f0f1", text: "#18181b", muted: "#5f5f68", accent: "#2546d8", accentInk: "#ffffff" },
  { value: "forest", label: "Forest", category: "warm", bg: "#f6f7f4", surface: "#e7ebe3", text: "#17221b", muted: "#55625a", accent: "#2f6b45", accentInk: "#ffffff" },
  { value: "terracotta-slate", label: "Terracotta + Slate", category: "warm", bg: "#f5f6f8", surface: "#e6e9ee", text: "#1c232e", muted: "#5a6474", accent: "#c4532d", accentInk: "#ffffff" },
  { value: "night", label: "Night", category: "dark", bg: "#101114", surface: "#1a1c21", text: "#eceef2", muted: "#9aa0ab", accent: "#5b8cff", accentInk: "#0b0d12" },
  { value: "rose", label: "Deep Rose", category: "luxury", bg: "#fbf9fa", surface: "#f1e8ec", text: "#231a1f", muted: "#6b5b63", accent: "#b0305c", accentInk: "#ffffff" },
  { value: "olive-brick", label: "Olive + Brick", category: "warm", bg: "#f7f7f2", surface: "#e9eadf", text: "#22241b", muted: "#5d6150", accent: "#a63d2a", accentInk: "#ffffff" },
  { value: "ocean", label: "Ocean", category: "clean", bg: "#f4f8fa", surface: "#e2edf2", text: "#0f2430", muted: "#4f6773", accent: "#0f7c99", accentInk: "#ffffff" },
  { value: "black-tan", label: "Black + Tan", category: "dark", bg: "#141312", surface: "#1f1d1b", text: "#f1ece4", muted: "#a59d92", accent: "#d2a46a", accentInk: "#141312" },
  { value: "swiss-paper", label: "Swiss Paper", category: "clean", bg: "#ffffff", surface: "#f4f4f5", text: "#09090b", muted: "#52525b", accent: "#e11d48", accentInk: "#ffffff" },
  { value: "nordic-ice", label: "Nordic Ice", category: "clean", bg: "#f8fafc", surface: "#e2e8f0", text: "#0f172a", muted: "#475569", accent: "#0284c7", accentInk: "#ffffff" },
  { value: "mint-ink", label: "Mint + Ink", category: "clean", bg: "#f4fbf7", surface: "#e1f3ea", text: "#10281e", muted: "#4a6b5c", accent: "#059669", accentInk: "#ffffff" },
  { value: "sand-espresso", label: "Sand + Espresso", category: "warm", bg: "#faf6f0", surface: "#efe7da", text: "#2a1e17", muted: "#6b5a4e", accent: "#9a5b25", accentInk: "#ffffff" },
  { value: "honey-charcoal", label: "Honey + Charcoal", category: "warm", bg: "#fcfaf4", surface: "#f3ecd8", text: "#1f1e1a", muted: "#635f54", accent: "#d97706", accentInk: "#ffffff" },
  { value: "obsidian-neon", label: "Obsidian + Lime", category: "dark", bg: "#0b0d0e", surface: "#161a1d", text: "#f3f5f6", muted: "#98a2aa", accent: "#a3e635", accentInk: "#0b0d0e" },
  { value: "midnight-violet", label: "Midnight Violet", category: "dark", bg: "#110f1a", surface: "#1d192c", text: "#f2effb", muted: "#a39bbf", accent: "#a855f7", accentInk: "#ffffff" },
  { value: "champagne-noir", label: "Champagne + Noir", category: "luxury", bg: "#f9f7f3", surface: "#ede8de", text: "#181613", muted: "#625d54", accent: "#8c6d3f", accentInk: "#ffffff" },
  { value: "plum-silk", label: "Plum Silk", category: "luxury", bg: "#faf7fa", surface: "#efe7f0", text: "#241626", muted: "#6a556d", accent: "#7e22ce", accentInk: "#ffffff" },
  { value: "emerald-gold", label: "Emerald + Gold", category: "luxury", bg: "#0d1b16", surface: "#152922", text: "#eef4f1", muted: "#9bb3a8", accent: "#d4af37", accentInk: "#0d1b16" },
  { value: "electric-coral", label: "Electric Coral", category: "vibrant", bg: "#fff9f7", surface: "#ffeae4", text: "#221412", muted: "#6d504c", accent: "#f94d30", accentInk: "#ffffff" },
  { value: "cobalt-citrus", label: "Cobalt + Citrus", category: "vibrant", bg: "#f6f8ff", surface: "#e4eaff", text: "#101935", muted: "#4e5b82", accent: "#4f46e5", accentInk: "#ffffff" },
];

export const quickSwatches: string[] = [
  "#18181b",
  "#ffffff",
  "#f5f5f2",
  "#2546d8",
  "#1f6b4f",
  "#c4532d",
  "#0f7c99",
  "#b0305c",
  "#d97706",
  "#7e22ce",
];

export type FontPair = { value: string; label: string; category: string; heading: string; body: string; headVar: string; bodyVar: string };

export const fontCategories: Option[] = [
  { value: "sans", label: "Sans serif", hint: "Clean and modern" },
  { value: "serif", label: "Serif", hint: "Classic, premium" },
  { value: "rounded", label: "Rounded", hint: "Soft and friendly" },
  { value: "display", label: "Display", hint: "Big, bold headings" },
  { value: "mono", label: "Monospace", hint: "Technical, code-like" },
];

export const fontPairs: FontPair[] = [
  { value: "geist", label: "Clean modern", category: "sans", heading: "Geist", body: "Geist", headVar: "var(--font-geist-sans)", bodyVar: "var(--font-geist-sans)" },
  { value: "manrope", label: "Calm neutral", category: "sans", heading: "Manrope", body: "Manrope", headVar: "var(--font-manrope)", bodyVar: "var(--font-manrope)" },
  { value: "grotesk", label: "Tech / startup", category: "sans", heading: "Space Grotesk", body: "DM Sans", headVar: "var(--font-space-grotesk)", bodyVar: "var(--font-dm-sans)" },
  { value: "inter", label: "Swiss studio", category: "sans", heading: "Inter", body: "Inter", headVar: "var(--font-inter)", bodyVar: "var(--font-inter)" },
  { value: "jakarta", label: "Modern SaaS", category: "sans", heading: "Plus Jakarta Sans", body: "DM Sans", headVar: "var(--font-jakarta)", bodyVar: "var(--font-dm-sans)" },
  { value: "poppins", label: "Geometric friendly", category: "sans", heading: "Poppins", body: "Inter", headVar: "var(--font-poppins)", bodyVar: "var(--font-inter)" },
  { value: "editorial", label: "Editorial / premium", category: "serif", heading: "Playfair Display", body: "DM Sans", headVar: "var(--font-playfair)", bodyVar: "var(--font-dm-sans)" },
  { value: "classic", label: "Classic serif", category: "serif", heading: "Lora", body: "Lora", headVar: "var(--font-lora)", bodyVar: "var(--font-lora)" },
  { value: "magazine", label: "Magazine", category: "serif", heading: "DM Serif Display", body: "DM Sans", headVar: "var(--font-dm-serif)", bodyVar: "var(--font-dm-sans)" },
  { value: "cormorant", label: "Luxury boutique", category: "serif", heading: "Cormorant Garamond", body: "Manrope", headVar: "var(--font-cormorant)", bodyVar: "var(--font-manrope)" },
  { value: "merriweather", label: "Bookish journal", category: "serif", heading: "Merriweather", body: "Inter", headVar: "var(--font-merriweather)", bodyVar: "var(--font-inter)" },
  { value: "fraunces", label: "Warm craft", category: "serif", heading: "Fraunces", body: "Plus Jakarta Sans", headVar: "var(--font-fraunces)", bodyVar: "var(--font-jakarta)" },
  { value: "friendly", label: "Friendly rounded", category: "rounded", heading: "Nunito", body: "Nunito", headVar: "var(--font-nunito)", bodyVar: "var(--font-nunito)" },
  { value: "soft", label: "Soft and light", category: "rounded", heading: "Quicksand", body: "Nunito", headVar: "var(--font-quicksand)", bodyVar: "var(--font-nunito)" },
  { value: "fredoka", label: "Playful brand", category: "rounded", heading: "Fredoka", body: "Nunito", headVar: "var(--font-fredoka)", bodyVar: "var(--font-nunito)" },
  { value: "outfit", label: "Crisp rounded", category: "rounded", heading: "Outfit", body: "DM Sans", headVar: "var(--font-outfit)", bodyVar: "var(--font-dm-sans)" },
  { value: "bricolage", label: "Bold character", category: "display", heading: "Bricolage Grotesque", body: "DM Sans", headVar: "var(--font-bricolage)", bodyVar: "var(--font-dm-sans)" },
  { value: "archivo", label: "Strong and wide", category: "display", heading: "Archivo", body: "Archivo", headVar: "var(--font-archivo)", bodyVar: "var(--font-archivo)" },
  { value: "syne", label: "Avant-garde", category: "display", heading: "Syne", body: "Inter", headVar: "var(--font-syne)", bodyVar: "var(--font-inter)" },
  { value: "oswald", label: "Tall poster", category: "display", heading: "Oswald", body: "Manrope", headVar: "var(--font-oswald)", bodyVar: "var(--font-manrope)" },
  { value: "sora", label: "Futuristic product", category: "display", heading: "Sora", body: "Inter", headVar: "var(--font-sora)", bodyVar: "var(--font-inter)" },
  { value: "developer", label: "Developer", category: "mono", heading: "JetBrains Mono", body: "Geist", headVar: "var(--font-jetbrains)", bodyVar: "var(--font-geist-sans)" },
  { value: "typewriter", label: "Typewriter", category: "mono", heading: "IBM Plex Mono", body: "IBM Plex Mono", headVar: "var(--font-plex-mono)", bodyVar: "var(--font-plex-mono)" },
  { value: "firacode", label: "Code + Editorial", category: "mono", heading: "Fira Code", body: "DM Sans", headVar: "var(--font-fira-code)", bodyVar: "var(--font-dm-sans)" },
];

export const textSizes: Option[] = [
  { value: "small", label: "Small", hint: "More fits on screen" },
  { value: "medium", label: "Medium", hint: "Standard" },
  { value: "large", label: "Large", hint: "Easier to read" },
];

export const textScale: Record<string, number> = { small: 0.92, medium: 1, large: 1.12 };

export const radii: Option[] = [
  { value: "sharp", label: "Sharp", hint: "0px corners" },
  { value: "soft", label: "Soft", hint: "8px corners" },
  { value: "round", label: "Round", hint: "18px corners" },
  { value: "extra", label: "Extra round", hint: "28px corners" },
  { value: "custom", label: "Exact", hint: "Your own number" },
];

export const radiusPx: Record<string, number> = { sharp: 0, soft: 8, round: 18, extra: 28 };

export const radiusOf = (b: Pick<Brief, "radius" | "radiusCustom">) => (b.radius === "custom" ? Math.max(0, Math.min(60, Number(b.radiusCustom) || 0)) : (radiusPx[b.radius] ?? 8));

export const buttonShapes: Option[] = [
  { value: "match", label: "Same as corners" },
  { value: "pill", label: "Pill" },
  { value: "square", label: "Square" },
];

export const borders: Option[] = [
  { value: "none", label: "No border", hint: "Cards use a soft fill" },
  { value: "thin", label: "Thin line", hint: "1px outline" },
  { value: "thick", label: "Bold line", hint: "2px outline" },
];

export const borderPx: Record<string, number> = { none: 0, thin: 1, thick: 2 };

/** How wide the content column is. Every section uses the same column, so the edges line up. */
export const widths: Option[] = [
  { value: "narrow", label: "Narrow", hint: "960px, easy reading" },
  { value: "standard", label: "Standard", hint: "1120px" },
  { value: "wide", label: "Wide", hint: "1280px, more room" },
];

export const widthPx: Record<string, number> = { narrow: 960, standard: 1120, wide: 1280 };

/** The one gap used between stacked items (title, text, buttons) and inside cards. */
export const gaps: Option[] = [
  { value: "tight", label: "Tight", hint: "16px" },
  { value: "normal", label: "Normal", hint: "24px" },
  { value: "roomy", label: "Roomy", hint: "32px" },
];

export const gapPx: Record<string, number> = { tight: 16, normal: 24, roomy: 32 };

export const motions: Option[] = [
  { value: "none", label: "No animation", hint: "Everything is still" },
  { value: "fade", label: "Fade in", hint: "Sections fade in on scroll" },
  { value: "rise", label: "Slide up", hint: "Fade and rise a little" },
  { value: "zoom", label: "Zoom in", hint: "Fade and grow slightly" },
  { value: "slide", label: "Slide in from the side", hint: "Fade and slide in from the left" },
  { value: "blur", label: "Blur reveal", hint: "Starts soft and blurred, then sharpens" },
  { value: "stagger", label: "One by one", hint: "Items rise in turn, one after another" },
  { value: "slideRight", label: "Slide in from the right", hint: "Fade and slide in from the right" },
  { value: "drop", label: "Drop down", hint: "Fade and fall gently into place" },
  { value: "pop", label: "Pop", hint: "Grows from small with a little bounce" },
  { value: "flip", label: "Flip up", hint: "Tilts up into place like a card" },
  { value: "wipe", label: "Wipe reveal", hint: "Uncovers from left to right" },
  { value: "tilt", label: "Tilt in", hint: "Swings in with a slight turn" },
];

/** The free basic set clients can pick from. The other motions stay so older briefs still play. */
export const BASIC_MOTIONS = ["fade", "rise", "zoom", "slide", "blur", "wipe"];
export const basicMotions: Option[] = motions.filter((m) => m.value === "none" || BASIC_MOTIONS.includes(m.value));
/** The closest basic animation for one outside the set, such as a template's "pop". */
export const toBasicMotion = (id: string | undefined): string => {
  if (!id || id === "none" || BASIC_MOTIONS.includes(id)) return id || "none";
  return ({ stagger: "rise", drop: "rise", flip: "rise", pop: "zoom", tilt: "slide", slideRight: "slide" } as Record<string, string>)[id] ?? "fade";
};

/** Whether scrolling stops on each section, one section per screen. Phones always scroll freely. */
export const snaps: Option[] = [
  { value: "off", label: "Scroll freely", hint: "The page scrolls like most sites" },
  { value: "on", label: "One section per screen", hint: "Scrolling stops at the top of each section on tablet and desktop" },
];

export const hovers: Option[] = [
  { value: "none", label: "None" },
  { value: "lift", label: "Lift", hint: "Cards and buttons rise a little" },
  { value: "dim", label: "Dim", hint: "Buttons get slightly darker" },
];

export const spacings: Option[] = [
  { value: "compact", label: "Compact", hint: "More on screen" },
  { value: "comfortable", label: "Comfortable", hint: "Balanced" },
  { value: "airy", label: "Airy", hint: "Lots of breathing room" },
];

export const spacingPx: Record<string, number> = { compact: 48, comfortable: 80, airy: 128 };

export type VisualStyleId = "corporate" | "minimal" | "bold" | "editorial" | "contrast" | "spotlight";

export type Reference = { url: string; likes: string };

export type Brief = {
  /** One long landing page, or a basic site with a few pages. Asked first. */
  siteKind: "" | "landing" | "basic";
  /** The package the client picked (see lib/pricing.ts). Older briefs fall back to siteKind. */
  package?: "landing" | "business" | "enhanced";
  /** True once the client picks a package on the price page. Until then the best-value package is used. */
  packageChosen?: boolean;
  /** For a basic site: the starter pages to make besides Home (keys from pagePresets). */
  sitePages: string[];
  /** For a landing page: the section types the client ticked (see lib/structure.ts). Empty means the starting set. */
  landingSections?: string[];
  /** For a site with pages: the section types the client ticked on each page, by page key. */
  pageSections?: Record<string, string[]>;
  /** What else the client wants, in their words: "pages" for other pages, or a page key for that page. */
  otherNotes?: Record<string, string>;
  siteName: string;
  /** The client's logo file (kept on this device), or null to set the name in words. */
  logo: import("./assets").Attachment | null;
  /** Logo height in the navigation bar, in px. */
  logoHeight: number;
  businessType: string;
  /** Style Studio fields (optional for backwards compatibility). */
  visualStyle?: VisualStyleId;
  shortlistedStyles?: VisualStyleId[];
  headline?: string;
  coverPhoto?: import("./assets").Attachment | null;
  customSecondary?: string;
  industryPreset?: string;
  customTypography?: boolean;
  description: string;
  audience: string;
  goal: string;
  mood: string;
  palette: string;
  customAccent: string;
  /** Used when palette is "custom": the client's own background and text colours. */
  customBg: string;
  customText: string;
  fonts: string;
  textSize: string;
  radius: string;
  /** Corner size in px when radius is "custom". */
  radiusCustom: number;
  buttonShape: string;
  border: string;
  width: string;
  gap: string;
  motion: string;
  /** Optional features (ids from `addons` in pricing.ts) the designer builds on the real site. */
  addons?: string[];
  /** The animation the chosen template was designed with, offered (not charged) until the client adds it. */
  suggestedMotion?: string;
  hover: string;
  spacing: string;
  /** "on": scrolling snaps to the top of each section on tablet and desktop. */
  snap?: "off" | "on";
  hasContent: "ready" | "partial" | "write";
  hasImages: "ready" | "partial" | "stock";
  references: Reference[];
  /** Motions the client likes from the motion library: a reference for the designer, not charged. */
  referenceMotions?: { id: string; name: string; url: string }[];
  /** The page scene made in the D.M studio editor: layers, text and animation settings. Pictures too big to keep are left out. */
  studioScene?: { savedAt: string; layers: number; scenes: number; data: unknown; preview?: string };
  mustHave: string;
  avoid: string;
  contactName: string;
  contactEmail: string;
  /** Business phone for the site, such as +60 12-345 6789. */
  contactPhone?: string;
  /** Extra client notes or special feature requests from the Confirm step. */
  orderNotes?: string;
  /** Where each special effect goes: effect id to section ids. */
  fxSections?: Record<string, string[]>;
  /** Up to 3 competitor websites, and what the client wants done better than them. */
  competitors?: string[];
  betterThan?: string;
  /** True when the client has no logo yet and wants one designed. */
  needLogo?: boolean;
  /** What the client really answered, as opposed to the sample values a new brief starts with. */
  chose?: Chose;
};

export type Chose = {
  business?: boolean;
  goal?: boolean;
  /** The design on the site, and whether the client tapped it or kept our suggestion. */
  look?: VisualStyleId;
  lookByClient?: boolean;
  /** The animation choice, kept so sections added later get it too. */
  motion?: "still" | "gentle" | "standout";
};

export const defaultBrief: Brief = {
  siteKind: "landing",
  package: "landing",
  sitePages: ["about", "services", "contact"],
  landingSections: [],
  pageSections: {},
  otherNotes: {},
  siteName: "Forma Atelier",
  logo: null,
  logoHeight: 32,
  businessType: "property",
  visualStyle: "corporate",
  shortlistedStyles: ["corporate", "editorial"],
  headline: "Space for better living.",
  coverPhoto: null,
  customSecondary: "#aab996",
  industryPreset: "architecture",
  customTypography: false,
  description: "Architecture and interiors shaped by light, material and the way you live.",
  audience: "Homeowners and design-led studios",
  goal: "leads",
  mood: "elegant",
  palette: "olive-grove",
  customAccent: "",
  customBg: "#f8f6f1",
  customText: "#1d241e",
  fonts: "editorial",
  textSize: "medium",
  radius: "soft",
  radiusCustom: 12,
  buttonShape: "match",
  border: "none",
  width: "standard",
  gap: "normal",
  motion: "none",
  addons: [],
  suggestedMotion: "",
  hover: "none",
  spacing: "comfortable",
  snap: "off",
  hasContent: "write",
  hasImages: "stock",
  references: [{ url: "", likes: "" }],
  referenceMotions: [],
  mustHave: "",
  avoid: "",
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  orderNotes: "",
};

export const labelOf = (list: Option[], value: string) => list.find((o) => o.value === value)?.label ?? value;

export const CUSTOM = "custom";

export function resolvePalette(brief: Brief): Palette & { secondary: string } {
  const accent = normalizeHex(brief.customAccent);
  const customSec = normalizeHex(brief.customSecondary);
  if (brief.palette === CUSTOM) {
    // Three colours from the client; the rest are mixed from them so everything still matches.
    const bg = normalizeHex(brief.customBg) ?? "#ffffff";
    const text = normalizeHex(brief.customText) ?? "#1b1b1f";
    const a = accent ?? "#2546d8";
    const secondary = customSec ?? mix(a, bg, 0.45);
    return { value: CUSTOM, label: "Your own colours", bg, text, surface: mix(bg, text, 0.06), muted: mix(text, bg, 0.36), accent: a, secondary, accentInk: inkOn(a) };
  }
  const base = palettes.find((p) => p.value === brief.palette) ?? palettes[0];
  const resolvedAccent = accent ?? base.accent;
  return {
    ...base,
    accent: resolvedAccent,
    accentInk: accent ? inkOn(accent) : base.accentInk,
    secondary: base.secondary ?? mix(resolvedAccent, base.bg, 0.45),
  };
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/** `amount` of colour b mixed into colour a. */
export function mix(a: string, b: string, amount: number) {
  const x = rgb(a);
  const y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * amount));
}

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** White or near-black, whichever reads better on the colour. */
export const inkOn = (hex: string) => (contrast(hex, "#ffffff") >= contrast(hex, "#111111") ? "#ffffff" : "#111111");

/** Plain-language warnings for colours that will be hard to read. */
export function colourWarnings(p: Palette): string[] {
  const w: string[] = [];
  if (contrast(p.text, p.bg) < 4.5) w.push(`Text on the background is hard to read (contrast ${contrast(p.text, p.bg).toFixed(1)}, aim for 4.5 or more).`);
  if (contrast(p.accent, p.bg) < 3) w.push(`Buttons in your accent colour will be hard to see on the background (contrast ${contrast(p.accent, p.bg).toFixed(1)}, aim for 3 or more).`);
  return w;
}

/** "#E45", "e4572e" or "#e4572e" → "#e4572e". Anything else → null. */
export function normalizeHex(raw: string | undefined): string | null {
  const v = (raw ?? "").trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(v)) return `#${v}`;
  if (/^[0-9a-f]{3}$/.test(v)) return `#${v.replace(/./g, (c) => c + c)}`;
  return null;
}

export function resolveFonts(brief: Brief): FontPair {
  return fontPairs.find((f) => f.value === brief.fonts) ?? fontPairs[0];
}

/** Which brief fields must be filled before the client can move on. */
export function briefProblems(brief: Brief): string[] {
  const p: string[] = [];
  if (!brief.siteKind) p.push("Landing page or basic website");
  if (!brief.siteName.trim()) p.push("Site or business name");
  if (!brief.businessType) p.push("Type of business");
  if (!brief.goal) p.push("Main goal of the site");
  if (brief.description.trim().length < 15) p.push("A sentence about what you do");
  return p;
}

/** The client's "Others" notes from step 1, one line each, for the order and the build prompt. */
export function otherNotesLines(brief: Pick<Brief, "otherNotes" | "siteKind">): string[] {
  const names: Record<string, string> = { pages: "Other pages", home: "Home", about: "About us", mission: "Mission & Vision", services: "Services", portfolio: "Portfolio", pricing: "Pricing", faq: "FAQ", contact: "Contact us" };
  return Object.entries(brief.otherNotes ?? {})
    .filter(([k, v]) => v.trim() && (brief.siteKind === "basic" ? true : k === "home"))
    .map(([k, v]) => `${brief.siteKind === "basic" ? names[k] ?? k : "On the page"}: ${v.trim().replace(/\s*\n\s*/g, "; ")}`);
}
