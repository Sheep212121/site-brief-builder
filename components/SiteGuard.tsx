"use client";

import { useEffect } from "react";

function isEditable(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || !!t.closest("input, textarea, [contenteditable='true']");
}

function isCopyAllowed(t: EventTarget | null): boolean {
  return isEditable(t) || (t instanceof Element && !!t.closest("[data-allow-copy]"));
}

/**
 * Deters casual viewing of page source, opening browser DevTools via shortcuts,
 * and copying page text/DOM outside form inputs and explicit copyable blocks.
 */
export function SiteGuard() {
  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      const isDevToolsOrSource =
        e.key === "F12" ||
        (mod && k === "u") ||
        (mod && e.shiftKey && (k === "i" || k === "j" || k === "c")) ||
        (e.metaKey && e.altKey && (k === "i" || k === "j" || k === "c" || k === "u")) ||
        (mod && !e.shiftKey && !e.altKey && k === "s");

      if (isDevToolsOrSource) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (mod && !e.shiftKey && !e.altKey && (k === "c" || k === "x" || k === "a") && !isCopyAllowed(e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onClipboard = (e: ClipboardEvent) => {
      if (!isCopyAllowed(e.target)) {
        e.preventDefault();
      }
    };

    const onSelectStart = (e: Event) => {
      if (!isCopyAllowed(e.target)) {
        e.preventDefault();
      }
    };

    const onDragStart = (e: DragEvent) => {
      if (!isEditable(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContextMenu, true);
    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("copy", onClipboard, true);
    document.addEventListener("cut", onClipboard, true);
    document.addEventListener("selectstart", onSelectStart, true);
    document.addEventListener("dragstart", onDragStart, true);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu, true);
      window.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("copy", onClipboard, true);
      document.removeEventListener("cut", onClipboard, true);
      document.removeEventListener("selectstart", onSelectStart, true);
      document.removeEventListener("dragstart", onDragStart, true);
    };
  }, []);

  return null;
}
