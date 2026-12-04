"use client";

import { useMemo, useRef, useState } from "react";
import { Layout, Eye, Trash, BookmarkSimple, X, ArrowLeft, Check, Monitor, DeviceMobile, Sparkle } from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import { resolveFonts, resolvePalette } from "@/lib/brief";
import { starterTemplates, templateCategories, type SiteTemplate, type TemplateCategory } from "@/lib/templates";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { PageFrame } from "./PageFrame";

function miniPage(tpl: SiteTemplate) {
  const first = tpl.pages[0];
  if (!first) return first;
  return {
    ...first,
    data: {
      ...first.data,
      content: (first.data.content ?? []).slice(0, 2),
    } as Data,
  };
}

export function TemplateGallery({ trigger = "header" }: { trigger?: "header" | "banner" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [cat, setCat] = useState<"all" | TemplateCategory | "mine">("all");
  const [previewTpl, setPreviewTpl] = useState<SiteTemplate | null>(null);
  const [previewPageId, setPreviewPageId] = useState<string | null>(null);
  const [previewDev, setPreviewDev] = useState<"desktop" | "phone">("desktop");
  const [keepIdentity, setKeepIdentity] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tplName, setTplName] = useState("");
  const [flash, setFlash] = useState<string | null>(null);

  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const savedTemplates = useBuilder((s) => s.savedTemplates);
  const { applyTemplate, saveAsTemplate, deleteTemplate } = useBuilder.getState();

  const hasIdentity = !!(brief.siteName.trim() || brief.logo);
  const allTemplates = useMemo(() => [...savedTemplates, ...starterTemplates], [savedTemplates]);
  const visible = useMemo(
    () =>
      cat === "all"
        ? allTemplates
        : cat === "mine"
          ? savedTemplates
          : allTemplates.filter((t) => t.category === cat),
    [allTemplates, savedTemplates, cat],
  );

  const open = () => {
    setPreviewTpl(null);
    setSaving(false);
    setFlash(null);
    setIsOpen(true);
    dialog.current?.showModal();
  };
  const close = () => {
    setIsOpen(false);
    dialog.current?.close();
  };
  const pickTemplate = (tpl: SiteTemplate) => {
    applyTemplate(tpl, { keepIdentity: hasIdentity && keepIdentity });
    close();
    window.scrollTo({ top: 0 });
  };
  const saveNow = () => {
    const created = saveAsTemplate(tplName || brief.siteName || "My template");
    if (!created) return;
    setSaving(false);
    setTplName("");
    setCat("mine");
    setFlash(`Saved "${created.name}" under My templates.`);
    setTimeout(() => setFlash(null), 2600);
  };

  const activePreviewPage = previewTpl ? (previewTpl.pages.find((p) => p.id === previewPageId) ?? previewTpl.pages[0]) : null;

  return (
    <>
      {trigger === "banner" ? (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-panel p-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Sparkle size={16} weight="duotone" className="text-accent" />
              Prefer to start from a ready-made template?
            </div>
            <p className="mt-0.5 text-[13px] text-muted">Pick a complete site style and layout in one click, then swap in your name, logo and words.</p>
          </div>
          <Btn variant="ghost" size="sm" onClick={open}>
            <Layout size={15} /> Browse templates
          </Btn>
        </div>
      ) : (
        <button
          type="button"
          onClick={open}
          title="Start from a curated template or save your own"
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] text-muted transition-colors hover:text-ink"
        >
          <Layout size={16} />
          <span className="hidden md:inline">Templates</span>
        </button>
      )}

      <dialog
        ref={dialog}
        onClose={() => setIsOpen(false)}
        onClick={(e) => e.target === dialog.current && close()}
        aria-labelledby="tpl-title"
        className="m-auto h-[min(860px,calc(100dvh-2rem))] w-[min(1220px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop:bg-black/35"
      >
        {isOpen ? (
          <div className="flex h-full flex-col">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
              {previewTpl ? (
                <Btn variant="quiet" size="sm" onClick={() => setPreviewTpl(null)}>
                  <ArrowLeft size={15} /> Back to templates
                </Btn>
              ) : null}
              <div className="min-w-0 flex-1">
                <h2 id="tpl-title" className="text-base font-semibold">
                  {previewTpl ? previewTpl.name : "Website templates"}
                </h2>
                <p className="mt-0.5 truncate text-[13px] text-muted">
                  {previewTpl ? previewTpl.summary : "Pick a starting design to jump straight into editing, or save your current site as a reusable template."}
                </p>
              </div>
              {!previewTpl && pages.length > 0 ? (
                saving ? (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      value={tplName}
                      onChange={(e) => setTplName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveNow()}
                      placeholder={brief.siteName || "Template name"}
                      aria-label="Template name"
                      className="h-9 w-48 rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-accent"
                    />
                    <Btn size="sm" onClick={saveNow}>
                      Save
                    </Btn>
                    <Btn variant="quiet" size="sm" onClick={() => setSaving(false)}>
                      Cancel
                    </Btn>
                  </div>
                ) : (
                  <Btn variant="ghost" size="sm" onClick={() => { setTplName(brief.siteName || ""); setSaving(true); }}>
                    <BookmarkSimple size={15} /> Save current site as template
                  </Btn>
                )
              ) : null}
              {previewTpl ? (
                <Btn size="sm" onClick={() => pickTemplate(previewTpl)}>
                  Use this template
                </Btn>
              ) : null}
              <button type="button" aria-label="Close templates" onClick={close} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink">
                <X size={16} />
              </button>
            </div>

            {previewTpl ? (
              <div className="flex min-h-0 flex-1 flex-col bg-canvas">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-5 py-2.5">
                  <div role="tablist" aria-label="Template pages" className="flex flex-wrap gap-1">
                    {previewTpl.pages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={activePreviewPage?.id === p.id}
                        onClick={() => setPreviewPageId(p.id)}
                        className={cx("h-8 rounded-lg px-3 text-[13px]", activePreviewPage?.id === p.id ? "bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "text-muted hover:text-ink")}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                  <div role="radiogroup" aria-label="Preview size" className="inline-flex rounded-lg bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] p-0.5">
                    {(
                      [
                        ["desktop", Monitor, "Desktop"],
                        ["phone", DeviceMobile, "Phone"],
                      ] as const
                    ).map(([v, Icon, label]) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={previewDev === v}
                        onClick={() => setPreviewDev(v)}
                        className={cx("flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12px]", previewDev === v ? "bg-panel font-medium text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink")}
                      >
                        <Icon size={14} /> {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto p-5">
                  {activePreviewPage ? (
                    <div className={cx("mx-auto overflow-hidden rounded-xl border border-line bg-white shadow-sm", previewDev === "phone" && "max-w-[390px]")}>
                      <PageFrame key={`${previewTpl.id}-${activePreviewPage.id}-${previewDev}`} page={activePreviewPage} width={previewDev === "desktop" ? 1280 : 390} brief={previewTpl.brief} />
                    </div>
                  ) : null}
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-5 py-3">
                  <div role="tablist" aria-label="Template categories" className="flex flex-wrap gap-1.5">
                    {templateCategories.map((c) => {
                      const count = c.value === "mine" ? savedTemplates.length : undefined;
                      return (
                        <button
                          key={c.value}
                          type="button"
                          role="tab"
                          aria-selected={cat === c.value}
                          onClick={() => setCat(c.value)}
                          className={cx(
                            "h-8 rounded-full border px-3 text-[12.5px] font-medium transition-colors",
                            cat === c.value ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-accent" : "border-line bg-panel text-muted hover:text-ink",
                          )}
                        >
                          {c.label}
                          {count !== undefined ? ` (${count})` : ""}
                        </button>
                      );
                    })}
                  </div>
                  {hasIdentity ? (
                    <label className="flex cursor-pointer items-center gap-2 text-[12.5px] text-ink">
                      <input type="checkbox" checked={keepIdentity} onChange={(e) => setKeepIdentity(e.target.checked)} className="size-4 accent-[var(--accent)]" />
                      Keep my business name, logo &amp; contact details
                    </label>
                  ) : null}
                </div>

                {flash ? (
                  <div role="status" className="flex items-center gap-2 border-b border-line bg-[color-mix(in_srgb,var(--accent)_8%,var(--app-panel))] px-5 py-2 text-[13px] text-accent">
                    <Check size={15} weight="bold" /> {flash}
                  </div>
                ) : null}

                <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-5">
                  {visible.length === 0 ? (
                    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-line bg-panel p-8 text-center">
                      <p className="text-sm font-medium text-ink">No saved templates yet</p>
                      <p className="mt-1 text-[13px] text-muted">Build a site first, then click &ldquo;Save current site as template&rdquo; above to reuse it for future clients.</p>
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {visible.map((tpl) => {
                        const pal = resolvePalette(tpl.brief);
                        const f = resolveFonts(tpl.brief);
                        const thumbPage = miniPage(tpl);
                        return (
                          <article key={tpl.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition-shadow hover:shadow-md">
                            <div className="pointer-events-none relative aspect-[16/10] w-full overflow-hidden border-b border-line bg-white">
                              {thumbPage ? <PageFrame page={thumbPage} width={1280} brief={tpl.brief} /> : null}
                            </div>
                            <div className="flex flex-1 flex-col gap-2.5 p-4">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-semibold text-ink">{tpl.name}</h3>
                                <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[11px] text-muted">
                                  {tpl.pages.length} {tpl.pages.length === 1 ? "page" : "pages"}
                                </span>
                              </div>
                              <p className="line-clamp-2 text-[12.5px] leading-relaxed text-muted">{tpl.summary}</p>
                              <div className="flex items-center gap-2 text-[11.5px] text-muted">
                                <span className="inline-flex overflow-hidden rounded-full ring-1 ring-black/10">
                                  {[pal.bg, pal.surface, pal.text, pal.accent].map((c, i) => (
                                    <span key={i} className="size-3.5" style={{ background: c }} />
                                  ))}
                                </span>
                                <span className="truncate">{f.heading}</span>
                              </div>
                              <div className="mt-auto flex items-center gap-2 pt-2">
                                <Btn
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setPreviewTpl(tpl);
                                    setPreviewPageId(tpl.pages[0]?.id ?? null);
                                    setPreviewDev("desktop");
                                  }}
                                >
                                  <Eye size={14} /> Preview
                                </Btn>
                                <Btn size="sm" className="flex-1" onClick={() => pickTemplate(tpl)}>
                                  Use template
                                </Btn>
                                {tpl.custom ? (
                                  <button
                                    type="button"
                                    aria-label={`Delete ${tpl.name}`}
                                    onClick={() => deleteTemplate(tpl.id)}
                                    className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                                  >
                                    <Trash size={15} />
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
