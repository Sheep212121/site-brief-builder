"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ClockCounterClockwise, X, CaretLeft, CaretRight, Play, Pause, FloppyDisk, ArrowUUpLeft, Check } from "@phosphor-icons/react";
import { defaultBrief, type Brief } from "@/lib/brief";
import { describeChanges } from "@/lib/history";
import { useBuilder, type SitePage, type Snapshot } from "@/lib/store";
import { Btn, cx } from "@/components/ui";
import { PageFrame } from "./PageFrame";

type Entry = { key: string; title: string; label: string; when: string | null; pack: number | null; brief: Brief; pages: SitePage[]; snap: Snapshot | null; current: boolean };

const time = (iso: string) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const sameWork = (a: { brief: Brief; pages: SitePage[] }, b: { brief: Brief; pages: SitePage[] }) => JSON.stringify([a.brief, a.pages]) === JSON.stringify([b.brief, b.pages]);

/** "History" button and dialog: every saved version, what changed in each, a preview, and a way back. */
export function VersionHistory() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const versions = useBuilder((s) => s.versions);
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const [selected, setSelected] = useState<string>("now");
  const [pageId, setPageId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  // Oldest first; the live work is added at the end when it differs from the newest save.
  const entries = useMemo<Entry[]>(() => {
    const now = { brief, pages };
    const list: Entry[] = versions.map((v) => ({ key: v.id, title: `Version ${v.n}`, label: v.label, when: v.savedAt, pack: v.packVersion, brief: { ...defaultBrief, ...v.brief }, pages: v.pages, snap: v, current: false }));
    // The live work is marked on the saved version it matches, or shown as its own unsaved entry.
    const match = [...list].reverse().find((e) => sameWork(e, now));
    if (match) match.current = true;
    else list.push({ key: "now", title: "Now", label: "Your current work, not saved yet", when: null, pack: null, brief, pages, snap: null, current: true });
    return list;
  }, [versions, brief, pages]);

  const index = Math.max(0, entries.findIndex((e) => e.key === selected));
  const entry = entries[index];
  const prev = index > 0 ? entries[index - 1] : null;
  const changes = entry ? describeChanges(prev, entry) : [];
  const page = entry?.pages.find((p) => p.id === pageId) ?? entry?.pages[0];

  // Playback steps through the versions, oldest to newest, then stops.
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (index >= entries.length - 1) setPlaying(false);
      else setSelected(entries[index + 1].key);
    }, 2200);
    return () => clearTimeout(t);
  }, [playing, index, entries]);

  const open = () => {
    const list = entries;
    setSelected(list.find((e) => e.current)?.key ?? list[list.length - 1]?.key ?? "now");
    setPageId(null);
    setClearing(false);
    setIsOpen(true);
    dialog.current?.showModal();
  };
  const close = () => {
    setPlaying(false);
    dialog.current?.close();
  };
  const say = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(null), 2400);
  };

  const play = () => {
    if (playing) return setPlaying(false);
    if (index >= entries.length - 1) setSelected(entries[0].key);
    setPlaying(true);
  };
  const step = (d: -1 | 1) => {
    setPlaying(false);
    const e = entries[index + d];
    if (e) setSelected(e.key);
  };

  const saveNow = () => {
    const saved = useBuilder.getState().saveVersion("Saved by you");
    if (saved) {
      const v = useBuilder.getState().versions;
      setSelected(v[v.length - 1].id);
      say("Saved as a new version.");
    } else say("Nothing new to save. Your work matches the newest version.");
  };
  const restore = () => {
    if (!entry?.snap) return;
    useBuilder.getState().restoreVersion(entry.snap.id);
    say(`Version ${entry.snap.n} is now your current work. What you had is saved too.`);
    setSelected(entry.snap.id);
  };
  const clearAll = () => {
    if (!clearing) return setClearing(true);
    useBuilder.getState().clearHistory();
    setClearing(false);
    setSelected("now");
    say("History cleared.");
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        title="See and bring back earlier versions"
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] text-muted transition-colors hover:text-ink"
      >
        <ClockCounterClockwise size={16} />
        <span className="hidden md:inline">History</span>
      </button>

      <dialog
        ref={dialog}
        onClose={() => {
          setPlaying(false);
          setIsOpen(false);
        }}
        onClick={(e) => e.target === dialog.current && close()}
        aria-labelledby="history-title"
        className="m-auto h-[min(860px,calc(100dvh-2rem))] w-[min(1180px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-panel p-0 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop:bg-black/35"
      >
        {isOpen ? (
          <div className="flex h-full flex-col">
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
              <div className="min-w-0 flex-1">
                <h2 id="history-title" className="text-base font-semibold">
                  Version history
                </h2>
                <p className="mt-0.5 text-[13px] text-muted">Saved on this device each time you download the pack, start over or press Save. Press play to watch the site change step by step.</p>
              </div>
              <button type="button" aria-label="Close history" onClick={close} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink">
                <X size={16} />
              </button>
            </div>

            <div className="grid min-h-0 flex-1 grid-rows-[auto_1fr] md:grid-cols-[280px_1fr] md:grid-rows-1">
              <ol aria-label="Saved versions" className="flex max-h-44 flex-col gap-1 overflow-y-auto border-b border-line p-3 md:max-h-none md:border-b-0 md:border-r">
                {[...entries].reverse().map((e) => {
                  const on = e.key === entry?.key;
                  return (
                    <li key={e.key}>
                      <button
                        type="button"
                        aria-current={on ? "true" : undefined}
                        onClick={() => {
                          setPlaying(false);
                          setSelected(e.key);
                        }}
                        className={cx("w-full rounded-xl px-3 py-2.5 text-left transition-colors", on ? "bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]" : "hover:bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)]")}
                      >
                        <span className="flex items-center gap-2 text-sm font-medium">
                          {e.title}
                          {e.pack ? <span className="rounded-full border border-line px-1.5 py-px text-[11px] font-normal text-muted">pack v{e.pack}</span> : null}
                          {e.current ? <span className="rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] px-1.5 py-px text-[11px] font-medium text-accent">Current</span> : null}
                        </span>
                        <span className="mt-0.5 block truncate text-[12px] text-muted">
                          {e.label}
                          {e.when ? ` · ${time(e.when)}` : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="flex min-h-0 flex-col">
                <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
                  <div className="flex items-center gap-1">
                    <Btn variant="ghost" size="sm" aria-label="Previous version" onClick={() => step(-1)} disabled={index === 0}>
                      <CaretLeft size={14} />
                    </Btn>
                    <Btn variant="ghost" size="sm" onClick={play} disabled={entries.length < 2} aria-label={playing ? "Pause playback" : "Play through versions"}>
                      {playing ? <Pause size={14} weight="fill" /> : <Play size={14} weight="fill" />} {playing ? "Pause" : "Play"}
                    </Btn>
                    <Btn variant="ghost" size="sm" aria-label="Next version" onClick={() => step(1)} disabled={index >= entries.length - 1}>
                      <CaretRight size={14} />
                    </Btn>
                  </div>
                  <span className="text-[13px] text-muted" aria-live="polite">
                    {entry?.title} · {index + 1} of {entries.length}
                  </span>
                  {entry && entry.pages.length > 1 ? (
                    <div role="tablist" aria-label="Page" className="ml-auto flex gap-1">
                      {entry.pages.map((p) => (
                        <button key={p.id} type="button" role="tab" aria-selected={page?.id === p.id} onClick={() => setPageId(p.id)} className={cx("h-8 rounded-lg px-2.5 text-[13px]", page?.id === p.id ? "bg-[color-mix(in_srgb,var(--app-text)_8%,transparent)] font-medium text-ink" : "text-muted hover:text-ink")}>
                          {p.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto bg-canvas">
                  <div className="border-b border-line bg-panel px-4 py-3">
                    <div className="text-[12px] font-medium text-muted">{prev ? `What changed since ${prev.title.toLowerCase()}` : "Starting point"}</div>
                    <ul className="mt-1.5 flex flex-col gap-1">
                      {changes.slice(0, 10).map((c, i) => (
                        <li key={i} className="flex gap-2 text-[13px]">
                          <span className="mt-[7px] size-1 shrink-0 rounded-full bg-[color-mix(in_srgb,var(--app-text)_45%,transparent)]" />
                          {c}
                        </li>
                      ))}
                      {changes.length > 10 ? <li className="text-[12px] text-muted">and {changes.length - 10} more</li> : null}
                    </ul>
                  </div>
                  <div className="p-4">
                    {page ? (
                      <div className="overflow-hidden rounded-xl border border-line bg-panel">
                        <PageFrame key={`${entry?.key}-${page.id}`} page={page} width={1280} brief={entry?.brief} />
                      </div>
                    ) : (
                      <p className="text-sm text-muted">This version has no pages yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
              <Btn variant="quiet" size="sm" onClick={clearAll} disabled={!versions.length}>
                {clearing ? "Click again to delete all saved versions" : "Clear history"}
              </Btn>
              <span role="status" className="flex items-center gap-1.5 text-[13px] text-muted">
                {flash ? (
                  <>
                    <Check size={14} className="text-accent" /> {flash}
                  </>
                ) : null}
              </span>
              <div className="ml-auto flex gap-2">
                <Btn variant="ghost" size="sm" onClick={saveNow}>
                  <FloppyDisk size={15} /> Save current work
                </Btn>
                <Btn size="sm" onClick={restore} disabled={!entry?.snap || entry.current}>
                  <ArrowUUpLeft size={15} /> Go back to this version
                </Btn>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
