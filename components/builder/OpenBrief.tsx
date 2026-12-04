"use client";

import { useRef, useState } from "react";
import { FolderOpen, WarningCircle } from "@phosphor-icons/react";
import { readBrief, type Opened } from "@/lib/import";
import { putBlob } from "@/lib/assets";
import type JSZipType from "jszip";
import { useBuilder } from "@/lib/store";
import { Btn } from "@/components/ui";

/** Reads brief.json from a picked .json or the downloaded .zip pack, plus the list of files in the zip. */
async function readPicked(file: File): Promise<{ text: string; zip?: JSZipType }> {
  if (/\.zip$/i.test(file.name)) {
    const { default: JSZip } = await import("jszip");
    const zip = await JSZip.loadAsync(file);
    const entry = zip.file("brief.json");
    if (!entry) throw new Error("This zip has no brief.json inside. Choose the pack downloaded from Brief Builder.");
    return { text: await entry.async("string"), zip };
  }
  return { text: await file.text() };
}

/** "Open a brief" button: pick a file, see what is in it, then replace or cancel. */
export function OpenBrief({ compact = false }: { compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [zip, setZip] = useState<JSZipType | undefined>();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasWork = useBuilder((s) => s.pages.length > 0 || !!s.brief.siteName);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setOpened(null);
    setError(null);
    try {
      const picked = await readPicked(file);
      setZip(picked.zip);
      setOpened(readBrief(picked.text, picked.zip ? new Set(Object.keys(picked.zip.files)) : undefined));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this file.");
    }
    dialog.current?.showModal();
    if (input.current) input.current.value = "";
  };

  const confirm = async () => {
    if (!opened) return;
    setOpening(true);
    // Old files stay: saved versions in the history may still show them.
    for (const f of opened.files) {
      const blob = await zip?.file(f.file)?.async("blob");
      if (blob) await putBlob(f.id, new Blob([blob], { type: f.type }));
    }
    setOpening(false);
    useBuilder.getState().load(opened.brief, opened.pages, opened.version, opened.notes);
    dialog.current?.close();
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <input ref={input} type="file" accept=".json,.zip,application/json,application/zip" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        title="Continue from a brief.json or brief pack zip"
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] text-muted transition-colors hover:text-ink"
      >
        <FolderOpen size={16} />
        <span className={compact ? "hidden md:inline" : ""}>Open a brief</span>
      </button>

      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        className="m-auto w-[min(440px,calc(100%-2rem))] rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop:bg-black/30"
      >
        <div className="p-6">
          {error ? (
            <>
              <div className="flex items-center gap-2 text-base font-semibold">
                <WarningCircle size={20} className="text-red-600 dark:text-red-400" /> Could not open this file
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{error}</p>
            </>
          ) : opened ? (
            <>
              <h2 className="text-base font-semibold">Open “{opened.brief.siteName || "Untitled"}”?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Version {opened.version}, {opened.pages.length} {opened.pages.length === 1 ? "page" : "pages"}: {opened.pages.map((p) => p.name).join(", ")}.
                {hasWork ? " This replaces the brief and pages on this device." : ""} Your next change becomes version {opened.version + 1}.
              </p>
              {opened.notes ? (
                <div className="mt-4 rounded-xl border border-line bg-canvas p-3">
                  <div className="text-[12px] font-medium text-muted">Note from the designer</div>
                  <p className="mt-1 whitespace-pre-line text-sm">{opened.notes}</p>
                </div>
              ) : null}
              {opened.files.length ? <p className="mt-3 text-[13px] text-muted">Includes {opened.files.length} {opened.files.length === 1 ? "photo or video" : "photos and videos"}.</p> : null}
              {opened.missingFiles ? (
                <p className="mt-3 text-[13px] text-amber-800 dark:text-amber-300">
                  {opened.missingFiles} attached {opened.missingFiles === 1 ? "file is" : "files are"} not in this file. Open the whole zip instead to keep them.
                </p>
              ) : null}
              {opened.skipped.length ? <p className="mt-3 text-[13px] text-muted">Left out because this version does not know them: {opened.skipped.join(", ")}.</p> : null}
            </>
          ) : null}
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <Btn variant="ghost" size="sm" onClick={() => dialog.current?.close()}>
            {error ? "Close" : "Cancel"}
          </Btn>
          {opened && !error ? (
            <Btn size="sm" onClick={confirm} autoFocus disabled={opening}>
              {opening ? "Opening…" : "Open brief"}
            </Btn>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
