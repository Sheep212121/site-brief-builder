"use client";

import { useState } from "react";
import { CaretDown, CaretUp, Receipt } from "@phosphor-icons/react";
import { labelOf, motions } from "@/lib/brief";
import { addonKind, addonPrice, alaCarte, alaCarteQuote, rm } from "@/lib/pricing";
import { useBuilder } from "@/lib/store";
import { cx } from "@/components/ui";

/**
 * Small window with the live price of the site being planned, counted unit by unit: each page and each
 * content section. Packages are not shown here; they are compared on Review & price.
 */
export function PriceWindow({ inline = false }: { inline?: boolean }) {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const [open, setOpen] = useState(() => inline || (typeof window !== "undefined" && window.matchMedia("(min-width: 1280px)").matches));

  const q = alaCarteQuote(brief, pages);
  const total = rm(q.total);

  return (
    <aside aria-label="Price" className={inline ? "no-print w-full text-[13px]" : "no-print fixed bottom-[76px] right-4 z-30 w-[min(320px,calc(100vw-2rem))] text-[13px]"}>
      {open ? (
        <div className={cx("overflow-hidden rounded-xl border border-line bg-panel", !inline && "shadow-[0_18px_40px_-20px_rgba(0,0,0,0.35)]")}>
          <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
            <Receipt size={16} className="text-[var(--studio-brand)]" />
            <span className="font-medium text-ink">Your price</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Make the price window smaller" className="ml-auto grid size-7 place-items-center rounded-md text-muted hover:text-ink">
              <CaretDown size={14} />
            </button>
          </div>

          <div className="flex flex-col gap-3 px-3.5 py-3">
            <dl className="flex flex-col gap-1.5">
              <Row label="Pages" hint={`${q.pages} × ${rm(alaCarte.page)}`} value={rm(q.pagesTotal)} />
              <Row label="Content sections" hint={`${q.sections} × ${rm(alaCarte.section)}`} value={rm(q.sectionsTotal)} />
              <Row label="Navbar and footer" value="Free" />
              {q.animations.filter((a) => a.total > 0).map((a) => (
                <Row key={`${a.part ? "p" : "s"}${a.id}`} label={`Animation: ${labelOf(motions, a.id)}${a.part ? " (parts)" : ""}`} hint={`${a.count} × ${rm(a.each)}`} value={`+${rm(a.total)}`} />
              ))}
              {q.looks.map((l) => (
                <Row key={`look-${l.id}`} label={l.id === "animation" || l.id === "video" ? l.label : `Effect: ${l.label}`} hint={l.quoted ? undefined : `${l.count} × ${rm(l.each)}`} value={l.quoted ? "Quoted separately" : `+${rm(l.total)}`} />
              ))}
              {q.addons.map((a) => (
                <Row key={a.id} label={`${addonKind(a)}: ${a.label}`} value={addonPrice(a)} />
              ))}
            </dl>

            <div className="flex items-baseline justify-between border-t border-line pt-2.5">
              <span className="font-medium text-ink">Total</span>
              <span className="text-[18px] font-semibold tabular-nums text-ink">{total}</span>
            </div>
            <p className="-mt-1.5 text-[11px] leading-snug text-muted">Priced page by page and section by section. On Review &amp; price we show if a package costs you less.</p>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Price ${total}. Show the breakdown`}
          className={cx(
            "flex items-center gap-2 border border-line bg-panel py-2 pl-3 pr-2.5 hover:border-[var(--studio-brand)]",
            inline ? "w-full rounded-xl" : "ml-auto rounded-full shadow-[0_12px_30px_-16px_rgba(0,0,0,0.35)]",
          )}
        >
          <Receipt size={16} className="text-[var(--studio-brand)]" />
          <span className="font-semibold tabular-nums text-ink">{total}</span>
          <span className="text-[11px] text-muted">
            {q.pages} page{q.pages === 1 ? "" : "s"} · {q.sections} sections
          </span>
          <CaretUp size={13} className={cx("text-muted", inline && "ml-auto rotate-180")} />
        </button>
      )}
    </aside>
  );
}

function Row({ label, hint, value }: { label: string; hint?: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="min-w-0 flex-1 text-ink">
        {label}
        {hint ? <span className="ml-1.5 text-[11px] text-muted">{hint}</span> : null}
      </dt>
      <dd className="shrink-0 tabular-nums text-ink">{value}</dd>
    </div>
  );
}
