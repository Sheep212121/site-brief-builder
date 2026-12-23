// Package prices for Malaysian customers, and the live quote shown in the price window.
// Every price lives here, so the price list can change without touching any screen.
// The quote is always worked out from the brief and the pages, never typed in, so it cannot drift.

import { basicMotions, motions, type Brief } from "./brief";

export type PackageId = "landing" | "business" | "enhanced";

export type Package = {
  id: PackageId;
  label: string;
  /** Package price in RM. null while the price is still to be confirmed. */
  price: number | null;
  /** Pages included in the package. */
  pages: number;
  /** Standard content sections included across the whole site. Navbar and footer never count. */
  sections: number;
  summary: string;
  timeline: string;
  platform: string;
  design: string;
  revisions: string;
  warranty: string;
};

export const CURRENCY = "RM";

export const packages: Record<PackageId, Package> = {
  landing: {
    id: "landing",
    label: "Starter Landing Page",
    price: 1800,
    pages: 1,
    sections: 6,
    summary: "1 landing page, up to 6 standard content sections",
    timeline: "5 to 10 working days",
    platform: "WordPress development",
    design: "Simple custom landing-page layout based on one approved visual direction",
    revisions: "Up to 1 consolidated revision round",
    warranty: "7 calendar days from launch",
  },
  business: {
    id: "business",
    label: "Business Website",
    price: 5500,
    pages: 5,
    sections: 20,
    summary: "Up to 5 standard pages, up to 20 standard content sections",
    timeline: "10 to 15 working days",
    platform: "WordPress development",
    design: "Semi-custom business website based on one approved visual direction",
    revisions: "Up to 2 consolidated revision rounds",
    warranty: "7 calendar days from launch",
  },
  enhanced: {
    id: "enhanced",
    label: "Professional Website",
    price: 9300,
    pages: 10,
    sections: 35,
    summary: "Up to 10 standard pages, up to 35 standard content sections",
    timeline: "15 to 25 working days",
    platform: "WordPress development",
    design: "Professional custom website with page layouts based on one approved visual direction",
    revisions: "Up to 3 consolidated revision rounds",
    warranty: "7 calendar days from launch",
  },
};

/** Shown under every package. */
export const COMMENCEMENT_NOTE =
  "The official commencement date begins only after the approved scope, required deposit, final content and necessary access have been received.";

/**
 * Payment terms shown on the price list and the confirm step.
 * Placeholder split: confirm before launch.
 */
export const DEPOSIT_PERCENT = 50;
export const paymentTerms = (total: number) => {
  const deposit = Math.round((total * DEPOSIT_PERCENT) / 100);
  return {
    deposit,
    balance: total - deposit,
    text: `${DEPOSIT_PERCENT}% deposit to start the work, ${100 - DEPOSIT_PERCENT}% balance before the site goes live.`,
  };
};

/** Where orders go. Set these as GitHub repository variables (see .github/workflows/deploy.yml) or in .env.local. */
export const DESIGNER_EMAIL = process.env.NEXT_PUBLIC_DESIGNER_EMAIL ?? "";
/** WhatsApp number in international form, digits only, such as 60123456789. A local 012... number gets the 60. */
export const DESIGNER_WHATSAPP = (process.env.NEXT_PUBLIC_DESIGNER_WHATSAPP ?? "").replace(/\D/g, "").replace(/^0/, "60");

/** What counts as a standard section and a standard page, and what is quoted separately. */
export const definitions = {
  section: {
    title: "Standard content section",
    text: "One main website content block created using the approved visual direction.",
    examples: ["Hero banner", "Company introduction", "Services overview", "Benefits or key features", "Process or workflow", "Portfolio or project showcase", "Gallery", "Testimonials", "FAQs", "Contact information and call-to-action"],
    separate: ["Forms", "Booking systems", "Calculators", "Filtering systems", "Payment systems", "Advanced animations", "Custom interactive functions", "Third-party integrations"],
  },
  page: {
    title: "Standard page",
    text: "One normal website page created using the approved visual direction and agreed content structure.",
    examples: ["Homepage", "About Us", "Services", "Portfolio or Projects", "Frequently Asked Questions", "Contact Us"],
    separate: ["Complex landing pages", "Online catalogues", "Directories", "Membership pages", "Booking pages", "Dashboards", "Portals", "E-commerce pages"],
  },
};

/** The brief fields to set when a client picks a package themselves. */
export const packagePatch = (id: PackageId) => ({ package: id, packageChosen: true });

/** Go back to letting the price page pick the best-value package. */
export const autoPackagePatch = { packageChosen: false };

/**
 * Unit prices shown while the client plans the site (before Review & price): every page and every
 * content section is priced on its own. Packages only come in at Review & price, where they are compared.
 */
export const alaCarte = { page: 500, section: 250 };

/** Charged for each page and each content section beyond what the package includes (the boss's prices, Dec 2026). */
export const extras = { page: 500, section: 250 };

/** Animation is free for now: set to true to charge the prices below again. */
export const ANIMATION_PRICING = false;

/**
 * Price of each animation template, charged once for every section that uses it.
 * Placeholder amounts: confirm before launch.
 */
