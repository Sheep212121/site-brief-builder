"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import type { Data } from "@puckeditor/core";
import { defaultBrief, inkOn, mix, normalizeHex, type Brief, type Palette } from "./brief";
import { cloneTemplateForUse, makeCustomTemplate, type SiteTemplate } from "./templates";

export type SitePage = { id: string; name: string; data: Data };

export type Step = "brief" | "layout" | "review";

/** A saved copy of the whole brief and every page, for the version history. */
export type Snapshot = { id: string; n: number; savedAt: string; label: string; packVersion: number | null; brief: Brief; pages: SitePage[] };

const MAX_SNAPSHOTS = 25;

export type EditorMode = "simple" | "advanced";

/** A section the client should be taken to (from the "still to fill in" list). */
export type Focus = { pageId: string; sectionId: string } | null;

type State = {
  brief: Brief;
  pages: SitePage[];
  activePageId: string;
  step: Step;
  /** Version number of the last approved pack, and a fingerprint of what it contained. */
  approvedVersion: number | null;
  approvedHash: string | null;
  submittedAt: string | null;
  editorMode: EditorMode;
  /** Draws the column edges and spacing on top of the preview. */
  showGuides: boolean;
  setShowGuides: (on: boolean) => void;
  previewDevice: "desktop" | "tablet" | "phone";
  setPreviewDevice: (d: "desktop" | "tablet" | "phone") => void;
  tipsSeen: boolean;
  focus: Focus;
  /** Message from the designer that came with an opened brief file. */
  designerNotes: string;
  setBrief: (patch: Partial<Brief>) => void;
  setStep: (s: Step) => void;
  setPageData: (id: string, data: Data) => void;
  addPage: (name: string, data: Data) => void;
  renamePage: (id: string, name: string) => void;
  removePage: (id: string) => void;
  setActivePage: (id: string) => void;
  markSubmitted: (version: number) => void;
  reset: () => void;
  setEditorMode: (m: EditorMode) => void;
  dismissTips: () => void;
  setFocus: (f: Focus) => void;
  /**
   * Replace the brief and pages with ones read from a brief.json file. The file's version becomes
   * the base, so the next change is the version after it.
   */
  load: (brief: Brief, pages: SitePage[], version: number, notes?: string) => void;
  versions: Snapshot[];
  /** Saves the current work; returns false when it is identical to the newest saved version. */
  saveVersion: (label: string, packVersion?: number | null) => boolean;
  restoreVersion: (id: string) => void;
  clearHistory: () => void;
  clearNotes: () => void;
  savedTemplates: SiteTemplate[];
  applyTemplate: (tpl: SiteTemplate, opts?: { keepIdentity?: boolean }) => void;
  saveAsTemplate: (name: string, summary?: string) => SiteTemplate | null;
  deleteTemplate: (id: string) => void;
  savedPalettes: Palette[];
  savePalette: (name: string, colors: { bg: string; text: string; accent: string }) => Palette;
  deletePalette: (value: string) => void;
};

const uid = () => Math.random().toString(36).slice(2, 9);

/** Short hash of everything that ends up in the pack, to tell whether anything changed since approval. */
function fingerprint(brief: Brief, pages: SitePage[]) {
  const str = JSON.stringify([brief, pages.map((p) => [p.name, p.data])]);
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}


