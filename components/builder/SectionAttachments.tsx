"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { ImageSquare, Paperclip, VideoCamera, X, WarningCircle } from "@phosphor-icons/react";
import { addFile, attachmentsOf, forgetUrl, limits, prettySize, removeFile, useAssetUrl, type Attachment } from "@/lib/assets";
import { cx } from "@/components/ui";
import { useBuilder } from "@/lib/store";

function Tile({ a, index, onRemove }: { a: Attachment; index: number; onRemove: () => void }) {
  const url = useAssetUrl(a.id);
  return (
    <li className="group relative overflow-hidden rounded-lg border border-line bg-canvas">
      <div className="aspect-[4/3] w-full bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)]">
        {url && a.kind === "image" ? <img src={url} alt={a.name} className="h-full w-full object-cover" /> : null}
        {url && a.kind === "video" ? <video src={url} muted playsInline preload="metadata" className="h-full w-full object-cover" /> : null}
      </div>
      <div className="flex items-center gap-1.5 px-2 py-1.5 text-[11px] text-muted">
        {a.kind === "video" ? <VideoCamera size={12} className="shrink-0" /> : <ImageSquare size={12} className="shrink-0" />}
        <span className="truncate" title={a.name}>
          {a.kind === "image" ? `Photo ${index + 1}` : "Video"}: {a.name}
        </span>
      </div>
      <button
        type="button"
        aria-label={`Remove ${a.name}`}
        onClick={onRemove}
        className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-md bg-black/55 text-white hover:bg-black/75"
      >
        <X size={13} />
      </button>
    </li>
  );
}

/** Comments and photo/video uploads for one section: what the client wants, in their own words and pictures. */
export function SectionAttachments({
  id,
  props,
  onProps,
  usesPhotos,
}: {
  id: string;
  props: Record<string, unknown>;
  onProps: (patch: Record<string, unknown>) => void;
  usesPhotos: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const files = attachmentsOf(props);
  const images = files.filter((f) => f.kind === "image");

  const pick = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    const errs: string[] = [];
    const added: Attachment[] = [];
    for (const f of Array.from(list)) {
      if (files.length + added.length >= limits.perSection) {
        errs.push(`Up to ${limits.perSection} files per section.`);
        break;
      }
      const r = await addFile(f).catch(() => `${f.name} could not be saved on this device.`);
      if (typeof r === "string") errs.push(r);
      else added.push(r);
    }
    if (added.length) onProps({ attachments: [...files, ...added] });
    setErrors(errs);
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  const remove = (a: Attachment) => {
    onProps({ attachments: files.filter((f) => f.id !== a.id) });
    // Keep the file while a saved version still uses it, so going back shows the photo.
    const inHistory = JSON.stringify(useBuilder.getState().versions).includes(`"${a.id}"`);
    if (!inHistory) {
      forgetUrl(a.id);
      removeFile(a.id);
    }
  };

  return (
    <div id={`attachments-${id}`} className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-3">
      <div>
        <div className="text-[13px] font-semibold text-ink">Comments and files for the designer</div>
        <p className="mt-0.5 text-[12px] leading-relaxed text-muted">
          Tell the designer anything about this section, and add your own photos, animated GIFs or a video.
          {usesPhotos ? " Your photos replace the sample photos in the preview, in the order you add them." : ""}
        </p>
      </div>

      <label htmlFor={`notes-${id}`} className="sr-only">
        Comments for the designer
      </label>
      <textarea
        id={`notes-${id}`}
        value={String(props.notes ?? "")}
        onChange={(e) => onProps({ notes: e.target.value })}
        rows={3}
        placeholder="For example: use our shop front photo here, make the button bigger, the video is for the background."
        className="w-full resize-y rounded-lg border border-line bg-panel px-3 py-2 text-sm leading-relaxed text-ink outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-[color-mix(in_srgb,var(--accent)_14%,transparent)]"
      />

      {files.length ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {files.map((a) => (
            <Tile key={a.id} a={a} index={images.indexOf(a)} onRemove={() => remove(a)} />
          ))}
        </ul>
      ) : null}

      <input ref={input} type="file" multiple accept="image/*,video/*" className="hidden" onChange={(e) => pick(e.target.files)} />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className={cx(
            "inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-[color-mix(in_srgb,var(--app-text)_25%,transparent)] px-3 text-[13px] font-medium text-ink transition-colors hover:border-accent hover:text-accent active:scale-[0.98]",
            busy && "opacity-60",
          )}
        >
          <Paperclip size={15} /> {busy ? "Adding…" : "Add photos or video"}
        </button>
        <span className="text-[11.5px] text-muted">
          Photos and animated GIFs up to {prettySize(limits.image)}, videos up to {prettySize(limits.video)}
        </span>
      </div>

      {images.length && !usesPhotos ? (
        <p className="text-[12px] leading-relaxed text-muted">
          This layout has no photo, so your photos are not shown in the preview. Pick a layout with a picture above, or say in your comment where they should go.
        </p>
      ) : null}

      {errors.length ? (
        <ul role="alert" className="flex flex-col gap-1">
          {errors.map((e, i) => (
            <li key={i} className="flex items-start gap-1.5 text-[12px] text-red-700 dark:text-red-400">
              <WarningCircle size={14} className="mt-px shrink-0" /> {e}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
