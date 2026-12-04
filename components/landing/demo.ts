"use client";

import type { Data } from "@puckeditor/core";
import { config } from "@/lib/puck-config";
import { defaultBrief, type Brief } from "@/lib/brief";
import type { SitePage } from "@/lib/store";

/** A believable sample client, used only on the landing page. */
export const demoBrief: Brief = {
  ...defaultBrief,
  siteName: "Crumb & Co.",
  businessType: "restaurant",
  description: "Small-batch sourdough and pastries, baked every morning in Bangsar.",
  audience: "Neighbours, office crowds and weekend brunch regulars",
  goal: "bookings",
  mood: "friendly",
  palette: "forest",
  fonts: "geist",
  radius: "soft",
  spacing: "comfortable",
  hasContent: "partial",
  hasImages: "ready",
  references: [{ url: "https://example-bakery.com", likes: "Big photos, calm colours, simple menu" }],
  mustHave: "Opening hours on the home page, WhatsApp order button",
  avoid: "Stock photos of people, pop-ups",
};

type Comp = keyof typeof config.components;

export const demoProps = {
  Navbar: { links: "Menu\nOur story\nVisit\nOrder", ctaLabel: "Order ahead" },
  Hero: {
    heading: "Bread worth waking up for",
    subheading: "Sourdough, croissants and cakes baked before sunrise. Order by 9pm, collect warm tomorrow.",
    primaryCta: "Order ahead",
    secondaryCta: "See the menu",
  },
  Features: {
    heading: "Baked the slow way",
    subheading: "",
    items: [
      { title: "48-hour sourdough", text: "Long, cold fermentation for a crackly crust and an open crumb." },
      { title: "Butter croissants", text: "Laminated by hand every morning with French butter." },
      { title: "Cakes to order", text: "Birthdays and office treats, ready in two days." },
    ],
  },
  Testimonials: {
    heading: "What regulars say",
    items: [
      { quote: "The only sourdough my kids fight over.", name: "Aisha R.", role: "Bangsar" },
      { quote: "Worth the queue every Saturday morning.", name: "Daniel T.", role: "Mont Kiara" },
      { quote: "Our office orders their pastries every Friday.", name: "Mei Ling", role: "Office manager" },
    ],
  },
  Contact: { heading: "Visit the bakery", address: "12 Jalan Telawi, Bangsar, KL", phone: "+60 12-345 6789", email: "hello@crumb.co", hours: "Tue to Sun, 7am to 3pm" },
  Footer: { copyright: "Crumb & Co. Bakehouse" },
} as const;

export function propsFor(type: Comp, extra: Record<string, unknown> = {}) {
  const base = config.components[type].defaultProps ?? {};
  const demo = (demoProps as Record<string, Record<string, unknown>>)[type] ?? {};
  return { ...base, ...demo, ...extra } as Record<string, unknown>;
}

export function demoPage(): SitePage {
  const list: [Comp, Record<string, unknown>?][] = [["Navbar"], ["Hero"], ["Features", { background: "surface" }], ["Testimonials"], ["Contact"], ["Footer"]];
  const data: Data = {
    root: { props: {} },
    content: list.map(([type, extra], i) => ({ type, props: { id: `${type}-${i}`, ...propsFor(type, extra) } })) as Data["content"],
  };
  return { id: "home", name: "Home", data };
}
