"use client";

import { Check } from "@phosphor-icons/react";
import { businessTypes, goals } from "@/lib/brief";
import {
  applyDesign,
  designsFor,
  ownText,
  pagesUntouched,
  suggestedFields,
  suggestedGoal,
} from "@/lib/designs";
import { addonPrice, addons } from "@/lib/pricing";
import { useBuilder } from "@/lib/store";
import { cx } from "@/components/ui";
import { inputCls } from "./form";
import { OpenBrief } from "./OpenBrief";
import { StepTitle } from "./StartStep";
import { WebsitesYouLike } from "./StyleBriefStep";

/** Goals that need something built behind them. Offered, never added by itself. */
const goalNeeds: Record<string, string> = {
  bookings: "booking",
  sales: "shop",
};

const cardCls = (on: boolean) =>
  cx(
    "flex w-full items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-colors",
    on
      ? "border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))]"
      : "border-line bg-panel hover:border-ink/30",
  );

/** Our suggested pages, goal and design follow the kind of business until the client changes them. */
function pickBusiness(value: string) {
  const { brief, pages, setBrief } = useBuilder.getState();
  const fresh = pagesUntouched(brief);
  setBrief({
    businessType: value,
    ...(fresh ? suggestedFields(value) : {}),
    ...(brief.chose?.goal ? {} : { goal: suggestedGoal(value) }),
    chose: { ...brief.chose, business: true },
  });
  if (pages.length && brief.chose?.look && !brief.chose.lookByClient)
    applyDesign(designsFor(value)[0], false);
}

/** Step 1: who the client is and what the site is for. The next steps start from these answers. */
export function BusinessStep() {
  const brief = useBuilder((s) => s.brief);
  const setBrief = useBuilder((s) => s.setBrief);
  const chosen = !!brief.chose?.business;
  const need = addons.find((a) => a.id === goalNeeds[brief.goal]);
  const hasNeed = !!need && (brief.addons ?? []).includes(need.id);

  return (
    <div className="mx-auto w-full max-w-[880px] px-5 pb-28 pt-8 md:px-8">
      <StepTitle
        n={1}
        of={4}
        title="Tell us about your business"
        text="Three short questions. We use the answers to suggest your pages and designs."
      />

      <label className="mt-7 block max-w-md">
        <span className="text-[14px] font-semibold text-ink">
          Business name
        </span>
        <input
          value={ownText(brief.siteName)}
          onChange={(e) => setBrief({ siteName: e.target.value })}
          placeholder="e.g. Rahman Trading"
          autoComplete="organization"
          className={cx(inputCls, "mt-2 h-11")}
        />
      </label>

      <section className="mt-7">
        <h2 id="business-type" className="text-[14px] font-semibold text-ink">
          What kind of business is it?
        </h2>
        <div
          role="radiogroup"
          aria-labelledby="business-type"
          className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-3"
        >
          {businessTypes.map((b) => {
            const on = chosen && brief.businessType === b.value;
            return (
              <button
                key={b.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickBusiness(b.value)}
                className={cardCls(on)}
              >
                <span className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug text-ink">
                  {b.label}
                </span>
                {on ? (
                  <Check
                    size={15}
                    weight="bold"
                    className="shrink-0 text-accent"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {chosen ? (
        <section className="mt-7">
          <h2 id="business-goal" className="text-[14px] font-semibold text-ink">
            What should the website do for you?
          </h2>
          <div
            role="radiogroup"
            aria-labelledby="business-goal"
            className="mt-2 grid gap-2 sm:grid-cols-2 md:grid-cols-3"
          >
            {goals.map((g) => {
              const on = brief.goal === g.value;
              return (
                <button
                  key={g.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() =>
                    setBrief({
                      goal: g.value,
                      chose: { ...brief.chose, goal: true },
                    })
                  }
                  className={cardCls(on)}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-medium text-ink">
                      {g.label}
                    </span>
                    <span className="block text-[12.5px] text-muted">
                      {g.hint}
                    </span>
                  </span>
                  {on ? (
                    <Check
                      size={15}
                      weight="bold"
                      className="shrink-0 text-accent"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          {need ? (
            <p className="mt-3 text-[13px] text-ink">
              {hasNeed ? (
                <>
                  {need.label} is added to your plan ({addonPrice(need)}).{" "}
                </>
              ) : (
                <>
                  {need.label} is an extra: {addonPrice(need)}. Without it,
                  visitors contact you to{" "}
                  {brief.goal === "sales" ? "buy" : "book"}.{" "}
                </>
              )}
              <button
                type="button"
                onClick={() =>
                  setBrief({
                    addons: hasNeed
                      ? (brief.addons ?? []).filter((a) => a !== need.id)
                      : [...(brief.addons ?? []), need.id],
                  })
                }
                className="font-semibold underline underline-offset-2"
              >
                {hasNeed ? "Remove it" : "Add it"}
              </button>
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="mt-8">
        <WebsitesYouLike />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-1 border-t border-line pt-4 text-[13px] text-muted">
        Already have a company deck or a saved brief?
        <OpenBrief />
      </div>
    </div>
  );
}
