"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Desktop, DeviceMobile } from "@phosphor-icons/react";
import type { Data } from "@puckeditor/core";
import type { Brief } from "@/lib/brief";
import {
  applyDesign,
  briefIn,
  designsFor,
  pagesIn,
  previewBrief,
  previewPage,
  type Design,
} from "@/lib/designs";
import { rm } from "@/lib/pricing";
import { useBuilder, type SitePage } from "@/lib/store";
import { cx } from "@/components/ui";
import { RadioMark } from "./form";
import {
  applyPreset,
  contentSections,
  presetOf,
  presetPrice,
  type PresetId,
} from "./AnimationShowcase";
import { PageFrame } from "./PageFrame";
import { SectionPicker } from "./SectionPicker";
import { StepTitle } from "./StartStep";

const onCls =
  "border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))]";
const offCls = "border-line bg-panel hover:border-ink/30";

const MOTION: { id: PresetId; label: string; text: string }[] = [
  { id: "still", label: "None", text: "Nothing moves. The fastest to load." },
  {
    id: "gentle",
    label: "Gentle",
    text: "Sections fade in as visitors scroll.",
  },
  {
    id: "standout",
    label: "Standout",
    text: "A video behind the main banner and one special effect.",
  },
];

/** The top of the client's own Home page in a design. */
function DesignCard({
  design,
  on,
  tag,
  brief,
  home,
  onPick,
}: {
  design: Pick<Design, "label" | "text">;
  on: boolean;
  tag?: string;
  brief: Brief;
  home: SitePage;
  onPick?: () => void;
}) {
  const top: SitePage = {
    ...home,
    data: {
      ...home.data,
      // A still picture: scroll animations start hidden and nothing scrolls in here.
      content: (home.data.content ?? []).slice(0, 3).map((b) => ({
        ...b,
        props: { ...b.props, motion: "none", look: undefined },
      })),
    } as Data,
  };
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onPick}
      className={cx(
        "overflow-hidden rounded-lg border text-left transition-colors max-lg:w-[62vw] max-lg:max-w-[260px] max-lg:shrink-0 max-lg:snap-start",
        on ? onCls : offCls,
      )}
    >
      <span
        aria-hidden
        inert
        className="pointer-events-none block h-[132px] overflow-hidden border-b border-line bg-white"
      >
        <PageFrame
          page={top}
          width={1280}
          brief={{ ...brief, motion: "none", fxSections: {} }}
        />
      </span>
      <span className="flex items-start gap-2 px-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold text-ink">
            {design.label}
            {tag ? (
              <span className="ml-1.5 text-[12px] font-normal text-muted">
                {tag}
              </span>
            ) : null}
          </span>
          <span className="block text-[12.5px] leading-snug text-muted">
            {design.text}
          </span>
        </span>
        {on ? (
          <Check
            size={16}
            weight="bold"
            className="mt-0.5 shrink-0 text-accent"
          />
        ) : null}
      </span>
    </button>
  );
}

const TABS = [
  { id: "site", label: "Whole site" },
  { id: "each", label: "Each section" },
] as const;

/**
 * Step 3, on the client's own pages: one of three designs for the whole site, then, if they like, section by section
 * which design and animation they prefer. A tap on a section in the preview goes straight to it.
 */
