"use client";

import { DeviceMobile, DeviceTablet } from "@phosphor-icons/react";
import type { Align, CommonProps, Screen, ScreenTweak } from "@/components/sections/shared";
import { useBuilder } from "@/lib/store";
import { cx } from "@/components/ui";
import { inputCls, seg } from "./form";

/** Sections whose cards sit in a grid, so "cards per row" can change on smaller screens. */
export const CARD_SECTIONS = new Set(["Features", "Gallery", "Stats", "Testimonials", "Pricing", "Team", "Values", "Milestones", "Process", "Portfolio", "Insights", "Locations", "Products", "Elements"]);

const screenOpts = [
  { v: "tablet", label: "Tablet", Icon: DeviceTablet },
  { v: "phone", label: "Phone", Icon: DeviceMobile },
] as const;

const alignChoices: { v: Align | ""; label: string }[] = [
  { v: "", label: "Same" },
  { v: "left", label: "Left" },
  { v: "center", label: "Centre" },
  { v: "right", label: "Right" },
];

/**
 * Tablet and phone changes for one section: text sizes, space above and below, title position
 * and cards per row. Empty means "same as desktop". Picking a screen also switches the preview to it.
 */
export function ScreenControl({ type, p, onProps }: { type: string; p: Record<string, unknown>; onProps: (patch: Record<string, unknown>) => void }) {
  const device = useBuilder((s) => s.previewDevice);
  const setDevice = useBuilder((s) => s.setPreviewDevice);
  const screen: Screen = device === "tablet" ? "tablet" : "phone";
  const screens = (p.screens ?? {}) as NonNullable<CommonProps["screens"]>;
  const t: ScreenTweak = screens[screen] ?? {};
  const changed = (s: Screen) => Object.keys(screens[s] ?? {}).length > 0;

  const set = (patch: Partial<ScreenTweak>) => {
    const next: ScreenTweak = { ...t, ...patch };
    for (const k of Object.keys(next) as (keyof ScreenTweak)[]) if (next[k] === undefined) delete next[k];
    const all = { ...screens, [screen]: next };
    if (!Object.keys(next).length) delete all[screen];
    onProps({ screens: Object.keys(all).length ? all : undefined });
  };

  const num = (key: "titlePx" | "bodyPx" | "padTop" | "padBottom", label: string, min: number, max: number) => (
    <label className="flex items-center justify-between gap-3 text-[13px] text-ink">
      {label}
      <span className="flex items-center gap-1.5">
        <input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          placeholder="Same"
          value={t[key] ?? ""}
          onChange={(e) => set({ [key]: e.target.value === "" ? undefined : Math.max(min, Math.min(max, Number(e.target.value) || 0)) })}
          className={cx(inputCls, "h-9 w-20 text-right")}
        />
        <span className="w-5 text-[12px] text-muted">px</span>
      </span>
    </label>
  );

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-line p-3">
      <div>
        <span className="block text-[13px] font-medium text-ink">Phones and tablets</span>
        <span className="block text-[12px] leading-snug text-muted">Change this section on smaller screens only. Leave a box empty to keep it the same as on a computer.</span>
      </div>
      <div role="radiogroup" aria-label="Screen to change" className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
        {screenOpts.map(({ v, label, Icon }) => (
          <button key={v} type="button" role="radio" aria-checked={screen === v} onClick={() => setDevice(v)} className={cx(seg(screen === v), "flex items-center gap-1.5")}>
            <Icon size={14} /> {label}
            {changed(v) ? <span aria-label="has changes" className="size-1.5 rounded-full bg-[var(--accent)]" /> : null}
          </button>
        ))}
      </div>
      {device === "desktop" ? <p className="text-[12px] text-muted">Pick Tablet or Phone above. The preview switches to it so you can see the change.</p> : null}
      {num("titlePx", "Title size", 16, 120)}
      {num("bodyPx", "Text size", 12, 36)}
      {num("padTop", "Space above", 0, 240)}
      {num("padBottom", "Space below", 0, 240)}
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] text-ink">Text position</span>
        <div role="radiogroup" aria-label={`Text position on ${screen}`} className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
          {alignChoices.map((o) => (
            <button key={o.v || "same"} type="button" role="radio" aria-checked={(t.align ?? "") === o.v} onClick={() => set({ align: o.v || undefined })} className={seg((t.align ?? "") === o.v)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
      {CARD_SECTIONS.has(type) ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] text-ink">Cards per row</span>
          <div role="radiogroup" aria-label={`Cards per row on ${screen}`} className="inline-flex self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
            {([undefined, 1, 2, 3] as const).map((c) => (
              <button key={c ?? "same"} type="button" role="radio" aria-checked={t.cols === c} onClick={() => set({ cols: c })} className={seg(t.cols === c)}>
                {c ?? "Same"}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {changed(screen) ? (
        <button type="button" onClick={() => onProps({ screens: Object.fromEntries(Object.entries(screens).filter(([k]) => k !== screen)) })} className="self-start text-[12.5px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline">
          Undo all {screen} changes
        </button>
      ) : null}
    </div>
  );
}
