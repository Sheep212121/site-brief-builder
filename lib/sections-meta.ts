// Plain data about every section type. Used by the editor (pickers, thumbnails)
// and by the prompt generator (plain-English descriptions for the AI).

/** Thumbnail block: [x, y, w, h, kind] in % of the thumbnail. h = heading, t = text, i = image, b = button, c = card */
export type Rect = [number, number, number, number, "h" | "t" | "i" | "b" | "c"];

export type VariantMeta = { value: string; label: string; describe: string; thumb: Rect[] };
export type SectionMeta = { label: string; category: "top" | "content" | "proof" | "convert" | "bottom"; purpose: string; variants: VariantMeta[] };

/** What a section is about, for filtering the section library. A section can sit in more than one. */
export type Topic = "structure" | "company" | "offer" | "credibility" | "visitor";
export const topics: { value: Topic; label: string }[] = [
  { value: "structure", label: "Page structure" },
  { value: "company", label: "Company and people" },
  { value: "offer", label: "Products and services" },
  { value: "credibility", label: "Work and credibility" },
  { value: "visitor", label: "Visitor help" },
];
export const topicOf: Record<string, Topic[]> = {
  Navbar: ["structure"],
  Hero: ["structure"],
  Cta: ["structure"],
  Footer: ["structure"],
  Custom: ["structure"],
  Elements: ["structure"],
  ImageText: ["company"],
  Team: ["company"],
  Values: ["company"],
  Milestones: ["company", "credibility"],
  Stats: ["company", "credibility"],
  Features: ["offer"],
  Pricing: ["offer"],
  Products: ["offer"],
  Process: ["offer", "visitor"],
  Gallery: ["offer", "credibility"],
  Logos: ["credibility"],
  Testimonials: ["credibility"],
  Portfolio: ["credibility"],
  CaseStudy: ["credibility"],
  Faq: ["visitor"],
  Contact: ["visitor"],
  Locations: ["visitor"],
  Insights: ["visitor", "company"],
};

