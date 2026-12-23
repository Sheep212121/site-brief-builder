"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Trash, UploadSimple, X } from "@phosphor-icons/react";
import { fontPairs, palettes, type Brief } from "@/lib/brief";
import { addFile, forgetUrl, removeFile, useAssetUrl } from "@/lib/assets";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { inputCls } from "./form";

/** Site-wide settings in one side panel: name, contact, logo, colours and fonts. */
export function SiteSettings({ onClose }: { onClose: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const setPageData = useBuilder((s) => s.setPageData);
  /** Saves a contact detail and puts it on every Contact section, so the page shows the real number and email. */
  const setContact = (field: "contactPhone" | "contactEmail", prop: "phone" | "email", value: string) => {
    setBrief({ [field]: value } as Partial<Brief>);
    for (const p of useBuilder.getState().pages) {
      const content = (p.data.content ?? []) as { type: string; props: Record<string, unknown> }[];
      if (!content.some((b) => b.type === "Contact")) continue;
      setPageData(p.id, { ...p.data, content: content.map((b) => (b.type === "Contact" ? { ...b, props: { ...b.props, [prop]: value } } : b)) } as typeof p.data);
    }
  };
  const logoUrl = useAssetUrl(brief.logo?.id);
  const logoInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) return setError(`${file.name} is not an image. Use JPG, PNG, WebP or SVG.`);
    const stored = await addFile(file);
    if (typeof stored === "string") return setError(stored);
    if (brief.logo) {
      forgetUrl(brief.logo.id);
      removeFile(brief.logo.id);
    }
    setBrief({ logo: stored });
  };
  const clearLogo = () => {
    if (brief.logo) {
      forgetUrl(brief.logo.id);
      removeFile(brief.logo.id);
    }
    setBrief({ logo: null });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label="Site settings" onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-[420px] flex-col bg-panel shadow-2xl">
        <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
          <h2 className="text-[15px] font-semibold text-ink">Site settings</h2>
          <button type="button" onClick={onClose} aria-label="Close site settings" className="ml-auto grid size-8 place-items-center rounded-lg text-muted hover:text-ink">
            <X size={16} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-5 py-5">
          <Field label="Business name">
            <input value={brief.siteName} onChange={(e) => setBrief({ siteName: e.target.value })} placeholder="Your business name" className={cx(inputCls, "h-10")} />
          </Field>

          <Field label="Contact information" hint="Shown on your Contact section, and how we reach you about the website.">
            <div className="flex flex-col gap-2.5">
              <label className="block text-[12.5px] text-muted">
                Contact person
                <input value={brief.contactName} onChange={(e) => setBrief({ contactName: e.target.value })} placeholder="e.g. Aisyah Rahman" autoComplete="name" className={cx(inputCls, "mt-1 h-10")} />
              </label>
              <label className="block text-[12.5px] text-muted">
                Phone / WhatsApp
                <input type="tel" value={brief.contactPhone ?? ""} onChange={(e) => setContact("contactPhone", "phone", e.target.value)} placeholder="e.g. +60 12-345 6789" autoComplete="tel" className={cx(inputCls, "mt-1 h-10")} />
              </label>
              <label className="block text-[12.5px] text-muted">
                Email
                <input type="email" value={brief.contactEmail} onChange={(e) => setContact("contactEmail", "email", e.target.value)} placeholder="e.g. hello@yourbusiness.com.my" autoComplete="email" className={cx(inputCls, "mt-1 h-10")} />
              </label>
            </div>
          </Field>

          <Field label="Logo" hint="Shown in the navbar. Without a logo, your business name is used.">
            <div className="flex items-center gap-3 rounded-xl border border-line p-2.5">
              {brief.logo && logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt="Your logo" className="h-10 w-auto max-w-24 rounded border border-line bg-white object-contain p-1" />
              ) : (
                <span className="grid h-10 w-16 place-items-center rounded border border-dashed border-line text-[11px] text-muted">No logo</span>
              )}
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted">{brief.logo?.name ?? "Upload a PNG, SVG or JPG"}</span>
              {brief.logo ? (
                <button type="button" onClick={clearLogo} aria-label="Remove logo" className="grid size-8 place-items-center rounded-lg text-muted hover:text-ink">
                  <Trash size={15} />
                </button>
              ) : null}
              <Btn variant="ghost" size="sm" onClick={() => logoInput.current?.click()}>
                <UploadSimple size={14} /> Upload
              </Btn>
              <input ref={logoInput} type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
            </div>
            {error ? <p className="mt-1.5 text-[12px] text-red-600">{error}</p> : null}
          </Field>

          <Field label="Colours">
            <div className="grid grid-cols-4 gap-2">
              {palettes.slice(0, 12).map((p) => {
                const on = brief.palette === p.value && !brief.customAccent;
                return (
                  <button
                    key={p.value}
                    type="button"
                    title={p.label}
                    aria-label={p.label}
                    aria-pressed={on}
                    onClick={() => setBrief({ palette: p.value, customAccent: "" })}
                    className={cx("relative flex h-11 overflow-hidden rounded-lg ring-1 transition-shadow", on ? "ring-2 ring-[var(--studio-brand)]" : "ring-line hover:ring-ink/40")}
                  >
                    <span className="flex-1" style={{ background: p.bg }} />
                    <span className="flex-1" style={{ background: p.accent }} />
                    <span className="flex-1" style={{ background: p.text }} />
                    {on ? <Check size={13} weight="bold" className="absolute right-1 top-1 rounded-full bg-white p-0.5 text-black" /> : null}
                  </button>
                );
              })}
            </div>
            {/* Free brand colour and font choice are Stage 2: clients pick one of the ready-made colour sets. */}
          </Field>

          <Field label="Fonts" hidden>
            <div className="grid grid-cols-2 gap-2">
              {fontPairs.slice(0, 10).map((f) => {
                const on = brief.fonts === f.value;
                return (
                  <button
                    key={f.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setBrief({ fonts: f.value, customTypography: true })}
                    className={cx("rounded-lg border px-3 py-2 text-left transition-colors", on ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_8%,transparent)]" : "border-line hover:border-ink/30")}
                  >
                    <span className="block truncate text-[15px] text-ink" style={{ fontFamily: f.headVar }}>
                      {f.heading}
                    </span>
                    <span className="block truncate text-[11.5px] text-muted">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </Field>
        </div>

        <div className="border-t border-line px-5 py-3">
          <Btn onClick={onClose} className="w-full justify-center" style={{ background: "var(--studio-brand)", color: "var(--studio-brand-ink)" }}>
            Done
          </Btn>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, hint, hidden, children }: { label: string; hint?: string; hidden?: boolean; children: React.ReactNode }) {
  if (hidden) return null;
  return (
    <div>
      <div className="mb-2 text-[13px] font-semibold text-ink">{label}</div>
      {hint ? <p className="-mt-1.5 mb-2 text-[12px] text-muted">{hint}</p> : null}
      {children}
    </div>
  );
}
