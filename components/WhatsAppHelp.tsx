"use client";

import { WhatsappLogo } from "@phosphor-icons/react";
import { DESIGNER_WHATSAPP } from "@/lib/pricing";

const WA_TEXT = encodeURIComponent("Hi, I'd like help planning my business website.");

/** Direct WhatsApp chat shortcut for clients who prefer talking rather than customizing everything alone. */
export function WhatsAppHelp({ variant = "header" }: { variant?: "float" | "header" }) {
  // Without a number the link would open WhatsApp with nobody to write to.
  if (!DESIGNER_WHATSAPP) return null;
  const href = `https://wa.me/${DESIGNER_WHATSAPP}?text=${WA_TEXT}`;

  if (variant === "float") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp us"
        className="no-print fixed bottom-5 right-5 z-40 inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-panel px-4 text-[13.5px] font-medium text-ink shadow-[0_6px_18px_-8px_rgba(21,24,29,0.3)] transition-[border-color,transform] duration-150 hover:border-ink/30 active:scale-[0.98]"
      >
        <WhatsappLogo size={18} weight="fill" />
        <span>WhatsApp us</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title="Prefer to chat? Message us on WhatsApp"
      aria-label="WhatsApp help"
      className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-muted transition-colors hover:text-ink"
    >
      <WhatsappLogo size={16} />
      <span className="hidden xl:inline">WhatsApp help</span>
    </a>
  );
}
