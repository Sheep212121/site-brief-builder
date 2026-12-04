"use client";

import { useMemo, useRef, useState } from "react";
import { BookmarkSimple, Check, Plus, Trash, WarningCircle, X } from "@phosphor-icons/react";
import {
  CUSTOM,
  colourWarnings,
  inkOn,
  normalizeHex,
  paletteCategories,
  palettes,
  resolvePalette,
  type Palette,
  type PaletteCategory,
} from "@/lib/brief";
import { useBuilder } from "@/lib/store";
import { Btn, Input, cx } from "@/components/ui";
import { PaletteArt } from "./PaletteArt";
import { ColourStudyCard } from "./MiniPreviews";

export function PaletteStep({ onNext }: { onNext: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const savedPalettes = useBuilder((s) => s.savedPalettes);
  const savePalette = useBuilder((s) => s.savePalette);
  const deletePalette = useBuilder((s) => s.deletePalette);

  const [cat, setCat] = useState<"all" | PaletteCategory>("all");
  const modalRef = useRef<HTMLDialogElement>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Modal draft colours
  const resolved = resolvePalette(brief);
  const [draftPrimary, setDraftPrimary] = useState(resolved.accent);
  const [draftSecondary, setDraftSecondary] = useState(resolved.secondary);
  const [draftBg, setDraftBg] = useState(resolved.bg);
  const [saveName, setSaveName] = useState("");

  const allPalettes = useMemo(() => {
    const mine = savedPalettes.map((p) => ({ ...p, category: "saved" as PaletteCategory }));
    return [...palettes, ...mine];
  }, [savedPalettes]);

  const visiblePalettes = useMemo(() => {
    if (cat === "all") return allPalettes;
    if (cat === "saved") return allPalettes.filter((p) => p.category === "saved");
    return allPalettes.filter((p) => p.category === cat);
  }, [allPalettes, cat]);

  const selectCurated = (p: Palette) => {
    const isSaved = p.value.startsWith("saved-");
    if (isSaved) {
      setBrief({
        palette: CUSTOM,
        customBg: p.bg,
        customText: p.text,
        customAccent: p.accent,
        customSecondary: p.secondary ?? p.surface,
      });
    } else {
      setBrief({
        palette: p.value,
        customAccent: "",
        customBg: p.bg,
        customText: p.text,
        customSecondary: p.secondary ?? p.surface,
      });
    }
  };

  const openCustomModal = () => {
    const cur = resolvePalette(brief);
    setDraftPrimary(cur.accent);
    setDraftSecondary(cur.secondary);
    setDraftBg(cur.bg);
    setSaveName("");
    setModalOpen(true);
    modalRef.current?.showModal();
  };

  const closeModal = () => {
    setModalOpen(false);
    modalRef.current?.close();
  };

  const applyDraft = (alsoSave = false) => {
    const accent = normalizeHex(draftPrimary) ?? resolved.accent;
    const secondary = normalizeHex(draftSecondary) ?? resolved.secondary;
    const bg = normalizeHex(draftBg) ?? "#F8F6F1";
    const text = inkOn(bg) === "#ffffff" ? "#f4f4f2" : "#1d241e";
    if (alsoSave && saveName.trim()) {
      savePalette(saveName.trim(), { bg, text, accent });
    }
    setBrief({
      palette: CUSTOM,
      customAccent: accent,
      customSecondary: secondary,
      customBg: bg,
      customText: text,
    });
    closeModal();
  };

  const promoteSecondary = () => {
    setDraftPrimary(draftSecondary);
    setDraftSecondary(draftPrimary);
  };

  const promoteBg = () => {
    setDraftPrimary(draftBg);
    setDraftBg(draftPrimary);
  };

  const warnings = useMemo(() => {
    const bg = normalizeHex(draftBg) ?? resolved.bg;
    const text = inkOn(bg) === "#ffffff" ? "#f4f4f2" : "#1d241e";
    const accent = normalizeHex(draftPrimary) ?? resolved.accent;
    return colourWarnings({
      ...resolved,
      bg,
      text,
      accent,
      accentInk: inkOn(accent),
    });
  }, [draftBg, draftPrimary, resolved]);

  const activeName = brief.palette === CUSTOM ? "Custom palette" : resolved.label;

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-28 pt-9 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="studio-heading text-4xl font-normal text-ink md:text-[2.75rem]">
              Find your <em>colour palette.</em>
            </h1>
            <p className="mt-2.5 max-w-[54ch] text-[15px] text-muted">
              Start with a curated palette or mix your own. See it applied live across your homepage.
            </p>
          </div>
          <button
            type="button"
            onClick={onNext}
            className="text-[13px] font-medium text-muted underline underline-offset-4 transition-colors hover:text-ink"
          >
            Skip this step
          </button>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
          <section aria-labelledby="palette-lib-heading">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="palette-lib-heading" className="text-[13px] font-semibold tracking-tight text-ink">
                Palette library
              </h2>
              <div role="tablist" aria-label="Palette categories" className="flex flex-wrap gap-1">
                {paletteCategories.map((c) => {
                  const active = cat === c.value;
                  const count =
                    c.value === "all"
                      ? allPalettes.length
                      : c.value === "saved"
                        ? savedPalettes.length
                        : allPalettes.filter((p) => p.category === c.value).length;
                  if (c.value === "saved" && count === 0) return null;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCat(c.value)}
                      className={cx(
                        "rounded-full px-2.5 py-1 text-[12px] transition-colors",
                        active ? "bg-ink text-panel font-medium" : "text-muted hover:bg-black/5 hover:text-ink",
                      )}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 md:grid-cols-3">
              {visiblePalettes.map((p, idx) => {
                const isSelected =
                  brief.palette === CUSTOM
                    ? normalizeHex(brief.customAccent) === normalizeHex(p.accent) && normalizeHex(brief.customBg) === normalizeHex(p.bg)
                    : brief.palette === p.value && !normalizeHex(brief.customAccent);
                const isSaved = p.value.startsWith("saved-");
                return (
                  <div
                    key={p.value}
                    className={cx(
                      "group relative rounded-xl border bg-panel p-2 transition-all",
                      isSelected
                        ? "border-ink ring-1 ring-ink shadow-[0_8px_24px_-16px_rgba(0,0,0,0.3)]"
                        : "border-line hover:border-ink/35",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => selectCurated(p)}
                      className="w-full text-left focus-visible:outline-none"
                    >
                      <PaletteArt palette={p} index={idx} />
                      <div className="mt-2.5 flex items-center justify-between gap-2 px-1 pb-0.5">
                        <span className="truncate text-[13px] font-medium text-ink">{p.label}</span>
                        <span
                          className={cx(
                            "grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                            isSelected ? "border-transparent text-white" : "border-line text-transparent",
                          )}
                          style={isSelected ? { background: "var(--studio-brand, var(--accent))", color: "var(--studio-brand-ink, #fff)" } : undefined}
                        >
                          <Check size={11} weight="bold" />
                        </span>
                      </div>
                    </button>
                    {isSaved ? (
                      <button
                        type="button"
                        aria-label={`Delete ${p.label}`}
                        onClick={() => deletePalette(p.value)}
                        className="absolute right-3 top-3 hidden size-6 place-items-center rounded-full bg-black/65 text-white group-hover:grid"
                      >
                        <Trash size={12} />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>

          <aside className="rounded-2xl border border-line bg-panel p-5 shadow-[0_14px_40px_-28px_rgba(0,0,0,0.22)] lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between text-[13px]">
              <span className="font-semibold text-ink">Colour study</span>
              <span className="text-muted">{activeName}</span>
            </div>

            <ColourStudyCard brief={brief} />

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: "Primary", hex: resolved.accent },
                { label: "Secondary", hex: resolved.secondary },
                { label: "Accent", hex: resolved.surface },
              ].map((sw) => (
                <button
                  key={sw.label}
                  type="button"
                  onClick={openCustomModal}
                  className="flex items-center gap-2 rounded-lg border border-line bg-canvas/50 px-2.5 py-2 text-left transition-colors hover:border-ink/35"
                >
                  <span className="size-4 shrink-0 rounded-full ring-1 ring-black/15" style={{ background: sw.hex }} />
                  <span className="min-w-0">
                    <span className="block text-[11px] font-medium text-ink">{sw.label}</span>
                    <span className="block truncate font-mono text-[10px] uppercase text-muted">{sw.hex}</span>
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={openCustomModal}
              className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-canvas/35 px-3.5 py-3 text-left transition-colors hover:border-ink/40"
            >
              <span className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-full border border-line bg-panel text-muted">
                  <Plus size={14} />
                </span>
                <span>
                  <span className="block text-[13px] font-medium text-ink">Custom palette</span>
                  <span className="block text-[11px] text-muted">Mix your own colours or enter HEX codes</span>
                </span>
              </span>
              <span className="text-[12px] font-medium text-muted underline underline-offset-2">Edit</span>
            </button>
          </aside>
        </div>
      </div>

      {/* Custom palette dialog */}
      <dialog
        ref={modalRef}
        onClose={() => setModalOpen(false)}
        onClick={(e) => e.target === modalRef.current && closeModal()}
        aria-labelledby="custom-pal-title"
        className="m-auto w-[min(560px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop:bg-black/35"
      >
        {modalOpen ? (
          <div className="flex flex-col">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 id="custom-pal-title" className="studio-heading text-2xl font-normal">
                  Custom <em>palette</em>
                </h2>
                <p className="text-[12px] text-muted">Pick colours or type HEX codes, then apply them to the preview.</p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="grid size-8 place-items-center rounded-lg text-muted hover:bg-black/5 hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <div className="mb-1.5 text-[12px] font-medium text-muted">Live colour sample</div>
                <div
                  className="flex items-center justify-between rounded-xl border border-line p-4"
                  style={{ background: normalizeHex(draftBg) ?? "#F8F6F1", color: inkOn(normalizeHex(draftBg) ?? "#F8F6F1") }}
                >
                  <div>
                    <div className="text-sm font-semibold">{brief.siteName || "Forma Atelier"}</div>
                    <div className="text-[12px] opacity-75">{brief.headline || "Space for better living."}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded-md px-3 py-1.5 text-[12px] font-medium"
                      style={{ background: normalizeHex(draftPrimary) ?? resolved.accent, color: inkOn(normalizeHex(draftPrimary) ?? resolved.accent) }}
                    >
                      Primary
                    </span>
                    <span
                      className="rounded-md px-3 py-1.5 text-[12px] font-medium"
                      style={{ background: normalizeHex(draftSecondary) ?? resolved.secondary, color: inkOn(normalizeHex(draftSecondary) ?? resolved.secondary) }}
                    >
                      Secondary
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    label: "Primary",
                    value: draftPrimary,
                    onChange: setDraftPrimary,
                    fallback: resolved.accent,
                    promote: undefined,
                  },
                  {
                    label: "Secondary",
                    value: draftSecondary,
                    onChange: setDraftSecondary,
                    fallback: resolved.secondary,
                    promote: promoteSecondary,
                  },
                  {
                    label: "Page canvas",
                    value: draftBg,
                    onChange: setDraftBg,
                    fallback: "#F8F6F1",
                    promote: promoteBg,
                  },
                ].map((slot) => {
                  const valid = normalizeHex(slot.value) ?? slot.fallback;
                  return (
                    <div key={slot.label} className="rounded-xl border border-line bg-canvas/40 p-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[12px] font-medium text-ink">{slot.label}</span>
                        {slot.promote ? (
                          <button type="button" onClick={slot.promote} className="text-[11px] text-muted underline underline-offset-2 hover:text-ink">
                            Make primary
                          </button>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          aria-label={`${slot.label} colour picker`}
                          value={valid}
                          onChange={(e) => slot.onChange(e.target.value)}
                          className="size-9 shrink-0 cursor-pointer rounded-lg border border-line bg-panel p-0.5"
                        />
                        <Input
                          value={slot.value}
                          onChange={(e) => slot.onChange(e.target.value)}
                          placeholder={slot.fallback}
                          className="h-9 font-mono text-[12px] uppercase"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {warnings.length ? (
                <ul role="status" className="space-y-1 rounded-xl border border-amber-300 bg-amber-50 p-3 text-[12px] text-amber-900">
                  {warnings.map((w) => (
                    <li key={w} className="flex items-start gap-2">
                      <WarningCircle size={15} className="mt-0.5 shrink-0" /> {w}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="flex items-center gap-2 border-t border-line pt-4">
                <BookmarkSimple size={16} className="shrink-0 text-muted" />
                <Input
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="Optional name to save in library (e.g. Brand 2026)"
                  className="h-9 flex-1 text-[13px]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line bg-canvas/40 px-5 py-3.5">
              <Btn variant="ghost" size="sm" onClick={closeModal}>
                Cancel
              </Btn>
              <Btn
                size="sm"
                onClick={() => applyDraft(true)}
                style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
              >
                Apply palette
              </Btn>
            </div>
          </div>
        ) : null}
      </dialog>

      {/* Anchored studio footer */}
      <div className="studio-footer sticky bottom-0 z-30 border-t border-line bg-panel/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="hidden gap-1 sm:inline-flex" aria-hidden>
              <span className="h-1 w-4 rounded-full" style={{ background: "var(--studio-brand, var(--accent))" }} />
              <span className="h-1 w-4 rounded-full bg-line" />
              <span className="h-1 w-4 rounded-full bg-line" />
              <span className="h-1 w-4 rounded-full bg-line" />
              <span className="h-1 w-4 rounded-full bg-line" />
            </span>
            <span>Step 1 of 5 · Palette</span>
          </div>
          <div className="flex items-center gap-3">
            <Btn
              onClick={onNext}
              style={{ background: "var(--studio-brand, var(--primary))", color: "var(--studio-brand-ink, var(--primary-ink))" }}
            >
              Choose styles
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