export const animationPrices: Record<string, number> = {
  none: 0,
  fade: 50,
  rise: 80,
  zoom: 80,
  slide: 80,
  blur: 120,
  stagger: 150,
  slideRight: 80,
  drop: 80,
  pop: 100,
  flip: 120,
  wipe: 120,
  tilt: 100,
};

/**
 * Optional features the designer builds on the real (Elementor) site, following the questionnaire. The builder only
 * records the choice. A price of null means it is not a standard item and is quoted separately.
 * Placeholder amounts: confirm before launch.
 */
export type FxCategory = "Text" | "Scroll" | "Drawing" | "3D" | "Interactive" | "Showpiece";
export type Addon = {
  id: string;
  label: string;
  text: string;
  /** For a special effect: the price for each section that uses it. */
  price: number | null;
  group: "Contact" | "Content" | "Selling" | "Site" | "Tracking & integrations" | "Special effects";
  /** Special effects only: the shelf it sits on in the effects library. */
  cat?: FxCategory;
};
/** A feature that already includes another: picking it takes the other off, so nobody pays for both. */
export const addonIncludes: Record<string, string> = { shop: "catalogue" };

export const addons: Addon[] = [
  { id: "whatsapp", label: "WhatsApp chat button", text: "A floating button that opens a WhatsApp chat with you.", price: 150, group: "Contact" },
  { id: "form", label: "Basic enquiry form", text: "Name, contact and message, sent to your email.", price: 300, group: "Contact" },
  { id: "rfq", label: "Custom enquiry or quote (RFQ) form", text: "Your own questions, such as product, quantity and delivery.", price: null, group: "Contact" },
  { id: "map", label: "Location map and opening hours", text: "Your location on a Google map with your hours.", price: 150, group: "Contact" },
  { id: "careersForm", label: "Careers or job application form", text: "Applicants send their details and CV.", price: null, group: "Contact" },
  { id: "booking", label: "Online booking", text: "Clients pick a date and time; you get the booking by email.", price: 900, group: "Contact" },
  { id: "gallery", label: "Image or project gallery", text: "Albums you can add to later, with a full-screen viewer.", price: 400, group: "Content" },
  { id: "pdf", label: "Downloadable PDF catalogues or brochures", text: "Visitors download your files from the site.", price: null, group: "Content" },
  { id: "blog", label: "News or blog you update yourself", text: "Add a post and the list updates by itself.", price: 800, group: "Content" },
  { id: "reviews", label: "Google reviews", text: "Your Google reviews shown on the site and kept up to date.", price: 300, group: "Content" },
  { id: "instagram", label: "Instagram feed", text: "Your latest Instagram photos on the site.", price: 250, group: "Content" },
  { id: "newsletter", label: "Newsletter sign-up", text: "Visitors leave their email to get your news.", price: null, group: "Content" },
  { id: "catalogue", label: "Product catalogue", text: "Products with photos and prices, ordered by WhatsApp. No online payment.", price: 1200, group: "Selling" },
  { id: "filter", label: "Search or filter system", text: "Find products by category or brand.", price: null, group: "Selling" },
  { id: "shop", label: "Online shop with payment", text: "Cart and checkout with FPX or card payment (WooCommerce).", price: 2500, group: "Selling" },
  { id: "language", label: "Second language", text: "The whole site in a second language, such as Bahasa Malaysia or Chinese, with a switch.", price: 1000, group: "Site" },
  { id: "popup", label: "Pop-up offer", text: "A pop-up for a promotion or newsletter sign-up.", price: 200, group: "Site" },
  { id: "seo", label: "Google search setup", text: "Page titles, descriptions and Google Search Console.", price: 400, group: "Site" },
  { id: "ga4", label: "Google Analytics (GA4)", text: "See how many people visit and what they look at.", price: null, group: "Tracking & integrations" },
  { id: "pixels", label: "Meta or TikTok Pixel", text: "Track visitors from your Facebook, Instagram or TikTok ads.", price: null, group: "Tracking & integrations" },
  { id: "crm", label: "CRM or ERP connection", text: "Send enquiries straight into your own system.", price: null, group: "Tracking & integrations" },
  // Special effects: a live preview each in the effects library on the Animation step. Priced per section that uses
  // them. Ideas taken from GSAP, Motion (motion.dev), Lenis, Lottie, React Spring, Aceternity UI and Magic UI; the ten
  // marked "React Bits" use the free components in components/reactbits. Placeholder amounts: confirm before launch.
  { id: "fxSplit", cat: "Text", label: "Letter-by-letter title", text: "Your heading rises in one letter at a time.", price: 250, group: "Special effects" },
  { id: "fxTypewriter", cat: "Text", label: "Typewriter", text: "A line types itself out with a blinking cursor.", price: 200, group: "Special effects" },
  { id: "fxScramble", cat: "Text", label: "Scramble text", text: "Letters shuffle like a code, then settle into your words.", price: 250, group: "Special effects" },
  { id: "fxCounter", cat: "Text", label: "Number counter", text: "Your numbers, such as years or clients, count up from zero when they come into view.", price: 200, group: "Special effects" },
  // React Bits: RotatingText, ShinyText, BlurText, GradientText.
  { id: "fxRotate", cat: "Text", label: "Changing word", text: "One word in your heading keeps changing, such as websites, shops and brands.", price: 200, group: "Special effects" },
  { id: "fxShine", cat: "Text", label: "Shiny text", text: "A soft light sweeps across a heading or button, like polished metal.", price: 200, group: "Special effects" },
  { id: "fxBlur", cat: "Text", label: "Soft-focus heading", text: "Your heading comes into focus one word at a time.", price: 200, group: "Special effects" },
  { id: "fxGradient", cat: "Text", label: "Colour-flow text", text: "Your key words fill with colours that slowly flow through them.", price: 200, group: "Special effects" },
  { id: "fxReveal", cat: "Scroll", label: "Image wipe reveal", text: "Photos uncover from one side and settle as visitors scroll to them.", price: 250, group: "Special effects" },
  { id: "fxParallax", cat: "Scroll", label: "Parallax layers", text: "Background, middle and front move at different speeds for depth.", price: 350, group: "Special effects" },
  { id: "fxStack", cat: "Scroll", label: "Stacking cards", text: "Cards slide up and pile on top of each other as visitors scroll.", price: 500, group: "Special effects" },
  { id: "fxHorizontal", cat: "Scroll", label: "Sideways scroll", text: "The section holds still while its cards move sideways as visitors scroll down.", price: 600, group: "Special effects" },
  { id: "fxLayers", cat: "Scroll", label: "Product layers", text: "Your product comes apart in layers as visitors scroll, each layer named, then stacks back together.", price: 900, group: "Special effects" },
  { id: "fxSmooth", cat: "Scroll", label: "Smooth scrolling", text: "The whole page glides when visitors scroll, instead of jumping. Put it on the first section.", price: 300, group: "Special effects" },
  // React Bits: ScrollExpand.
  { id: "fxExpand", cat: "Scroll", label: "Grow-to-full photo", text: "A photo or video starts small and grows to fill the screen as visitors scroll.", price: 450, group: "Special effects" },
  { id: "fxLottie", cat: "Drawing", label: "Animated drawing", text: "A small moving illustration or icon, such as a waving hand or a ticking clock.", price: 350, group: "Special effects" },
  { id: "fxDraw", cat: "Drawing", label: "Line drawing", text: "A line, route or signature draws itself on the page.", price: 350, group: "Special effects" },
  { id: "fxMorph", cat: "Drawing", label: "Shape morph", text: "A soft shape changes form and colour behind your content.", price: 450, group: "Special effects" },
  // React Bits: CircularText.
  { id: "fxBadge", cat: "Drawing", label: "Spinning badge", text: "A round badge of words turns slowly, such as \"Book a table • Open daily\".", price: 250, group: "Special effects" },
  { id: "fxRing", cat: "3D", label: "3D photo ring", text: "Your photos turn in a 3D ring or spiral. Good for products or projects.", price: 800, group: "Special effects" },
  { id: "fxTilt", cat: "3D", label: "3D tilt cards", text: "Cards lean towards the mouse, as if you could pick them up.", price: 300, group: "Special effects" },
  { id: "fxAlbumRail", cat: "Interactive", label: "Album rail", text: "A fanned row of album-style covers; the one in focus lifts and a record slides out.", price: 450, group: "Special effects" },
  { id: "fxBendGallery", cat: "Interactive", label: "Bend gallery", text: "A column of photos that bends away as visitors scroll.", price: 450, group: "Special effects" },
  { id: "fxCircleGallery", cat: "Interactive", label: "Circle gallery", text: "Photos on a ring that visitors drag to spin; it glides to a stop.", price: 450, group: "Special effects" },
  { id: "fxConcave", cat: "Interactive", label: "Curved gallery wall", text: "A wall of photos that curves around the visitor, turned by dragging.", price: 500, group: "Special effects" },
  { id: "fxConstellation", cat: "Interactive", label: "Constellation gallery", text: "Photo cards that glide between a ring, a spiral and a globe.", price: 600, group: "Special effects" },
  { id: "fxRibbon", cat: "Interactive", label: "Depth ribbon", text: "A ribbon of photos winding through 3D space towards the visitor.", price: 550, group: "Special effects" },
  { id: "fxDolly", cat: "Interactive", label: "Fly-through gallery", text: "Photos hung one behind another that visitors fly through as they scroll.", price: 500, group: "Special effects" },
  { id: "fxElasticReel", cat: "Interactive", label: "Elastic reel", text: "A row of thin photo slices; the one visitors point at swells open into the full picture.", price: 400, group: "Special effects" },
  { id: "fxLenticular", cat: "Interactive", label: "Lenticular carousel", text: "Photo cards that turn over strip by strip, like a lenticular print.", price: 500, group: "Special effects" },
  { id: "fxTintCarousel", cat: "Interactive", label: "Colour-matched carousel", text: "A 3D card carousel whose background takes its colour from the card in front.", price: 450, group: "Special effects" },
  { id: "fxMomentumRing", cat: "Interactive", label: "Momentum ring", text: "A drum of photos that spins, blurs with speed and clicks into place.", price: 450, group: "Special effects" },
  { id: "fxOrbitReel", cat: "Interactive", label: "Orbit reel", text: "A turning wheel of photo cards that sweeps into an arc and back.", price: 450, group: "Special effects" },
  { id: "fxParallaxCarousel", cat: "Interactive", label: "Parallax carousel", text: "A drag carousel where each photo slides inside its frame for a sense of depth.", price: 400, group: "Special effects" },
  { id: "fxPassage", cat: "Interactive", label: "Photo tunnel", text: "A tunnel lined with photos that visitors glide through.", price: 550, group: "Special effects" },
  { id: "fxPrism", cat: "Interactive", label: "Colour-sweep coverflow", text: "A coverflow where colour sweeps into each photo as it comes to the front.", price: 450, group: "Special effects" },
  { id: "fxRotatingCards", cat: "Interactive", label: "Rotating cards", text: "A ring of cards turning in 3D that visitors drag to spin.", price: 450, group: "Special effects" },
  { id: "fxSkewed", cat: "Interactive", label: "Skewed carousel", text: "Cards that lean into each slide and straighten as they stop.", price: 400, group: "Special effects" },
  { id: "fxScrollBend", cat: "Scroll", label: "Scroll bend", text: "A strip of photos that bows out or pinches in with scroll speed.", price: 450, group: "Special effects" },
  { id: "fxReels", cat: "Scroll", label: "Tilted reels", text: "Tilted film-strip columns of photos gliding in opposite directions.", price: 400, group: "Special effects" },
  { id: "fxShutter", cat: "Interactive", label: "Spin shutter", text: "Photos fan open like a camera shutter and the one under the pointer comes into focus.", price: 500, group: "Special effects" },
  { id: "fxTiltedTiles", cat: "Scroll", label: "Tilted photo wall", text: "A wall of photo columns tipped back in 3D, scrolling past.", price: 450, group: "Special effects" },
  { id: "fxTumble", cat: "Interactive", label: "Tumble carousel", text: "Cards turn end over end each time the carousel moves on.", price: 450, group: "Special effects" },
  { id: "fxTwist", cat: "Scroll", label: "Twisting gallery", text: "Photos twist and sway as they scroll past.", price: 450, group: "Special effects" },
  { id: "fxCompare", cat: "Interactive", label: "Before and after slider", text: "Drag a handle across one photo to compare before and after.", price: 300, group: "Special effects" },
  { id: "fxEmber", cat: "Showpiece", label: "Burn-through reveal", text: "The photo burns away with a glowing edge to show the next one.", price: 500, group: "Special effects" },
  { id: "fxParticleImage", cat: "Showpiece", label: "Particle photo", text: "A photo made of tiny squares that swirl apart and rebuild.", price: 500, group: "Special effects" },
  { id: "fxPixelReveal", cat: "Scroll", label: "Pixel reveal", text: "A photo appears through a sweep of square blocks clearing away.", price: 300, group: "Special effects" },
  { id: "fxPixelSculpt", cat: "Interactive", label: "3D tile photo", text: "A photo built from raised tiles that ripple under the pointer.", price: 550, group: "Special effects" },
  { id: "fxLiquidReveal", cat: "Interactive", label: "Liquid reveal", text: "A soft trail behind the pointer shows a second photo through the first.", price: 450, group: "Special effects" },
  { id: "fxScrollMask", cat: "Scroll", label: "Window reveal", text: "A photo seen through a small window that opens to fill the frame on scroll.", price: 350, group: "Special effects" },
  { id: "fxPortal", cat: "Scroll", label: "Frame-in-frame zoom", text: "Scroll flies through frames nested one inside the next.", price: 500, group: "Special effects" },
  { id: "fxTileReveal", cat: "Scroll", label: "Tile headline reveal", text: "Photo tiles fly in and lock together, then the headline appears.", price: 450, group: "Special effects" },
  { id: "fxCarousel", cat: "Interactive", label: "Drag carousel", text: "Visitors drag or swipe through your photos or products.", price: 400, group: "Special effects" },
  { id: "fxMagnetic", cat: "Interactive", label: "Magnetic buttons", text: "Buttons lean towards the mouse when it comes near.", price: 200, group: "Special effects" },
  { id: "fxLayout", cat: "Interactive", label: "Smooth filter shuffle", text: "Pick a category and the cards slide smoothly into their new places.", price: 450, group: "Special effects" },
  { id: "fxMarquee", cat: "Interactive", label: "Moving logo strip", text: "Client logos or words glide past in an endless line.", price: 200, group: "Special effects" },
  { id: "fxSpring", cat: "Interactive", label: "Bouncy springs", text: "Cards and buttons spring back with a soft bounce when pressed or dragged.", price: 250, group: "Special effects" },
  // React Bits: GlareHover, Stack.
  { id: "fxGlare", cat: "Interactive", label: "Glare on hover", text: "A flash of light crosses a photo or card when the mouse passes over it.", price: 200, group: "Special effects" },
  { id: "fxDeck", cat: "Interactive", label: "Swipe photo deck", text: "Photos sit in a fanned pile. Visitors swipe the top one away to see the next.", price: 350, group: "Special effects" },
  { id: "fxSpotlight", cat: "Showpiece", label: "Spotlight glow", text: "A soft light follows the mouse across dark cards.", price: 300, group: "Special effects" },
  { id: "fxAurora", cat: "Showpiece", label: "Aurora background", text: "Slow, glowing colours drift behind your banner.", price: 300, group: "Special effects" },
  { id: "fxNeon", cat: "Showpiece", label: "Neon reveal", text: "A neon tube flickers on above your banner and pours light down to reveal it.", price: 350, group: "Special effects" },
  { id: "fxNeural", cat: "Showpiece", label: "Neural flash", text: "Glowing threads fire and fade behind your banner, like a thought firing.", price: 350, group: "Special effects" },
  { id: "fxGlowWave", cat: "Showpiece", label: "Glowing wave", text: "One soft, glowing wave rolls slowly across your banner.", price: 300, group: "Special effects" },
  { id: "fxCircuit", cat: "Showpiece", label: "Circuit flash", text: "A dot-matrix backdrop with tracking boxes and live coordinates, for a tech feel.", price: 350, group: "Special effects" },
  { id: "fxNeuralFloat", cat: "Showpiece", label: "Neural float", text: "Soft streaks of violet light drift slowly out from a glowing centre.", price: 300, group: "Special effects" },
  { id: "fxRising", cat: "Showpiece", label: "Rising lines", text: "Thin lines of light rise from a warm, glowing horizon behind your banner.", price: 300, group: "Special effects" },
  { id: "fxFallingRays", cat: "Showpiece", label: "Falling rays", text: "Rays of light fan down from above, with bright pulses sliding along them.", price: 300, group: "Special effects" },
  { id: "fxAuroraBeam", cat: "Showpiece", label: "Aurora beam", text: "A broad beam of green and violet light sweeps slowly across your banner.", price: 300, group: "Special effects" },
  { id: "fxAxialBeam", cat: "Showpiece", label: "Rising rays", text: "Soft, warm rays of light rise from below the banner and slowly sway.", price: 300, group: "Special effects" },
  { id: "fxStipple", cat: "Showpiece", label: "Stipple gradient", text: "A slowly folding colour gradient drawn in fine dots, like a print.", price: 300, group: "Special effects" },
  { id: "fxSwirl", cat: "Showpiece", label: "Swirl blend", text: "Vivid colours swirl and blend like silk behind your banner.", price: 300, group: "Special effects" },
  { id: "fxWatercolor", cat: "Showpiece", label: "Watercolour", text: "Two colours bleed softly into each other, like wet watercolour.", price: 300, group: "Special effects" },
  { id: "fxBars", cat: "Showpiece", label: "Gradient bars", text: "Glowing vertical bars rise and fall in a wave behind your banner.", price: 250, group: "Special effects" },
  { id: "fxAuroraBlur", cat: "Showpiece", label: "Aurora glow", text: "A soft, blurred aurora of green, teal and violet glows above your banner.", price: 300, group: "Special effects" },
  { id: "fxLoops", cat: "Showpiece", label: "Colour loops", text: "Rings of colour loop outward from the centre of the section.", price: 300, group: "Special effects" },
  { id: "fxFilaments", cat: "Showpiece", label: "Luminous filaments", text: "Fine glowing fibres fan out from a bright point of light.", price: 350, group: "Special effects" },
  { id: "fxVoxel", cat: "Showpiece", label: "Voxel sea", text: "A curved horizon of square blocks that rolls like a calm sea.", price: 350, group: "Special effects" },
  { id: "fxGalaxy", cat: "Showpiece", label: "Spiral galaxy", text: "A tilted galaxy turns slowly, its stars streaming around the arms.", price: 350, group: "Special effects" },
  { id: "fxStarGlobe", cat: "Showpiece", label: "Star globe", text: "A slowly turning globe of stars joined by fine lines.", price: 350, group: "Special effects" },
  { id: "fxTide", cat: "Showpiece", label: "Particle tide", text: "An ocean of glowing dots rolls towards visitors in slow waves.", price: 350, group: "Special effects" },
  { id: "fxRisingStars", cat: "Showpiece", label: "Rising stars", text: "Stars rise from below the banner on trails that fade behind them.", price: 300, group: "Special effects" },
  { id: "fxCanyon", cat: "Showpiece", label: "Canyon flight", text: "An endless flight down a dark canyon behind your banner.", price: 400, group: "Special effects" },
  { id: "fxBeam", cat: "Showpiece", label: "Border light beam", text: "A light runs around the edge of a card or button to draw the eye.", price: 250, group: "Special effects" },
  { id: "fxConfetti", cat: "Showpiece", label: "Confetti burst", text: "Confetti bursts when visitors press a button, such as after booking.", price: 200, group: "Special effects" },
  // React Bits: Waves, DotField.
  { id: "fxWaves", cat: "Showpiece", label: "Flowing line waves", text: "Fine lines wave behind your banner and bend away from the mouse.", price: 350, group: "Special effects" },
  { id: "fxDots", cat: "Showpiece", label: "Glowing dot grid", text: "A field of dots behind your banner swells and glows around the mouse.", price: 350, group: "Special effects" },
  { id: "fxGlass", cat: "Showpiece", label: "Glass shatter", text: "Your banner breaks like glass and the pieces fly away to show the page.", price: 900, group: "Special effects" },
  { id: "fxShip", cat: "Showpiece", label: "Ship glide", text: "A ship sails across a wave as visitors scroll, with your route or a short line.", price: 900, group: "Special effects" },
];
/** "Effect" for a special effect, "Feature" for the rest: the label used on the price list. */
export const addonKind = (a: Pick<Addon, "group">) => (a.group === "Special effects" ? "Effect" : "Feature");
/** "+RM 300", or "Quoted separately" for an item without a fixed price. */
export const addonPrice = (a: Pick<Addon, "price"> & Partial<Pick<Addon, "group">>) =>
  a.price == null ? "Quoted separately" : `+${rm(a.price)}${a.group === "Special effects" ? " per section" : ""}`;
