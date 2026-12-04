"use client";

import { TextAlignLeft, TextAlignCenter, TextAlignRight } from "@phosphor-icons/react";
import type { CustomField } from "@puckeditor/core";
import { sectionMeta, type Rect } from "@/lib/sections-meta";
import type { Align, Background, Spacing } from "@/components/sections/shared";

const rectColor: Record<Rect[4], string> = {
  h: "bg-zinc-800 dark:bg-zinc-200",
  t: "bg-zinc-300 dark:bg-zinc-600",
  i: "bg-[color-mix(in_srgb,var(--accent)_35%,#d4d4d8)]",
  b: "bg-[var(--accent)]",
  c: "bg-zinc-200 dark:bg-zinc-700",
};

export function Thumb({ rects, className = "" }: { rects: Rect[]; className?: string }) {
  return (
    <div className={`relative aspect-[3/2] w-full overflow-hidden rounded-[5px] bg-white dark:bg-zinc-900 ${className}`}>
      {rects.map(([x, y, w, h, k], i) => (
        <span key={i} className={`absolute rounded-[2px] ${rectColor[k]}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
      ))}
    </div>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => <div className="mb-2 text-[13px] font-medium text-zinc-700 dark:text-zinc-300">{children}</div>;

const chip = (on: boolean) =>
  `rounded-lg border text-xs font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
    on ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-[var(--accent)]" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
  }`;

export const variantField = (type: string): CustomField<string> => ({
  type: "custom",
  label: "Layout",
  render: ({ value, onChange }) => {
    const variants = sectionMeta[type].variants;
    return (
      <div>
        <Label>Layout</Label>
        <div className="grid grid-cols-2 gap-2">
          {variants.map((v) => {
            const on = (value ?? variants[0].value) === v.value;
            return (
              <button key={v.value} type="button" onClick={() => onChange(v.value)} className={`${chip(on)} flex flex-col gap-1.5 p-1.5 text-left`} title={v.describe}>
                <Thumb rects={v.thumb} className="ring-1 ring-zinc-200 dark:ring-zinc-700" />
                <span className="px-0.5 pb-0.5">{v.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  },
});

export const alignField: CustomField<Align> = {
  type: "custom",
  label: "Title position",
  render: ({ value, onChange }) => {
    const opts: { v: Align; Icon: typeof TextAlignLeft; label: string }[] = [
      { v: "left", Icon: TextAlignLeft, label: "Left" },
      { v: "center", Icon: TextAlignCenter, label: "Centre" },
      { v: "right", Icon: TextAlignRight, label: "Right" },
    ];
    return (
      <div>
        <Label>Title position</Label>
        <div className="grid grid-cols-3 gap-2">
          {opts.map(({ v, Icon, label }) => (
            <button key={v} type="button" onClick={() => onChange(v)} className={`${chip((value ?? "left") === v)} flex h-10 items-center justify-center gap-1.5`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>
      </div>
    );
  },
};

export const backgroundField: CustomField<Background> = {
  type: "custom",
  label: "Background",
  render: ({ value, onChange }) => {
    const opts: { v: Background; label: string; swatch: string }[] = [
      { v: "default", label: "Page", swatch: "bg-white border border-zinc-300" },
      { v: "surface", label: "Soft", swatch: "bg-zinc-200" },
      { v: "accent", label: "Brand", swatch: "bg-[var(--accent)]" },
      { v: "inverse", label: "Dark", swatch: "bg-zinc-900" },
    ];
    return (
      <div>
        <Label>Background</Label>
        <div className="grid grid-cols-4 gap-2">
          {opts.map(({ v, label, swatch }) => (
            <button key={v} type="button" onClick={() => onChange(v)} className={`${chip((value ?? "default") === v)} flex flex-col items-center gap-1.5 py-2`}>
              <span className={`size-5 rounded-full ${swatch}`} />
              {label}
            </button>
          ))}
        </div>
      </div>
    );
  },
};

export const spacingField: CustomField<Spacing> = {
  type: "custom",
  label: "Spacing",
  render: ({ value, onChange }) => {
    const v: Spacing = value ?? { mode: "theme", top: 80, bottom: 80 };
    const modes: { m: Spacing["mode"]; label: string }[] = [
      { m: "theme", label: "Site default" },
      { m: "none", label: "None" },
      { m: "compact", label: "Compact" },
      { m: "comfortable", label: "Comfortable" },
      { m: "airy", label: "Airy" },
      { m: "custom", label: "Exact px" },
    ];
    return (
      <div>
        <Label>Space above and below (padding)</Label>
        <div className="grid grid-cols-3 gap-2">
          {modes.map(({ m, label }) => (
            <button key={m} type="button" onClick={() => onChange({ ...v, mode: m })} className={`${chip(v.mode === m)} h-9 px-1`}>
              {label}
            </button>
          ))}
        </div>
        {v.mode === "custom" ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(
              [
                ["top", "Top (px)", 400, 0],
                ["bottom", "Bottom (px)", 400, 0],
                ["left", "Left (px)", 160, 24],
                ["right", "Right (px)", 160, 24],
              ] as const
            ).map(([k, lbl, max, def]) => (
              <label key={k} className="flex flex-col gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {lbl}
                <input
                  type="number"
                  min={0}
                  max={max}
                  step={4}
                  value={v[k] ?? def}
                  onChange={(e) => onChange({ ...v, [k]: Math.max(0, Math.min(max, Number(e.target.value) || 0)) })}
                  className="h-9 rounded-lg border border-zinc-300 bg-white px-2.5 text-sm text-zinc-900 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent)_25%,transparent)] dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
};
