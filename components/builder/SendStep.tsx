"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  Copy,
  EnvelopeSimple,
  LinkSimple,
  LockSimple,
  UploadSimple,
  WhatsappLogo,
} from "@phosphor-icons/react";
import {
  addFile,
  attachmentsOf,
  forgetUrl,
  removeFile,
  useAssetUrl,
} from "@/lib/assets";
import {
  businessTypes,
  goals,
  labelOf,
  motions,
  otherNotesLines,
  resolvePalette,
} from "@/lib/brief";
import {
  designLabel,
  designLayouts,
  ownText, 
  previewBrief,
  previewPage,
} from "@/lib/designs";
import { sectionName } from "@/lib/structure";
import {
  addonKind,
  addonPrice,
  addons,
  sectionLook,
  sectionMotion,
  autoPackagePatch,
  COMMENCEMENT_NOTE,
  DESIGNER_EMAIL,
  DESIGNER_WHATSAPP,
  alaCarteQuote,
  extras,
  packagePatch,
  packageQuotes,
  paymentTerms,
  quote,
  quotedItems,
  quoteText,
  rm,
} from "@/lib/pricing";
import { variantOf } from "@/lib/sections-meta";
import { encodeOrderSnapshot } from "@/lib/share";
import { useStudio } from "@/lib/studio";
import { useBuilder, useVersion } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { PageFrame } from "./PageFrame";
import { ReviewStep } from "./ReviewStep";
import { packageRows, StepTitle } from "./StartStep";
import { inputCls, RadioMark } from "./form";
import { LeadLink } from "./LeadCapture";
import { LEAD_WEBHOOK_URL, postLead } from "@/lib/lead";
import { GOOGLE_CLIENT_ID, stillSignedIn, useGoogleUser } from "@/lib/google";
import { GoogleSignIn } from "./GoogleSignIn";
import {
  contentSections,
  motionLabel,
  presetOf,
  VIDEO_FROM,
} from "./AnimationShowcase";

/** Whether an order has anywhere to go at all. */
const canSend = !!(LEAD_WEBHOOK_URL || DESIGNER_WHATSAPP || DESIGNER_EMAIL);

const brandBtn = {
  background: "var(--studio-brand)",
  color: "var(--studio-brand-ink)",
};

