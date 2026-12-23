"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { useBuilder } from "./store";

/**
 * Undo and redo for the site being built: the brief and every page.
 * Each change saves the state from before it. Changes that come quickly one after another
 * (typing, dragging a slider or a box) count as one step, so one undo takes back the whole gesture.
 */
type Snap = { brief: ReturnType<typeof useBuilder.getState>["brief"]; pages: ReturnType<typeof useBuilder.getState>["pages"] };

const MAX = 100;
const GROUP_MS = 600;

const past: Snap[] = [];
const future: Snap[] = [];
let lastPush = 0;
let applying = false;
let started = false;

/** What the buttons need to know; kept in a small store so they re-render. */
export const useUndoState = create<{ canUndo: boolean; canRedo: boolean }>(() => ({ canUndo: false, canRedo: false }));
const publish = () => useUndoState.setState({ canUndo: past.length > 0, canRedo: future.length > 0 });

function start() {
  if (started) return;
  started = true;
  useBuilder.subscribe((s, prev) => {
    if (applying || (s.brief === prev.brief && s.pages === prev.pages)) return;
    const now = Date.now();
    if (now - lastPush > GROUP_MS) {
      past.push({ brief: prev.brief, pages: prev.pages });
      if (past.length > MAX) past.shift();
    }
    lastPush = now;
    future.length = 0;
    publish();
  });
}

function apply(snap: Snap) {
  applying = true;
  const { activePageId } = useBuilder.getState();
  useBuilder.setState({
    brief: snap.brief,
    pages: snap.pages,
    activePageId: snap.pages.some((p) => p.id === activePageId) ? activePageId : (snap.pages[0]?.id ?? "home"),
  });
  applying = false;
  lastPush = 0; // the next change starts a new step
  publish();
}

export function undo() {
  const snap = past.pop();
  if (!snap) return;
  const { brief, pages } = useBuilder.getState();
  future.push({ brief, pages });
  apply(snap);
}

export function redo() {
  const snap = future.pop();
  if (!snap) return;
  const { brief, pages } = useBuilder.getState();
  past.push({ brief, pages });
  apply(snap);
}

/** Turns undo on and adds the keys: Ctrl/Cmd+Z to undo, Ctrl/Cmd+Shift+Z or Ctrl+Y to redo. */
export function useUndoKeys() {
  useEffect(() => {
    const begin = () => start();
    if (useBuilder.persist.hasHydrated()) begin();
    const off = useBuilder.persist.onFinishHydration(begin);
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k !== "z" && k !== "y") return;
      // Inside a text box the browser's own undo for that text applies.
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      if (k === "y" || e.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      off();
      window.removeEventListener("keydown", onKey);
    };
  }, []);
}
