"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, WhatsappLogo, X } from "@phosphor-icons/react";
import { DESIGNER_WHATSAPP, FREE_SECTIONS, quote, rm } from "@/lib/pricing";
import { LEAD_WEBHOOK_URL, phoneLooksOk, postLead } from "@/lib/lead";
import { encodeDraftSnapshot } from "@/lib/share";
import { useBuilder, useVersion } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { inputCls } from "./form";

const brandBtn = {
  background: "var(--studio-brand)",
  color: "var(--studio-brand-ink)",
};
const ASKED_KEY = "lead-asked";

/** Whether a lead has anywhere to go. Without one we don't ask for the client's number. */
const canTakeLeads = !!(LEAD_WEBHOOK_URL || DESIGNER_WHATSAPP);

/** True once the client gave a WhatsApp number, chose to skip in this visit, or there is nowhere to send a lead. */
export const leadDone = () => {
  if (!canTakeLeads) return true;
  const phone = useBuilder.getState().brief.contactPhone ?? "";
  if (phoneLooksOk(phone)) return true;
  try {
    return sessionStorage.getItem(ASKED_KEY) === "1";
  } catch {
    return false;
  }
};

/** The client's price and plan, sent as a lead: quietly to the webhook, or as a WhatsApp message they send. */
function useLeadSender() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const { version } = useVersion();
  const q = quote(brief, pages);
  const sections = pages.reduce(
    (n, p) =>
      n +
      ((p.data.content ?? []) as { type: string }[]).filter(
        (b) => !FREE_SECTIONS.has(b.type),
      ).length,
    0,
  );

  /** `viaWhatsapp` skips the webhook, for a second try after it failed. */
  const send = async (name: string, phone: string, viaWhatsapp: boolean) => {
    let link: string | undefined;
    try {
      link = (
        await encodeDraftSnapshot(
          { ...brief, contactName: name.trim(), contactPhone: phone.trim() },
          pages,
          version,
        )
      ).url;
    } catch {
      link = undefined;
    }
    const lead = {
      kind: "lead" as const,
      name: name.trim(),
      phone: phone.trim(),
      packageLabel: q.pkg.label,
      total: q.total,
      pages: pages.map((p) => p.name),
      sections,
      link,
      at: new Date().toISOString(),
    };
    const keep = () => setBrief({ contactName: lead.name, contactPhone: lead.phone });
    if (LEAD_WEBHOOK_URL && !viaWhatsapp) {
      if ((await postLead(lead)) !== "ok") return "failed" as const;
      keep();
      return "saved" as const;
    }
    keep();
    // No webhook, or it failed: the client sends us the plan themselves on WhatsApp.
    const text = [
      `Hi, I'm ${lead.name}. I'm planning my website with D.M studio.`,
      `${lead.packageLabel}: ${lead.pages.length} page${lead.pages.length > 1 ? "s" : ""}, ${sections} sections. Estimated price ${rm(lead.total)}.`,
      `My WhatsApp: ${lead.phone}`,
      ...(link && link.length < 3500 ? ["", `My plan: ${link}`] : []),
    ].join("\n");
    window.open(
      `https://wa.me/${DESIGNER_WHATSAPP}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener",
    );
    return "whatsapp" as const;
  };
  return { q, send, brief };
}

function LeadForm({
  onDone,
  compact = false,
}: {
  onDone: (how: "saved" | "whatsapp") => void;
  compact?: boolean;
}) {
  const { send, brief } = useLeadSender();
  const [name, setName] = useState(brief.contactName ?? "");
  const [phone, setPhone] = useState(brief.contactPhone ?? "");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const viaWhatsapp = !LEAD_WEBHOOK_URL || (failed && !!DESIGNER_WHATSAPP);
  const nameErr = !name.trim() ? "Please enter your name." : "";
  const phoneErr = !phoneLooksOk(phone)
    ? "Please enter your WhatsApp number, for example +60 12-345 6789."
    : "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (nameErr || phoneErr) return;
    setBusy(true);
    const how = await send(name, phone, viaWhatsapp);
    setBusy(false);
    if (how === "failed") return setFailed(true);
    onDone(how);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cx(
        "grid gap-2.5",
        compact ? "sm:grid-cols-[1fr_1fr_auto] sm:items-start" : "",
      )}
    >
      <label className="flex flex-col gap-1 text-[12.5px] font-medium text-ink">
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          placeholder="e.g. Aisyah Rahman"
          aria-invalid={tried && !!nameErr}
          className={cx(inputCls, "h-10 font-normal")}
        />
        {tried && nameErr ? (
          <span className="font-normal text-red-500">{nameErr}</span>
        ) : null}
      </label>
      <label className="flex flex-col gap-1 text-[12.5px] font-medium text-ink">
        WhatsApp number
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="e.g. +60 12-345 6789"
          aria-invalid={tried && !!phoneErr}
          className={cx(inputCls, "h-10 font-normal")}
        />
        {tried && phoneErr ? (
          <span className="font-normal text-red-500">{phoneErr}</span>
        ) : null}
      </label>
      <Btn
        type="submit"
        disabled={busy}
        style={brandBtn}
        className={cx(
          "justify-center",
          compact ? "sm:mt-[22px] h-10" : "mt-1 w-full",
        )}
      >
        {viaWhatsapp ? <WhatsappLogo size={16} weight="fill" /> : null}
        {busy
          ? "Saving..."
          : viaWhatsapp
            ? "Send me my price on WhatsApp"
            : failed
              ? "Try again"
              : "Save my plan"}{" "}
        <ArrowRight size={15} weight="bold" />
      </Btn>
      {failed ? (
        <p role="alert" className="text-[12.5px] text-red-500 sm:col-span-full">
          We couldn&apos;t save your details.{" "}
          {viaWhatsapp
            ? "Please send them on WhatsApp instead."
            : "Please check your internet and try again."}
        </p>
      ) : null}
    </form>
  );
}

/**
 * Shown once, when the client leaves step 1 and first sees a price: name and WhatsApp, so we can follow up
 * even if they stop halfway. They can skip it; a link under Confirm on Review & price opens it again.
 */
export function LeadModal({
  onClose,
}: {
  /** Called with how the lead went when they sent it, or with nothing when they skipped. */
  onClose: (how?: "saved" | "whatsapp") => void;
}) {
  const { q } = useLeadSender();
  const skip = () => {
    try {
      sessionStorage.setItem(ASKED_KEY, "1");
    } catch {
      /* private mode */
    }
    onClose(undefined);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center bg-ink/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-title"
    >
      <div className="relative w-full max-w-[420px] rounded-lg border border-line bg-panel p-5 shadow-[0_24px_60px_-20px_rgba(21,24,29,0.35)]">
        <button
          type="button"
          onClick={skip}
          aria-label="Close"
          className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink"
        >
          <X size={16} />
        </button>
        <div className="text-[13px] text-muted">
          Your estimated price
        </div>
        <div className="mt-1 text-[28px] font-semibold tabular-nums text-ink">
          {rm(q.total)}
        </div>
        <div className="text-[12.5px] text-muted">
          {q.pkg.label}. You can still change everything.
        </div>
        <h2 id="lead-title" className="mt-4 text-[16px] font-semibold text-ink">
          Save your plan
        </h2>
        <p className="mb-3 mt-0.5 text-[13px] leading-snug text-muted">
          Leave your name and WhatsApp and we send you this price and a link to
          your plan, so you can pick up where you left off. No spam.
        </p>
        <LeadForm onDone={onClose} />
        <button
          type="button"
          onClick={skip}
          className="mt-3 w-full text-center text-[12.5px] text-muted underline underline-offset-2 hover:text-ink"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}

/**
 * A quiet link under Confirm on Review & price, for a client who skipped the first ask and is not ready to confirm.
 * Confirm asks for name and WhatsApp anyway, so this stays a link, not a second form. Hidden once we have their number.
 */
export function LeadLink() {
  const phone = useBuilder((s) => s.brief.contactPhone ?? "");
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<"" | "saved" | "whatsapp">("");
  if (done)
    return (
      <p className="flex items-start gap-2 text-[13px] text-ink">
        <Check
          size={15}
          weight="bold"
          className="mt-px shrink-0 text-accent"
        />
        {done === "saved"
          ? "Saved. We'll WhatsApp you this price and your plan link."
          : "Thanks! Tap send in WhatsApp and we'll reply with your price."}
      </p>
    );
  if (!canTakeLeads || phoneLooksOk(phone)) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-1.5 text-center text-[12.5px] text-muted underline-offset-2 hover:text-ink hover:underline"
      >
        <WhatsappLogo size={14} weight="fill" />
        Not ready yet? Get this price on WhatsApp
      </button>
      {open ? (
        <LeadModal
          onClose={(how) => {
            setOpen(false);
            if (how) setDone(how);
          }}
        />
      ) : null}
    </>
  );
}