export function LookStep() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("site");
  const [pageId, setPageId] = useState(pages[0]?.id);
  /** The section being chosen. */
  const [sid, setSid] = useState("");
  /** Grows to play the preview again from the start. */
  const [plays, setPlays] = useState(0);
  /** Where the preview should scroll to. A new object each time, so the same section works twice. */
  const [goal, setGoal] = useState<{ sid: string; wait: number } | null>(null);
  // On a phone the client sees the phone version of the site.
  const [phone, setPhone] = useState(() => window.innerWidth < 768);
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!goal) return;
    // A preview that starts again needs a moment to find its size.
    const t = window.setTimeout(() => {
      const box = preview.current;
      const el = box?.querySelector(
        `[data-sid="${CSS.escape(goal.sid)}"]`,
      )?.firstElementChild;
      if (!box || !el) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
      box.scrollTo({
        top:
          box.scrollTop +
          el.getBoundingClientRect().top -
          box.getBoundingClientRect().top,
        behavior: goal.wait > 100 || calm.matches ? "auto" : "smooth",
      });
    }, goal.wait);
    return () => window.clearTimeout(t);
  }, [goal]);
  const page = pages.find((p) => p.id === pageId) ?? pages[0];
  if (!page) return null;

  const designs = designsFor(brief.businessType);
  const look = brief.chose?.look;
  const listed = designs.some((d) => d.id === look);
  const motion = presetOf(pages, brief);
  const sections = contentSections(pages);
  const active = sections.find((s) => s.sid === sid) ?? sections[0];

  const openSection = (id: string, scroll = true) => {
    const s = sections.find((x) => x.sid === id);
    if (!s) return;
    setSid(id);
    setTab("each");
    if (s.pid !== page.id) setPageId(s.pid);
    if (scroll) setGoal({ sid: id, wait: s.pid === page.id ? 60 : 250 });
  };

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <StepTitle
        n={3}
        of={4}
        title="Choose your look"
        text="Pick a design for your pages. If you want to change one section, tap it in the preview. The words and photos are examples; our designer replaces them with yours."
      />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div
            role="group"
            aria-label="What to choose"
            className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-panel p-1 max-lg:order-1"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tab === t.id}
                onClick={() =>
                  t.id === "each" && active
                    ? openSection(active.sid)
                    : setTab("site")
                }
                className={cx(
                  "h-10 rounded-md text-[14px] font-medium",
                  tab === t.id
                    ? "bg-accent text-white"
                    : "text-muted hover:text-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "each" && active ? (
            <div className="min-w-0 max-lg:order-4">
              <SectionPicker
                sid={active.sid}
                onSection={openSection}
                onReplay={(id) => {
                  setPlays((n) => n + 1);
                  setGoal({ sid: id, wait: 250 });
                }}
              />
            </div>
          ) : (
            <>
          <section className="min-w-0 max-lg:order-2">
            <h2 className="text-[14px] font-semibold text-ink">Design</h2>
            <div
              role="radiogroup"
              aria-label="Design"
              className="mt-2 flex gap-3 max-lg:-mx-5 max-lg:snap-x max-lg:scroll-px-5 max-lg:overflow-x-auto max-lg:px-5 max-lg:pb-2 lg:flex-col"
            >
              {!listed ? (
                <DesignCard
                  design={{
                    label: "Your current look",
                    text: "As your site is now.",
                  }}
                  on
                  brief={previewBrief(brief)}
                  home={previewPage(pages[0], brief)}
                />
              ) : null}
              {designs.map((d, i) => {
                const styled = briefIn(d, brief);
                return (
                  <DesignCard
                    key={d.id}
                    design={d}
                    on={look === d.id}
                    tag={i === 0 ? "Our suggestion" : undefined}
                    brief={previewBrief(styled)}
                    home={previewPage(
                      pagesIn(d.id, pages.slice(0, 1), styled)[0],
                      brief,
                    )}
                    onPick={() => applyDesign(d, true)}
                  />
                );
              })}
            </div>
            <p className="mt-2 text-[12.5px] text-muted">
              Each design comes with its own colours. Have brand colours? Send
              them with your logo and we use those.
            </p>
          </section>

          <section className="max-lg:order-4">
            <h2 className="text-[14px] font-semibold text-ink">Animation</h2>
            <div
              role="radiogroup"
              aria-label="Animation"
              className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line bg-panel"
            >
              {MOTION.map((m) => {
                const on = motion === m.id;
                const cost = presetPrice(m.id, pages, brief);
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => applyPreset(m.id)}
                    className="flex w-full items-start gap-3 px-3.5 py-3 text-left transition-colors hover:bg-canvas"
                  >
                    <RadioMark on={on} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-ink">
                          {m.label}
                        </span>
                        <span className="text-[13px] tabular-nums text-ink">
                          {cost ? `+${rm(cost)}` : "Free"}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
                        {m.text}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {!motion ? (
              <p className="mt-2 text-[12.5px] text-muted">
                Your sections have their own animations. Picking one of these
                replaces them.
              </p>
            ) : null}
          </section>
            </>
          )}
        </div>

        <section aria-label="Preview" className="min-w-0 max-lg:order-3">
          <div className="lg:sticky lg:top-20">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 gap-1 overflow-x-auto">
                {pages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={p.id === page.id}
                    onClick={() => {
                      const first = sections.find((x) => x.pid === p.id);
                      if (tab === "each" && first) openSection(first.sid);
                      else setPageId(p.id);
                    }}
                    className={cx(
                      "h-9 shrink-0 rounded-lg px-3 text-[13px]",
                      p.id === page.id
                        ? "bg-panel font-medium text-ink ring-1 ring-inset ring-line"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <div className="hidden shrink-0 gap-1 md:flex">
                {[
                  { v: false, label: "Computer", Icon: Desktop },
                  { v: true, label: "Phone", Icon: DeviceMobile },
                ].map(({ v, label, Icon }) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={phone === v}
                    aria-label={`Show on a ${label.toLowerCase()}`}
                    title={label}
                    onClick={() => setPhone(v)}
                    className={cx(
                      "grid size-9 place-items-center rounded-lg",
                      phone === v
                        ? "bg-panel text-ink ring-1 ring-inset ring-line"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    <Icon size={17} />
                  </button>
                ))}
              </div>
            </div>
            <div
              ref={preview}
              tabIndex={0}
              role="region"
              aria-label={`Preview of ${page.name}`}
              onClickCapture={(e) => {
                const el = e.target as HTMLElement;
                // The preview is for choosing: its links and buttons go nowhere.
                if (el.closest("a, button[type=submit]")) e.preventDefault();
                const hit = el.closest<HTMLElement>("[data-sid]")?.dataset.sid;
                if (hit) openSection(hit, false);
              }}
              className={cx(
                "preview-scroll h-[56dvh] overflow-y-auto rounded-lg border border-line bg-white lg:h-[calc(100dvh-220px)]",
                tab === "each" && "max-lg:h-[42dvh]",
                phone && "mx-auto max-w-[390px]",
              )}
            >
              {tab === "each" && active ? (
                <style>{`[data-sid="${active.sid}"] > * { outline: 5px solid #1450b4; outline-offset: -5px; }`}</style>
              ) : null}
              <PageFrame
                // A new design or animation starts again from the top, so the client sees it play.
                key={`${page.id}-${look}-${motion}-${phone}-${plays}`}
                page={previewPage(page, brief)}
                brief={previewBrief(brief)}
                width={phone ? 390 : 1280}
                animated
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