export const useBuilder = create<State>()(
  persist(
    (set, get) => ({
      brief: defaultBrief,
      pages: [],
      activePageId: "home",
      step: "brief",
      approvedVersion: null,
      approvedHash: null,
      submittedAt: null,
      editorMode: "simple",
      showGuides: false,
      setShowGuides: (showGuides) => set({ showGuides }),
      previewDevice: "desktop",
      setPreviewDevice: (previewDevice) => set({ previewDevice }),
      tipsSeen: false,
      focus: null,
      designerNotes: "",
      versions: [],
      savedTemplates: [],
      savedPalettes: [],
      saveVersion: (label, packVersion = null) => {
        const { brief, pages, versions } = get();
        if (!pages.length && !brief.siteName) return false;
        const last = versions[versions.length - 1];
        if (last && fingerprint(last.brief, last.pages) === fingerprint(brief, pages)) {
          // Same work saved again: keep one entry, but remember the newer label or pack number.
          if (packVersion != null) set({ versions: [...versions.slice(0, -1), { ...last, label, packVersion }] });
          return false;
        }
        const snap: Snapshot = { id: uid(), n: (last?.n ?? 0) + 1, savedAt: new Date().toISOString(), label, packVersion, brief, pages };
        set({ versions: [...versions, snap].slice(-MAX_SNAPSHOTS) });
        return true;
      },
      restoreVersion: (id) => {
        const snap = get().versions.find((v) => v.id === id);
        if (!snap) return;
        // Nothing is ever lost: the work being replaced is saved first.
        get().saveVersion(`Before going back to version ${snap.n}`);
        set({ brief: snap.brief, pages: snap.pages, activePageId: snap.pages[0]?.id ?? "home", focus: null });
      },
      clearHistory: () => set({ versions: [] }),
      setBrief: (patch) => set({ brief: { ...get().brief, ...patch } }),
      setStep: (step) => set({ step }),
      setPageData: (id, data) => set({ pages: get().pages.map((p) => (p.id === id ? { ...p, data } : p)) }),
      addPage: (name, data) => {
        const id = get().pages.length ? uid() : "home";
        set({ pages: [...get().pages, { id, name, data }], activePageId: id });
      },
      renamePage: (id, name) => set({ pages: get().pages.map((p) => (p.id === id ? { ...p, name } : p)) }),
      removePage: (id) => {
        const pages = get().pages.filter((p) => p.id !== id);
        if (!pages.length) return;
        set({ pages, activePageId: get().activePageId === id ? pages[0].id : get().activePageId });
      },
      setActivePage: (activePageId) => set({ activePageId }),
      markSubmitted: (version) => set({ submittedAt: new Date().toISOString(), approvedVersion: version, approvedHash: fingerprint(get().brief, get().pages) }),
      reset: () => {
        // Starting over keeps the history, so the old brief can still be brought back.
        get().saveVersion("Before starting over");
        set({ brief: defaultBrief, pages: [], activePageId: "home", step: "brief", approvedVersion: null, approvedHash: null, submittedAt: null, focus: null, designerNotes: "" });
      },
      setEditorMode: (editorMode) => set({ editorMode }),
      dismissTips: () => set({ tipsSeen: true }),
      setFocus: (focus) => set({ focus }),
      load: (brief, pages, version, notes = "") => {
        get().saveVersion("Before opening a brief file");
        set({ brief, pages, activePageId: pages[0]?.id ?? "home", step: "brief", approvedVersion: version, approvedHash: fingerprint(brief, pages), submittedAt: null, focus: null, designerNotes: notes });
      },
      clearNotes: () => set({ designerNotes: "" }),
      applyTemplate: (tpl, opts) => {
        get().saveVersion(`Before applying template: ${tpl.name}`);
        const { brief, pages } = cloneTemplateForUse(tpl, get().brief, !!opts?.keepIdentity);
        set({ brief, pages, activePageId: pages[0]?.id ?? "home", step: "layout", focus: null, designerNotes: "" });
      },
      saveAsTemplate: (name, summary = "") => {
        const { brief, pages, savedTemplates } = get();
        if (!pages.length) return null;
        const tpl = makeCustomTemplate(name, summary, brief, pages);
        set({ savedTemplates: [tpl, ...savedTemplates].slice(0, 20) });
        return tpl;
      },
      deleteTemplate: (id) => set({ savedTemplates: get().savedTemplates.filter((t) => t.id !== id) }),
      savePalette: (name, colors) => {
        const bg = normalizeHex(colors.bg) ?? "#ffffff";
        const text = normalizeHex(colors.text) ?? "#1b1b1f";
        const accent = normalizeHex(colors.accent) ?? "#2546d8";
        const p: Palette = {
          value: `saved-${uid()}`,
          label: name.trim() || "Saved palette",
          category: "saved",
          bg,
          surface: mix(bg, text, 0.06),
          text,
          muted: mix(text, bg, 0.36),
          accent,
          accentInk: inkOn(accent),
        };
        set({ savedPalettes: [p, ...get().savedPalettes].slice(0, 24) });
        return p;
      },
      deletePalette: (value) => set({ savedPalettes: get().savedPalettes.filter((p) => p.value !== value) }),
    }),
    {
      name: "brief-builder-v1",
      // Briefs saved before a setting existed get that setting's default.
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<State>;
        const brief = { ...defaultBrief, ...(s.brief ?? {}) };
        // Work started before the first question existed: answer it from the pages already made.
        if (!brief.siteKind && s.pages?.length) brief.siteKind = s.pages.length > 1 ? "basic" : "landing";
        return { ...current, ...s, brief };
      },
      // Drop the old single "version" counter from earlier saves; the approval fields replace it.
      partialize: ({ brief, pages, activePageId, step, approvedVersion, approvedHash, submittedAt, editorMode, showGuides, previewDevice, tipsSeen, designerNotes, versions, savedTemplates, savedPalettes }) => ({ brief, pages, activePageId, step, approvedVersion, approvedHash, submittedAt, editorMode, showGuides, previewDevice, tipsSeen, designerNotes, versions, savedTemplates, savedPalettes }),
    },
  ),
);

/**
 * The version this pack would be: 1 before any approval, the approved number while nothing has
 * changed, and the next number once the brief or any page changes after an approval.
 */
export function useVersion() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const approvedVersion = useBuilder((s) => s.approvedVersion);
  const approvedHash = useBuilder((s) => s.approvedHash);
  if (approvedVersion == null) return { version: 1, approvedVersion, changed: false };
  const changed = fingerprint(brief, pages) !== approvedHash;
  return { version: changed ? approvedVersion + 1 : approvedVersion, approvedVersion, changed };
}

/** True once the persisted state has loaded in the browser (avoids hydration mismatch). */
export function useHydrated() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const done = () => setOk(true);
    if (useBuilder.persist.hasHydrated()) done();
    return useBuilder.persist.onFinishHydration(done);
  }, []);
  return ok;
}
