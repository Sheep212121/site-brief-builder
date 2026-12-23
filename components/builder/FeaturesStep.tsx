"use client";

import { Check } from "@phosphor-icons/react";
import {
  addonIncludes,
  addonPrice,
  addons,
  quote,
  quotedItems,
  rm,
  type Addon,
} from "@/lib/pricing";
import { useBuilder } from "@/lib/store";
import { cx } from "@/components/ui";
import { FeaturePreview } from "./FeaturePreviews";
import { ByDevice, StepTitle } from "./StartStep";

const brandBtn = {
  background: "var(--studio-brand)",
  color: "var(--studio-brand-ink)",
};
const groups: Addon["group"][] = [
  "Contact",
  "Content",
  "Selling",
  "Site",
  "Tracking & integrations",
];

/** Every add-on the designer can build on the real site, by group. */
export function FeatureList() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const picked = new Set(brief.addons ?? []);
  // A Form element on the page needs the enquiry form feature to really send anything.
  const hasForm = pages.some((pg) =>
    ((pg.data.content ?? []) as { props?: { items?: unknown } }[]).some(
      (b) =>
        Array.isArray(b.props?.items) &&
        (b.props.items as { kind?: string }[]).some((e) => e.kind === "form"),
    ),
  );

  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else {
      next.add(id);
      // The shop already has a catalogue: keep one of the two, so nobody pays twice.
      for (const [big, small] of Object.entries(addonIncludes)) {
        if (id === big) next.delete(small);
        if (id === small) next.delete(big);
      }
    }
    setBrief({ addons: addons.filter((a) => next.has(a.id)).map((a) => a.id) });
  };

  return (
    <>
      {hasForm && !picked.has("form") ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-700/40 bg-amber-50 px-4 py-3 text-[13px] text-ink">
          <span>
            You put a form on your page. Tick &ldquo;Basic enquiry form&rdquo;
            so it really sends the answers to your email.
          </span>
          <button
            type="button"
            onClick={() => toggle("form")}
            className="shrink-0 font-semibold text-ink underline underline-offset-2"
          >
            Add it
          </button>
        </div>
      ) : null}

      {groups.map((g) => (
        <section key={g} className="mt-7">
          <h2 className="text-[14px] font-semibold text-ink">{g}</h2>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {addons
              .filter((a) => a.group === g)
              .map((a, i) => {
                // The first row opens its window below, so the page header does not cover it.
                const below = g === groups[0] && i < 2;
                const on = picked.has(a.id);
                return (
                  <div key={a.id} className="group relative">
                    {/* Small window showing the feature on a site, above the card while pointed at or focused */}
                    <div
                      aria-hidden
                      className={cx(
                        "pointer-events-none absolute left-0 z-30 hidden w-[360px] max-w-full group-hover:block group-focus-within:block",
                        below ? "top-full mt-2" : "bottom-full mb-2",
                      )}
                    >
                      <FeaturePreview id={a.id} />
                    </div>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => toggle(a.id)}
                      className={cx(
                        "flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors",
                        on
                          ? "border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))]"
                          : "border-line bg-panel hover:border-ink/30",
                      )}
                    >
                      <span
                        className={cx(
                          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border",
                          on
                            ? "border-transparent"
                            : "border-[color-mix(in_srgb,var(--app-text)_35%,transparent)] bg-panel",
                        )}
                        style={on ? brandBtn : undefined}
                      >
                        {on ? <Check size={12} weight="bold" /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium text-ink">
                          {a.label}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
                          {a.text}
                        </span>
                        {addonIncludes[a.id] ? (
                          <span className="mt-1 block text-[12px] font-medium text-ink">
                            Includes the{" "}
                            {addons
                              .find((x) => x.id === addonIncludes[a.id])
                              ?.label.toLowerCase()}
                            , so you don&apos;t need both.
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={cx(
                          "shrink-0 tabular-nums",
                          a.price == null
                            ? "text-[12px] text-muted"
                            : "text-[13px] font-semibold text-ink",
                        )}
                      >
                        {addonPrice(a)}
                      </span>
                    </button>
                  </div>
                );
              })}
          </div>
        </section>
      ))}

      <p className="mt-6 text-[12.5px] text-muted">
        Need something not listed? Write it in the notes when you send and it
        will be quoted separately.
      </p>
    </>
  );
}

/** The older full-page Features step. Not in the client flow now: the list sits folded on "Your pages". */
export function FeaturesStep() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const picked = new Set(brief.addons ?? []);
  const q = quote(brief, pages);
  const quoted = quotedItems(brief, q);

  return (
    <div className="mx-auto w-full max-w-[1760px] px-5 pb-28 pt-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <StepTitle
          n={2}
          title="Features you need"
          text={
            <>
              Optional.{" "}
              <ByDevice
                mouse="Point at a feature to see how it looks on a website."
                touch="Tap a feature to add it."
              />{" "}
              Items marked Quoted separately are not standard and get their own
              quote.
            </>
          }
        />
        <div className="text-right">
          <div className="text-[12px] text-muted">Features total</div>
          <div className="text-[24px] font-semibold tabular-nums text-ink">
            {rm(q.addonsTotal)}
          </div>
          {quoted.length ? (
            <div className="text-[12px] text-muted">
              + {quoted.length} quoted separately
            </div>
          ) : null}
          {picked.size ? (
            <button
              type="button"
              onClick={() => setBrief({ addons: [] })}
              className="mt-0.5 text-[12.5px] font-medium text-muted underline-offset-2 hover:text-red-600 hover:underline"
            >
              Remove all
            </button>
          ) : null}
        </div>
      </div>
      <FeatureList />
    </div>
  );
}
