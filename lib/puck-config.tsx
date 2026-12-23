"use client";

import { createContext, useContext } from "react";
import type { Config, Fields } from "@puckeditor/core";
import { fontPairs, motions, type Brief } from "./brief";
import { animationPrice, rm } from "./pricing";
import * as S from "@/components/sections/sections";
import * as E from "@/components/sections/elements";
import { ThemeRoot } from "@/components/sections/SiteContext";
import { alignField, backgroundField, spacingField, variantField } from "@/components/editor/fields";
import { defaultSpacing, SectionFiles, SectionLook, ShowOn, type CommonProps } from "@/components/sections/shared";
import { sectionMeta } from "./sections-meta";
import { useBuilder } from "./store";

type Components = {
  Navbar: S.NavbarProps;
  Hero: S.HeroProps;
  Logos: S.LogosProps;
  Features: S.FeaturesProps;
  ImageText: S.ImageTextProps;
  Gallery: S.GalleryProps;
  Stats: S.StatsProps;
  Testimonials: S.TestimonialsProps;
  Pricing: S.PricingProps;
  Team: S.TeamProps;
  Faq: S.FaqProps;
  Cta: S.CtaProps;
  Contact: S.ContactProps;
  Footer: S.FooterProps;
  Custom: S.CustomProps;
  Values: S.ValuesProps;
  Milestones: S.MilestonesProps;
  Process: S.ProcessProps;
  Portfolio: S.PortfolioProps;
  CaseStudy: S.CaseStudyProps;
  Insights: S.InsightsProps;
  Locations: S.LocationsProps;
  Products: S.ProductsProps;
  Elements: E.ElementsProps;
};

export type BuilderConfig = Config<Components>;

const text = (label: string) => ({ type: "text" as const, label });
const area = (label: string) => ({ type: "textarea" as const, label });

/** Fields every section shares, in the order the client sees them. */
function common(type: string, { title = true }: { title?: boolean } = {}) {
  const head = title ? { heading: text("Title"), subheading: area("Subtitle") } : {};
  return {
    layout: { variant: variantField(type) },
    head,
    style: {
      titleAlign: alignField,
      titleSize: {
        type: "radio" as const,
        label: "Title size",
        options: [
          { label: "Small", value: "small" },
          { label: "Normal", value: "default" },
          { label: "Large", value: "large" },
          { label: "Extra large", value: "xlarge" },
        ],
      },
      background: backgroundField,
      spacing: spacingField,
      ...(type === "Navbar" || type === "Footer"
        ? {}
        : {
            height: {
              type: "radio" as const,
              label: "Section height",
              options: [
                { label: "Fit the content", value: "fit" },
                { label: "Full screen", value: "screen" },
              ],
            },
          }),
      bgColor: text("Section colour (hex, empty = same as the site)"),
      textColor: text("Text colour (hex, empty = auto)"),
      accentColor: text("Button colour (hex, empty = same as the site)"),
      fonts: {
        type: "select" as const,
        label: "Fonts for this section",
        options: [{ label: "Same as the site", value: "" }, ...fontPairs.map((f) => ({ label: `${f.label} (${f.heading})`, value: f.value }))],
      },
      fontWeight: {
        type: "select" as const,
        label: "Heading weight",
        options: [
          { label: "Same as the site", value: "site" },
          { label: "Normal (400)", value: "400" },
          { label: "Medium (500)", value: "500" },
          { label: "Semibold (600)", value: "600" },
          { label: "Bold (700)", value: "700" },
        ],
      },
      titlePx: { type: "number" as const, label: "Heading size (px, empty = auto)", min: 16, max: 120 },
      bodyPx: { type: "number" as const, label: "Body size (px, empty = auto)", min: 12, max: 36 },
      radius: { type: "number" as const, label: "Corner radius (px, empty = site)", min: 0, max: 60 },
      motion: {
        type: "select" as const,
        label: "Animation for this section",
        options: [
          { label: "Same as the site", value: "site" },
          ...motions.map((m) => ({ label: `${m.value === "none" ? "None" : m.label}${animationPrice(m.value) ? ` (+${rm(animationPrice(m.value))})` : ""}`, value: m.value })),
        ],
      },
      showOn: {
        type: "radio" as const,
        label: "Show on",
        options: [
          { label: "All screens", value: "all" },
          { label: "Desktop and tablet only", value: "wide" },
          { label: "Phone only", value: "phone" },
        ],
      },
    },
    notes: { notes: area("Comments for the designer (optional)") },
  };
}

