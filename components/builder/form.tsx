"use client";

import { useRef, useState } from "react";
import { HighlighterCircle, TextB, TextUnderline } from "@phosphor-icons/react";
import { cx } from "@/components/ui";

// Form pieces shared by the section editors.

export const inputCls =
  "w-full rounded-lg border border-line bg-panel px-3 text-sm text-ink outline-none transition-[border-color,box-shadow] duration-150 focus:border-accent focus:ring-4 focus:ring-[color-mix(in_srgb,var(--accent)_14%,transparent)]";

/** The round mark of a choice where only one can be picked. */
export function RadioMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border bg-panel",
        on ? "border-accent" : "border-[color-mix(in_srgb,var(--app-text)_35%,transparent)]",
      )}
    >
      {on ? <span className="size-2.5 rounded-full bg-accent" /> : null}
    </span>
  );
}

export const sampleCls = "border-amber-400/80 bg-amber-50/60 dark:border-amber-500/60 dark:bg-amber-950/20";

/** Text fields whose words can be highlighted or underlined in the preview (see rich() in shared). */
export const markable = new Set(["heading", "subheading", "title", "text", "body", "quote"]);

const markBtn =
  "inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-muted transition-colors hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink active:scale-[0.97]";

const MARKERS = ["__", "==", "**"] as const;

/** Wraps the selected slice `[a, b]` in `m` ("**", "==" or "__"), or removes `m` cleanly even when marks are nested. */
export function toggleTextMark(value: string, a0: number, b0: number, m: string): { next: string; start: number; end: number } | null {
  let a = a0;
  let b = b0;
  if (a === b) return null;
  while (a < b && value[a] === " ") a++;
  while (b > a && value[b - 1] === " ") b--;
  if (a === b) return null;

  const active = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    const sel = value.slice(a, b);
    for (const k of MARKERS) {
      if (sel.startsWith(k) && sel.endsWith(k) && sel.length > k.length * 2) {
        active.add(k);
        a += k.length;
        b -= k.length;
        changed = true;
        break;
      }
    }
  }

  let outerA = a;
  let outerB = b;
  changed = true;
  while (changed) {
    changed = false;
    for (const k of MARKERS) {
      if (outerA >= k.length && value.slice(outerA - k.length, outerA) === k && value.slice(outerB, outerB + k.length) === k) {
        active.add(k);
        outerA -= k.length;
        outerB += k.length;
        changed = true;
        break;
      }
    }
  }

  if (active.has(m)) active.delete(m);
  else active.add(m);

  const core = value.slice(a, b);
  const list = MARKERS.filter((k) => active.has(k));
  const prefix = list.join("");
  const suffix = [...list].reverse().join("");
  const next = value.slice(0, outerA) + prefix + core + suffix + value.slice(outerB);
  const start = outerA + prefix.length;
  return { next, start, end: start + core.length };
}

export function TextInput({ label, value, area, sample, onChange, id, marks }: { label: string; value: string; area?: boolean; sample?: boolean; onChange: (v: string) => void; id: string; marks?: boolean }) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const [hint, setHint] = useState(false);
  const mark = (m: string) => {
    const el = ref.current;
    if (!el) return;
    const res = toggleTextMark(value, el.selectionStart ?? 0, el.selectionEnd ?? 0, m);
    if (!res) {
      setHint(true);
      el.focus();
      return;
    }
    setHint(false);
    onChange(res.next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(res.start, res.end);
    });
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="flex flex-1 items-center gap-2 text-[13px] font-medium text-ink">
          {label}
          {sample ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">Sample text, replace it</span> : null}
        </label>
        {marks ? (
          <div className="-my-1 flex items-center">
            {/* preventDefault keeps the words selected while the button is pressed. */}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => mark("**")} className={markBtn} title="Bold the selected words">
              <TextB size={14} weight="bold" /> Bold
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => mark("==")} className={markBtn} title="Highlight the selected words">
              <HighlighterCircle size={14} /> Highlight
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => mark("__")} className={markBtn} title="Underline the selected words">
              <TextUnderline size={14} /> Underline
            </button>
          </div>
        ) : null}
      </div>
      {area ? (
        <textarea ref={ref} id={id} value={value} onChange={(e) => onChange(e.target.value)} onSelect={() => hint && setHint(false)} rows={3} className={cx(inputCls, "resize-y py-2 leading-relaxed", sample && sampleCls)} />
      ) : (
        <input ref={ref} id={id} value={value} onChange={(e) => onChange(e.target.value)} onSelect={() => hint && setHint(false)} className={cx(inputCls, "h-10", sample && sampleCls)} />
      )}
      {hint ? <p className="text-[12px] text-muted">Select the words first, then press Bold, Highlight or Underline.</p> : null}
    </div>
  );
}

export const seg = (on: boolean) =>
  cx(
    "h-8 rounded-md px-2.5 text-[13px] transition-colors duration-150",
    on ? "bg-panel font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.08)] ring-1 ring-line" : "text-muted hover:text-ink",
  );