export const addonOf = (id: string) => addons.find((a) => a.id === id);

/** Price tag for an animation template, such as "+RM 80 per section", or "" when it is free. */
export const animationTag = (id: string) => (animationPrice(id) ? `+${rm(animationPrice(id))} per section` : "");

/** Animation choices for one section: the site-wide one first, then every template with its price. */
export const sectionMotionChoices = (siteMotion: string) => [
  { v: "site", label: `Same as the site (${motions.find((m) => m.value === (siteMotion || "none"))?.label ?? "No animation"})`, price: animationPrice(siteMotion) },
  ...basicMotions.map((m) => ({ v: m.value, label: m.value === "none" ? "None" : m.label, price: animationPrice(m.value) })),
];

/** Free basic animation covers this many content sections; each one after that costs lookPrices.animation. */
export const FREE_ANIMATED_SECTIONS = 6;

/** What one content section does: stays still, plays a basic animation, has a video, or has a special effect. */
export type Look = "static" | "animation" | "video" | "effect";
/** Price per section. Animation is free on the first FREE_ANIMATED_SECTIONS sections; effects are priced one by one. Placeholders. */
export const lookPrices = { static: 0, animation: 80, video: 300 } as const;
export const looks: { id: Look; label: string; price: string; text: string }[] = [
  { id: "static", label: "Static", price: "Free", text: "Stays still. Clean and fast." },
  { id: "animation", label: "Animation", price: `Free on ${FREE_ANIMATED_SECTIONS}, then +RM ${lookPrices.animation}`, text: "Fades, rises or slides in as visitors scroll." },
  { id: "video", label: "Video", price: `+RM ${lookPrices.video}`, text: "A looping video plays behind the section." },
  { id: "effect", label: "Special effect", price: "From +RM 200", text: "A showpiece, such as a 3D photo ring or text that types itself." },
];