function fields<P extends Record<string, unknown>>(type: string, specific: Record<string, unknown>, opts?: { title?: boolean }): Fields<P> {
  const c = common(type, opts);
  return { ...c.layout, ...c.head, ...specific, ...c.style, ...c.notes } as unknown as Fields<P>;
}

const base = (type: string, align: CommonProps["titleAlign"] = "left"): CommonProps => ({
  variant: sectionMeta[type].variants[0].value,
  titleAlign: align,
  spacing: defaultSpacing,
  background: "default",
  heading: "",
  subheading: "",
  titleSize: "default",
  showOn: "all",
  height: "fit",
  notes: "",
  attachments: [],
});

/** Lets a preview show a saved version with that version's colours and fonts, not today's. */
export const BriefOverride = createContext<Brief | null>(null);

/** True inside the editor's own preview, where alignment guides may be drawn. */
export const GuidesAllowed = createContext(false);

function ThemedRoot({ children, editing }: { children: React.ReactNode; editing?: boolean }) {
  const current = useBuilder((s) => s.brief);
  const override = useContext(BriefOverride);
  const allowed = useContext(GuidesAllowed);
  return (
    <ThemeRoot brief={override ?? current} guides={!override && (allowed || !!editing)}>
      {children}
    </ThemeRoot>
  );
}

