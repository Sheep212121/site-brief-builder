"use client";

import { useMemo, useRef, useState } from "react";
import { CaretDown, MagnifyingGlass, Plus, Trash, UploadSimple } from "@phosphor-icons/react";
import { addFile, forgetUrl, removeFile, useAssetUrl } from "@/lib/assets";
import {
  businessTypes,
  fontCategories,
  fontPairs,
  goals,
  hovers,
  motions,
  radii,
  spacings,
  type Brief,
} from "@/lib/brief";
import { pagePresets } from "@/lib/starters";
import { useBuilder } from "@/lib/store";
import { industryPresets, styleById } from "@/lib/visual-styles";
import { Btn, Field, Input, Select, Textarea, cx } from "@/components/ui";
import { MiniStyleCardPreview } from "./MiniPreviews";

const quickFonts: { value: string; label: string }[] = [
  { value: "__default", label: "Template default" },
  { value: "jakarta", label: "Modern sans (Plus Jakarta Sans)" },
  { value: "editorial", label: "Classic serif (Playfair Display)" },
  { value: "bricolage", label: "Editorial display (Bricolage)" },
  { value: "developer", label: "Monospace (JetBrains Mono)" },
];

export function BrandStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const setHomeSections = useBuilder((s) => s.setHomeSections);

  const logoInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showFontLib, setShowFontLib] = useState(false);
  const [fontCat, setFontCat] = useState("all");
  const [fontQuery, setFontQuery] = useState("");
  const [showExtra, setShowExtra] = useState(false);

  const logoUrl = useAssetUrl(brief.logo?.id);
  const coverUrl = useAssetUrl(brief.coverPhoto?.id);
  const activeStyle = styleById(brief.visualStyle);

  const visibleFonts = useMemo(() => {
    const q = fontQuery.trim().toLowerCase();
    return fontPairs.filter((f) => {
      if (fontCat !== "all" && f.category !== fontCat) return false;
      if (!q) return true;
      return f.label.toLowerCase().includes(q) || f.heading.toLowerCase().includes(q) || f.body.toLowerCase().includes(q);
    });
  }, [fontCat, fontQuery]);

  const handleIndustryChange = (presetId: string) => {
    const preset = industryPresets.find((p) => p.id === presetId);
    if (!preset) {
      setBrief({ industryPreset: "custom" });
      return;
    }
    setBrief({
      industryPreset: preset.id,
      businessType: preset.businessType,
      siteName: preset.siteName,
      headline: preset.headline,
      description: preset.description,
      goal: preset.goal,
    });
    setHomeSections((cur) =>
      cur.map((b) =>
        b.type === "Hero"
          ? { ...b, props: { ...b.props, heading: preset.headline, subheading: preset.description, primaryCta: preset.cta } }
          : b.type === "Navbar"
            ? { ...b, props: { ...b.props, ctaLabel: preset.cta } }
            : b,
      ),
    );
  };

  const syncHeroCopy = (patch: Partial<Pick<Brief, "headline" | "description">>) => {
    setBrief(patch);
    setHomeSections((cur) =>
      cur.map((b) =>
        b.type === "Hero"
          ? {
              ...b,
              props: {
                ...b.props,
                ...(patch.headline !== undefined ? { heading: patch.headline } : {}),
                ...(patch.description !== undefined ? { subheading: patch.description } : {}),
              },
            }
          : b,
      ),
    );
  };

  const uploadAsset = async (field: "logo" | "coverPhoto", file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith("image/")) {
      setUploadError(`${file.name} is not an image file. Use JPG, PNG, WebP or SVG.`);
      return;
    }
    const existing = brief[field];
    const stored = await addFile(file);
    if (typeof stored === "string") {
      setUploadError(stored);
      return;
    }
    if (existing) {
      forgetUrl(existing.id);
      removeFile(existing.id);
    }
    setBrief({ [field]: stored } as Partial<Brief>);
  };

  const clearAsset = (field: "logo" | "coverPhoto") => {
    const existing = brief[field];
    if (existing) {
      forgetUrl(existing.id);
      removeFile(existing.id);
    }
    setBrief({ [field]: null } as Partial<Brief>);
  };

  const quickFontValue = !brief.customTypography
    ? "__default"
    : quickFonts.some((f) => f.value === brief.fonts)
      ? brief.fonts
      : "__custom_pair";

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-28 pt-9 md:px-8">
        <div className="mb-8">
          <h1 className="studio-heading text-4xl font-normal text-ink md:text-[2.75rem]">
            Make it <em>your own.</em>
          </h1>
          <p className="mt-2.5 max-w-[54ch] text-[15px] text-muted">
            Add your company details and choose how your headline, typography and brand imagery appear.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
          <div className="space-y-6 rounded-2xl border border-line bg-panel p-6 shadow-[0_14px_40px_-28px_rgba(0,0,0,0.18)]">
            <h2 className="text-[14px] font-semibold text-ink">Company profile</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Industry">
                <Select
                  value={brief.industryPreset || "architecture"}
                  onChange={(e) => handleIndustryChange(e.target.value)}
                >
                  {industryPresets.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                  <option value="custom">Custom / Other industry</option>
                </Select>
              </Field>
              <Field label="Company name">
                <Input
                  value={brief.siteName}
                  onChange={(e) => setBrief({ siteName: e.target.value })}
                  placeholder="Forma Atelier"
                />
              </Field>
            </div>

            <Field label="Homepage headline">
              <Textarea
                rows={2}
                value={brief.headline ?? ""}
                onChange={(e) => syncHeroCopy({ headline: e.target.value })}
                placeholder="Space for better living."
                className="min-h-[68px]"
              />
            </Field>

            <Field label="Supporting description" help="Shown beneath your main headline and used in the AI prompt.">
              <Textarea
                rows={2}
                value={brief.description}
                onChange={(e) => syncHeroCopy({ description: e.target.value })}
                placeholder="Architecture and interiors shaped by light, material and the way you live."
                className="min-h-[68px]"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Heading typeface">
                <Select
                  value={quickFontValue}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === "__default") {
                      setBrief({ customTypography: false, fonts: activeStyle.defaultFonts });
                    } else if (v !== "__custom_pair") {
                      setBrief({ customTypography: true, fonts: v });
                    }
                  }}
                >
                  {quickFonts.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                  {quickFontValue === "__custom_pair" ? (
                    <option value="__custom_pair">
                      Custom library ({fontPairs.find((f) => f.value === brief.fonts)?.heading ?? brief.fonts})
                    </option>
                  ) : null}
                </Select>
              </Field>
              <Field label="Entrance animation">
                <Select
                  value={brief.motion || "none"}
                  onChange={(e) => setBrief({ motion: e.target.value })}
                >
                  {motions.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {/* Expandable 24-font library */}
            <div className="rounded-xl border border-line bg-canvas/35 p-3.5">
              <button
                type="button"
                onClick={() => setShowFontLib(!showFontLib)}
                className="flex w-full items-center justify-between text-[13px] font-medium text-ink"
              >
                <span>Browse all {fontPairs.length} font pairings</span>
                <CaretDown size={15} className={cx("transition-transform", showFontLib && "rotate-180")} />
              </button>
              {showFontLib ? (
                <div className="mt-3 space-y-3 border-t border-line pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFontCat("all")}
                      className={cx(
                        "rounded-full px-2.5 py-1 text-[11px] font-medium",
                        fontCat === "all" ? "bg-ink text-panel" : "bg-panel text-muted hover:text-ink",
                      )}
                    >
                      All ({fontPairs.length})
                    </button>
                    {fontCategories.map((fc) => (
                      <button
                        key={fc.value}
                        type="button"
                        onClick={() => setFontCat(fc.value)}
                        className={cx(
                          "rounded-full px-2.5 py-1 text-[11px] font-medium",
                          fontCat === fc.value ? "bg-ink text-panel" : "bg-panel text-muted hover:text-ink",
                        )}
                      >
                        {fc.label}
                      </button>
                    ))}
                    <div className="relative ml-auto min-w-36 flex-1 sm:flex-initial">
                      <MagnifyingGlass size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
                      <Input
                        value={fontQuery}
                        onChange={(e) => setFontQuery(e.target.value)}
                        placeholder="Search fonts"
                        className="h-8 pl-7 text-[12px]"
                      />
                    </div>
                  </div>
                  <div className="grid max-h-60 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {visibleFonts.map((f) => {
                      const on = brief.customTypography && brief.fonts === f.value;
                      return (
                        <button
                          key={f.value}
                          type="button"
                          onClick={() => setBrief({ customTypography: true, fonts: f.value })}
                          className={cx(
                            "rounded-lg border bg-panel p-2.5 text-left transition-all",
                            on ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/35",
                          )}
                        >
                          <div style={{ fontFamily: f.headVar }} className="text-[15px] font-semibold text-ink">
                            {f.heading}
                          </div>
                          <div style={{ fontFamily: f.bodyVar }} className="text-[11px] text-muted">
                            {f.label} · Body: {f.body}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Corners">
                <Select value={brief.radius || "soft"} onChange={(e) => setBrief({ radius: e.target.value })}>
                  {radii.filter((r) => r.value !== "custom").map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Spacing">
                <Select value={brief.spacing || "comfortable"} onChange={(e) => setBrief({ spacing: e.target.value })}>
                  {spacings.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Hover feel">
                <Select value={brief.hover || "none"} onChange={(e) => setBrief({ hover: e.target.value })}>
                  {hovers.map((h) => (
                    <option key={h.value} value={h.value}>
                      {h.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {/* Brand images */}
            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                Brand images <span className="text-[12px] font-normal text-muted">Optional</span>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas/35 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  {brief.logo && logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt="Logo preview" className="h-9 w-auto max-w-20 rounded object-contain bg-white p-1 border border-line" />
                  ) : null}
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-ink">Brand logo</div>
                    <div className="truncate text-[12px] text-muted">
                      {brief.logo ? brief.logo.name : "Uses your company name"}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {brief.logo ? (
                    <button
                      type="button"
                      aria-label="Remove logo"
                      onClick={() => clearAsset("logo")}
                      className="grid size-8 place-items-center rounded-lg border border-line bg-panel text-muted hover:text-ink"
                    >
                      <Trash size={14} />
                    </button>
                  ) : null}
                  <Btn variant="ghost" size="sm" onClick={() => logoInput.current?.click()}>
                    <UploadSimple size={14} /> Choose file
                  </Btn>
                  <input
                    ref={logoInput}
                    type="file"
                    accept="image/png,image/svg+xml,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => uploadAsset("logo", e.target.files?.[0])}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas/35 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  {brief.coverPhoto && coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverUrl} alt="Cover photo preview" className="h-10 w-14 rounded object-cover border border-line" />
                  ) : null}
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-ink">Cover photo</div>
                    <div className="truncate text-[12px] text-muted">
                      {brief.coverPhoto ? brief.coverPhoto.name : "Uses the industry photograph"}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {brief.coverPhoto ? (
                    <button
                      type="button"
                      aria-label="Remove cover photo"
                      onClick={() => clearAsset("coverPhoto")}
                      className="grid size-8 place-items-center rounded-lg border border-line bg-panel text-muted hover:text-ink"
                    >
                      <Trash size={14} />
                    </button>
                  ) : null}
                  <Btn variant="ghost" size="sm" onClick={() => coverInput.current?.click()}>
                    <UploadSimple size={14} /> Choose file
                  </Btn>
                  <input
                    ref={coverInput}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => uploadAsset("coverPhoto", e.target.files?.[0])}
                  />
                </div>
              </div>

              <p className="text-[11px] text-muted">JPG, PNG or WebP. Original uploaded files are included automatically in your ZIP export.</p>
              {uploadError ? <p className="text-[12px] text-red-600">{uploadError}</p> : null}
            </div>

            {/* Extra site brief details */}
            <div className="rounded-xl border border-line bg-canvas/25 p-3.5">
              <button
                type="button"
                onClick={() => setShowExtra(!showExtra)}
                className="flex w-full items-center justify-between text-[13px] font-medium text-ink"
              >
                <span>Site pages, goals &amp; project notes (Optional)</span>
                <CaretDown size={15} className={cx("transition-transform", showExtra && "rotate-180")} />
              </button>
              {showExtra ? (
                <div className="mt-4 space-y-4 border-t border-line pt-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Business category">
                      <Select value={brief.businessType} onChange={(e) => setBrief({ businessType: e.target.value })}>
                        {businessTypes.map((b) => (
                          <option key={b.value} value={b.value}>
                            {b.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Main goal">
                      <Select value={brief.goal} onChange={(e) => setBrief({ goal: e.target.value })}>
                        {goals.map((g) => (
                          <option key={g.value} value={g.value}>
                            {g.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Site structure">
                      <Select value={brief.siteKind || "landing"} onChange={(e) => setBrief({ siteKind: e.target.value as Brief["siteKind"] })}>
                        <option value="landing">One landing page</option>
                        <option value="basic">Multi-page website</option>
                      </Select>
                    </Field>
                    <Field label="Target audience">
                      <Input
                        value={brief.audience}
                        onChange={(e) => setBrief({ audience: e.target.value })}
                        placeholder="Who is this website for?"
                      />
                    </Field>
                  </div>

                  {brief.siteKind === "basic" ? (
                    <div className="flex flex-wrap gap-2">
                      {pagePresets
                        .filter((p) => p.key !== "blank")
                        .map((p) => {
                          const on = brief.sitePages.includes(p.key);
                          return (
                            <button
                              key={p.key}
                              type="button"
                              onClick={() =>
                                setBrief({
                                  sitePages: on ? brief.sitePages.filter((k) => k !== p.key) : [...brief.sitePages, p.key],
                                })
                              }
                              className={cx(
                                "rounded-lg border px-3 py-1.5 text-[12px]",
                                on ? "border-ink bg-ink text-panel font-medium" : "border-line bg-panel text-muted",
                              )}
                            >
                              {on ? "✓ " : "+ "}
                              {p.label}
                            </button>
                          );
                        })}
                    </div>
                  ) : null}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Must have">
                      <Textarea
                        rows={2}
                        value={brief.mustHave}
                        onChange={(e) => setBrief({ mustHave: e.target.value })}
                        placeholder="Anything required on the site"
                      />
                    </Field>
                    <Field label="Avoid">
                      <Textarea
                        rows={2}
                        value={brief.avoid}
                        onChange={(e) => setBrief({ avoid: e.target.value })}
                        placeholder="Styles or elements to skip"
                      />
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Your name">
                      <Input value={brief.contactName} onChange={(e) => setBrief({ contactName: e.target.value })} placeholder="Contact person" />
                    </Field>
                    <Field label="Your email">
                      <Input value={brief.contactEmail} onChange={(e) => setBrief({ contactEmail: e.target.value })} placeholder="name@company.com" />
                    </Field>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[12px] font-medium text-ink">
                      <span>Reference websites</span>
                      <button
                        type="button"
                        onClick={() => setBrief({ references: [...brief.references, { url: "", likes: "" }] })}
                        className="inline-flex items-center gap-1 text-muted hover:text-ink"
                      >
                        <Plus size={12} /> Add link
                      </button>
                    </div>
                    {brief.references.map((r, i) => (
                      <div key={i} className="grid gap-2 sm:grid-cols-2">
                        <Input
                          value={r.url}
                          onChange={(e) => {
                            const next = [...brief.references];
                            next[i] = { ...r, url: e.target.value };
                            setBrief({ references: next });
                          }}
                          placeholder="https://example.com"
                        />
                        <Input
                          value={r.likes}
                          onChange={(e) => {
                            const next = [...brief.references];
                            next[i] = { ...r, likes: e.target.value };
                            setBrief({ references: next });
                          }}
                          placeholder="What do you like about it?"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <aside className="rounded-2xl border border-line bg-panel p-5 shadow-[0_14px_40px_-28px_rgba(0,0,0,0.22)] lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between text-[13px]">
              <span className="font-semibold text-ink">Brand sample</span>
              <span className="text-muted">{activeStyle.label}</span>
            </div>
            <MiniStyleCardPreview brief={brief} styleId={activeStyle.id} />
            <div className="mt-4 space-y-2 rounded-xl border border-line bg-canvas/35 p-3.5 text-[12px]">
              <div className="flex justify-between gap-2">
                <span className="text-muted">Company</span>
                <span className="font-medium text-ink">{brief.siteName || "Forma Atelier"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Typeface</span>
                <span className="font-medium text-ink">
                  {brief.customTypography
                    ? fontPairs.find((f) => f.value === brief.fonts)?.heading ?? brief.fonts
                    : `Style default (${fontPairs.find((f) => f.value === activeStyle.defaultFonts)?.heading ?? "Auto"})`}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted">Animation</span>
                <span className="font-medium text-ink">{motions.find((m) => m.value === (brief.motion || "none"))?.label}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="studio-footer sticky bottom-0 z-30 border-t border-line bg-panel/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="hidden gap-1 sm:inline-flex" aria-hidden>
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full bg-line" />
            </span>
            <span>Step 4 of 5 · Brand details</span>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onBack} className="text-[13px] font-medium text-muted underline underline-offset-4 hover:text-ink">
              Back
            </button>
            <Btn
              onClick={onNext}
              style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
            >
              View my website
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