/** Our three packages priced for this site, the best value marked. Picking one sets the package. */
function PackageOffers() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const offers = packageQuotes(brief, pages);
  const best = offers[0].pkg.id;
  const current = quote(brief, pages).pkg.id;
  const unit = alaCarteQuote(brief, pages);
  const saving = offers[0].priceConfirmed ? unit.total - offers[0].total : 0;

  return (
    <section
      aria-label="Package deals"
      className="rounded-lg border border-line bg-panel p-5"
    >
      <h2 className="text-[15px] font-semibold text-ink">
        Choose your package
      </h2>
      <p className="mt-0.5 text-[12.5px] text-muted">
        We picked the one that fits your site best. You can choose another.
      </p>
      {saving > 0 ? (
        <p className="mt-2 text-[12.5px] text-ink">
          You save <b className="tabular-nums">{rm(saving)}</b> with{" "}
          {offers[0].pkg.label} compared with paying per page and section (
          {rm(unit.total)}).
        </p>
      ) : null}
      <div
        role="radiogroup"
        aria-label="Package"
        className="-mx-5 mt-3 divide-y divide-line border-t border-line"
      >
        {offers.map((o) => {
          const on = o.pkg.id === current;
          const extra = o.extraPages + o.extraSections;
          const more =
            o.pkg.id !== best && o.priceConfirmed && offers[0].priceConfirmed
              ? o.total - offers[0].total
              : 0;
          // A package that does not hold every page can cost less and still not be the one we recommend.
          const diff = `${rm(Math.abs(more))} ${more > 0 ? "more" : "less"}`;
          return (
            <button
              key={o.pkg.id}
              type="button"
              role="radio"
              aria-checked={on}
              // One clear name for screen readers: the package and its total, as shown.
              aria-label={`${o.pkg.label}${o.pkg.id === best ? ", recommended" : ""}: ${o.priceConfirmed ? `${rm(o.total)}${o.total !== o.pkg.price ? " with your extras" : ""}` : "price to confirm"}${more ? `, ${diff}` : ""}`}
              onClick={() =>
                setBrief(
                  o.pkg.id === best ? autoPackagePatch : packagePatch(o.pkg.id),
                )
              }
              className={cx(
                "flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors",
                on
                  ? "bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))]"
                  : "hover:bg-canvas",
              )}
            >
              <RadioMark on={on} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-[13.5px] font-semibold text-ink">
                    {o.pkg.label}
                  </span>
                  {o.pkg.id === best ? (
                    <span className="text-[12px] font-medium text-accent">
                      Recommended
                    </span>
                  ) : null}
                </span>
                <span className="block text-[12px] text-muted">
                  {o.pkg.summary}
                </span>
                <span className="block text-[12px] text-muted">
                  {o.pkg.timeline},{" "}
                  {o.pkg.revisions
                    .replace("Up to ", "")
                    .replace("consolidated ", "")}
                </span>
                <span
                  className={cx(
                    "block text-[12px]",
                    extra ? "text-ink" : "text-muted",
                  )}
                >
                  {o.extraPages && o.pkg.pages === 1
                    ? `Made for one page; your site has ${o.pages} pages`
                    : extra
                      ? `Your site needs ${[o.extraPages ? `${o.extraPages} extra page${o.extraPages > 1 ? "s" : ""}` : "", o.extraSections ? `${o.extraSections} extra section${o.extraSections > 1 ? "s" : ""}` : ""].filter(Boolean).join(" and ")}`
                      : "Your whole site fits"}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-[16px] font-semibold tabular-nums text-ink">
                  {o.priceConfirmed ? rm(o.total) : "To confirm"}
                </span>
                {o.priceConfirmed && o.total !== o.pkg.price ? (
                  <span className="block text-[12px] text-muted">
                    with your extras
                  </span>
                ) : null}
                {more ? (
                  <span className="block text-[12px] tabular-nums text-muted">
                    {diff}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** The price list: what the package includes, every extra, and the total. */
export function PriceList({ compact = false }: { compact?: boolean }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const q = quote(brief, pages);
  const quoted = quotedItems(brief, q);

  const rows: {
    label: string;
    hint?: string;
    value: string;
    warn?: boolean;
  }[] = [
    {
      label: q.pkg.label,
      hint: q.pkg.summary,
      value: q.pkg.price === null ? "To confirm" : rm(q.pkg.price),
    },
    {
      label: "Pages",
      hint: `${q.pages} of ${q.pkg.pages} included`,
      value: q.extraPages
        ? `${q.extraPages} × ${rm(extras.page)} = +${rm(q.extraPagesTotal)}`
        : "Included",
      warn: q.extraPages > 0,
    },
    {
      label: "Content sections",
      hint: `${q.sections} of ${q.pkg.sections} included`,
      value: q.extraSections
        ? `${q.extraSections} × ${rm(extras.section)} = +${rm(q.extraSectionsTotal)}`
        : "Included",
      warn: q.extraSections > 0,
    },
    { label: "Menu bar and footer", value: "Free" },
    ...q.animations
      .filter((a) => a.total > 0)
      .map((a) => ({
        label: `Animation: ${labelOf(motions, a.id)}${a.part ? " (parts)" : ""}`,
        hint: `${a.count} ${a.part ? "part" : "section"}${a.count > 1 ? "s" : ""}`,
        value: `${a.count} × ${rm(a.each)} = +${rm(a.total)}`,
      })),
    ...q.looks.map((l) => ({
      label:
        l.id === "animation" || l.id === "video"
          ? l.label
          : `Effect: ${l.label}`,
      hint: `${l.count} section${l.count > 1 ? "s" : ""}`,
      value: l.quoted
        ? "Quoted separately"
        : `${l.count} × ${rm(l.each)} = +${rm(l.total)}`,
    })),
    ...q.addons.map((a) => ({
      label: `${addonKind(a)}: ${a.label}`,
      hint: a.text,
      value: addonPrice(a),
    })),
    ...(brief.needLogo && !brief.logo
      ? [
          {
            label: "Logo design",
            hint: "You asked us to design your logo.",
            value: "Quoted separately",
          },
        ]
      : []),
  ];

  return (
    <section
      aria-label="Price list"
      className="rounded-lg border border-line bg-panel p-5"
    >
      <h2 className="text-[15px] font-semibold text-ink">Price list</h2>
      <dl className="mt-3 flex flex-col gap-3 text-[13.5px]">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex items-baseline justify-between gap-4"
          >
            <dt className="text-ink">
              {r.label}{" "}
              {r.hint ? (
                <span className="block text-[12px] text-muted">{r.hint}</span>
              ) : null}
            </dt>
            <dd
              className={cx(
                "shrink-0 text-right tabular-nums text-ink",
                r.warn && "font-semibold",
              )}
            >
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4">
        <span className="text-[15px] font-semibold text-ink">Total</span>
        <span className="text-[26px] font-semibold tabular-nums text-ink">
          {q.priceConfirmed ? rm(q.total) : `To confirm + ${rm(q.total)}`}
        </span>
      </div>
      {quoted.length ? (
        <p className="mt-1 text-[12px] text-muted">
          Plus, quoted separately: {quoted.join(", ")}. These are not in the
          total or the deposit.
        </p>
      ) : null}
      {q.priceConfirmed ? <PaymentTerms total={q.total} /> : null}

      {!compact ? (
        <>
          <h3 className="mt-5 text-[13px] font-semibold text-ink">
            What your package includes
          </h3>
          <dl className="mt-2 flex flex-col gap-2 text-[12.5px]">
            {packageRows(q.pkg)
              .slice(1)
              .map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
          </dl>
        </>
      ) : null}
      <p className="mt-3 text-[12px] text-muted">{COMMENCEMENT_NOTE}</p>
    </section>
  );
}

/** Deposit and balance for a total, with the payment terms in words. */
function PaymentTerms({ total }: { total: number }) {
  const t = paymentTerms(total);
  return (
    <div className="mt-2 text-[13px]">
      <div className="flex justify-between gap-3">
        <span className="text-ink">Deposit to start</span>
        <span className="font-semibold tabular-nums text-ink">
          {rm(t.deposit)}
        </span>
      </div>
      <div className="mt-1 flex justify-between gap-3">
        <span className="text-ink">Balance before launch</span>
        <span className="font-medium tabular-nums text-ink">
          {rm(t.balance)}
        </span>
      </div>
      <p className="mt-1.5 text-[12.5px] text-muted">{t.text}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Step 4: review the pages and the price list

export function ReviewPriceStep({ onConfirm }: { onConfirm: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const [pageId, setPageId] = useState(pages[0]?.id);
  const page = pages.find((p) => p.id === pageId) ?? pages[0];

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <StepTitle
        n={4}
        of={4}
        title="Your price"
        text="Check your pages and the price list. Next, tell us how to reach you and send it. You pay nothing on this site."
      />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="lg:sticky lg:top-20 lg:self-start">
          {pages.length > 1 ? (
            <div className="mb-3 flex flex-wrap gap-1">
              {pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPageId(p.id)}
                  className={cx(
                    "h-9 rounded-lg px-3 text-[13px]",
                    p.id === page?.id
                      ? "bg-panel font-medium text-ink ring-1 ring-line"
                      : "text-muted hover:text-ink",
                  )}
                >
                  {p.name}
                </button>
              ))}
            </div>
          ) : null}
          <div className="preview-scroll max-h-[calc(100dvh-220px)] overflow-y-auto rounded-lg border border-line bg-white">
            {page ? (
              <PageFrame
                key={page.id}
                page={previewPage(page, brief)}
                brief={previewBrief(brief)}
                // On a phone the client sees the phone version of the site.
                width={window.innerWidth < 768 ? 390 : 1280}
                animated
              />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:sticky lg:top-20 lg:self-start">
          <PackageOffers />
          <PriceList />
          <Btn
            onClick={onConfirm}
            style={brandBtn}
            className="w-full justify-center"
          >
            Continue to send <ArrowRight size={15} weight="bold" />
          </Btn>
          <LeadLink />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Step 4, second half: company details, competitors and contact, then the final price list

const phoneOk = (v: string) => v.replace(/[^\d]/g, "").length >= 9;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function ConfirmStep({ onBack }: { onBack: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const markSubmitted = useBuilder((s) => s.markSubmitted);
  const submittedAt = useBuilder((s) => s.submittedAt);
  const studioUnlocked = useStudio((s) => s.unlocked);
  const { version } = useVersion();
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<"" | "whatsapp" | "email" | "direct">("");
  /** How saving to the webhook went. */
  const [saved, setSaved] = useState<"" | "saving" | "saved" | "failed">("");
  /** The client told us they pressed send in WhatsApp or their email app. */
  const [confirmed, setConfirmed] = useState(false);
  const googleUser = useGoogleUser((s) => s.user);
  const setGoogleUser = useGoogleUser((s) => s.setUser);
  /** The sign-in lasts an hour; this says it ran out rather than never happened. */
  const [loginExpired, setLoginExpired] = useState(false);
  const [orderCopied, setOrderCopied] = useState(false);
  /** The order text being saved, or already saved. */
  const saving = useRef("");
  const [snapshot, setSnapshot] = useState<{
    url: string;
    tooLongForWa: boolean;
  } | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const logoInput = useRef<HTMLInputElement>(null);
  const logoUrl = useAssetUrl(brief.logo?.id);
  const [logoError, setLogoError] = useState<string | null>(null);
  const competitors = [0, 1, 2].map((i) => brief.competitors?.[i] ?? "");
  const company = ownText(brief.siteName);
  const about = ownText(brief.description);
  const uploadLogo = async (file: File | undefined) => {
    if (!file) return;
    setLogoError(null);
    if (!file.type.startsWith("image/"))
      return setLogoError(
        `${file.name} is not an image. Use JPG, PNG, WebP or SVG.`,
      );
    const stored = await addFile(file);
    if (typeof stored === "string") return setLogoError(stored);
    if (brief.logo) {
      forgetUrl(brief.logo.id);
      removeFile(brief.logo.id);
    }
    setBrief({ logo: stored, needLogo: false });
  };
  const name = brief.contactName ?? "";
  const phone = brief.contactPhone ?? "";
  const email = brief.contactEmail ?? "";
  // Signing in fills in what is still empty; a business email they typed themselves stays.
  useEffect(() => {
    if (!googleUser) return;
    const now = useBuilder.getState().brief;
    setBrief({
      contactName: now.contactName?.trim() ? now.contactName : googleUser.name,
      contactEmail: now.contactEmail?.trim()
        ? now.contactEmail
        : googleUser.email,
    });
  }, [googleUser, setBrief]);
  const orderNotes = brief.orderNotes ?? "";
  const hasUploadedMedia =
    !!brief.logo ||
    pages.some((p) =>
      ((p.data.content ?? []) as { props?: Record<string, unknown> }[]).some(
        (b) => attachmentsOf(b.props ?? {}).length > 0,
      ),
    );

  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(() => {
      encodeOrderSnapshot(brief, pages, version)
        .then((res) => {
          if (!cancelled)
            setSnapshot({ url: res.url, tooLongForWa: res.tooLongForWa });
        })
        .catch(() => {
          if (!cancelled) setSnapshot(null);
        });
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [brief, pages, version]);

  const errors = {
    company: company.trim() ? "" : "Please enter your company name.",
    name: name.trim() ? "" : "Please enter your name.",
    phone: phoneOk(phone)
      ? ""
      : "Please enter a phone number, for example +60 12-345 6789.",
    email: emailOk(email)
      ? ""
      : "Please enter an email, for example hello@yourbusiness.com.my.",
  };
  const loginError =
    GOOGLE_CLIENT_ID && !googleUser
      ? loginExpired
        ? "Your Google sign-in ran out. Please sign in again, then press send."
        : "Please sign in with Google first."
      : "";
  const valid =
    !errors.company && !errors.name && !errors.phone && !errors.email;

  const q = quote(brief, pages);
  const terms = paymentTerms(q.total);

  const refs = (brief.references ?? []).filter((r) => r.url.trim());
  /** "Page / Section" for every section with this look. */
  const lookOn = (look: string) =>
    contentSections(pages)
      .filter((s) => sectionLook(s.block.props, brief) === look)
      .map((s) => `${s.page} / ${s.label}`);
  const preset = presetOf(pages, brief);
  const motionChoice = preset
    ? { still: "None", gentle: "Gentle", standout: "Standout" }[preset]
    : "";
  /** Sections the client gave another design than the one the whole site has. */
  const standard = designLayouts(pages, brief);
  const layoutPicks = contentSections(pages).flatMap((s) => {
    const v = String(s.block.props.variant ?? "");
    return standard[s.sid] && standard[s.sid] !== v
      ? [
          `${s.page} / ${s.label} (${variantOf(s.block.type, v)?.label ?? v})`,
        ]
      : [];
  });
  const order = (snap: { url: string; tooLongForWa: boolean } | null) => {
    const subject = `Website order: ${company.trim() || "new site"}, ${q.pkg.label} (v${version})`;
    const body = [
      "Hi,",
      "",
      `I would like to go ahead with my website: ${company.trim() || "my site"}.`,
      "",
      "Company",
      `Company: ${company}`,
      ...(brief.chose?.business
        ? [
            `Business: ${labelOf(businessTypes, brief.businessType)}`,
            `Main goal: ${labelOf(goals, brief.goal)}`,
          ]
        : []),
      ...(about.trim() ? [`What we do: ${about.trim()}`] : []),
      `Logo: ${brief.logo ? "uploaded (file attached separately)" : brief.needLogo ? "none yet, please design one" : "not provided"}`,
      ...(competitors.some((c) => c.trim())
        ? [
            "",
            "Competitors",
            ...competitors.filter((c) => c.trim()).map((c) => `- ${c.trim()}`),
          ]
        : []),
      ...(brief.betterThan?.trim()
        ? [`Do better than them: ${brief.betterThan.trim()}`]
        : []),
      ...(refs.length
        ? [
            "",
            "Websites we like",
            ...refs.map(
              (r) =>
                `- ${r.url.trim()}${r.likes.trim() ? ` (${r.likes.trim()})` : ""}`,
            ),
          ]
        : []),
      "",
      "Pages and sections",
      ...pages.map(
        (p, i) =>
          `- ${p.name}: ${((p.data.content ?? []) as { type: string }[]).map((b) => sectionName(b.type, i === 0)).join(", ")}`,
      ),
      ...(brief.chose?.look
        ? [
            "",
            `Design: ${designLabel(brief.chose.look)}${brief.chose.lookByClient ? "" : " (our suggestion, kept)"}, colours: ${resolvePalette(brief).label}`,
          ]
        : []),
      ...(layoutPicks.length
        ? [`Section designs the client picked: ${layoutPicks.join(", ")}`]
        : []),
      "",
      "Animation, video and effects",
      ...(motionChoice ? [`Choice: ${motionChoice}`] : []),
      ...(lookOn("animation").length
        ? [
            `Animation on: ${contentSections(pages)
              .filter((s) => sectionLook(s.block.props, brief) === "animation")
              .map(
                (s) =>
                  `${s.page} / ${s.label} (${motionLabel(sectionMotion(s.block.props, brief))})`,
              )
              .join(", ")}`,
          ]
        : []),
      ...Object.entries(brief.fxSections ?? {})
        .filter(
          ([id, sids]) => (brief.addons ?? []).includes(id) && sids.length,
        )
        .map(
          ([id, sids]) =>
            `Effect ${addons.find((a) => a.id === id)?.label ?? id} on: ${contentSections(
              pages,
            )
              .filter((s) => sids.includes(s.sid))
              .map((s) => `${s.page} / ${s.label}`)
              .join(", ")}`,
        ),
      ...(lookOn("video").length
        ? [
            `Video behind: ${contentSections(pages)
              .filter((s) => sectionLook(s.block.props, brief) === "video")
              .map((s) => {
                const from = VIDEO_FROM.find(
                  (o) => o.v === s.block.props.videoFrom,
                );
                return `${s.page} / ${s.label} (${from ? from.short : "footage not chosen yet"})`;
              })
              .join(", ")}`,
          ]
        : []),
      ...(lookOn("static").length
        ? [`Static (no motion): ${lookOn("static").join(", ")}`]
        : []),
      "",
      "Contact",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Email: ${email}`,
      ...(googleUser ? [`Google account: ${googleUser.email}`] : []),
      ...(otherNotesLines(brief).length
        ? ["", "Also needed", ...otherNotesLines(brief)]
        : []),
      ...(orderNotes.trim()
        ? ["", "Notes / extra requests", orderNotes.trim()]
        : []),
      "",
      "Price list",
      quoteText(q, (id) => labelOf(motions, id)),
      ...(q.priceConfirmed
        ? [`Deposit to start: ${rm(terms.deposit)} (${terms.text})`]
        : []),
      ...(snap
        ? [
            "",
            snap.tooLongForWa
              ? "Design link: too long to fit here, so I will paste it separately."
              : `Design link (for designer):\n${snap.url}`,
          ]
        : []),
    ].join("\n");
    return { subject, body };
  };

  /** Saves the order to the webhook. Pressing send again with nothing changed doesn't save it twice. */
  const save = async (full: string) => {
    if (!LEAD_WEBHOOK_URL || saving.current === full) return;
    saving.current = full;
    setSaved("saving");
    // The design link may still be building when they press send; the saved order must have it.
    const snap =
      snapshot ??
      (await encodeOrderSnapshot(brief, pages, version).catch(() => null));
    const result = await postLead({
      kind: "order",
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      company: company.trim(),
      packageLabel: q.pkg.label,
      total: q.total,
      pages: pages.map((p) => p.name),
      sections: contentSections(pages).length,
      link: snap?.url,
      order: full,
      googleToken: googleUser?.token,
      at: new Date().toISOString(),
    });
    // They changed something and sent again meanwhile: that newer order decides what we show.
    if (saving.current !== full) return;
    const ok = result === "ok";
    if (!ok) saving.current = "";
    if (result === "login") {
      setLoginExpired(true);
      setGoogleUser(null);
    }
    setSaved(ok ? "saved" : "failed");
    if (ok) markSubmitted(version);
  };

  const orderText = () => {
    const { subject, body } = order(snapshot);
    return `${subject}\n\n${body}`;
  };

  /**
   * Opening WhatsApp or the email app is not sending: the client still has to press send there. So the order only
   * counts as sent once the webhook has it, or the client tells us they pressed send.
   */
  const send = (via: "whatsapp" | "email" | "direct") => {
    setTried(true);
    if (!valid) return;
    if (GOOGLE_CLIENT_ID && !stillSignedIn(googleUser)) {
      setLoginExpired(!!googleUser);
      setGoogleUser(null);
      return;
    }
    const { subject, body } = order(snapshot);
    void save(orderText());
    setConfirmed(false);
    setSent(via);
    if (via === "whatsapp") {
      // Opens WhatsApp (app or web) with the order typed in; the client presses send there.
      window.open(
        `https://wa.me/${DESIGNER_WHATSAPP}?text=${encodeURIComponent(orderText())}`,
        "_blank",
        "noopener",
      );
    } else if (via === "email") {
      window.location.assign(
        `mailto:${DESIGNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      );
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("data-allow-copy", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  };

  const copyOrder = async () => {
    setTried(true);
    if (!valid) return;
    await copyText(orderText());
    setOrderCopied(true);
    window.setTimeout(() => setOrderCopied(false), 1800);
  };

  const copyRestoreLink = async () => {
    try {
      const res =
        snapshot ?? (await encodeOrderSnapshot(brief, pages, version));
      await copyText(res.url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch (err) {
      console.error("Failed to copy restore link", err);
    }
  };

  /** Sending has started but we don't know yet that the order reached us. */
  const pending = !!sent && !confirmed && saved !== "saved";
  const done = !pending && !!submittedAt;

  const field = (
    key: "company" | "name" | "phone" | "email",
    label: string,
    value: string,
    onChange: (v: string) => void,
    extra: React.InputHTMLAttributes<HTMLInputElement>,
  ) => (
    <label className="block">
      <span className="text-[13px] font-medium text-ink">{label}</span>
      <input
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={tried && !!errors[key]}
        className={cx(
          inputCls,
          "mt-1 h-11",
          tried && errors[key] && "border-red-500",
        )}
        {...extra}
      />
      {tried && errors[key] ? (
        <span className="mt-1 block text-[12px] text-red-600">
          {errors[key]}
        </span>
      ) : null}
    </label>
  );

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <StepTitle
        n={4}
        of={4}
        title="Your details"
        text="Tell us who you are so our designer can contact you. You pay nothing on this page."
      />

      {done ? (
        <section
          aria-live="polite"
          className="mt-6 rounded-lg border border-accent bg-panel p-6"
        >
          <div className="flex items-start gap-3">
            <CheckCircle
              size={28}
              weight="fill"
              className="shrink-0 text-accent"
            />
            <div>
              <h2 className="text-[19px] font-semibold text-ink">
                Thank you{name.trim() ? `, ${name.trim().split(" ")[0]}` : ""}!
                Our designer will contact you within 5 to 7 working days.
              </h2>
              <p className="mt-1 text-[13.5px] text-muted">
                What happens next:
              </p>
              <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5 text-[14px] text-ink">
                {[
                  "We confirm your pages, package and deposit with you.",
                  "You send us your words, photos and logo.",
                  "Our designer creates your website from your choices.",
                ].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-5">
          <div className="divide-y divide-line rounded-lg border border-line bg-panel">
            <section className="p-5 md:p-6">
              <h2 className="text-[16px] font-semibold text-ink">
                Your company
              </h2>
              <div className="mt-3 flex flex-col gap-4">
                {field(
                  "company",
                  "Company name",
                  company,
                  (v) => setBrief({ siteName: v }),
                  {
                    placeholder: "e.g. Rahman Trading Sdn Bhd",
                    autoComplete: "organization",
                  },
                )}
                <label className="block">
                  <span className="text-[13px] font-medium text-ink">
                    What does your company do? (optional)
                  </span>
                  <textarea
                    rows={2}
                    value={about}
                    onChange={(e) => setBrief({ description: e.target.value })}
                    placeholder="e.g. We supply industrial pumps to factories in the Klang Valley."
                    className={cx(inputCls, "mt-1 h-auto py-2.5")}
                  />
                </label>
                <div>
                  <span className="text-[13px] font-medium text-ink">Logo</span>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <div className="grid h-16 w-28 place-items-center overflow-hidden rounded-lg border border-dashed border-line bg-white">
                      {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={logoUrl}
                          alt="Your logo"
                          className="max-h-full max-w-full object-contain p-1.5"
                        />
                      ) : (
                        <span className="text-[12px] text-muted">No logo</span>
                      )}
                    </div>
                    <input
                      ref={logoInput}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => uploadLogo(e.target.files?.[0])}
                    />
                    <Btn
                      variant="ghost"
                      size="sm"
                      onClick={() => logoInput.current?.click()}
                    >
                      <UploadSimple size={14} />{" "}
                      {brief.logo ? "Change logo" : "Upload logo"}
                    </Btn>
                    <label className="inline-flex items-center gap-2 text-[12.5px] text-ink">
                      <input
                        type="checkbox"
                        checked={!!brief.needLogo}
                        disabled={!!brief.logo}
                        onChange={(e) =>
                          setBrief({ needLogo: e.target.checked })
                        }
                        className="size-4 accent-[var(--studio-brand)]"
                      />
                      I don&apos;t have a logo yet, please design one
                    </label>
                  </div>
                  {logoError ? (
                    <span className="mt-1 block text-[12px] text-red-600">
                      {logoError}
                    </span>
                  ) : null}
                </div>
              </div>
            </section>

            <section className="p-5 md:p-6">
              <h2 className="text-[16px] font-semibold text-ink">
                Who are your competitors? (optional)
              </h2>
              <p className="mt-0.5 text-[12.5px] text-muted">
                Share up to 3 competitor websites. We&apos;ll study them and
                make yours stand out.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                {competitors.map((c, i) => (
                  <input
                    key={i}
                    value={c}
                    onChange={(e) =>
                      setBrief({
                        competitors: competitors.map((x, j) =>
                          j === i ? e.target.value : x,
                        ),
                      })
                    }
                    placeholder={`Competitor website ${i + 1}, e.g. www.competitor.com.my`}
                    aria-label={`Competitor website ${i + 1}`}
                    className={cx(inputCls, "h-10")}
                  />
                ))}
                <label className="mt-1 block">
                  <span className="text-[13px] font-medium text-ink">
                    What should we do better than them?
                  </span>
                  <textarea
                    rows={2}
                    value={brief.betterThan ?? ""}
                    onChange={(e) => setBrief({ betterThan: e.target.value })}
                    placeholder="e.g. Look more premium, show our products clearly, easier to contact us..."
                    className={cx(inputCls, "mt-1 h-auto py-2.5")}
                  />
                </label>
              </div>
            </section>

            <section className="p-5 md:p-6">
              <h2 className="text-[16px] font-semibold text-ink">
                Contact person
              </h2>
              <div className="mt-3 flex flex-col gap-4">
                {GOOGLE_CLIENT_ID ? (
                  <GoogleSignIn error={tried ? loginError : ""} />
                ) : null}
                {field(
                  "name",
                  "Name",
                  name,
                  (v) => setBrief({ contactName: v }),
                  { placeholder: "e.g. Aisyah Rahman", autoComplete: "name" },
                )}
                {field(
                  "phone",
                  "Phone / WhatsApp",
                  phone,
                  (v) => setBrief({ contactPhone: v }),
                  {
                    placeholder: "e.g. +60 12-345 6789",
                    autoComplete: "tel",
                    type: "tel",
                    inputMode: "tel",
                  },
                )}
                {field(
                  "email",
                  "Email",
                  email,
                  (v) => setBrief({ contactEmail: v }),
                  {
                    placeholder: "e.g. hello@yourbusiness.com.my",
                    autoComplete: "email",
                    type: "email",
                  },
                )}
                <label className="block">
                  <span className="text-[13px] font-medium text-ink">
                    Notes or special requests (optional)
                  </span>
                  <textarea
                    rows={3}
                    value={orderNotes}
                    onChange={(e) => setBrief({ orderNotes: e.target.value })}
                    placeholder="Anything extra you want on your site, launch deadline, or questions..."
                    className={cx(inputCls, "mt-1 h-auto py-2.5")}
                  />
                </label>
              </div>

              {pending ? (
                <div
                  role="status"
                  className="mt-4 rounded-lg border border-amber-700/40 bg-amber-50 p-3.5 text-[13px] text-ink"
                >
                  {sent === "direct" ? (
                    <p className="font-medium">
                      {saved === "failed" && loginError
                        ? "Your order was not sent yet. Please sign in with Google again, then press Send."
                        : saved === "failed"
                          ? "Your order was not sent. Please check your internet and press Send again."
                          : "Sending your order..."}
                    </p>
                  ) : (
                    <>
                      <p className="font-medium">
                        One more step: press send in{" "}
                        {sent === "whatsapp" ? "WhatsApp" : "your email app"}.
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-muted">
                        We opened it with your order typed in. We only get it
                        after you press send there. Nothing opened? Press the
                        send button again, or copy your order and paste it
                        yourself.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Btn
                          size="sm"
                          onClick={() => {
                            setConfirmed(true);
                            markSubmitted(version);
                          }}
                          style={brandBtn}
                        >
                          <Check size={14} /> Yes, I pressed send
                        </Btn>
                        <Btn variant="ghost" size="sm" onClick={copyOrder}>
                          {orderCopied ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                          {orderCopied ? "Copied" : "Copy my order"}
                        </Btn>
                      </div>
                    </>
                  )}
                </div>
              ) : done ? (
                <p className="mt-4 flex items-start gap-2 text-[14px] font-medium text-accent">
                  <CheckCircle size={18} className="mt-px shrink-0" />
                  <span>
                    {saved === "saved"
                      ? "We have your order."
                      : "Your order was sent."}
                  </span>
                </p>
              ) : null}

              {snapshot?.tooLongForWa ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-700/40 bg-amber-50 px-3.5 py-2.5 text-[12.5px] text-ink">
                  <span>
                    Your site has many custom edits, so the design link is too
                    long for WhatsApp&apos;s quick message. Copy and paste it
                    directly in the chat:
                  </span>
                  <button
                    type="button"
                    onClick={copyRestoreLink}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 py-1 text-[12px] font-medium text-ink hover:border-ink/40"
                  >
                    {linkCopied ? <Check size={13} /> : <Copy size={13} />}
                    {linkCopied ? "Copied link" : "Copy design link"}
                  </button>
                </div>
              ) : null}

              {hasUploadedMedia ? (
                <p className="mt-3 text-[12px] text-muted">
                  Tip: you uploaded your own logo or photos. Please attach those
                  files in WhatsApp or email as well.
                </p>
              ) : null}

              {q.priceConfirmed ? (
                <div className="mt-5 text-[13px]">
                  <div className="font-medium text-ink">Payment</div>
                  <p className="mt-0.5 text-muted">
                    {terms.text} Deposit:{" "}
                    <b className="text-ink">{rm(terms.deposit)}</b>. You pay
                    nothing now: we send the invoice after we confirm the scope
                    with you.
                  </p>
                </div>
              ) : null}

              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Btn
                  variant="ghost"
                  onClick={onBack}
                  className="justify-center sm:mr-auto"
                >
                  <ArrowLeft size={15} /> Back to review
                </Btn>
                {DESIGNER_EMAIL ? (
                  <Btn
                    variant="ghost"
                    onClick={() => send("email")}
                    className="justify-center"
                  >
                    <EnvelopeSimple size={15} /> Send by email
                  </Btn>
                ) : null}
                {DESIGNER_WHATSAPP ? (
                  <Btn
                    onClick={() => send("whatsapp")}
                    style={brandBtn}
                    className="justify-center"
                  >
                    <WhatsappLogo size={16} weight="fill" /> Send on WhatsApp
                  </Btn>
                ) : LEAD_WEBHOOK_URL ? (
                  <Btn
                    onClick={() => send("direct")}
                    disabled={saved === "saving"}
                    style={brandBtn}
                    className="justify-center"
                  >
                    Send my order <ArrowRight size={15} />
                  </Btn>
                ) : null}
                {!canSend ? (
                  <Btn
                    onClick={copyOrder}
                    style={brandBtn}
                    className="justify-center"
                  >
                    {orderCopied ? <Check size={15} /> : <Copy size={15} />}
                    {orderCopied ? "Copied" : "Copy my order"}
                  </Btn>
                ) : null}
              </div>
              {tried && loginError ? (
                <p className="mt-3 text-[12.5px] text-red-600 sm:text-right">
                  {loginError}
                </p>
              ) : null}
              {!canSend ? (
                <p role="alert" className="mt-3 text-[12.5px] text-red-600">
                  Online sending isn&apos;t set up on this page yet. Copy your
                  order and send it to the person who gave you this link.
                </p>
              ) : null}
            </section>
          </div>

          {studioUnlocked ? (
            <section
              data-allow-copy
              aria-label="Designer Studio Export"
              className="rounded-lg border border-line bg-panel p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">
                    Designer Studio Export
                  </h2>
                  <p className="text-[12px] text-muted">
                    For the designer only. Clients do not see this.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Btn variant="ghost" size="sm" onClick={copyRestoreLink}>
                    {linkCopied ? (
                      <Check size={14} />
                    ) : (
                      <LinkSimple size={14} />
                    )}
                    {linkCopied
                      ? "Copied restore link"
                      : "Copy order restore link"}
                  </Btn>
                  <Btn
                    variant="ghost"
                    size="sm"
                    onClick={() => useStudio.getState().lock()}
                  >
                    <LockSimple size={14} /> Lock
                  </Btn>
                </div>
              </div>
              <ReviewStep onBack={onBack} onEdit={onBack} />
            </section>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <PriceList />
        </div>
      </div>
    </div>
  );
}
