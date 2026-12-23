"use client";

import "@puckeditor/core/puck.css";
import { Puck, type Data } from "@puckeditor/core";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Plus, X, PencilSimple, FileText, GearSix, ArrowUUpLeft, ArrowUUpRight } from "@phosphor-icons/react";
import { redo, undo, useUndoKeys, useUndoState } from "@/lib/undo";
import { addTag, confirmCharge, nextPageCost } from "@/lib/pricing";
import { SiteSettings } from "./SiteSettings";
import { SimpleEditor } from "./SimpleEditor";
import { EditorTips } from "./EditorTips";
import { GuidesToggle } from "./GuidesToggle";
import { FrameStyles } from "./FrameStyles";
import { config } from "@/lib/puck-config";
import { pagePresets, starterPage, starterSite } from "@/lib/starters";
import { useBuilder } from "@/lib/store";
import { Btn, cx } from "@/components/ui";

const viewports = [
  { width: 375, label: "Mobile", icon: "Smartphone" as const },
  { width: 768, label: "Tablet", icon: "Tablet" as const },
  { width: 1280, label: "Desktop", icon: "Monitor" as const },
];

const tabIcon = (on: boolean) =>
  cx(
    "grid size-6 place-items-center rounded-full transition-opacity",
    on ? "opacity-100" : "opacity-0",
    " hover:bg-black/5 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 dark:hover:bg-white/10",
  );

export function LayoutStep({ onNext }: { onNext: () => void }) {
  const pages = useBuilder((s) => s.pages);
  const activeId = useBuilder((s) => s.activePageId);
  const brief = useBuilder((s) => s.brief);
  const goal = brief.goal;
  useUndoKeys();
  const { canUndo, canRedo } = useUndoState();
  // Clients always use the simple editor. The Advanced (Puck) editor stays in the code for the studio.
  const mode = "simple" as "simple" | "advanced";
  const setMode = useBuilder((s) => s.setEditorMode);
  const [settings, setSettings] = useState(false);
  const pageCost = nextPageCost(brief, pages);
  const { addPage, setActivePage, setPageData, removePage, renamePage } = useBuilder.getState();
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // First visit: build the Home page from the client's goal.
  useEffect(() => {
    const s = useBuilder.getState();
    if (s.pages.length) return;
    for (const p of starterSite(s.brief)) addPage(p.name, p.data);
    useBuilder.getState().setActivePage("home");
  }, [addPage]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const active = pages.find((p) => p.id === activeId) ?? pages[0];
  if (!active) return null;

  return (
    <div className="relative flex h-[calc(100dvh-64px)] flex-col">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-panel px-3 md:px-5">
        <FileText size={18} className="shrink-0 text-muted" />
        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {pages.map((p) => (
            <div
              key={p.id}
              className={cx(
                "group flex h-9 shrink-0 items-center gap-1 rounded-full pl-3.5 pr-1.5 text-sm transition-colors duration-150",
                p.id === active.id ? "bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] font-medium text-accent" : "text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink",
              )}
            >
              {editing === p.id ? (
                <input
                  autoFocus
                  defaultValue={p.name}
                  aria-label="Page name"
                  onBlur={(e) => {
                    renamePage(p.id, e.target.value.trim() || p.name);
                    setEditing(null);
                  }}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  className="h-7 w-28 rounded-md border border-line bg-panel px-2 text-sm text-ink outline-none focus:border-accent"
                />
              ) : (
                <button type="button" onClick={() => setActivePage(p.id)} onDoubleClick={() => setEditing(p.id)} className="pr-1">
                  {p.name}
                </button>
              )}
              <button type="button" aria-label={`Rename ${p.name}`} onClick={() => setEditing(p.id)} className={tabIcon(p.id === active.id)}>
                <PencilSimple size={13} />
              </button>
              {pages.length > 1 ? (
                <button
                  type="button"
                  aria-label={`Delete ${p.name}`}
                  onClick={() => confirm(`Delete the "${p.name}" page?`) && removePage(p.id)}
                  className={tabIcon(p.id === active.id)}
                >
                  <X size={13} />
                </button>
              ) : null}
            </div>
          ))}
          <div ref={menuRef} className="relative shrink-0">
            <Btn variant="quiet" size="sm" onClick={() => setMenu(!menu)} aria-expanded={menu}>
              <Plus size={15} /> Add page <span className="text-[11px] font-normal text-muted">({addTag(pageCost)})</span>
            </Btn>
            {menu ? (
              <div className="fixed z-50 mt-1 w-56 origin-top-left animate-[pop_160ms_var(--ease-out)] rounded-2xl border border-line bg-panel p-1.5 shadow-[0_18px_40px_-16px_rgba(24,24,27,0.35)]">
                {pagePresets.map((pr) => (
                  <button
                    key={pr.key}
                    type="button"
                    onClick={() => {
                      if (!confirmCharge("A new page", pageCost, "extra page, over your package")) return;
                      addPage(pr.key === "blank" ? "New page" : pr.label.split(" /")[0], starterPage(pr.key, goal));
                      setMenu(false);
                    }}
                    className="flex h-10 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)]"
                  >
                    {pr.label}
                    <span className={cx("ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums", pageCost > 0 ? "bg-orange-100 text-orange-700" : "text-muted")}>{addTag(pageCost)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="mr-1 flex shrink-0 items-center">
          <button type="button" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)" aria-label="Undo" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent">
            <ArrowUUpLeft size={16} />
          </button>
          <button type="button" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)" aria-label="Redo" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent">
            <ArrowUUpRight size={16} />
          </button>
        </div>
        <Btn variant="ghost" size="sm" onClick={() => setSettings(true)} className="shrink-0">
          <GearSix size={15} /> <span className="hidden md:inline">Site settings</span>
        </Btn>
        <Btn size="sm" onClick={onNext} className="ml-2">
          Next: animation <ArrowRight size={15} weight="bold" />
        </Btn>
      </div>

      {mode === "simple" ? (
        <SimpleEditor key={active.id} page={active} onAdvanced={() => setMode("advanced")} />
      ) : (
        <div className="light-scope min-h-0 flex-1 bg-white text-zinc-900">
          <Puck
            key={active.id}
            config={config}
            data={active.data}
            onChange={(d: Data) => setPageData(active.id, d)}
            viewports={viewports}
            height="100%"
            headerTitle={active.name}
            overrides={{ headerActions: () => <GuidesToggle />, iframe: FrameStyles }}
          />
        </div>
      )}
      <EditorTips mode={mode} />
      {settings ? <SiteSettings onClose={() => setSettings(false)} /> : null}
    </div>
  );
}
