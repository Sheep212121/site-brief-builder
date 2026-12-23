"use client";

import { useMemo, useRef, useState } from "react";
import { toBlob } from "html-to-image";
import { ArrowLeft, ArrowRight, Copy, Check, DownloadSimple, EnvelopeSimple, Monitor, DeviceMobile, ImageSquare, SpinnerGap, PencilSimple, Code } from "@phosphor-icons/react";
import { PageFrame } from "./PageFrame";
import { useBuilder, useVersion, type SitePage } from "@/lib/store";
import { buildPrompt, buildSpec, type PromptTarget } from "@/lib/prompt";
import { buildElementorCss, buildElementorReadme, buildElementorTemplate } from "@/lib/elementor";
import { resolvePalette } from "@/lib/brief";
import { findLeftovers } from "@/lib/placeholders";
import { attachmentsOf, getBlob, prettySize, zipPath } from "@/lib/assets";
import { Btn, cx } from "@/components/ui";

const DESIGNER_EMAIL = process.env.NEXT_PUBLIC_DESIGNER_EMAIL ?? "";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "page";

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function ReviewStep({ onBack, onEdit }: { onBack: () => void; onEdit: () => void }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const { version, approvedVersion, changed } = useVersion();
  const submittedAt = useBuilder((s) => s.submittedAt);
  const markSubmitted = useBuilder((s) => s.markSubmitted);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [promptTarget, setPromptTarget] = useState<PromptTarget>("general");
  const [approved, setApproved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState({ downloaded: false, emailed: false });
  const [showAll, setShowAll] = useState(false);
  const leftovers = useMemo(() => findLeftovers(pages), [pages]);
  const frames = useRef<Record<string, HTMLDivElement | null>>({});
  const prompt = useMemo(() => buildPrompt(brief, pages, promptTarget), [brief, pages, promptTarget]);
  const width = device === "desktop" ? 1280 : 390;
  const bg = resolvePalette(brief).bg;
  const name = slug(brief.siteName || "website");

  // The pack holds both sizes, so the other size is drawn off screen while the pack is made.
  const [packing, setPacking] = useState(false);
  const packFrames = useRef<Record<string, HTMLDivElement | null>>({});

  const capture = async (page: SitePage, dev: "desktop" | "mobile" = device) => {
    const el = dev === device ? frames.current[page.id] : packFrames.current[`${page.id}-${dev}`];
    if (!el) throw new Error("Preview not ready");
    // Scroll animations leave sections that are off screen invisible; pictures show every section finished.
    el.setAttribute("data-still", "");
    await new Promise(requestAnimationFrame);
    const blob = await toBlob(el, { pixelRatio: dev === "mobile" ? 2 : 1, backgroundColor: bg, cacheBust: false }).finally(() => el.removeAttribute("data-still"));
    if (!blob) throw new Error("Could not create image");
    return blob;
  };

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
    } catch (e) {
      console.error(e);
      setError("Something went wrong creating the image. Check your connection and try again.");
    } finally {
      setBusy(null);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadPack = () =>
    run("pack", async () => {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      zip.file("prompt.md", buildPrompt(brief, pages, "general"));
      zip.file("brief.json", JSON.stringify({ ...buildSpec(brief, pages, version), approved, device }, null, 2));
      zip.file("elementor/prompt-elementor.md", buildPrompt(brief, pages, "elementor"));
      zip.file("elementor/bb-tokens.css", buildElementorCss(brief));
      zip.file(
        "elementor/README-import.txt",
        buildElementorReadme(
          brief,
          pages.map((p) => p.name),
        ),
      );
      for (const [i, p] of pages.entries()) {
        const elJson = JSON.stringify(buildElementorTemplate(brief, p), null, 2);
        zip.file(`elementor/${String(i + 1).padStart(2, "0")}-${slug(p.name)}.json`, elJson);
      }
      for (const f of brief.logo ? [...files, brief.logo] : files) {
        const blob = await getBlob(f.id);
        if (blob) zip.file(zipPath(f), blob);
      }
      const other = device === "desktop" ? "mobile" : "desktop";
      setPacking(true);
      try {
        await new Promise((r) => setTimeout(r, 400));
        for (const [i, p] of pages.entries()) {
          const n = `design/${String(i + 1).padStart(2, "0")}-${slug(p.name)}`;
          zip.file(`${n}-${device === "mobile" ? "phone" : "desktop"}.png`, await capture(p));
          zip.file(`${n}-${other === "mobile" ? "phone" : "desktop"}.png`, await capture(p, other));
        }
      } finally {
        setPacking(false);
      }
      save(await zip.generateAsync({ type: "blob" }), zipName);
      useBuilder.getState().saveVersion(`Downloaded as pack v${version}`, version);
      if (approved) markSubmitted(version);
      setSent((x) => ({ ...x, downloaded: true }));
    });

  const zipName = `${name}-brief-v${version}.zip`;
  const files = pages.flatMap((p) => ((p.data.content ?? []) as { props: Record<string, unknown> }[]).flatMap((c) => attachmentsOf(c.props)));
  const filesSize = files.reduce((n, f) => n + (f.size || 0), 0);
  // Most email services refuse attachments over about 25 MB.
  const tooBigForEmail = filesSize > 20 * 1024 * 1024;

  const jumpTo = (pageId: string, sectionId: string) => {
    const s = useBuilder.getState();
    s.setActivePage(pageId);
    s.setEditorMode("simple");
    s.setFocus({ pageId, sectionId });
    onEdit();
  };

  const mailto = () => {
    const subject = `Website brief: ${brief.siteName || "new site"} (v${version})`;
    const body = [
      `BEFORE SENDING: attach ${zipName} from your Downloads folder.`,
      "",
      "Hi,",
      "",
      `Here is my website brief for ${brief.siteName || "my site"}. The prompt, design images and spec are in the attached zip.`,
      "",
      approved ? `I have approved this layout (version ${version}).` : "This is a draft, not yet approved.",
      "",
      brief.contactName || "",
    ].join("\n");
    window.location.href = `mailto:${DESIGNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent((x) => ({ ...x, emailed: true }));
  };

  return (
    <div className="mx-auto grid w-full max-w-[1760px] grid-cols-1 gap-8 px-5 py-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Review your website</h1>
            <p className="mt-1 text-sm text-muted">
              {pages.length} {pages.length === 1 ? "page" : "pages"}. This picture and the prompt on the right come from the same choices, so they always match.
            </p>
          </div>
          <div role="radiogroup" aria-label="Preview size" className="flex rounded-full border border-line bg-panel p-1">
            {(
              [
                ["desktop", Monitor, "Desktop"],
                ["mobile", DeviceMobile, "Mobile"],
              ] as const
            ).map(([d, Icon, label]) => (
              <button
                key={d}
                role="radio"
                aria-checked={device === d}
                onClick={() => setDevice(d)}
                className={cx("flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150", device === d ? "bg-primary text-primary-ink" : "text-muted hover:text-ink")}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-10">
          {pages.map((p, i) => (
            <article key={p.id} className="animate-[rise_400ms_var(--ease-out)_both]" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">{p.name}</h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Btn
                    variant="quiet"
                    size="sm"
                    onClick={() => {
                      const json = JSON.stringify(buildElementorTemplate(brief, p), null, 2);
                      save(new Blob([json], { type: "application/json" }), `${name}-${slug(p.name)}-elementor.json`);
                    }}
                  >
                    <Code size={15} /> Elementor JSON
                  </Btn>
                  <Btn variant="quiet" size="sm" disabled={!!busy} onClick={() => run(`png-${p.id}`, async () => save(await capture(p), `${name}-${slug(p.name)}-${device}.png`))}>
                    {busy === `png-${p.id}` ? <SpinnerGap size={15} className="animate-spin" /> : <ImageSquare size={15} />} Save image
                  </Btn>
                </div>
              </div>
              <div className={cx("overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_24px_60px_-40px_rgba(24,24,27,0.45)]", device === "mobile" && "mx-auto max-w-[390px]")}>
                <div className="flex h-8 items-center gap-1.5 border-b border-line px-3">
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                  <span className="ml-3 truncate text-[11px] text-muted">
                    {slug(brief.siteName || "yoursite")}.com/{p.name === "Home" ? "" : slug(p.name)}
                  </span>
                </div>
                <PageFrame page={p} width={width} frameRef={(el) => (frames.current[p.id] = el)} animated />
              </div>
            </article>
          ))}
        </div>
      </div>

      <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-1">
        <div className="flex flex-col gap-4 pb-2">
          {leftovers.length ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-800/70 dark:bg-amber-950/25">
              <h2 className="text-sm font-semibold text-ink">Still to fill in</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                {leftovers.length} {leftovers.length === 1 ? "section still has" : "sections still have"} sample text. You can send it as it is, but the designer will have to ask you for these words.
              </p>
              <ul className="mt-3 flex flex-col">
                {(showAll ? leftovers : leftovers.slice(0, 4)).map((l) => (
                  <li key={l.sectionId}>
                    <button
                      type="button"
                      onClick={() => jumpTo(l.pageId, l.sectionId)}
                      className="group flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[color-mix(in_srgb,var(--app-text)_5%,transparent)]"
                    >
                      <PencilSimple size={14} className="mt-0.5 shrink-0 text-muted" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium text-ink">
                          {l.pageName} <span className="text-muted">›</span> {l.sectionLabel}
                        </span>
                        <span className="block truncate text-[12px] text-muted">{l.fields.join(", ")}</span>
                      </span>
                      <ArrowRight size={14} className="mt-0.5 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </button>
                  </li>
                ))}
              </ul>
              {leftovers.length > 4 ? (
                <button type="button" onClick={() => setShowAll(!showAll)} className="mt-1 px-2 text-[13px] font-medium text-ink underline underline-offset-2">
                  {showAll ? "Show fewer" : `Show all ${leftovers.length}`}
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-sm font-semibold text-ink">Send it to your designer</h2>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3">
              <input type="checkbox" checked={approved} onChange={(e) => setApproved(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--accent)]" />
              <span>
                <span className="block text-sm font-medium">This is the website I want</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">Optional. Tick it if you are happy, so the designer builds exactly this. This is version {version}; changes after sending become version {version + 1}.</span>
              </span>
            </label>

            <ol className="mt-4 flex flex-col gap-3">
              {(
                [
                  {
                    done: sent.downloaded,
                    title: "Download the pack",
                    text: files.length
                      ? `A zip with the prompt, the brief, a picture of every page and your ${files.length} ${files.length === 1 ? "file" : "files"} (${prettySize(filesSize)}).`
                      : "A zip with the prompt, the brief and a picture of every page.",
                    action: (
                      <Btn size="sm" onClick={downloadPack} disabled={!!busy}>
                        {busy === "pack" ? <SpinnerGap size={15} className="animate-spin" /> : <DownloadSimple size={15} weight="bold" />}
                        {busy === "pack" ? "Preparing images..." : sent.downloaded ? "Download again" : "Download"}
                      </Btn>
                    ),
                  },
                  {
                    done: sent.emailed,
                    title: "Open an email to the designer",
                    text: "Your email app opens with the message written for you.",
                    action: (
                      <Btn size="sm" variant={sent.downloaded ? "primary" : "ghost"} onClick={mailto}>
                        <EnvelopeSimple size={15} /> Write email
                      </Btn>
                    ),
                  },
                  {
                    done: false,
                    title: "Attach the zip, then send",
                    text: (
                      <>
                        Attach <span className="font-mono text-[11.5px] text-ink">{zipName}</span> from your Downloads folder. Emails without it cannot be used.
                        {tooBigForEmail ? (
                          <span className="mt-1 block text-amber-800 dark:text-amber-300">
                            Your videos make the zip about {prettySize(filesSize)}, too big for most email. Upload the zip to Google Drive or WeTransfer and paste the link in the email instead.
                          </span>
                        ) : null}
                      </>
                    ),
                    action: null,
                  },
                ] as const
              ).map((st, i) => (
                <li key={i} className="flex gap-3">
                  <span
                    className={cx(
                      "grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold transition-colors duration-200",
                      st.done ? "bg-accent text-accent-ink" : "border border-line text-muted",
                    )}
                  >
                    {st.done ? <Check size={12} weight="bold" /> : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-ink">{st.title}</div>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{st.text}</p>
                    {st.action ? <div className="mt-2">{st.action}</div> : null}
                  </div>
                </li>
              ))}
            </ol>

            {error ? (
              <p role="alert" className="mt-3 text-[13px] text-red-600 dark:text-red-400">
                {error}
              </p>
            ) : null}
            {submittedAt && approvedVersion != null ? (
              <p className="mt-4 border-t border-line pt-3 text-[12px] text-muted">
                Version {approvedVersion} approved {new Date(submittedAt).toLocaleString()}.{changed ? ` You have changed things since, so this pack is version ${version}.` : ""}
              </p>
            ) : null}
          </div>

          <div className="flex h-[380px] shrink-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
            <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line px-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">AI prompt</span>
                <div role="radiogroup" aria-label="Prompt format" className="inline-flex rounded-md bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] p-0.5">
                  {(
                    [
                      ["general", "General"],
                      ["elementor", "Elementor"],
                    ] as const
                  ).map(([t, label]) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={promptTarget === t}
                      onClick={() => setPromptTarget(t)}
                      className={cx("h-6 rounded px-2 text-[11.5px] transition-colors", promptTarget === t ? "bg-panel font-medium text-ink shadow-xs ring-1 ring-line" : "text-muted hover:text-ink")}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <span className="flex items-center gap-2">
                <span className="text-[12px] text-muted">{prompt.split(/\s+/).length.toLocaleString()} words</span>
                <Btn variant="quiet" size="sm" className="!h-7 !px-2.5" onClick={copy}>
                  {copied ? <Check size={14} weight="bold" className="text-accent" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </Btn>
              </span>
            </div>
            <pre className="flex-1 overflow-auto whitespace-pre-wrap p-4 font-mono text-[12px] leading-relaxed text-ink">{prompt}</pre>
          </div>

          <Btn variant="quiet" size="sm" onClick={onBack} className="self-start">
            <ArrowLeft size={15} /> Back to layout
          </Btn>
        </div>
      {packing ? (
        <div aria-hidden className="pointer-events-none fixed left-[-20000px] top-0">
          {pages.map((p) => {
            const dev = device === "desktop" ? "mobile" : "desktop";
            const w = dev === "desktop" ? 1280 : 390;
            return (
              <div key={p.id} style={{ width: w }}>
                <PageFrame page={p} width={w} frameRef={(el) => (packFrames.current[`${p.id}-${dev}`] = el)} />
              </div>
            );
          })}
        </div>
      ) : null}
      </aside>
    </div>
  );
}