type BriefLook = Pick<Brief, "motion" | "fxSections" | "addons">;
/** The special effect a section has, if any. */
export const sectionEffect = (sid: string, brief: Pick<Brief, "fxSections" | "addons">) =>
  Object.entries(brief.fxSections ?? {}).find(([id, sids]) => (brief.addons ?? []).includes(id) && sids.includes(sid))?.[0];
/** What a section does. A special effect wins; then the section's own choice; then whether it moves. */
export function sectionLook(props: Record<string, unknown> | undefined, brief: BriefLook): Look {
  if (sectionEffect(String(props?.id), brief)) return "effect";
  if (props?.look === "video" || props?.look === "static") return props.look;
  return sectionMotion(props, brief) !== "none" || sectionParts(props).length ? "animation" : "static";
}

/** Content sections that play a basic animation. */
export const animatedSectionCount = (pages: { data: { content?: unknown } }[], brief: BriefLook) =>
  pages.reduce((n, p) => n + ((p.data.content ?? []) as { type: string; props: Record<string, unknown> }[]).filter((b) => !FREE_SECTIONS.has(b.type) && sectionLook(b.props, brief) === "animation").length, 0);

/** Section types that are free in every package. */
export const FREE_SECTIONS = new Set(["Navbar", "Footer"]);

