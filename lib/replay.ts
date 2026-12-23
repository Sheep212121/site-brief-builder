/**
 * Plays a section's entrance animation once, on a timer instead of the scroll position
 * (see [data-replay] in globals.css). Used when the client picks an animation or presses Play,
 * because a section already on screen would otherwise never scroll in and show it.
 */
export function replaySection(sid: unknown, delay = 120) {
  if (typeof sid !== "string" || typeof document === "undefined") return;
  window.setTimeout(() => {
    document.querySelectorAll<HTMLElement>(`[data-sid="${CSS.escape(sid)}"]`).forEach((w) => {
      w.removeAttribute("data-replay");
      void w.offsetWidth; // restart the animation if it is still playing
      w.setAttribute("data-replay", "");
      // Chrome keeps the old scroll-linked start time when the timeline switches; start each one now.
      for (const a of w.getAnimations({ subtree: true }))
        if (a.timeline instanceof DocumentTimeline && !(a instanceof CSSTransition)) a.currentTime = 0;
      window.setTimeout(() => w.removeAttribute("data-replay"), 1600);
    });
  }, delay);
}
