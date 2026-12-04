"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { ArrowUp, ArrowDown, Trash, UploadSimple, X, CaretDown } from "@phosphor-icons/react";
import { elementKinds, iconNames, iconSet, kindMeta, newElement, type El, type ElKind } from "@/components/sections/elements";
import { addFile, attachmentsOf, useAssetUrl, type Attachment } from "@/lib/assets";
import { normalizeHex } from "@/lib/brief";
import { cx } from "@/components/ui";
import { inputCls, seg, TextInput } from "./form";

const iconBtn = "grid size-7 place-items-center rounded-md text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink disabled:opacity-30";

function Segs({ label, value, options, onChange }: { label: string; value: string; options: { v: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink">{label}</span>
      <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap self-start rounded-lg bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)] p-1">
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)} className={seg(value === o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function FilePick({ el, files, accept, label, onFile }: { el: El; files: Attachment[]; accept: string; label: string; onFile: (f: File) => Promise<string | null> }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const file = files.find((f) => f.id === el.fileId);
  const url = useAssetUrl(file?.id);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] font-medium text-ink">{label}</span>
      <div className="flex items-center gap-3">
        {file && url ? (
          file.kind === "image" ? (
            <img src={url} alt={file.name} className="size-14 rounded-lg border border-line object-cover" />
          ) : (
            <video src={url} muted className="size-14 rounded-lg border border-line object-cover" />
          )
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-[color-mix(in_srgb,var(--app-text)_25%,transparent)] px-3 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
        >
          <UploadSimple size={15} /> {busy ? "Adding…" : file ? "Replace file" : "Upload from your device"}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          setError((await onFile(f)) ?? "");
          setBusy(false);
          e.target.value = "";
        }}
      />
      {error ? (
        <p role="alert" className="text-[12px] text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ElementStyle({ el, isFree, onUp }: { el: El; isFree?: boolean; onUp: (patch: Partial<El>) => void }) {
  const [open, setOpen] = useState(false);
  const texty = el.kind === "heading" || el.kind === "text" || el.kind === "button" || el.kind === "icon";
  const rounded = el.kind === "image" || el.kind === "button" || el.kind === "video" || el.kind === "map" || el.kind === "icon";
  const col = normalizeHex(el.color);
  const activeCount = [col, el.fontSize, el.fontWeight, el.radius !== undefined, el.padding].filter(Boolean).length;
  return (
    <div className="rounded-lg border border-line bg-canvas/50">
      <button type="button" onClick={() => setOpen(!open)} className="flex h-8 w-full items-center justify-between px-2.5 text-[12px] font-medium text-muted hover:text-ink">
        <span>
          Style (size, bold, colour, radius, padding)
          {activeCount ? <span className="ml-1.5 rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] px-1.5 py-px text-[10.5px] text-accent">{activeCount}</span> : null}
        </span>
        <CaretDown size={12} className={cx("transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="flex flex-col gap-2.5 border-t border-line p-2.5">
          {texty ? (
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[12px] text-muted">
                Font size (px)
                <input
                  type="number"
                  min={12}
                  max={120}
                  placeholder="Auto"
                  value={el.fontSize ?? ""}
                  onChange={(e) => onUp({ fontSize: e.target.value ? Math.max(12, Math.min(120, Number(e.target.value) || 16)) : undefined })}
                  className={cx(inputCls, "h-8 text-[12.5px]")}
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] text-muted">
                Boldness
                <select
                  value={el.fontWeight ?? ""}
                  onChange={(e) => onUp({ fontWeight: (e.target.value || undefined) as El["fontWeight"] })}
                  className={cx(inputCls, "h-8 text-[12.5px]")}
                >
                  <option value="">Default</option>
                  <option value="400">Regular (400)</option>
                  <option value="500">Medium (500)</option>
                  <option value="600">Semibold (600)</option>
                  <option value="700">Bold (700)</option>
                </select>
              </label>
            </div>
          ) : null}
          <div className="flex flex-col gap-1">
            <span className="text-[12px] text-muted">Colour</span>
            <div className="flex items-center gap-2">
              <input type="color" aria-label="Element colour picker" value={col ?? "#18181b"} onChange={(e) => onUp({ color: e.target.value })} className="h-8 w-10 shrink-0 cursor-pointer rounded border border-line bg-panel p-0.5" />
              <input
                aria-label="Element colour hex"
                value={el.color ?? ""}
                placeholder="Same as section"
                onChange={(e) => onUp({ color: e.target.value })}
                className={cx(inputCls, "h-8 flex-1 font-mono text-[12px]")}
              />
              {el.color ? (
                <button type="button" onClick={() => onUp({ color: undefined })} className="text-[11.5px] text-muted underline hover:text-ink">
                  Reset
                </button>
              ) : null}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {rounded ? (
              <label className="flex flex-col gap-1 text-[12px] text-muted">
                Corner radius (px)
                <input
                  type="number"
                  min={0}
                  max={60}
                  placeholder="Site"
                  value={el.radius ?? ""}
                  onChange={(e) => onUp({ radius: e.target.value === "" ? undefined : Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
                  className={cx(inputCls, "h-8 text-[12.5px]")}
                />
              </label>
            ) : null}
            <label className="flex flex-col gap-1 text-[12px] text-muted">
              Padding (px)
              <input
                type="number"
                min={0}
                max={80}
                placeholder="0"
                value={el.padding ?? ""}
                onChange={(e) => onUp({ padding: e.target.value === "" ? undefined : Math.max(0, Math.min(80, Number(e.target.value) || 0)) })}
                className={cx(inputCls, "h-8 text-[12.5px]")}
              />
            </label>
          </div>
          {isFree ? (
            <div className="grid grid-cols-4 gap-1.5 border-t border-line pt-2">
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                X (%)
                <input type="number" min={0} max={95} value={Math.round(el.x ?? 4)} onChange={(e) => onUp({ x: Math.max(0, Math.min(95, Number(e.target.value) || 0)) })} className={cx(inputCls, "h-7 px-1.5 text-[12px]")} />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                Y (%)
                <input type="number" min={0} max={95} value={Math.round(el.y ?? 6)} onChange={(e) => onUp({ y: Math.max(0, Math.min(95, Number(e.target.value) || 0)) })} className={cx(inputCls, "h-7 px-1.5 text-[12px]")} />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                W (%)
                <input type="number" min={8} max={100} value={Math.round(el.w ?? 44)} onChange={(e) => onUp({ w: Math.max(8, Math.min(100, Number(e.target.value) || 10)) })} className={cx(inputCls, "h-7 px-1.5 text-[12px]")} />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-muted">
                Layer
                <input type="number" min={1} max={50} value={el.z ?? 1} onChange={(e) => onUp({ z: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })} className={cx(inputCls, "h-7 px-1.5 text-[12px]")} />
              </label>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** The list of free elements in one "Your own block" section, each with the settings for its kind. */
export function ElementsEditor({ blockId, props, onProps }: { blockId: string; props: Record<string, unknown>; onProps: (patch: Record<string, unknown>) => void }) {
  const items = (Array.isArray(props.items) ? props.items : []) as El[];
  const files = attachmentsOf(props);
  const isFree = props.variant === "free";
  const ch = Math.max(260, Math.min(1200, Number(props.canvasHeight) || 520));
  const set = (next: El[]) => onProps({ items: next });
  const up = (id: string, patch: Partial<El>) => set(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    set(next);
  };
  const upload = async (el: El, f: File) => {
    const a = await addFile(f).catch(() => `${f.name} could not be saved on this device.`);
    if (typeof a === "string") return a;
    onProps({ attachments: [...files, a], items: items.map((x) => (x.id === el.id ? { ...x, fileId: a.id } : x)) });
    return null;
  };
  const add = (kind: ElKind) => set([...items, newElement(kind)]);

  return (
    <div className="flex flex-col gap-3">
      {isFree ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas/50 px-3 py-2">
          <span className="text-[12.5px] font-medium text-ink">Canvas height (px)</span>
          <div className="flex items-center gap-2">
            <input type="range" min={260} max={1200} step={20} aria-label="Canvas height slider" value={ch} onChange={(e) => onProps({ canvasHeight: Number(e.target.value) })} className="w-28 accent-[var(--accent)]" />
            <input type="number" min={260} max={1200} step={20} aria-label="Canvas height (px)" value={ch} onChange={(e) => onProps({ canvasHeight: Math.max(260, Math.min(1200, Number(e.target.value) || 520)) })} className={cx(inputCls, "h-8 w-20 text-[12.5px]")} />
          </div>
        </div>
      ) : null}
      <span className="text-[13px] font-medium text-ink">{isFree ? "Layers & elements (drag on canvas to place)" : "Elements, top to bottom"}</span>
      {items.length === 0 ? <p className="rounded-xl border border-dashed border-line p-4 text-center text-[13px] text-muted">Nothing here yet. Drag an element from the bar next to the page, or pick one below.</p> : null}
      {items.map((el, i) => {
        const meta = kindMeta(el.kind);
        const base = `f-${blockId}-${el.id}`;
        return (
          <div key={el.id} id={`el-card-${el.id}`} className="flex flex-col gap-3 rounded-xl border border-line p-3">
            <div className="flex items-center gap-2">
              <span className="grid size-7 place-items-center rounded-md bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] text-ink">
                <meta.Icon size={15} />
              </span>
              <span className="flex-1 text-[13px] font-medium text-ink">
                {i + 1}. {meta.label}
              </span>
              <button type="button" aria-label={`Move ${meta.label} up`} disabled={i === 0} onClick={() => move(i, -1)} className={iconBtn}>
                <ArrowUp size={14} />
              </button>
              <button type="button" aria-label={`Move ${meta.label} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} className={iconBtn}>
                <ArrowDown size={14} />
              </button>
              <button type="button" aria-label={`Remove ${meta.label}`} onClick={() => set(items.filter((x) => x.id !== el.id))} className={cx(iconBtn, "hover:!bg-red-50 hover:!text-red-600 dark:hover:!bg-red-950/40")}>
                <Trash size={14} />
              </button>
            </div>

            {el.kind === "heading" ? (
              <>
                <TextInput id={`${base}-text`} label="Heading" marks value={el.text ?? ""} onChange={(v) => up(el.id, { text: v })} />
                <Segs label="Size" value={el.style ?? "medium"} options={[{ v: "small", label: "Small" }, { v: "medium", label: "Medium" }, { v: "large", label: "Large" }]} onChange={(v) => up(el.id, { style: v })} />
              </>
            ) : null}
            {el.kind === "text" ? <TextInput id={`${base}-text`} label="Text" area marks value={el.text ?? ""} onChange={(v) => up(el.id, { text: v })} /> : null}
            {el.kind === "button" ? (
              <>
                <TextInput id={`${base}-text`} label="Button text" value={el.text ?? ""} onChange={(v) => up(el.id, { text: v })} />
                <Segs label="Look" value={el.style ?? "solid"} options={[{ v: "solid", label: "Filled" }, { v: "outline", label: "Outline" }]} onChange={(v) => up(el.id, { style: v })} />
              </>
            ) : null}
            {el.kind === "icon" ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-medium text-ink">Icon</span>
                  <div role="radiogroup" aria-label="Icon" className="flex flex-wrap gap-1.5">
                    {iconNames.map((n) => {
                      const I = iconSet[n];
                      const on = (el.icon ?? "Star") === n;
                      return (
                        <button key={n} type="button" role="radio" aria-checked={on} aria-label={n} title={n} onClick={() => up(el.id, { icon: n })} className={cx("grid size-9 place-items-center rounded-lg border transition-colors", on ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)] text-accent" : "border-line text-muted hover:text-ink")}>
                          <I size={17} />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <TextInput id={`${base}-text`} label="Words beside the icon (optional)" marks value={el.text ?? ""} onChange={(v) => up(el.id, { text: v })} />
              </>
            ) : null}
            {el.kind === "divider" ? <Segs label="Kind" value={el.style ?? "line"} options={[{ v: "line", label: "Line" }, { v: "dots", label: "Dots" }, { v: "space", label: "Empty space" }]} onChange={(v) => up(el.id, { style: v })} /> : null}
            {el.kind === "image" ? (
              <>
                <FilePick el={el} files={files} accept="image/*" label="Your photo or GIF" onFile={(f) => upload(el, f)} />
                <TextInput id={`${base}-hint`} label="Or describe the photo you want" value={el.hint ?? ""} onChange={(v) => up(el.id, { hint: v })} />
              </>
            ) : null}
            {el.kind === "video" ? (
              <>
                <FilePick el={el} files={files} accept="video/*" label="Your video" onFile={(f) => upload(el, f)} />
                <TextInput id={`${base}-text`} label="Or paste a YouTube or Vimeo link" value={el.text ?? ""} onChange={(v) => up(el.id, { text: v })} />
              </>
            ) : null}
            {el.kind === "map" ? <TextInput id={`${base}-text`} label="Address to show on the map" value={el.text ?? ""} onChange={(v) => up(el.id, { text: v })} /> : null}
            <Segs
              label="Width"
              value={el.width ?? "auto"}
              options={[
                { v: "auto", label: "Auto" },
                { v: "half", label: "Half" },
                { v: "full", label: "Full" },
              ]}
              onChange={(v) => up(el.id, { width: v as El["width"] })}
            />
            <ElementStyle el={el} isFree={isFree} onUp={(patch) => up(el.id, patch)} />
            {(el.kind === "image" || el.kind === "video") && el.fileId ? (
              <button type="button" onClick={() => up(el.id, { fileId: undefined })} className="inline-flex items-center gap-1 self-start text-[12px] text-muted hover:text-ink">
                <X size={12} /> Stop using the uploaded file
              </button>
            ) : null}
          </div>
        );
      })}

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-medium text-muted">Add an element</span>
        <div className="grid grid-cols-4 gap-1.5">
          {elementKinds.map((k) => (
            <button key={k.kind} type="button" onClick={() => add(k.kind)} className={cx(inputCls, "flex h-auto flex-col items-center gap-1 px-1 py-2 text-[11.5px] font-medium hover:border-accent hover:text-accent active:scale-[0.97]")}>
              <k.Icon size={18} /> {k.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