export const packageOf = (brief: Pick<Brief, "siteKind" | "package">): Package => packages[brief.package ?? (brief.siteKind === "basic" ? "business" : "landing")];

export const rm = (n: number) => `${CURRENCY} ${n.toLocaleString("en-MY")}`;

export const animationPrice = (id: string | undefined) => (ANIMATION_PRICING ? (animationPrices[id || "none"] ?? 0) : 0);

/** Price for animating one part inside a section (a title, the buttons, the cards...): half the section price. Placeholder. */
export const partPrice = (id: string | undefined) => Math.round(animationPrice(id) / 2);

/** The animated parts of one section, as [part, animation] pairs with a price. */
export const sectionParts = (props: Record<string, unknown> | undefined) =>
  Object.entries((props?.parts ?? {}) as Record<string, string>).filter(([, m]) => !!m && m !== "none");

type Block = { type: string; props?: Record<string, unknown> };
type PageLike = { name: string; data: { content?: unknown[] } };

/** `part` lines count single parts inside sections; the others count whole sections. */
export type AnimationLine = { id: string; count: number; each: number; total: number; part?: boolean };
/** A charge for what sections do: animation beyond the free ones, videos, and each special effect. */
export type LookLine = { id: string; label: string; count: number; each: number; total: number; quoted?: boolean };

