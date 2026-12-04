"use client";

import { ArrowRight, Plus, Trash, CheckCircle, Palette, WarningCircle, Browser, Files, Check, TextAa, ImageSquare, UploadSimple, MagnifyingGlass, BookmarkSimple } from "@phosphor-icons/react";
import { pagePresets } from "@/lib/starters";
import { addFile, forgetUrl, removeFile, useAssetUrl } from "@/lib/assets";

/** Logo as words (the site name) or as the client's own image. */
function LogoField({ brief, setBrief }: { brief: Brief; setBrief: (patch: Partial<Brief>) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"words" | "image">(brief.logo ? "image" : "words");
  const [error, setError] = useState<string | null>(null);
  const url = useAssetUrl(brief.logo?.id);
  const drop = () => {
    if (brief.logo) {
      forgetUrl(brief.logo.id);
      removeFile(brief.logo.id);
    }
  };
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) return setError(`${file.name} is not an image. Use a PNG, SVG, JPG, WebP or GIF file.`);
    const a = await addFile(file);
    if (typeof a === "string") return setError(a);
    drop();
    setBrief({ logo: a });
  };
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="Logo" className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
        {(
          [
            ["words", TextAa, "Name in words"],
            ["image", ImageSquare, "Logo image"],
          ] as const
        ).map(([v, Icon, label]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={mode === v}
            onClick={() => {
              setMode(v);
              if (v === "words" && brief.logo) {
                drop();
                setBrief({ logo: null });
              }
            }}
            className={cx("flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] transition-colors", mode === v ? "bg-panel font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line" : "text-muted hover:text-ink")}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>
      {mode === "words" ? (
        <p className="text-[13px] text-muted">The site name is set in the heading font, like a simple wordmark.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files[0]);
            }}
            className="grid h-20 min-w-40 place-items-center rounded-xl border border-dashed border-[color-mix(in_srgb,var(--app-text)_25%,transparent)] bg-[repeating-conic-gradient(color-mix(in_srgb,var(--app-text)_6%,transparent)_0_25%,transparent_0_50%)] bg-[length:14px_14px] px-4 text-[13px] text-muted transition-colors hover:border-accent hover:text-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {url ? <img src={url} alt="Your logo" style={{ height: brief.logoHeight }} className="w-auto max-w-[200px] object-contain" /> : (
              <span className="flex items-center gap-2">
                <UploadSimple size={16} /> Upload or drop your logo
              </span>
            )}
          </button>
          <input ref={input} type="file" accept="image/png,image/svg+xml,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          {brief.logo ? (
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-medium">Size in the menu bar</span>
              <Pills
                options={[
                  { value: "24", label: "Small" },
                  { value: "32", label: "Medium" },
                  { value: "44", label: "Large" },
                ]}
                value={String(brief.logoHeight)}
                onChange={(v) => setBrief({ logoHeight: Number(v) })}
              />
              <button type="button" onClick={() => input.current?.click()} className="self-start text-[13px] font-medium text-muted underline underline-offset-2 hover:text-ink">
                Replace image
              </button>
            </div>
          ) : (
            <p className="max-w-[34ch] text-[13px] text-muted">PNG or SVG with a see-through background works best. An animated GIF works too. Up to 10 MB.</p>
          )}
        </div>
      )}
      {error ? (
        <p role="alert" className="text-[13px] text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
import { useRef, useState } from "react";
import { businessTypes, goals, moods, palettes, paletteCategories, quickSwatches, fontPairs, fontCategories, radii, radiusOf, buttonShapes, borders, widths, gaps, motions, hovers, snaps, spacings, textSizes, textScale, briefProblems, normalizeHex, resolvePalette, colourWarnings, labelOf, CUSTOM, type Brief, type PaletteCategory } from "@/lib/brief";
import { useBuilder } from "@/lib/store";
import { Btn, Choice, Field, Fold, Input, Section, Textarea, cx } from "@/components/ui";
import { OpenBrief } from "./OpenBrief";
import { StylePreview } from "./StylePreview";
import { TemplateGallery } from "./TemplateGallery";

/** A small row of single-choice buttons. */
function Pills({ options, value, onChange }: { options: { value: string; label: string; hint?: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          title={o.hint}
          onClick={() => onChange(o.value)}
          className={cx("h-9 rounded-lg border px-3 text-[13px] transition-colors active:scale-[0.98]", value === o.value ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "border-line text-ink hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)]")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A colour picker plus its hex code and quick swatches, kept in step. */
function ColourInput({ id, label, value, fallback, swatches, onChange }: { id: string; label: string; value: string; fallback: string; swatches?: string[]; onChange: (v: string) => void }) {
  const hex = normalizeHex(value ?? "");
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
      ) : null}
      <div className="flex items-center gap-2">
        <input aria-label={`Pick ${label || "brand"} colour`} type="color" value={hex ?? fallback} onChange={(e) => onChange(e.target.value)} className="size-11 shrink-0 cursor-pointer rounded-xl border border-line bg-panel p-1" />
        <Input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={fallback} className={cx("max-w-32 font-mono", value && !hex && "border-red-500")} />
      </div>
      {swatches?.length ? (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {swatches.map((s) => (
            <button
              key={s}
              type="button"
              aria-label={`Use colour ${s}`}
              title={s}
              onClick={() => onChange(s)}
              style={{ background: s }}
              className={cx("size-5 rounded-full ring-1 ring-black/15 transition-transform hover:scale-110", hex === s && "ring-2 ring-[var(--accent)] ring-offset-1")}
            />
          ))}
        </div>
      ) : null}
      {value && !hex ? <p className="text-[12px] text-red-600 dark:text-red-400">Not a colour code yet. Use the picker or a code like #e4572e.</p> : null}
    </div>
  );
}

function ColourWarnings({ brief }: { brief: Brief }) {
  const warnings = colourWarnings(resolvePalette(brief));
  if (!warnings.length) return null;
  return (
    <ul role="status" className="flex flex-col gap-1.5">
      {warnings.map((w) => (
        <li key={w} className="flex items-start gap-2 text-[13px] text-amber-800 dark:text-amber-300">
          <WarningCircle size={16} className="mt-px shrink-0" /> {w}
        </li>
      ))}
    </ul>
  );
}

export function BriefStep({ onNext }: { onNext: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const pagesMade = useBuilder((s) => s.pages.length);
  const setBrief = useBuilder((s) => s.setBrief);
  const savedPalettes = useBuilder((s) => s.savedPalettes);
  const savePalette = useBuilder((s) => s.savePalette);
  const deletePalette = useBuilder((s) => s.deletePalette);
  const [tried, setTried] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [palCat, setPalCat] = useState<"all" | PaletteCategory>("all");
  const [palName, setPalName] = useState("");
  const [fontCat, setFontCat] = useState("all");
  const [fontQuery, setFontQuery] = useState("");
  const fold = (key: string) => ({ open: openGroup === key, onToggle: (o: boolean) => setOpenGroup((cur) => (o ? key : cur === key ? null : cur)) });
  const problems = briefProblems(brief);
  const custom = brief.palette === CUSTOM;
  const set = <K extends keyof Brief>(k: K) => (v: Brief[K]) => setBrief({ [k]: v } as Partial<Brief>);

  const next = () => {
    setTried(true);
    if (problems.length) {
      // Land on the first missing text answer, with the cursor in it; else the top of the form.
      const firstText = problems.includes("Site or business name") ? "siteName" : problems.includes("A sentence about what you do") ? "description" : null;
      const el = document.getElementById(firstText ?? "brief-top");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.focus({ preventScroll: true });
      return;
    }
    onNext();
  };

  const missing = (label: string) => tried && problems.includes(label);

  const contentLabel = { ready: "you have all the text", partial: "you have some text", write: "the designer writes the text" }[brief.hasContent];
  const photoLabel = { ready: "your own photos", partial: "some of your own photos", stock: "stock photos" }[brief.hasImages];
  const refs = brief.references.filter((r) => r.url.trim());
  const summaries = {
    look: `${labelOf(moods, brief.mood)}, ${custom ? "your own colours" : `${palettes.find((p) => p.value === brief.palette)?.label}${normalizeHex(brief.customAccent) ? " with your brand colour" : ""}`}, ${labelOf(fontPairs, brief.fonts)} fonts, ${labelOf(textSizes, brief.textSize || "medium").toLowerCase()} text, ${radiusOf(brief)}px corners, ${labelOf(widths, brief.width).toLowerCase()} width, ${labelOf(motions, brief.motion)}`.replace(", No animation", ""),
    content: `${contentLabel[0].toUpperCase()}${contentLabel.slice(1)}, ${photoLabel}${brief.mustHave.trim() || brief.avoid.trim() ? ", with notes" : ""}`,
    refs: refs.length ? `${refs.length} ${refs.length === 1 ? "site" : "sites"} added` : "None added yet. Links help the designer most.",
    details: brief.contactName || brief.contactEmail ? [brief.contactName, brief.contactEmail].filter(Boolean).join(", ") : "Not added yet",
  };

  return (
    <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 pb-32 pt-10 md:px-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div id="brief-top" className="min-w-0 scroll-mt-24">
        <header className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Tell us about your website</h1>
          <p className="mt-3 max-w-[56ch] text-muted">About five minutes. Only the first three parts are needed; the rest is optional and already has sensible choices. You can change everything later.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
            Started on another device, or got a brief back from your designer?
            <OpenBrief />
          </div>
        </header>

        {tried && problems.length ? (
          <div role="alert" className="mb-8 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            Please fill in: {problems.join(", ")}.
          </div>
        ) : null}

        <TemplateGallery trigger="banner" />

        <Section title="What are we making?" desc="One long page that leads to one action, or a small website with a few pages. You can add or remove pages later.">
          <div className={cx("grid gap-3 sm:grid-cols-2", missing("Landing page or basic website") && "rounded-2xl ring-2 ring-red-400 ring-offset-4 ring-offset-[var(--app-bg)]")}>
            {(
              [
                ["landing", Browser, "One landing page", "Everything on one page. The menu jumps down to each part. Good for one offer, an event or a campaign."],
                ["basic", Files, "A basic website", "A Home page plus a few pages such as About, Services and Contact. Good for most businesses."],
              ] as const
            ).map(([v, Icon, label, hint]) => (
              <Choice key={v} selected={brief.siteKind === v} onClick={() => set("siteKind")(v)}>
                <Icon size={22} className="mb-2 text-muted" />
                <div className="font-medium">{label}</div>
                <div className="mt-1 text-[13px] text-muted">{hint}</div>
              </Choice>
            ))}
          </div>
          {brief.siteKind === "basic" ? (
            <div className="mt-5">
              <div className="mb-2 text-[13px] font-medium">Which pages besides Home?</div>
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] text-muted">
                  <Check size={14} /> Home
                </span>
                {pagePresets
                  .filter((p) => p.key !== "blank")
                  .map((p) => {
                    const on = brief.sitePages.includes(p.key);
                    return (
                      <button
                        key={p.key}
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => set("sitePages")(on ? brief.sitePages.filter((k) => k !== p.key) : [...brief.sitePages, p.key])}
                        className={cx("inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] transition-colors active:scale-[0.98]", on ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "border-line text-ink hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)]")}
                      >
                        {on ? <Check size={14} /> : <Plus size={14} />} {p.label}
                      </button>
                    );
                  })}
              </div>
            </div>
          ) : null}
          {pagesMade && brief.siteKind ? <p className="mt-3 text-[13px] text-muted">Your pages are already made. Add or remove pages at the top of the Layout step.</p> : null}
        </Section>

        <Section title="The business" desc="So the designer and the AI understand who this is for.">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Site or business name" htmlFor="siteName" error={missing("Site or business name") ? "Required" : undefined}>
              <Input id="siteName" value={brief.siteName} onChange={(e) => set("siteName")(e.target.value)} placeholder="e.g. Kopi Lane" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Logo" help="Shown in the menu bar and footer of every page">
                <LogoField brief={brief} setBrief={setBrief} />
              </Field>
            </div>
            <Field label="Who are your customers?" htmlFor="audience" help="Age, location, what they need">
              <Input id="audience" value={brief.audience} onChange={(e) => set("audience")(e.target.value)} placeholder="e.g. Young families in Petaling Jaya" />
            </Field>
          </div>
          <Field label="What do you do?" htmlFor="description" help="One or two sentences, like you would tell a friend." error={missing("A sentence about what you do") ? "Write at least one sentence" : undefined}>
            <Textarea id="description" value={brief.description} onChange={(e) => set("description")(e.target.value)} placeholder="We run a small café that roasts its own beans and serves breakfast all day." />
          </Field>
          <Field label="Type of business" error={missing("Type of business") ? "Pick one" : undefined}>
            <div className="flex flex-wrap gap-2">
              {businessTypes.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  aria-pressed={brief.businessType === b.value}
                  onClick={() => set("businessType")(b.value)}
                  className={cx(
                    "h-10 rounded-lg border px-4 text-sm transition-[border-color,background-color,color,transform] duration-150 active:scale-[0.97]",
                    brief.businessType === b.value ? "border-primary bg-primary text-primary-ink" : "border-line bg-panel hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)]",
                  )}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </Field>
        </Section>

        <Section title="Main goal" desc="The one thing a visitor should do. We pick a starting layout that serves it.">
          <div className={cx("grid gap-3 sm:grid-cols-2 xl:grid-cols-3", missing("Main goal of the site") && "rounded-2xl ring-2 ring-red-400 ring-offset-4 ring-offset-[var(--app-bg)]")}>
            {goals.map((g) => (
              <Choice key={g.value} selected={brief.goal === g.value} onClick={() => set("goal")(g.value)}>
                <div className="font-medium">{g.label}</div>
                <div className="mt-1 text-[13px] text-muted">{g.hint}</div>
              </Choice>
            ))}
          </div>
        </Section>

        <Fold title="Look and feel" desc="Watch the preview on the right change as you pick." summary={summaries.look} {...fold("look")}>
          <Field label="Mood">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {moods.map((m) => (
                <Choice key={m.value} selected={brief.mood === m.value} onClick={() => set("mood")(m.value)}>
                  <div className="font-medium">{m.label}</div>
                  <div className="mt-1 text-[13px] text-muted">{m.hint}</div>
                </Choice>
              ))}
            </div>
          </Field>

          <Field label="Colours library" help="Browse 20 curated palettes by mood, or build and save your own.">
            <div role="tablist" aria-label="Colour category" className="mb-3 flex flex-wrap gap-1.5">
              {paletteCategories.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  role="tab"
                  aria-selected={palCat === c.value}
                  onClick={() => setPalCat(c.value)}
                  className={cx("h-8 rounded-full border px-3 text-[12.5px] transition-colors", palCat === c.value ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "border-line text-muted hover:text-ink")}
                >
                  {c.label}
                  {c.value === "saved" ? ` (${savedPalettes.length})` : ""}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(palCat === "all" ? [...savedPalettes, ...palettes] : palCat === "saved" ? savedPalettes : palettes.filter((p) => p.category === palCat)).map((p) => {
                const isSaved = p.category === "saved";
                const selected = isSaved
                  ? custom && normalizeHex(brief.customBg) === p.bg && normalizeHex(brief.customText) === p.text && normalizeHex(brief.customAccent) === p.accent
                  : brief.palette === p.value;
                return (
                  <div key={p.value} className="relative">
                    <Choice
                      selected={selected}
                      onClick={() =>
                        isSaved
                          ? setBrief({ palette: CUSTOM, customBg: p.bg, customText: p.text, customAccent: p.accent })
                          : set("palette")(p.value)
                      }
                      className="!p-3 h-full w-full"
                    >
                      <div className="flex h-12 overflow-hidden rounded-lg ring-1 ring-black/5">
                        <span className="flex-[3]" style={{ background: p.bg }} />
                        <span className="flex-[2]" style={{ background: p.surface }} />
                        <span className="flex-[2]" style={{ background: p.text }} />
                        <span className="flex-[2]" style={{ background: p.accent }} />
                      </div>
                      <div className="mt-2 truncate pr-4 text-[13px] font-medium">{p.label}</div>
                    </Choice>
                    {isSaved ? (
                      <button
                        type="button"
                        aria-label={`Delete palette ${p.label}`}
                        onClick={() => deletePalette(p.value)}
                        className="absolute bottom-2.5 right-2 grid size-6 place-items-center rounded-md text-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash size={13} />
                      </button>
                    ) : null}
                  </div>
                );
              })}
              <Choice selected={custom} onClick={() => set("palette")(CUSTOM)} className="!p-3">
                <div className="flex h-12 overflow-hidden rounded-lg ring-1 ring-black/5">
                  <span className="flex-[3]" style={{ background: normalizeHex(brief.customBg) ?? "#ffffff" }} />
                  <span className="flex-[2]" style={{ background: normalizeHex(brief.customText) ?? "#1b1b1f" }} />
                  <span className="flex-[2]" style={{ background: normalizeHex(brief.customAccent) ?? "#2546d8" }} />
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[13px] font-medium">
                  <Palette size={14} /> Your own colours
                </div>
              </Choice>
            </div>
            {palCat === "saved" && savedPalettes.length === 0 ? (
              <p className="mt-2 text-[12.5px] text-muted">No saved palettes yet. Pick &ldquo;Your own colours&rdquo; below and click Save to colour library.</p>
            ) : null}
          </Field>

          {custom ? (
            <div className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-4">
              <p className="text-[13px] leading-relaxed text-muted">Pick three colours. Softer tints for cards and small text are mixed from them, so the site stays tidy.</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <ColourInput id="c-bg" label="Background" value={brief.customBg} fallback="#ffffff" swatches={["#ffffff", "#f5f5f2", "#faf6f0", "#101114", "#0f172a"]} onChange={set("customBg")} />
                <ColourInput id="c-text" label="Text" value={brief.customText} fallback="#1b1b1f" swatches={["#18181b", "#0f172a", "#2a1e17", "#f1ece4", "#ffffff"]} onChange={set("customText")} />
                <ColourInput id="c-accent" label="Accent (buttons, links)" value={brief.customAccent} fallback="#2546d8" swatches={quickSwatches} onChange={set("customAccent")} />
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                <Input value={palName} onChange={(e) => setPalName(e.target.value)} placeholder="Name this palette (e.g. Agency Teal)" aria-label="Save palette name" className="max-w-xs !h-9 text-[13px]" />
                <Btn
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    savePalette(palName || "My palette", { bg: brief.customBg, text: brief.customText, accent: brief.customAccent });
                    setPalName("");
                    setPalCat("saved");
                  }}
                >
                  <BookmarkSimple size={14} /> Save to colour library
                </Btn>
              </div>
              <ColourWarnings brief={brief} />
            </div>
          ) : (
            <Field label="Your own brand colour (optional)" help="Replaces the accent colour used on buttons and links.">
              <div className="flex flex-wrap items-center gap-3">
                <ColourInput id="accent" label="" value={brief.customAccent} fallback={resolvePalette({ ...brief, customAccent: "" }).accent} swatches={quickSwatches} onChange={set("customAccent")} />
                {brief.customAccent ? (
                  <Btn variant="quiet" size="sm" onClick={() => set("customAccent")("")}>
                    Use the palette colour
                  </Btn>
                ) : null}
              </div>
              <ColourWarnings brief={brief} />
            </Field>
          )}

          <Field label="Text size">
            <div className="grid grid-cols-3 gap-2">
              {textSizes.map((t) => (
                <Choice key={t.value} selected={(brief.textSize || "medium") === t.value} onClick={() => set("textSize")(t.value)} className="!p-3">
                  <span className="block font-semibold leading-none" style={{ fontSize: 18 * (textScale[t.value] ?? 1) }}>
                    Aa
                  </span>
                  <div className="mt-2 text-[13px] font-medium">{t.label}</div>
                  <div className="text-[12px] text-muted">{t.hint}</div>
                </Choice>
              ))}
            </div>
          </Field>

          <Field label="Font library" help="Filter by category or search 24 curated pairings. Headings use the first font, body text the second.">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label="Font style" className="flex flex-wrap gap-1.5">
                {[{ value: "all", label: "All", hint: "All 24 pairings" }, ...fontCategories].map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    role="tab"
                    aria-selected={fontCat === c.value}
                    onClick={() => setFontCat(c.value)}
                    title={c.hint}
                    className={cx("h-8 rounded-full border px-3 text-[13px] transition-colors", fontCat === c.value ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "border-line text-muted hover:text-ink")}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <label className="relative ml-auto min-w-[200px] flex-1 sm:max-w-[240px]">
                <span className="sr-only">Search fonts</span>
                <MagnifyingGlass size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
                <Input value={fontQuery} onChange={(e) => setFontQuery(e.target.value)} placeholder="Search fonts (e.g. Playfair)" className="!h-8 pl-8 text-[12.5px]" />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {fontPairs
                .filter((f) => (fontCat === "all" || f.category === fontCat) && (!fontQuery.trim() || `${f.label} ${f.heading} ${f.body} ${f.category}`.toLowerCase().includes(fontQuery.trim().toLowerCase())))
                .map((f) => (
                  <Choice key={f.value} selected={brief.fonts === f.value} onClick={() => set("fonts")(f.value)}>
                    <div style={{ fontFamily: f.headVar }} className="text-2xl font-semibold tracking-tight">
                      Aa Bb
                    </div>
                    <div className="mt-2 text-[13px] font-medium">{f.label}</div>
                    <div className="text-[12px] text-muted">
                      {f.heading}
                      {f.body !== f.heading ? ` + ${f.body}` : ""}
                    </div>
                  </Choice>
                ))}
            </div>
          </Field>

          <Field label="Corners" help="Used on cards, photos and form fields.">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {radii.map((r) => {
                const px = r.value === "custom" ? radiusOf({ radius: "custom", radiusCustom: brief.radiusCustom }) : radiusOf({ radius: r.value, radiusCustom: 0 });
                return (
                  <Choice key={r.value} selected={brief.radius === r.value} onClick={() => set("radius")(r.value)} className="!p-3">
                    <span className="mb-2 block h-7 w-10 border-2 border-current border-b-0 border-r-0 text-muted" style={{ borderTopLeftRadius: Math.min(px, 22) }} />
                    <div className="text-[13px] font-medium">{r.label}</div>
                    <div className="text-[12px] text-muted">{px}px</div>
                  </Choice>
                );
              })}
            </div>
            {brief.radius === "custom" ? (
              <label className="mt-3 flex items-center gap-3 text-[13px] text-muted">
                Corner size
                <input type="range" min={0} max={60} value={brief.radiusCustom} onChange={(e) => set("radiusCustom")(Number(e.target.value))} className="w-40 accent-[var(--accent)]" aria-label="Corner size in pixels" />
                <input type="number" min={0} max={60} value={brief.radiusCustom} onChange={(e) => set("radiusCustom")(Math.max(0, Math.min(60, Number(e.target.value) || 0)))} className="h-9 w-16 rounded-lg border border-line bg-panel px-2 text-ink" aria-label="Corner size number" />
                px
              </label>
            ) : null}
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Button shape">
              <Pills options={buttonShapes} value={brief.buttonShape} onChange={set("buttonShape")} />
            </Field>
            <Field label="Card border">
              <Pills options={borders} value={brief.border} onChange={set("border")} />
            </Field>
          </div>

          <Field label="Page width" help="Every section uses the same column, so left and right edges always line up.">
            <div className="grid grid-cols-3 gap-2">
              {widths.map((w) => (
                <Choice key={w.value} selected={brief.width === w.value} onClick={() => set("width")(w.value)} className="!p-3">
                  <span className="mb-2 flex h-7 justify-center rounded border border-dashed border-current text-muted">
                    <span className="h-full border-x-2 border-current opacity-70" style={{ width: w.value === "narrow" ? "52%" : w.value === "standard" ? "70%" : "88%" }} />
                  </span>
                  <div className="text-[13px] font-medium">{w.label}</div>
                  <div className="text-[12px] text-muted">{w.hint}</div>
                </Choice>
              ))}
            </div>
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Gap between items" help="One gap for title, text and buttons, and inside cards.">
              <div className="grid grid-cols-3 gap-2">
                {gaps.map((g) => (
                  <Choice key={g.value} selected={brief.gap === g.value} onClick={() => set("gap")(g.value)} className="!p-3">
                    <span className="mb-2 flex h-7 flex-col justify-center" style={{ gap: g.value === "tight" ? 3 : g.value === "normal" ? 6 : 9 }}>
                      <span className="h-1.5 rounded bg-current text-muted opacity-60" />
                      <span className="h-1.5 w-2/3 rounded bg-current text-muted opacity-60" />
                    </span>
                    <div className="text-[13px] font-medium">{g.label}</div>
                    <div className="text-[12px] text-muted">{g.hint}</div>
                  </Choice>
                ))}
              </div>
            </Field>
            <Field label="Spacing between sections">
              <div className="grid grid-cols-3 gap-2">
                {spacings.map((s) => (
                  <Choice key={s.value} selected={brief.spacing === s.value} onClick={() => set("spacing")(s.value)} className="!p-3">
                    <span className="mb-2 flex h-7 flex-col justify-between">
                      <span className="h-1.5 rounded bg-current text-muted opacity-60" />
                      <span className="h-1.5 rounded bg-current text-muted opacity-60" style={{ marginTop: s.value === "compact" ? -14 : s.value === "comfortable" ? -6 : 0 }} />
                    </span>
                    <div className="text-[13px] font-medium">{s.label}</div>
                  </Choice>
                ))}
              </div>
            </Field>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Animation when scrolling" help="Plays in the preview as you scroll. Visitors who turn off motion see none.">
              <Pills options={motions} value={brief.motion} onChange={set("motion")} />
            </Field>
            <Field label="Hover effect" help="When the mouse is over a button or card.">
              <Pills options={hovers} value={brief.hover} onChange={set("hover")} />
            </Field>
          </div>

          <Field label="Scrolling" help="One section per screen stops at the top of each section on tablets and computers. Phones always scroll freely, so long sections are never cut off. Make a section full screen in the Layout step.">
            <Pills options={snaps} value={brief.snap ?? "off"} onChange={(v) => setBrief({ snap: v as Brief["snap"] })} />
          </Field>
        </Fold>

        <Fold title="Content and photos" desc="Tells the designer how much writing and photography is needed." summary={summaries.content} {...fold("content")}>
          <Field label="Text for the site">
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["ready", "I have all the text"],
                  ["partial", "I have some"],
                  ["write", "Please write it for me"],
                ] as const
              ).map(([v, l]) => (
                <Choice key={v} selected={brief.hasContent === v} onClick={() => set("hasContent")(v)} className="!py-3">
                  <span className="text-sm font-medium">{l}</span>
                </Choice>
              ))}
            </div>
          </Field>
          <Field label="Photos">
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["ready", "I have my own photos"],
                  ["partial", "Some of my own"],
                  ["stock", "Use stock photos"],
                ] as const
              ).map(([v, l]) => (
                <Choice key={v} selected={brief.hasImages === v} onClick={() => set("hasImages")(v)} className="!py-3">
                  <span className="text-sm font-medium">{l}</span>
                </Choice>
              ))}
            </div>
          </Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Must have" htmlFor="must" help="Features, integrations, languages">
              <Textarea id="must" value={brief.mustHave} onChange={(e) => set("mustHave")(e.target.value)} placeholder="WhatsApp button, English and Bahasa Malaysia, online booking" />
            </Field>
            <Field label="Please avoid" htmlFor="avoid" help="Things you dislike on other sites">
              <Textarea id="avoid" value={brief.avoid} onChange={(e) => set("avoid")(e.target.value)} placeholder="Pop-ups, auto-playing video, dark backgrounds" />
            </Field>
          </div>
        </Fold>

        <Fold title="Sites you like" desc="Links help more than any description. Say what you like about each one." summary={summaries.refs} {...fold("refs")}>
          {brief.references.map((r, i) => (
            <div key={i} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <Field label={`Website ${i + 1}`} htmlFor={`ref-${i}`}>
                <Input id={`ref-${i}`} value={r.url} placeholder="https://" onChange={(e) => set("references")(brief.references.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
              </Field>
              <Field label="What you like about it" htmlFor={`like-${i}`}>
                <Input id={`like-${i}`} value={r.likes} placeholder="The big photos, the simple menu" onChange={(e) => set("references")(brief.references.map((x, j) => (j === i ? { ...x, likes: e.target.value } : x)))} />
              </Field>
              <Btn variant="quiet" size="sm" aria-label={`Remove website ${i + 1}`} className="!h-11 !w-11 !px-0" disabled={brief.references.length === 1} onClick={() => set("references")(brief.references.filter((_, j) => j !== i))}>
                <Trash size={18} />
              </Btn>
            </div>
          ))}
          {brief.references.length < 5 ? (
            <div>
              <Btn variant="ghost" size="sm" onClick={() => set("references")([...brief.references, { url: "", likes: "" }])}>
                <Plus size={16} /> Add another site
              </Btn>
            </div>
          ) : null}
        </Fold>

        <Fold title="Your details" desc="Added to the brief so the designer knows who sent it." summary={summaries.details} {...fold("details")}>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Your name" htmlFor="cname">
              <Input id="cname" value={brief.contactName} onChange={(e) => set("contactName")(e.target.value)} autoComplete="name" />
            </Field>
            <Field label="Email" htmlFor="cemail">
              <Input id="cemail" type="email" value={brief.contactEmail} onChange={(e) => set("contactEmail")(e.target.value)} autoComplete="email" />
            </Field>
          </div>
        </Fold>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-24 flex flex-col gap-4">
          <StylePreview brief={brief} />
          {openGroup && openGroup !== "look" ? (
            <div className="rounded-2xl border border-line bg-panel p-4 text-sm">
              <div className="text-[12px] font-medium uppercase tracking-wide text-muted">What the designer will read</div>
              {openGroup === "content" ? (
                <ul className="mt-2 flex flex-col gap-1.5">
                  <li>Text: {contentLabel}.</li>
                  <li>Photos: {photoLabel}.</li>
                  <li className="text-muted">Must have: {brief.mustHave.trim() || "nothing yet"}</li>
                  <li className="text-muted">Avoid: {brief.avoid.trim() || "nothing yet"}</li>
                </ul>
              ) : openGroup === "refs" ? (
                refs.length ? (
                  <ul className="mt-2 flex flex-col gap-2">
                    {refs.map((r, i) => (
                      <li key={i} className="min-w-0">
                        <span className="block truncate font-medium">{r.url}</span>
                        <span className="text-muted">{r.likes.trim() || "Say what you like about it"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-muted">No sites yet. Paste a link to a site you like, then say what you like about it.</p>
                )
              ) : (
                <p className="mt-2">{summaries.details === "Not added yet" ? <span className="text-muted">Who sent this brief, so the designer can reply.</span> : `Sent by ${summaries.details}.`}</p>
              )}
            </div>
          ) : null}
          <ul className="flex flex-col gap-2 rounded-2xl border border-line bg-panel p-4 text-sm">
            {["Landing page or basic website", "Site or business name", "Type of business", "Main goal of the site", "A sentence about what you do"].map((l) => {
              const done = !problems.includes(l);
              return (
                <li key={l} className={cx("flex items-center gap-2", done ? "text-ink" : "text-muted")}>
                  <CheckCircle size={18} weight={done ? "fill" : "regular"} className={done ? "text-accent" : ""} />
                  {l}
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[var(--app-bg)]">
        <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
          <span className="text-sm text-muted">{problems.length ? `${problems.length} required ${problems.length === 1 ? "answer" : "answers"} left` : "Ready for the next step"}</span>
          <Btn onClick={next}>
            Arrange sections <ArrowRight size={16} weight="bold" />
          </Btn>
        </div>
      </div>
    </div>
  );
}
