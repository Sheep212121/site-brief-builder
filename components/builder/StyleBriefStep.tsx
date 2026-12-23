"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Info } from "@phosphor-icons/react";
import { CUSTOM, fontCategories, fontPairs, labelOf, moods, paletteCategories, palettes, resolvePalette, type Brief, type PaletteCategory } from "@/lib/brief";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { inputCls } from "./form";
import { PageFrame } from "./PageFrame";
import { StepTitle } from "./StartStep";

const brandBtn = { background: "var(--studio-brand)", color: "var(--studio-brand-ink)" };
const chip = (on: boolean) =>
  cx(
    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-colors",
    on ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink" : "border-line bg-panel text-ink hover:border-ink/30",
  );

/** The client's style preferences as a short design brief (like a DESIGN.md), for the designer. */
export function styleBrief(brief: Brief): string[] {
  const pal = resolvePalette(brief);
  const font = fontPairs.find((f) => f.value === brief.fonts);
  const refs = (brief.references ?? []).filter((r) => r.url.trim());
  return [
    `Feel: ${labelOf(moods, brief.mood) || "not chosen"}`,
    `Colours: ${brief.palette === CUSTOM ? "own colours" : pal.label}. Main ${pal.accent}, background ${pal.bg}, text ${pal.text}`,
    `Fonts: ${font ? `${font.label} (headings ${font.heading}, text ${font.body})` : "not chosen"}`,
    ...(refs.length ? [`Sites they like: ${refs.map((r) => `${r.url}${r.likes.trim() ? ` (${r.likes.trim()})` : ""}`).join("; ")}`] : []),
    "These are preferences, not locked: the designer refines them in Stage 2.",
  ];
}

/**
 * Step 4: the look the client prefers. Feel, colours, fonts and text colour, plus sites they like. Nothing is
 * locked: the choices become a style brief the designer works from in Stage 2.
 */
/** Up to 3 websites the client likes, and what they like about each. Goes into the brief for the designer. */
export function WebsitesYouLike({ title = "Websites you like (optional)" }: { title?: string }) {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const refs = brief.references?.length ? brief.references : [{ url: "", likes: "" }];
  const setRef = (i: number, patch: Partial<{ url: string; likes: string }>) => {
    const next = [...refs];
    next[i] = { ...next[i], ...patch };
    setBrief({ references: next });
  };
  return (
    <section>
      <h2 className="text-[14px] font-semibold text-ink">{title}</h2>
      <p className="mt-0.5 text-[12.5px] text-muted">Any site, from any business. Tell us what you like about it.</p>
      <div className="mt-2 flex flex-col gap-2">
        {refs.slice(0, 3).map((r, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input value={r.url} onChange={(e) => setRef(i, { url: e.target.value })} placeholder="e.g. www.example.com" aria-label={`Website you like ${i + 1}`} className={cx(inputCls, "h-10")} />
            <input value={r.likes} onChange={(e) => setRef(i, { likes: e.target.value })} placeholder="What you like: colours, photos, layout..." aria-label={`What you like about website ${i + 1}`} className={cx(inputCls, "h-10")} />
          </div>
        ))}
        {refs.length < 3 ? (
          <button type="button" onClick={() => setBrief({ references: [...refs, { url: "", likes: "" }] })} className="self-start text-[12.5px] font-medium text-ink underline underline-offset-2">
            Add another site
          </button>
        ) : null}
      </div>
    </section>
  );
}