export type Quote = {
  pkg: Package;
  pages: number;
  sections: number;
  extraPages: number;
  extraSections: number;
  extraPagesTotal: number;
  extraSectionsTotal: number;
  animations: AnimationLine[];
  animationsTotal: number;
  looks: LookLine[];
  looksTotal: number;
  /** Optional features picked, with their prices. */
  addons: Addon[];
  addonsTotal: number;
  /** Total in RM. Leaves out the package price while that price is still to be confirmed. */
  total: number;
  priceConfirmed: boolean;
  /** True when the package was picked for the client as the best value. */
  auto?: boolean;
};

/** The animation a section actually plays: its own choice, or the site-wide one. */
export const sectionMotion = (props: Record<string, unknown> | undefined, brief: Pick<Brief, "motion">) => {
  const own = typeof props?.motion === "string" ? props.motion : "site";
  return own && own !== "site" ? own : brief.motion || "none";
};

/**
 * The quote for every package, the recommended one first. A package that holds all the site's pages comes before
 * one that would need extra pages bought on top (a 3-page site is never sold the one-page Starter), then the
 * cheapest total wins, then the smaller package.
 */
export function packageQuotes(brief: Brief, pages: PageLike[]): Quote[] {
  const outgrown = (q: Quote) => (q.extraPages > 0 ? 1 : 0);
  return (Object.keys(packages) as PackageId[])
    .map((id) => quote({ ...brief, package: id, packageChosen: true }, pages))
    .sort((a, b) => outgrown(a) - outgrown(b) || a.total - b.total || a.pkg.pages - b.pkg.pages);
}

