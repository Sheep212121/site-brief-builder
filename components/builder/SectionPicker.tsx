"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Play } from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import { designLayouts, previewBrief, previewPage } from "@/lib/designs";
import {
  FREE_ANIMATED_SECTIONS,
  lookPrices,
  rm,
  sectionMotion,
} from "@/lib/pricing";
import { sectionMeta } from "@/lib/sections-meta";
import { useBuilder, type SitePage } from "@/lib/store";
import { cx } from "@/components/ui";
import {
  applyPlan,
  effectList,
  fxById,
  MOTION_PICKS,
  motionLabel,
  rowsOf,
  setSectionProps,
  suggestFor,
  type Row,
} from "./AnimationShowcase";
import { inputCls } from "./form";
import { PageFrame } from "./PageFrame";

/** How many designs a section shows before "More designs". */
const FEW = 4;

const priced = (label: string, price: number | null | undefined) =>
  `${label} (${price == null ? "quoted" : price ? `+${rm(price)}` : "free"})`;

/** One section at a time: its design, drawn with the client's own section, then its animation. */
export function SectionPicker({
  sid,
  onSection,
  onReplay,
}: {
  sid: string;
  /** Another section to work on; the preview goes to it. */
  onSection: (sid: string) => void;
  /** Plays the section in the preview from the start. */
  onReplay: (sid: string) => void;
}) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  /** The section whose whole list of designs is open. */
  const [all, setAll] = useState("");
  const standard = useMemo(() => designLayouts(pages, brief), [pages, brief]);

  const rows = rowsOf(pages, brief);
  const at = Math.max(
    0,
    rows.findIndex((r) => r.sid === sid),
  );
  const row = rows[at];
  if (!row) return null;

  const page = pages.find((p) => p.id === row.pid)!;
  const shown = previewPage(page, brief);
  const block = (
    shown.data.content as { type: string; props: Record<string, unknown> }[]
  ).find((b) => b.props.id === row.sid)!;

  const listed = (sectionMeta[block.type]?.variants ?? []).filter(
    (v) => v.value !== "free" || block.props.variant === "free",
  );
  const own = standard[row.sid];
  // The design's own version first, so the list keeps its order while the client tries others.
  const variants = [
    ...listed.filter((v) => v.value === own),
    ...listed.filter((v) => v.value !== own),
  ];
  const current = String(block.props.variant ?? variants[0]?.value ?? "");
  const open =
    all === row.sid || variants.findIndex((v) => v.value === current) >= FEW;

  const animated = rows.filter((r) => r.look === "animation").map((r) => r.sid);
  const place = animated.indexOf(row.sid);
  const motionCost =
    (place < 0 ? animated.length : place) < FREE_ANIMATED_SECTIONS
      ? 0
      : lookPrices.animation;
  const suits = suggestFor(row.block.type);
  const value = valueOf(row);
  const motion = value.startsWith("motion:") ? value.slice(7) : "";

  function valueOf(r: Row) {
    if (r.look === "static") return "none";
    if (r.look === "video")
      return `video:${r.block.props.videoFrom ?? "stock"}`;
    if (r.look === "effect") return `fx:${r.fx}`;
    return `motion:${sectionMotion(r.block.props, brief)}`;
  }

  const animate = (next: string) => {
    const [kind, id] = next.split(":");
    if (kind === "none") applyPlan({ [row.sid]: { look: "static" } });
    else if (kind === "fx")
      applyPlan({ [row.sid]: { look: "effect", fx: id } });
    else if (kind === "video") {
      applyPlan({ [row.sid]: { look: "video" } });
      setSectionProps(row.sid, { videoFrom: id });
    } else {
      applyPlan({ [row.sid]: { look: "animation" } });
      setSectionProps(row.sid, { motion: id });
    }
    onReplay(row.sid);
  };

  const fxOption = (id: string) => (
    <option key={id} value={`fx:${id}`}>
      {priced(fxById(id)!.label, fxById(id)!.price)}
    </option>
  );
  const stepBtn =
    "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-medium disabled:opacity-40";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="look-section"
          className="flex justify-between gap-2 text-[14px] font-semibold text-ink"
        >
          Section
          <span className="font-normal tabular-nums text-muted">
            {at + 1} of {rows.length}
          </span>
        </label>
        <select
          id="look-section"
          value={row.sid}
          onChange={(e) => onSection(e.target.value)}
          className={cx(inputCls, "h-11")}
        >
          {pages.map((p) => (
            <optgroup key={p.id} label={p.name}>
              {rows
                .filter((r) => r.pid === p.id)
                .map((r) => (
                  <option key={r.sid} value={r.sid}>
                    {pages.length > 1 ? `${p.name}: ${r.label}` : r.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      {variants.length > 1 ? (
        <div>
          <h2 className="text-[14px] font-semibold text-ink">
            Which design do you prefer?
          </h2>
          <div
            role="radiogroup"
            aria-label={`Design for ${row.label}`}
            className="mt-2 grid grid-cols-2 gap-2.5"
          >
            {(open ? variants : variants.slice(0, FEW)).map((v) => {
              const on = v.value === current;
              const one: SitePage = {
                ...page,
                data: {
                  ...page.data,
                  content: [
                    {
                      ...block,
                      props: {
                        ...block.props,
                        variant: v.value,
                        sticky: false,
                        motion: "none",
                        look: undefined,
                        parts: {},
                      },
                    },
                  ],
                } as Data,
              };
              return (
                <button
                  key={`${row.sid}-${v.value}`}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setSectionProps(row.sid, { variant: v.value });
                    onSection(row.sid);
                  }}
                  className={cx(
                    "overflow-hidden rounded-lg border bg-panel text-left transition-colors",
                    on
                      ? "border-accent ring-1 ring-accent"
                      : "border-line hover:border-ink/30",
                  )}
                >
                  <span
                    aria-hidden
                    inert
                    className="pointer-events-none block h-[92px] overflow-hidden border-b border-line bg-white"
                  >
                    <PageFrame
                      page={one}
                      width={1280}
                      brief={{
                        ...previewBrief(brief),
                        motion: "none",
                        fxSections: {},
                      }}
                    />
                  </span>
                  <span
                    className={cx(
                      "block px-2.5 py-2 text-[12.5px] leading-snug",
                      on ? "font-semibold text-accent" : "text-ink",
                    )}
                  >
                    {v.label}
                  </span>
                </button>
              );
            })}
          </div>
          {!open && variants.length > FEW ? (
            <button
              type="button"
              onClick={() => setAll(row.sid)}
              className="mt-1 h-10 text-[13px] font-medium text-accent hover:underline"
            >
              Show {variants.length - FEW} more
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="look-animation"
          className="text-[14px] font-semibold text-ink"
        >
          Which animation?
        </label>
        <div className="flex gap-2">
          <select
            id="look-animation"
            value={value}
            onChange={(e) => animate(e.target.value)}
            className={cx(inputCls, "h-11 min-w-0 flex-1")}
          >
            <option value="none">None (free)</option>
            <optgroup label="Simple animation">
              {motion && !MOTION_PICKS.some((m) => m.value === motion) ? (
                <option value={value}>
                  {priced(motionLabel(motion), motionCost)}
                </option>
              ) : null}
              {MOTION_PICKS.map((m) => (
                <option key={m.value} value={`motion:${m.value}`}>
                  {priced(m.label, motionCost)}
                </option>
              ))}
            </optgroup>
            <optgroup label="Video behind the section">
              <option value="video:stock">
                {priced("Video, we find it", lookPrices.video)}
              </option>
              <option value="video:own">
                {priced("Video, I send mine", lookPrices.video)}
              </option>
            </optgroup>
            <optgroup label="Special effects that suit it">
              {suits.map(fxOption)}
            </optgroup>
            <optgroup label="More special effects">
              {effectList
                .filter((a) => !suits.includes(a.id))
                .map((a) => fxOption(a.id))}
            </optgroup>
          </select>
          <button
            type="button"
            onClick={() => onReplay(row.sid)}
            aria-label="Play it again"
            title="Play it again"
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-panel text-ink hover:border-ink/30"
          >
            <Play size={15} weight="fill" />
          </button>
        </div>
        <p className="text-[12.5px] text-muted">
          Simple animation is free on {FREE_ANIMATED_SECTIONS} sections, then{" "}
          {rm(lookPrices.animation)} each.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={at === 0}
          onClick={() => onSection(rows[at - 1].sid)}
          className={cx(stepBtn, "text-ink hover:bg-panel")}
        >
          <ArrowLeft size={15} /> Previous
        </button>
        <button
          type="button"
          disabled={at === rows.length - 1}
          onClick={() => onSection(rows[at + 1].sid)}
          className={cx(
            stepBtn,
            "border border-accent text-accent hover:bg-panel",
          )}
        >
          Next section <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