export function StyleBriefStep({ onBack, onNext, library = false }: { onBack?: () => void; onNext?: () => void; library?: boolean }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const [cat, setCat] = useState<"all" | PaletteCategory>("all");
  const [fontCat, setFontCat] = useState("all");
  const pal = resolvePalette(brief);
  const own = brief.palette === CUSTOM;
  const page = pages[0];

  /** Any own colour switches to "your own colours", starting from the palette they had. */
  const setColour = (key: "customAccent" | "customBg" | "customText", value: string) =>
    setBrief({ palette: CUSTOM, customAccent: pal.accent, customBg: pal.bg, customText: pal.text, [key]: value });

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      {library ? null : (
        <>
      <StepTitle n={4} title="Your style" text="Tell us the look you like: the feel, colours and fonts. The preview changes as you pick." />
      <p className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-panel px-4 py-3 text-[13px] text-ink">
        <Info size={17} className="mt-px shrink-0" />
        <span>Nothing here is locked. These are your preferences; our designer turns them into a polished design and can suggest better options.</span>
      </p>
        </>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
        <div className="flex flex-col gap-8">
          <section>
            <h2 className="text-[14px] font-semibold text-ink">1. What feel do you want?</h2>
            <div role="radiogroup" aria-label="Feel" className="mt-2 flex flex-wrap gap-1.5">
              {moods.map((m) => (
                <button key={m.value} type="button" role="radio" aria-checked={brief.mood === m.value} title={m.hint} onClick={() => setBrief({ mood: m.value })} className={chip(brief.mood === m.value)}>
                  {m.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[14px] font-semibold text-ink">2. Colours</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {paletteCategories
                .filter((c) => c.value !== "saved")
                .map((c) => (
                  <button key={c.value} type="button" onClick={() => setCat(c.value)} aria-pressed={cat === c.value} className={chip(cat === c.value)}>
                    {c.label}
                  </button>
                ))}
            </div>
            <div role="radiogroup" aria-label="Colour palette" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {palettes
                .filter((p) => p.category !== "saved" && (cat === "all" || p.category === cat))
                .map((p) => {
                  const on = brief.palette === p.value;
                  return (
                    <button
                      key={p.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setBrief({ palette: p.value, customAccent: "" })}
                      className={cx("rounded-lg border p-2 text-left transition-colors", on ? "border-[var(--studio-brand)] ring-1 ring-[var(--studio-brand)]" : "border-line hover:border-ink/30")}
                    >
                      <span className="flex h-9 overflow-hidden rounded-md">
                        {[p.bg, p.surface, p.secondary, p.accent, p.text].map((c, i) => (
                          <span key={i} className="flex-1" style={{ background: c }} />
                        ))}
                      </span>
                      <span className="mt-1.5 flex items-center gap-1 text-[12px] text-ink">
                        {on ? <Check size={12} weight="bold" /> : null}
                        {p.label}
                      </span>
                    </button>
                  );
                })}
            </div>
            <div className="mt-4 rounded-lg border border-line bg-panel p-3.5">
              <div className="text-[13px] font-medium text-ink">Or use your own colours{own ? " (in use)" : ""}</div>
              <p className="mt-0.5 text-[12px] text-muted">Your brand colour, background and text colour.</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {(
                  [
                    ["customAccent", "Brand colour", pal.accent],
                    ["customBg", "Background", pal.bg],
                    ["customText", "Text colour", pal.text],
                  ] as const
                ).map(([key, label, value]) => (
                  <label key={key} className="flex items-center gap-2.5">
                    <input type="color" value={value} onChange={(e) => setColour(key, e.target.value)} aria-label={label} className="size-10 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent p-0.5" />
                    <span className="min-w-0">
                      <span className="block text-[12.5px] text-ink">{label}</span>
                      <span className="block font-mono text-[11.5px] uppercase text-muted">{value}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[14px] font-semibold text-ink">3. Font style</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[{ value: "all", label: "All" }, ...fontCategories].map((c) => (
                <button key={c.value} type="button" onClick={() => setFontCat(c.value)} aria-pressed={fontCat === c.value} className={chip(fontCat === c.value)}>
                  {c.label}
                </button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Fonts" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {fontPairs
                .filter((f) => fontCat === "all" || f.category === fontCat)
                .map((f) => {
                  const on = brief.fonts === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setBrief({ fonts: f.value })}
                      className={cx("rounded-lg border p-3 text-left transition-colors", on ? "border-[var(--studio-brand)] ring-1 ring-[var(--studio-brand)]" : "border-line hover:border-ink/30")}
                    >
                      <span className="block text-[22px] leading-none text-ink" style={{ fontFamily: f.headVar }}>
                        Aa
                      </span>
                      <span className="mt-2 block text-[12.5px] font-medium text-ink">{f.label}</span>
                      <span className="block truncate text-[11.5px] text-muted">
                        {f.heading} / {f.body}
                      </span>
                    </button>
                  );
                })}
            </div>
          </section>

          <WebsitesYouLike title="4. Websites you like (optional)" />
        </div>

        <aside className="min-w-0">
          <div className="flex flex-col gap-4 lg:sticky lg:top-20">
            {page ? (
              <div className="preview-scroll max-h-[52dvh] overflow-y-auto rounded-lg border border-line bg-white">
                <PageFrame page={page} width={1280} />
              </div>
            ) : null}
            <section className="rounded-lg border border-line bg-panel p-4">
              <h2 className="text-[13.5px] font-semibold text-ink">Your style brief</h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-[12.5px] leading-snug text-ink">
                {styleBrief(brief).map((l) => (
                  <li key={l} className="flex gap-2">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-ink/50" />
                    {l}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </aside>
      </div>

      {library ? null : (
      <div className="sticky bottom-4 mt-8 flex justify-between">
        <Btn variant="ghost" onClick={onBack} className="border border-line bg-panel shadow-sm">
          <ArrowLeft size={15} /> Layout
        </Btn>
        <Btn onClick={onNext} style={brandBtn}>
          Next: animation <ArrowRight size={15} weight="bold" />
        </Btn>
      </div>
      )}
    </div>
  );
}