/** The quote with the package the client picked, or the best-value package when they have not picked one. */
export function quote(brief: Brief, pages: PageLike[]): Quote {
  if (!brief.packageChosen) return { ...packageQuotes(brief, pages)[0], auto: true };
  const pkg = packageOf(brief);
  // Once the site has pages, only the real pages count; the plan in the brief is only used before then.
  const planned = brief.siteKind === "basic" ? 1 + (brief.sitePages?.length ?? 0) : 1;
  const pageCount = pages.length || planned;
  const blocks = pages.flatMap((p) => (p.data.content ?? []) as Block[]).filter((b) => !FREE_SECTIONS.has(b.type));

  const byAnim = new Map<string, number>();
  for (const b of blocks) {
    const m = sectionMotion(b.props, brief);
    if (animationPrice(m) > 0) byAnim.set(m, (byAnim.get(m) ?? 0) + 1);
  }
  // Parts can move in any section, the free navbar and footer too.
  const byPart = new Map<string, number>();
  for (const b of pages.flatMap((p) => (p.data.content ?? []) as Block[])) for (const [, m] of sectionParts(b.props)) byPart.set(m, (byPart.get(m) ?? 0) + 1);
  const animations: AnimationLine[] = [
    ...[...byAnim].map(([id, count]) => ({ id, count, each: animationPrice(id), total: count * animationPrice(id) })),
    ...[...byPart].map(([id, count]) => ({ id, count, each: partPrice(id), total: count * partPrice(id), part: true })),
  ];
  const animationsTotal = animations.reduce((t, a) => t + a.total, 0);

  const extraPages = Math.max(0, pageCount - pkg.pages);
  const extraSections = Math.max(0, blocks.length - pkg.sections);
  const extraPagesTotal = extraPages * extras.page;
  const extraSectionsTotal = extraSections * extras.section;
  const chosen = new Set(brief.addons ?? []);
  const all = [...chosen]
    .filter((id) => !Object.entries(addonIncludes).some(([big, small]) => small === id && chosen.has(big)))
    .map(addonOf)
    .filter((a): a is Addon => !!a);
  // Special effects are charged per section below, not once like a feature.
  const picked = all.filter((a) => a.group !== "Special effects");
  const lookOf = blocks.map((b) => sectionLook(b.props, brief));
  const extraAnimated = Math.max(0, lookOf.filter((l) => l === "animation").length - FREE_ANIMATED_SECTIONS);
  const videos = lookOf.filter((l) => l === "video").length;
  const ids = new Set(pages.flatMap((p) => (p.data.content ?? []) as Block[]).map((b) => String(b.props?.id)));
  const looksLines: LookLine[] = [
    ...(extraAnimated ? [{ id: "animation", label: `Animation after the free ${FREE_ANIMATED_SECTIONS}`, count: extraAnimated, each: lookPrices.animation, total: extraAnimated * lookPrices.animation }] : []),
    ...(videos ? [{ id: "video", label: "Video section", count: videos, each: lookPrices.video, total: videos * lookPrices.video }] : []),
    ...all
      .filter((a) => a.group === "Special effects")
      .map((a) => {
        const count = Math.max(1, (brief.fxSections?.[a.id] ?? []).filter((sid) => ids.has(sid)).length);
        return { id: a.id, label: a.label, count, each: a.price ?? 0, total: count * (a.price ?? 0), quoted: a.price == null };
      }),
  ];
  const looksTotal = looksLines.reduce((t, l) => t + l.total, 0);
  const addonsTotal = picked.reduce((t, a) => t + (a.price ?? 0), 0);

  return {
    pkg,
    pages: pageCount,
    sections: blocks.length,
    extraPages,
    extraSections,
    extraPagesTotal,
    extraSectionsTotal,
    animations,
    animationsTotal,
    looks: looksLines,
    looksTotal,
    addons: picked,
    addonsTotal,
    total: (pkg.price ?? 0) + extraPagesTotal + extraSectionsTotal + animationsTotal + looksTotal + addonsTotal,
    priceConfirmed: pkg.price !== null,
  };
}