export const sectionMeta: Record<string, SectionMeta> = {
  Navbar: {
    label: "Navigation bar",
    category: "top",
    purpose: "Top navigation with logo, page links and a call-to-action button",
    variants: [
      { value: "logo-left", label: "Logo left", describe: "logo on the left, links and button on the right", thumb: [[6, 40, 18, 20, "h"], [46, 44, 10, 12, "t"], [60, 44, 10, 12, "t"], [74, 36, 20, 28, "b"]] },
      { value: "centered", label: "Centred", describe: "logo centred with the links in a row underneath", thumb: [[38, 18, 24, 20, "h"], [22, 56, 12, 12, "t"], [40, 56, 12, 12, "t"], [58, 56, 12, 12, "t"]] },
      { value: "split", label: "Split", describe: "links on the left, logo in the centre, button on the right", thumb: [[6, 44, 10, 12, "t"], [20, 44, 10, 12, "t"], [40, 38, 20, 24, "h"], [74, 36, 20, 28, "b"]] },
      { value: "links-left", label: "Links beside logo", describe: "logo with the links right beside it on the left, button alone on the right", thumb: [[6, 40, 18, 20, "h"], [28, 44, 10, 12, "t"], [42, 44, 10, 12, "t"], [74, 36, 20, 28, "b"]] },
      { value: "pill", label: "Floating pill", describe: "the whole bar sits inside a rounded capsule that floats away from the page edges", thumb: [[4, 28, 92, 44, "c"], [10, 42, 16, 16, "h"], [44, 45, 9, 10, "t"], [56, 45, 9, 10, "t"], [72, 38, 18, 24, "b"]] },
      { value: "topbar", label: "With info strip", describe: "a thin strip above the bar for a phone number, opening hours or an offer, then logo left, links and button right", thumb: [[0, 0, 100, 22, "c"], [6, 6, 30, 10, "t"], [6, 50, 18, 20, "h"], [46, 54, 10, 12, "t"], [60, 54, 10, 12, "t"], [74, 46, 20, 28, "b"]] },
    ],
  },
  Hero: {
    label: "Hero",
    category: "top",
    purpose: "The first screen: main headline, short supporting line and the primary call-to-action",
    variants: [
      { value: "split-left", label: "Text left", describe: "two columns, text on the left and a tall image on the right", thumb: [[6, 22, 40, 14, "h"], [6, 42, 34, 8, "t"], [6, 58, 16, 12, "b"], [56, 10, 38, 80, "i"]] },
      { value: "split-right", label: "Text right", describe: "two columns, a tall image on the left and text on the right", thumb: [[6, 10, 38, 80, "i"], [54, 22, 40, 14, "h"], [54, 42, 34, 8, "t"], [54, 58, 16, 12, "b"]] },
      { value: "centered", label: "Centred + image", describe: "text block on top with a wide image underneath", thumb: [[20, 8, 60, 12, "h"], [28, 24, 44, 6, "t"], [40, 34, 20, 9, "b"], [8, 50, 84, 44, "i"]] },
      { value: "fullbleed", label: "Full image", describe: "full-width background photo with a dark overlay and white text on top", thumb: [[0, 0, 100, 100, "i"], [10, 30, 50, 14, "c"], [10, 50, 36, 8, "c"], [10, 64, 18, 10, "b"]] },
      { value: "spotlight", label: "Framed spotlight", describe: "framed full-width photograph with an overlapping rounded content card", thumb: [[4, 6, 92, 88, "i"], [10, 24, 48, 56, "c"], [16, 34, 34, 12, "h"], [16, 52, 30, 8, "t"], [16, 66, 18, 10, "b"]] },
      { value: "minimal", label: "Big text only", describe: "very large headline with no image, typography-led", thumb: [[8, 22, 76, 20, "h"], [8, 50, 50, 8, "t"], [8, 66, 18, 12, "b"]] },
    ],
  },
  Logos: {
    label: "Logo strip",
    category: "proof",
    purpose: "Logos of clients, partners or press to build trust",
    variants: [
      { value: "row", label: "Row", describe: "one row of logos spread across the width", thumb: [[6, 44, 14, 12, "t"], [26, 44, 14, 12, "t"], [46, 44, 14, 12, "t"], [66, 44, 14, 12, "t"], [84, 44, 10, 12, "t"]] },
      { value: "grid", label: "Grid", describe: "logos in a bordered grid of tiles", thumb: [[6, 16, 20, 30, "c"], [29, 16, 20, 30, "c"], [52, 16, 20, 30, "c"], [75, 16, 20, 30, "c"], [6, 54, 20, 30, "c"], [29, 54, 20, 30, "c"], [52, 54, 20, 30, "c"], [75, 54, 20, 30, "c"]] },
      { value: "marquee", label: "Moving strip", describe: "one row of logos that slides slowly sideways in a loop, fading at both edges, pausing when hovered and standing still for visitors who reduce motion", thumb: [[2, 44, 14, 12, "t"], [20, 44, 14, 12, "t"], [38, 44, 14, 12, "t"], [56, 44, 14, 12, "t"], [74, 44, 14, 12, "t"], [92, 44, 6, 12, "t"]] },
    ],
  },
  Features: {
    label: "Features / Services",
    category: "content",
    purpose: "What the business offers, as a set of short items",
    variants: [
      { value: "grid-3", label: "3 columns", describe: "three-column grid of cards with an icon, title and short text", thumb: [[6, 10, 40, 10, "h"], [6, 30, 27, 60, "c"], [37, 30, 27, 60, "c"], [68, 30, 27, 60, "c"]] },
      { value: "grid-2", label: "2 columns", describe: "two-column grid of larger cards", thumb: [[6, 10, 40, 10, "h"], [6, 30, 42, 28, "c"], [52, 30, 42, 28, "c"], [6, 62, 42, 28, "c"], [52, 62, 42, 28, "c"]] },
      { value: "list", label: "Heading + list", describe: "heading on the left, a vertical list of items with icons on the right", thumb: [[6, 14, 34, 14, "h"], [6, 34, 28, 6, "t"], [50, 12, 44, 14, "t"], [50, 38, 44, 14, "t"], [50, 64, 44, 14, "t"]] },
      { value: "bento", label: "Bento", describe: "asymmetric bento grid, one large image tile and four smaller tiles", thumb: [[6, 8, 56, 84, "i"], [66, 8, 28, 40, "c"], [66, 52, 28, 40, "c"]] },
      { value: "pinned", label: "Pinned title", describe: "title on the left stays in place on tablets and computers while large numbered cards on the right scroll past it; stacked normally on phones", thumb: [[6, 12, 36, 14, "h"], [6, 32, 28, 6, "t"], [50, 6, 44, 26, "c"], [50, 37, 44, 26, "c"], [50, 68, 44, 26, "c"]] },
    ],
  },
  ImageText: {
    label: "Image + text (About / Story)",
    category: "content",
    purpose: "A story or explanation paired with a photo",
    variants: [
      { value: "image-left", label: "Image left", describe: "image on the left, text on the right", thumb: [[6, 14, 42, 72, "i"], [56, 26, 36, 12, "h"], [56, 44, 38, 22, "t"]] },
      { value: "image-right", label: "Image right", describe: "text on the left, image on the right", thumb: [[6, 26, 36, 12, "h"], [6, 44, 38, 22, "t"], [52, 14, 42, 72, "i"]] },
      { value: "stacked", label: "Stacked", describe: "text on top, a wide panoramic image underneath", thumb: [[6, 8, 50, 12, "h"], [6, 24, 60, 10, "t"], [6, 42, 88, 50, "i"]] },
    ],
  },
  Gallery: {
    label: "Gallery",
    category: "content",
    purpose: "A set of photos: products, work, venue or food",
    variants: [
      { value: "grid", label: "Square grid", describe: "even grid of square photos", thumb: [[6, 8, 27, 40, "i"], [37, 8, 27, 40, "i"], [68, 8, 27, 40, "i"], [6, 52, 27, 40, "i"], [37, 52, 27, 40, "i"], [68, 52, 27, 40, "i"]] },
      { value: "masonry", label: "Masonry", describe: "masonry layout with photos of mixed heights", thumb: [[6, 8, 27, 52, "i"], [37, 8, 27, 30, "i"], [68, 8, 27, 42, "i"], [6, 64, 27, 28, "i"], [37, 42, 27, 50, "i"], [68, 54, 27, 38, "i"]] },
      { value: "carousel", label: "Carousel", describe: "horizontally scrolling row of tall photos", thumb: [[6, 12, 30, 76, "i"], [40, 12, 30, 76, "i"], [74, 12, 26, 76, "i"]] },
      { value: "sideways", label: "Sideways scroll", describe: "on tablets and computers the section holds still and the row of tall photos slides left as the visitor scrolls down, then the page carries on; a swipeable row on phones and for visitors who reduce motion", thumb: [[6, 8, 40, 10, "h"], [2, 26, 26, 66, "i"], [32, 26, 26, 66, "i"], [62, 26, 26, 66, "i"], [92, 26, 6, 66, "i"]] },
    ],
  },
  Stats: {
    label: "Numbers / Stats",
    category: "proof",
    purpose: "Key numbers that prove experience or results",
    variants: [
      { value: "row", label: "Row", describe: "numbers in one row separated by thin lines", thumb: [[6, 36, 18, 18, "h"], [30, 36, 18, 18, "h"], [54, 36, 18, 18, "h"], [78, 36, 18, 18, "h"]] },
      { value: "cards", label: "Cards", describe: "each number in its own card", thumb: [[6, 26, 20, 48, "c"], [29, 26, 20, 48, "c"], [52, 26, 20, 48, "c"], [75, 26, 20, 48, "c"]] },
    ],
  },
  Testimonials: {
    label: "Testimonials",
    category: "proof",
    purpose: "Quotes from happy customers",
    variants: [
      { value: "cards", label: "3 cards", describe: "three quote cards side by side with name, role and photo", thumb: [[6, 20, 27, 62, "c"], [37, 20, 27, 62, "c"], [68, 20, 27, 62, "c"]] },
      { value: "single", label: "One big quote", describe: "one large featured quote with star rating", thumb: [[20, 18, 60, 30, "h"], [38, 58, 24, 8, "t"], [44, 72, 12, 12, "i"]] },
      { value: "carousel", label: "Carousel", describe: "horizontally scrolling quote cards", thumb: [[6, 20, 40, 62, "c"], [50, 20, 40, 62, "c"], [94, 20, 6, 62, "c"]] },
    ],
  },
  Pricing: {
    label: "Pricing / Packages",
    category: "convert",
    purpose: "Plans or packages with prices",
    variants: [
      { value: "cards", label: "Cards", describe: "plan cards side by side, the recommended plan highlighted", thumb: [[6, 14, 27, 76, "c"], [37, 8, 27, 84, "b"], [68, 14, 27, 76, "c"]] },
      { value: "table", label: "Rows", describe: "plans as horizontal rows: name and price, features, button", thumb: [[6, 16, 88, 18, "c"], [6, 40, 88, 18, "c"], [6, 64, 88, 18, "c"]] },
    ],
  },
  Team: {
    label: "Team",
    category: "content",
    purpose: "The people behind the business",
    variants: [
      { value: "grid", label: "Photo grid", describe: "grid of portrait photos with name and role underneath", thumb: [[6, 14, 20, 56, "i"], [29, 14, 20, 56, "i"], [52, 14, 20, 56, "i"], [75, 14, 20, 56, "i"]] },
      { value: "list", label: "Compact list", describe: "two-column list with round avatars", thumb: [[6, 18, 12, 20, "i"], [22, 22, 24, 10, "t"], [54, 18, 12, 20, "i"], [70, 22, 24, 10, "t"], [6, 56, 12, 20, "i"], [22, 60, 24, 10, "t"]] },
    ],
  },
  Faq: {
    label: "FAQ",
    category: "convert",
    purpose: "Answers to common questions",
    variants: [
      { value: "accordion", label: "Accordion", describe: "centred accordion, click a question to open the answer", thumb: [[24, 8, 52, 12, "h"], [20, 30, 60, 12, "c"], [20, 48, 60, 12, "c"], [20, 66, 60, 12, "c"]] },
      { value: "side", label: "Heading left", describe: "heading on the left, accordion on the right", thumb: [[6, 14, 28, 14, "h"], [42, 14, 52, 14, "c"], [42, 34, 52, 14, "c"], [42, 54, 52, 14, "c"]] },
      { value: "two-column", label: "Open 2 columns", describe: "all questions and answers visible in two columns", thumb: [[6, 8, 40, 10, "h"], [6, 30, 40, 24, "t"], [54, 30, 40, 24, "t"], [6, 62, 40, 24, "t"], [54, 62, 40, 24, "t"]] },
    ],
  },
  Cta: {
    label: "Call to action",
    category: "convert",
    purpose: "A strong prompt for the visitor to take the main action",
    variants: [
      { value: "band", label: "Full band", describe: "full-width band with headline and buttons", thumb: [[20, 24, 60, 16, "h"], [30, 46, 40, 8, "t"], [38, 62, 24, 12, "b"]] },
      { value: "boxed", label: "Boxed", describe: "a coloured rounded box inside the page width", thumb: [[8, 14, 84, 72, "b"], [22, 34, 56, 14, "c"], [36, 56, 28, 10, "c"]] },
      { value: "split", label: "With image", describe: "headline and buttons on the left, photo on the right", thumb: [[6, 28, 40, 14, "h"], [6, 48, 30, 8, "t"], [6, 62, 18, 12, "b"], [54, 14, 40, 72, "i"]] },
    ],
  },
  Contact: {
    label: "Contact",
    category: "convert",
    purpose: "How to reach the business",
    variants: [
      { value: "details-form", label: "Details + form", describe: "contact details on the left, enquiry form on the right", thumb: [[6, 20, 28, 8, "t"], [6, 34, 28, 8, "t"], [6, 48, 28, 8, "t"], [44, 12, 50, 76, "c"]] },
      { value: "form-only", label: "Form only", describe: "just the enquiry form", thumb: [[6, 10, 40, 10, "h"], [6, 28, 60, 62, "c"]] },
      { value: "details-map", label: "Details + map", describe: "contact details on the left, embedded map on the right", thumb: [[6, 20, 28, 8, "t"], [6, 34, 28, 8, "t"], [6, 48, 28, 8, "t"], [44, 12, 50, 76, "i"]] },
    ],
  },
  Footer: {
    label: "Footer",
    category: "bottom",
    purpose: "Bottom of every page: links, legal and contact",
    variants: [
      { value: "columns", label: "Link columns", describe: "brand name plus three columns of links, copyright underneath", thumb: [[6, 20, 24, 12, "h"], [44, 20, 14, 30, "t"], [62, 20, 14, 30, "t"], [80, 20, 14, 30, "t"], [6, 74, 88, 6, "t"]] },
      { value: "simple", label: "One line", describe: "a single row with brand name, links and copyright", thumb: [[6, 44, 18, 12, "h"], [36, 46, 28, 8, "t"], [76, 46, 18, 8, "t"]] },
      { value: "big", label: "Big brand name", describe: "oversized brand name, then link columns", thumb: [[6, 12, 70, 28, "h"], [44, 50, 14, 22, "t"], [62, 50, 14, 22, "t"], [80, 50, 14, 22, "t"]] },
    ],
  },
  Values: {
    label: "Values",
    category: "content",
    purpose: "What the business stands for, as a few short principles",
    variants: [
      { value: "cards", label: "Cards", describe: "three cards side by side, each with an icon, a short title and one sentence", thumb: [[6, 10, 40, 10, "h"], [6, 30, 27, 60, "c"], [37, 30, 27, 60, "c"], [68, 30, 27, 60, "c"]] },
      { value: "numbered", label: "Numbered", describe: "a two-column list with large numbers 01, 02, 03 and a thin line above each value, no cards", thumb: [[6, 8, 40, 10, "h"], [6, 30, 8, 12, "h"], [18, 32, 28, 16, "t"], [54, 30, 8, 12, "h"], [66, 32, 28, 16, "t"], [6, 62, 8, 12, "h"], [18, 64, 28, 16, "t"]] },
    ],
  },
  Milestones: {
    label: "Milestones / History",
    category: "content",
    purpose: "The story of the business as dated steps",
    variants: [
      { value: "timeline", label: "Timeline", describe: "a vertical timeline line with a dot per milestone, the year on the left and the title and text on the right", thumb: [[6, 6, 40, 10, "h"], [8, 24, 1, 70, "t"], [14, 26, 12, 10, "h"], [32, 26, 50, 10, "t"], [14, 48, 12, 10, "h"], [32, 48, 50, 10, "t"], [14, 70, 12, 10, "h"], [32, 70, 50, 10, "t"]] },
      { value: "row", label: "Row", describe: "milestones in one row of four columns, each with a dot on a shared line, the year large, then title and text", thumb: [[6, 10, 40, 10, "h"], [6, 36, 88, 2, "t"], [6, 44, 14, 10, "h"], [29, 44, 14, 10, "h"], [52, 44, 14, 10, "h"], [75, 44, 14, 10, "h"], [6, 60, 18, 16, "t"], [29, 60, 18, 16, "t"], [52, 60, 18, 16, "t"], [75, 60, 18, 16, "t"]] },
    ],
  },
  Process: {
    label: "Process / How it works",
    category: "content",
    purpose: "The steps a customer goes through, from first contact to result",
    variants: [
      { value: "steps", label: "Steps in a row", describe: "four numbered steps side by side, joined by a dashed line through the number circles", thumb: [[6, 10, 40, 10, "h"], [6, 38, 88, 1, "t"], [6, 32, 10, 14, "b"], [29, 32, 10, 14, "b"], [52, 32, 10, 14, "b"], [75, 32, 10, 14, "b"], [6, 56, 18, 22, "t"], [29, 56, 18, 22, "t"], [52, 56, 18, 22, "t"], [75, 56, 18, 22, "t"]] },
      { value: "split", label: "Heading left", describe: "heading on the left, numbered steps stacked on the right", thumb: [[6, 14, 34, 14, "h"], [6, 34, 28, 6, "t"], [50, 12, 8, 12, "b"], [62, 12, 32, 14, "t"], [50, 38, 8, 12, "b"], [62, 38, 32, 14, "t"], [50, 64, 8, 12, "b"], [62, 64, 32, 14, "t"]] },
    ],
  },
  Portfolio: {
    label: "Portfolio / Our work",
    category: "proof",
    purpose: "Past projects shown as large pictures with a title and type of work",
    variants: [
      { value: "grid", label: "2 columns", describe: "two-column grid of large project images, each with title, type of work and an arrow", thumb: [[6, 8, 42, 36, "i"], [52, 8, 42, 36, "i"], [6, 48, 20, 6, "t"], [52, 48, 20, 6, "t"], [6, 60, 42, 32, "i"], [52, 60, 42, 32, "i"]] },
      { value: "featured", label: "One large", describe: "one tall featured project on the left, two smaller projects stacked on the right", thumb: [[6, 8, 42, 84, "i"], [52, 8, 42, 36, "i"], [52, 52, 42, 36, "i"]] },
    ],
  },
  CaseStudy: {
    label: "Case study",
    category: "proof",
    purpose: "One project told in depth: the challenge, what was done, and the result in numbers",
    variants: [
      { value: "split", label: "Image left", describe: "tall image on the left; client name, title, challenge, solution, result and a big result number on the right", thumb: [[6, 8, 42, 84, "i"], [56, 12, 20, 6, "t"], [56, 24, 36, 12, "h"], [56, 42, 36, 10, "t"], [56, 56, 36, 10, "t"], [56, 74, 20, 14, "h"]] },
      { value: "stacked", label: "Wide image", describe: "title on top, a wide panoramic image, then challenge, solution, result and the big number in four columns", thumb: [[6, 6, 44, 10, "h"], [6, 22, 88, 42, "i"], [6, 72, 18, 18, "t"], [29, 72, 18, 18, "t"], [52, 72, 18, 18, "t"], [75, 72, 18, 18, "h"]] },
    ],
  },
  Insights: {
    label: "Insights / Blog",
    category: "content",
    purpose: "Latest articles, news or tips, to show expertise and keep the site fresh",
    variants: [
      { value: "cards", label: "3 cards", describe: "three article cards with an image, category and date, and the article title", thumb: [[6, 8, 40, 10, "h"], [6, 26, 27, 36, "i"], [37, 26, 27, 36, "i"], [68, 26, 27, 36, "i"], [6, 68, 24, 12, "t"], [37, 68, 24, 12, "t"], [68, 68, 24, 12, "t"]] },
      { value: "list", label: "List", describe: "a plain list of articles: date, title, category and an arrow on each row, separated by thin lines", thumb: [[6, 8, 40, 10, "h"], [6, 28, 12, 8, "t"], [22, 28, 50, 8, "h"], [6, 48, 12, 8, "t"], [22, 48, 50, 8, "h"], [6, 68, 12, 8, "t"], [22, 68, 50, 8, "h"]] },
    ],
  },
  Locations: {
    label: "Locations / Branches",
    category: "convert",
    purpose: "Where to find the business when it has more than one place",
    variants: [
      { value: "cards", label: "Cards", describe: "a card per location with a photo, name, address and opening hours", thumb: [[6, 8, 40, 10, "h"], [6, 26, 27, 66, "c"], [37, 26, 27, 66, "c"], [68, 26, 27, 66, "c"]] },
      { value: "map", label: "List + map", describe: "a list of locations on the left and one map with a pin for each on the right", thumb: [[6, 14, 30, 10, "t"], [6, 34, 30, 10, "t"], [6, 54, 30, 10, "t"], [44, 10, 50, 80, "i"]] },
    ],
  },
  Products: {
    label: "Products / Shop",
    category: "convert",
    purpose: "Things the business sells, with a photo, name and price",
    variants: [
      { value: "grid", label: "4 columns", describe: "four-column grid of square product photos with name, short note and price", thumb: [[6, 8, 40, 10, "h"], [6, 26, 20, 40, "i"], [29, 26, 20, 40, "i"], [52, 26, 20, 40, "i"], [75, 26, 20, 40, "i"], [6, 72, 16, 8, "t"], [29, 72, 16, 8, "t"], [52, 72, 16, 8, "t"], [75, 72, 16, 8, "t"]] },
      { value: "featured", label: "One featured", describe: "one large featured product card with a buy button on the left, four smaller products on the right", thumb: [[6, 8, 42, 84, "c"], [52, 8, 20, 40, "i"], [75, 8, 20, 40, "i"], [52, 52, 20, 40, "i"], [75, 52, 20, 40, "i"]] },
    ],
  },
  Elements: {
    label: "Your own block",
    category: "content",
    purpose: "Headings, text, images, buttons, icons, videos and maps you place one by one",
    variants: [
      { value: "stack", label: "One under another", describe: "the elements stacked in one column", thumb: [[20, 14, 60, 14, "h"], [20, 36, 60, 8, "t"], [20, 50, 60, 26, "i"], [20, 82, 22, 10, "b"]] },
      { value: "cols-2", label: "2 columns", describe: "two equal columns side by side on tablet and desktop, stacking on phones", thumb: [[6, 16, 42, 68, "c"], [52, 16, 42, 68, "c"]] },
      { value: "cols-3", label: "3 columns", describe: "three equal columns side by side on tablet and desktop, stacking on phones", thumb: [[6, 18, 27, 64, "c"], [37, 18, 27, 64, "c"], [68, 18, 27, 64, "c"]] },
      { value: "row", label: "Side by side", describe: "the elements side by side in a row that wraps on small screens", thumb: [[6, 24, 40, 52, "i"], [54, 30, 40, 12, "h"], [54, 48, 40, 8, "t"], [54, 62, 18, 12, "b"]] },
      { value: "free", label: "Free canvas (Canva)", describe: "freeform Canva/Figma canvas on tablet and desktop where each element sits at exact X/Y coordinates and custom width/height with layering; stacks cleanly on phones", thumb: [[8, 12, 42, 16, "h"], [56, 16, 36, 56, "i"], [10, 38, 38, 12, "t"], [14, 62, 24, 14, "b"]] },
    ],
  },
  Custom: {
    label: "Custom section",
    category: "content",
    purpose: "Anything not in the list, described in words",
    variants: [{ value: "custom", label: "Describe it", describe: "custom section described by the client", thumb: [[10, 14, 80, 72, "c"]] }],
  },
};

export const variantOf = (type: string, value: string) => sectionMeta[type]?.variants.find((v) => v.value === value);