export const config: BuilderConfig = {
  root: { fields: {}, render: ({ children, puck }) => <ThemedRoot editing={puck?.isEditing}>{children}</ThemedRoot> },
  categories: {
    top: { title: "Top of page", components: ["Navbar", "Hero"] },
    content: { title: "Content", components: ["Elements", "Features", "ImageText", "Gallery", "Team", "Values", "Milestones", "Process", "Insights", "Custom"] },
    proof: { title: "Trust", components: ["Logos", "Stats", "Testimonials", "Portfolio", "CaseStudy"] },
    convert: { title: "Convert", components: ["Pricing", "Products", "Faq", "Cta", "Contact", "Locations"] },
    bottom: { title: "Bottom", components: ["Footer"] },
  },
  components: {
    Navbar: {
      label: sectionMeta.Navbar.label,
      fields: fields<S.NavbarProps>(
        "Navbar",
        {
          links: area("Menu links, one per line. For a dropdown list write: Services: Yoga, Pilates"),
          topText: text("Info strip text (With info strip layout)"),
          ctaLabel: text("Button text"),
          desktopMenu: { type: "radio", label: "Menu on desktop and tablet", options: [{ label: "Links in the bar", value: "links" }, { label: "Hamburger button", value: "burger" }] },
          mobileMenu: { type: "radio", label: "Hamburger menu opens", options: [{ label: "Drops down", value: "dropdown" }, { label: "Slides in from the side", value: "drawer" }] },
          burgerLabel: { type: "radio", label: "Hamburger button shows", options: [{ label: "Icon only", value: "icon" }, { label: "Icon and the word Menu", value: "label" }] },
        },
        { title: false },
      ),
      defaultProps: { ...base("Navbar"), links: "About\nServices\nWork\nContact", ctaLabel: "Book a call", sticky: true, topText: "Call 012-345 6789 · Open daily 9am to 9pm", desktopMenu: "links", mobileMenu: "dropdown", burgerLabel: "icon" },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Navbar {...p} />
        </SectionFiles>
      ),
    },
    Hero: {
      label: sectionMeta.Hero.label,
      fields: fields<S.HeroProps>("Hero", {
        primaryCta: text("Main button"),
        secondaryCta: text("Second button (optional)"),
        imageHint: area("What should the image show?"),
        parallax: {
          type: "radio",
          label: "Photo moves slower than the page (Full image layout)",
          options: [
            { label: "No", value: "off" },
            { label: "Yes", value: "on" },
          ],
        },
      }),
      defaultProps: {
        ...base("Hero"),
        parallax: "off",
        heading: "Say what you do and who it is for",
        subheading: "One short sentence that gives a visitor a reason to stay and take the next step.",
        primaryCta: "Main action",
        secondaryCta: "Learn more",
        imageHint: "",
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Hero {...p} />
        </SectionFiles>
      ),
    },
    Logos: {
      label: sectionMeta.Logos.label,
      fields: fields<S.LogosProps>("Logos", { names: area("Logo names (one per line)") }, { title: false }),
      defaultProps: { ...base("Logos", "center"), heading: "Featured in", names: "Partner One\nPartner Two\nPartner Three\nPartner Four\nPartner Five", spacing: { mode: "compact", top: 48, bottom: 48 } },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Logos {...p} />
        </SectionFiles>
      ),
    },
    Features: {
      label: sectionMeta.Features.label,
      fields: fields<S.FeaturesProps>("Features", {
        items: {
          type: "array",
          label: "Items",
          arrayFields: { title: text("Title"), text: area("Text") },
          defaultItemProps: { title: "New item", text: "One or two sentences about it." },
          getItemSummary: (i: { title?: string }) => i.title || "Item",
        },
      }),
      defaultProps: {
        ...base("Features"),
        heading: "What we do",
        subheading: "",
        items: [
          { title: "First service", text: "One or two sentences on what it is and why it helps." },
          { title: "Second service", text: "One or two sentences on what it is and why it helps." },
          { title: "Third service", text: "One or two sentences on what it is and why it helps." },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Features {...p} />
        </SectionFiles>
      ),
    },
    ImageText: {
      label: sectionMeta.ImageText.label,
      fields: fields<S.ImageTextProps>("ImageText", { body: area("Body text"), ctaLabel: text("Link / button text"), imageHint: area("What should the image show?") }),
      defaultProps: {
        ...base("ImageText"),
        heading: "Our story",
        body: "Tell the story of the business here: who started it, why, and what makes it different.",
        ctaLabel: "Our story",
        imageHint: "",
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.ImageText {...p} />
        </SectionFiles>
      ),
    },
    Gallery: {
      label: sectionMeta.Gallery.label,
      fields: fields<S.GalleryProps>("Gallery", { count: { type: "number", label: "Number of photos", min: 2, max: 12 }, imageHint: area("What should the photos show?") }),
      defaultProps: { ...base("Gallery"), heading: "Gallery", count: 6, imageHint: "" },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Gallery {...p} />
        </SectionFiles>
      ),
    },
    Stats: {
      label: sectionMeta.Stats.label,
      fields: fields<S.StatsProps>("Stats", {
        items: {
          type: "array",
          label: "Numbers",
          arrayFields: { value: text("Number"), label: text("Label") },
          defaultItemProps: { value: "120+", label: "Label" },
          getItemSummary: (i: { value?: string; label?: string }) => `${i.value ?? ""} ${i.label ?? ""}`,
        },
        countUp: {
          type: "radio",
          label: "Numbers count up when they scroll into view",
          options: [
            { label: "Yes", value: "on" },
            { label: "No", value: "off" },
          ],
        },
      }),
      defaultProps: {
        ...base("Stats"),
        countUp: "on",
        items: [
          { value: "8 yrs", label: "In business" },
          { value: "1,200+", label: "Customers served" },
          { value: "4.8", label: "Google rating" },
          { value: "3", label: "Locations" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Stats {...p} />
        </SectionFiles>
      ),
    },
    Testimonials: {
      label: sectionMeta.Testimonials.label,
      fields: fields<S.TestimonialsProps>("Testimonials", {
        items: {
          type: "array",
          label: "Quotes",
          arrayFields: { quote: area("Quote"), name: text("Name"), role: text("Role / company") },
          defaultItemProps: { quote: "Short quote from a customer.", name: "Name", role: "Customer" },
          getItemSummary: (i: { name?: string }) => i.name || "Quote",
        },
      }),
      defaultProps: {
        ...base("Testimonials"),
        heading: "What customers say",
        items: [
          { quote: "Paste a real review here. Short ones read best.", name: "Aisyah Rahman", role: "Customer" },
          { quote: "A second review, ideally about a different service.", name: "Daniel Tan", role: "Customer" },
          { quote: "A third review that answers a common doubt.", name: "Priya Nair", role: "Customer" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Testimonials {...p} />
        </SectionFiles>
      ),
    },
    Pricing: {
      label: sectionMeta.Pricing.label,
      fields: fields<S.PricingProps>("Pricing", {
        items: {
          type: "array",
          label: "Plans",
          arrayFields: {
            name: text("Plan name"),
            price: text("Price"),
            period: text("Per (e.g. /month)"),
            features: area("Features (one per line)"),
            highlighted: { type: "radio", label: "Highlight this plan", options: [{ label: "No", value: false }, { label: "Yes", value: true }] },
          },
          defaultItemProps: { name: "Plan", price: "RM 99", period: "/month", features: "Feature one\nFeature two", highlighted: false },
          getItemSummary: (i: { name?: string }) => i.name || "Plan",
        },
        ctaLabel: text("Button text"),
      }),
      defaultProps: {
        ...base("Pricing", "center"),
        heading: "Packages",
        ctaLabel: "Enquire",
        items: [
          { name: "Basic", price: "RM 99", period: "/month", features: "What is included\nSecond item", highlighted: false },
          { name: "Standard", price: "RM 199", period: "/month", features: "Everything in Basic\nMore of it\nPriority support", highlighted: true },
          { name: "Premium", price: "RM 399", period: "/month", features: "Everything in Standard\nThe extras", highlighted: false },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Pricing {...p} />
        </SectionFiles>
      ),
    },
    Team: {
      label: sectionMeta.Team.label,
      fields: fields<S.TeamProps>("Team", {
        items: {
          type: "array",
          label: "People",
          arrayFields: { name: text("Name"), role: text("Role") },
          defaultItemProps: { name: "Name", role: "Role" },
          getItemSummary: (i: { name?: string }) => i.name || "Person",
        },
      }),
      defaultProps: {
        ...base("Team"),
        heading: "Meet the team",
        items: [
          { name: "Mei Lin Wong", role: "Founder" },
          { name: "Hafiz Osman", role: "Role" },
          { name: "Grace Lim", role: "Role" },
          { name: "Arjun Pillai", role: "Role" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Team {...p} />
        </SectionFiles>
      ),
    },
    Faq: {
      label: sectionMeta.Faq.label,
      fields: fields<S.FaqProps>("Faq", {
        items: {
          type: "array",
          label: "Questions",
          arrayFields: { q: text("Question"), a: area("Answer") },
          defaultItemProps: { q: "Question?", a: "Answer." },
          getItemSummary: (i: { q?: string }) => i.q || "Question",
        },
      }),
      defaultProps: {
        ...base("Faq"),
        heading: "Questions",
        items: [
          { q: "A question customers often ask?", a: "A short, direct answer." },
          { q: "How much does it cost?", a: "A short, direct answer." },
          { q: "How do I get started?", a: "A short, direct answer." },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Faq {...p} />
        </SectionFiles>
      ),
    },
    Cta: {
      label: sectionMeta.Cta.label,
      fields: fields<S.CtaProps>("Cta", { primaryCta: text("Main button"), secondaryCta: text("Second button (optional)") }),
      defaultProps: { ...base("Cta", "center"), heading: "Ready to get started?", subheading: "", primaryCta: "Main action", secondaryCta: "", background: "surface" },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Cta {...p} />
        </SectionFiles>
      ),
    },
    Contact: {
      label: sectionMeta.Contact.label,
      fields: fields<S.ContactProps>("Contact", {
        address: area("Address"),
        phone: text("Phone"),
        email: text("Email"),
        hours: area("Opening hours"),
        formFields: area("Form fields (one per line)"),
        submitLabel: text("Form button text"),
      }),
      defaultProps: {
        ...base("Contact"),
        heading: "Get in touch",
        address: "12 Jalan Bangsar\n59100 Kuala Lumpur",
        phone: "+60 3-2284 1937",
        email: "hello@example.com",
        hours: "Tue to Sun, 7am to 5pm",
        formFields: "Name\nEmail\nPhone\nMessage",
        submitLabel: "Send enquiry",
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Contact {...p} />
        </SectionFiles>
      ),
    },
    Footer: {
      label: sectionMeta.Footer.label,
      fields: fields<S.FooterProps>("Footer", { columns: area("Links (one per line)"), copyright: text("Copyright text (optional)") }, { title: false }),
      defaultProps: { ...base("Footer"), columns: "About\nServices\nContact\nInstagram\nFacebook\nWhatsApp\nPrivacy\nTerms", copyright: "", spacing: { mode: "compact", top: 48, bottom: 48 } },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Footer {...p} />
        </SectionFiles>
      ),
    },
    Values: {
      label: sectionMeta.Values.label,
      fields: fields<S.ValuesProps>("Values", {
        items: {
          type: "array",
          label: "Values",
          arrayFields: { title: text("Value"), text: area("What it means") },
          defaultItemProps: { title: "New value", text: "One sentence on what this means in practice." },
          getItemSummary: (i: { title?: string }) => i.title || "Value",
        },
      }),
      defaultProps: {
        ...base("Values"),
        heading: "What we stand for",
        items: [
          { title: "First value", text: "One sentence on what this means in practice." },
          { title: "Second value", text: "One sentence on what this means in practice." },
          { title: "Third value", text: "One sentence on what this means in practice." },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Values {...p} />
        </SectionFiles>
      ),
    },
    Milestones: {
      label: sectionMeta.Milestones.label,
      fields: fields<S.MilestonesProps>("Milestones", {
        items: {
          type: "array",
          label: "Milestones",
          arrayFields: { year: text("Year"), title: text("Title"), text: area("Text") },
          defaultItemProps: { year: "2025", title: "What happened", text: "One sentence about it." },
          getItemSummary: (i: { year?: string; title?: string }) => `${i.year ?? ""} ${i.title ?? ""}`.trim() || "Milestone",
        },
      }),
      defaultProps: {
        ...base("Milestones"),
        heading: "Our story so far",
        items: [
          { year: "2016", title: "Where it started", text: "One sentence on how the business began." },
          { year: "2019", title: "A big step", text: "One sentence on what changed." },
          { year: "2022", title: "Growing", text: "One sentence on what changed." },
          { year: "Today", title: "Where we are now", text: "One sentence on the business today." },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Milestones {...p} />
        </SectionFiles>
      ),
    },
    Process: {
      label: sectionMeta.Process.label,
      fields: fields<S.ProcessProps>("Process", {
        items: {
          type: "array",
          label: "Steps",
          arrayFields: { title: text("Step"), text: area("What happens") },
          defaultItemProps: { title: "New step", text: "One sentence on what happens here." },
          getItemSummary: (i: { title?: string }) => i.title || "Step",
        },
      }),
      defaultProps: {
        ...base("Process"),
        heading: "How it works",
        items: [
          { title: "Get in touch", text: "One sentence on the first contact." },
          { title: "We plan it", text: "One sentence on what happens next." },
          { title: "We do the work", text: "One sentence on the main work." },
          { title: "You get the result", text: "One sentence on what the customer ends up with." },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Process {...p} />
        </SectionFiles>
      ),
    },
    Portfolio: {
      label: sectionMeta.Portfolio.label,
      fields: fields<S.PortfolioProps>("Portfolio", {
        items: {
          type: "array",
          label: "Projects",
          arrayFields: { title: text("Project name"), category: text("Type of work") },
          defaultItemProps: { title: "Project name", category: "Type of work" },
          getItemSummary: (i: { title?: string }) => i.title || "Project",
        },
      }),
      defaultProps: {
        ...base("Portfolio"),
        heading: "Selected work",
        items: [
          { title: "First project", category: "Type of work" },
          { title: "Second project", category: "Type of work" },
          { title: "Third project", category: "Type of work" },
          { title: "Fourth project", category: "Type of work" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Portfolio {...p} />
        </SectionFiles>
      ),
    },
    CaseStudy: {
      label: sectionMeta.CaseStudy.label,
      fields: fields<S.CaseStudyProps>("CaseStudy", {
        client: text("Client or project name"),
        challenge: area("The challenge"),
        solution: area("What we did"),
        result: area("The result"),
        resultValue: text("Result number (e.g. +38%)"),
        resultLabel: text("What the number means"),
      }),
      defaultProps: {
        ...base("CaseStudy"),
        heading: "How we helped a client",
        client: "Client name",
        challenge: "One or two sentences on the problem the client had.",
        solution: "One or two sentences on what was done about it.",
        result: "One or two sentences on what changed for the client.",
        resultValue: "+38%",
        resultLabel: "more enquiries in three months",
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.CaseStudy {...p} />
        </SectionFiles>
      ),
    },
    Insights: {
      label: sectionMeta.Insights.label,
      fields: fields<S.InsightsProps>("Insights", {
        items: {
          type: "array",
          label: "Articles",
          arrayFields: { title: text("Article title"), category: text("Category"), date: text("Date") },
          defaultItemProps: { title: "Article title", category: "Tips", date: "12 Mar 2026" },
          getItemSummary: (i: { title?: string }) => i.title || "Article",
        },
        ctaLabel: text("Button text (optional)"),
      }),
      defaultProps: {
        ...base("Insights"),
        heading: "Latest from us",
        ctaLabel: "All articles",
        items: [
          { title: "A useful tip your customers ask about", category: "Tips", date: "12 Mar 2026" },
          { title: "News about the business", category: "News", date: "28 Feb 2026" },
          { title: "A short guide to a common problem", category: "Guides", date: "9 Feb 2026" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Insights {...p} />
        </SectionFiles>
      ),
    },
    Locations: {
      label: sectionMeta.Locations.label,
      fields: fields<S.LocationsProps>("Locations", {
        items: {
          type: "array",
          label: "Locations",
          arrayFields: { name: text("Name"), address: area("Address"), hours: area("Opening hours") },
          defaultItemProps: { name: "Branch name", address: "Street and city", hours: "Mon to Fri, 9am to 6pm" },
          getItemSummary: (i: { name?: string }) => i.name || "Location",
        },
      }),
      defaultProps: {
        ...base("Locations"),
        heading: "Find us",
        items: [
          { name: "Bangsar", address: "12 Jalan Telawi\n59100 Kuala Lumpur", hours: "Mon to Sat, 9am to 6pm" },
          { name: "Petaling Jaya", address: "8 Jalan SS 21/37\n47400 Petaling Jaya", hours: "Mon to Sat, 9am to 6pm" },
          { name: "Mont Kiara", address: "3 Jalan Kiara\n50480 Kuala Lumpur", hours: "Tue to Sun, 10am to 7pm" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Locations {...p} />
        </SectionFiles>
      ),
    },
    Products: {
      label: sectionMeta.Products.label,
      fields: fields<S.ProductsProps>("Products", {
        items: {
          type: "array",
          label: "Products",
          arrayFields: { name: text("Product name"), price: text("Price"), note: text("Short note (optional)") },
          defaultItemProps: { name: "Product name", price: "RM 49", note: "" },
          getItemSummary: (i: { name?: string }) => i.name || "Product",
        },
        ctaLabel: text("Button text"),
      }),
      defaultProps: {
        ...base("Products"),
        heading: "Shop",
        ctaLabel: "Shop all",
        items: [
          { name: "First product", price: "RM 49", note: "Short note" },
          { name: "Second product", price: "RM 69", note: "Short note" },
          { name: "Third product", price: "RM 39", note: "Short note" },
          { name: "Fourth product", price: "RM 89", note: "Short note" },
        ],
      },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Products {...p} />
        </SectionFiles>
      ),
    },
    Custom: {
      label: sectionMeta.Custom.label,
      fields: fields<S.CustomProps>("Custom", { description: area("Describe this section") }),
      defaultProps: { ...base("Custom"), heading: "", description: "" },
      render: (p) => (
        <SectionFiles files={p.attachments}>
          <S.Custom {...p} />
        </SectionFiles>
      ),
    },
    Elements: {
      label: sectionMeta.Elements.label,
      fields: fields<E.ElementsProps>(
        "Elements",
        {
          canvasHeight: { type: "number", label: "Canvas height (px, Free canvas)", min: 260, max: 1200 },
          items: {
            type: "array",
            label: "Elements",
            getItemSummary: (it: E.El) => `${E.kindMeta(it.kind).label}${it.text ? `: ${it.text}` : ""}`,
            arrayFields: {
              kind: { type: "select", label: "Kind", options: E.elementKinds.map((k) => ({ label: k.label, value: k.kind })) },
              text: text("Text"),
              style: text("Style"),
              icon: { type: "select", label: "Icon", options: E.iconNames.map((n) => ({ label: n, value: n })) },
              hint: text("Photo should show"),
            },
            defaultItemProps: { kind: "text", text: "Write a few sentences here." },
          },
        },
        { title: false },
      ),
      defaultProps: { ...base("Elements"), canvasHeight: 520, items: [] },
      render: (p) => <E.Elements {...p} />,
    },
  },
};

// Every section can be limited to phones or to larger screens; the wrapper adds no box of its own.
for (const c of Object.values(config.components) as { render: (p: Record<string, unknown>) => React.ReactElement }[]) {
  const render = c.render;
  c.render = (p) => (
    // data-sid lets the Animation step find a section in the preview (scroll to it, replay it).
    <div className="contents" data-sid={typeof p.id === "string" ? p.id : undefined}>
      <ShowOn value={p.showOn as CommonProps["showOn"]}>
        <SectionLook p={p as Partial<CommonProps>}>{render(p)}</SectionLook>
      </ShowOn>
    </div>
  );
}