/**
 * What the total leaves out because it gets its own quote: features and effects without a set price, and a new logo.
 * Shown next to every total, so the client knows the total is not the whole bill.
 */
export function quotedItems(brief: Pick<Brief, "needLogo" | "logo">, q: Quote): string[] {
  return [
    ...q.addons.filter((a) => a.price == null).map((a) => a.label),
    ...q.looks.filter((l) => l.quoted).map((l) => l.label),
    ...(brief.needLogo && !brief.logo ? ["Logo design"] : []),
  ];
}

/** The price of the site counted unit by unit: pages and content sections, plus animation and features. */
export function alaCarteQuote(brief: Brief, pages: PageLike[]) {
  const q = quote({ ...brief, packageChosen: true, package: "landing" }, pages);
  const pagesTotal = q.pages * alaCarte.page;
  const sectionsTotal = q.sections * alaCarte.section;
  return { ...q, pagesTotal, sectionsTotal, total: pagesTotal + sectionsTotal + q.animationsTotal + q.looksTotal + q.addonsTotal };
}

/** Plain-text quote for the brief, the prompt and the email to the designer. */
export function quoteText(q: Quote, label: (id: string) => string): string {
  const lines = [
    `Package: ${q.pkg.label} (${q.pkg.summary}): ${q.pkg.price === null ? "price to confirm" : rm(q.pkg.price)}`,
    `Pages: ${q.pages} of ${q.pkg.pages} included`,
    `Content sections: ${q.sections} of ${q.pkg.sections} included (navbar and footer free)`,
  ];
  if (q.extraPages) lines.push(`Extra pages: ${q.extraPages} x ${rm(extras.page)} = ${rm(q.extraPagesTotal)}`);
  if (q.extraSections) lines.push(`Extra sections: ${q.extraSections} x ${rm(extras.section)} = ${rm(q.extraSectionsTotal)}`);
  for (const a of q.animations) lines.push(`Animation, ${label(a.id)}${a.part ? " (single parts)" : ""}: ${a.total ? `${a.count} x ${rm(a.each)} = ${rm(a.total)}` : `${a.count}, free`}`);
  for (const l of q.looks) lines.push(`${l.label}: ${l.quoted ? "quoted separately" : `${l.count} section${l.count > 1 ? "s" : ""} x ${rm(l.each)} = ${rm(l.total)}`}`);
  for (const a of q.addons) lines.push(`${addonKind(a)}, ${a.label}: ${a.price == null ? "quoted separately" : rm(a.price)}`);
  lines.push(`Total: ${rm(q.total)}${q.priceConfirmed ? "" : ` + ${q.pkg.label} package price (to confirm)`}`);
  return lines.join("\n");
}

/** How much the price goes up when the site changes from `before` to `after` (0 when it stays inside the package). */
export const addedCost = (brief: Brief, before: PageLike[], after: PageLike[]) => quote(brief, after).total - quote(brief, before).total;

/** What adding one more section of this type costs now: the extra-section charge plus its animation, if any. */
/**
 * What a change adds for pages and sections only. Customize charges just this; animation is
 * priced and chosen afterwards on the Animation step.
 */
export const structureCost = (brief: Brief, before: PageLike[], after: PageLike[]) => {
  const a = alaCarteQuote(brief, before);
  const b = alaCarteQuote(brief, after);
  return b.pagesTotal + b.sectionsTotal - (a.pagesTotal + a.sectionsTotal);
};

export function nextSectionCost(brief: Brief, pages: PageLike[], type: string) {
  if (FREE_SECTIONS.has(type)) return 0;
  const [first, ...rest] = pages.length ? pages : [{ name: "Home", data: { content: [] } }];
  const after = [{ ...first, data: { ...first.data, content: [...(first.data.content ?? []), { type, props: {} }] } }, ...rest];
  return structureCost(brief, pages, after);
}

/** What adding one more page costs now. */
export const nextPageCost = (brief: Brief, pages: PageLike[]) => structureCost(brief, pages, [...pages, { name: "New", data: { content: [] } }]);

/** Short price label for something a client is about to add. */
export const addTag = (cost: number) => (cost > 0 ? `+${rm(cost)}` : "Included");

/** What makes up a price rise, such as "1 section × RM 250". */
export function chargeReason(brief: Brief, before: PageLike[], after: PageLike[]) {
  const a = alaCarteQuote(brief, before);
  const b = alaCarteQuote(brief, after);
  const parts: string[] = [];
  if (b.pagesTotal > a.pagesTotal) parts.push(`${b.pages - a.pages} page × ${rm(alaCarte.page)}`);
  if (b.sectionsTotal > a.sectionsTotal) parts.push(`${b.sections - a.sections} section × ${rm(alaCarte.section)}`);
  return parts.join(" + ");
}

/** Asks before adding anything that costs extra. Returns true when it is free or the client agrees. */
export function confirmCharge(what: string, cost: number, reason = "") {
  if (cost <= 0) return true;
  return window.confirm(`${what} adds ${rm(cost)} to your price${reason ? `:
${reason}` : "."}

Add it?`);
}
