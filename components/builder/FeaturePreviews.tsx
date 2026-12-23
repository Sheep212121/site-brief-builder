"use client";

import type { ReactNode } from "react";

/**
 * Tiny drawings of each feature on a website, shown in a small window when the client points at a feature.
 * They are sketches with made-up text, not the real feature.
 */

const INK = "#1d241e";
const BRAND = "#344b37";

const Line = ({
  w,
  dark = false,
  h = 5,
}: {
  w: string;
  dark?: boolean;
  h?: number;
}) => (
  <span
    className="block rounded-sm"
    style={{ width: w, height: h, background: dark ? INK : `${INK}33` }}
  />
);
const Field = ({ label, tall = false }: { label: string; tall?: boolean }) => (
  <span className="block">
    <span className="block text-[8px] text-[#1d241e]/60">{label}</span>
    <span
      className={`mt-0.5 block rounded border border-[#1d241e]/20 bg-white ${tall ? "h-6" : "h-3.5"}`}
    />
  </span>
);
const Button = ({
  children,
  color = BRAND,
}: {
  children: ReactNode;
  color?: string;
}) => (
  <span
    className="inline-block rounded-full px-2.5 py-1 text-[8.5px] font-semibold text-white"
    style={{ background: color }}
  >
    {children}
  </span>
);
/** A faded page behind the feature. */
const Page = () => (
  <span className="absolute inset-0 flex flex-col gap-1.5 p-3 opacity-60">
    <Line w="40%" dark h={7} />
    <Line w="75%" />
    <Line w="60%" />
    <span className="mt-1 grid grid-cols-3 gap-1.5">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-9 rounded bg-[#aab996]/60" />
      ))}
    </span>
  </span>
);

const previews: Record<string, ReactNode> = {
  whatsapp: (
    <>
      <Page />
      <span className="absolute bottom-10 right-3 rounded-lg rounded-br-none bg-white px-2 py-1 text-[8.5px] text-[#1d241e] shadow">
        Hi! How can we help?
      </span>
      <span className="absolute bottom-2.5 right-3 grid size-7 place-items-center rounded-full bg-[#25d366] text-[13px] text-white shadow-lg">
        ✆
      </span>
    </>
  ),
  form: (
    <span className="flex h-full flex-col justify-center gap-1.5 px-10">
      <Line w="45%" dark h={6} />
      <span className="grid grid-cols-2 gap-1.5">
        <Field label="Name" />
        <Field label="Phone" />
      </span>
      <Field label="Message" tall />
      <span>
        <Button>Send</Button>
      </span>
    </span>
  ),
  rfq: (
    <span className="flex h-full flex-col justify-center gap-1.5 px-10">
      <Line w="50%" dark h={6} />
      <span className="grid grid-cols-3 gap-1.5">
        <Field label="Product ▾" />
        <Field label="Quantity" />
        <Field label="Deliver by" />
      </span>
      <Field label="Details" tall />
      <span>
        <Button>Request a quote</Button>
      </span>
    </span>
  ),
  map: (
    <span className="grid h-full grid-cols-[1.3fr_1fr]">
      <span className="relative bg-[#e6ecd9] [background-image:linear-gradient(#fff_2px,transparent_2px),linear-gradient(90deg,#fff_2px,transparent_2px)] [background-size:22px_22px]">
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-[18px] leading-none text-red-600">
          📍
        </span>
      </span>
      <span className="flex flex-col justify-center gap-1 p-3 text-[8.5px] text-[#1d241e]">
        <b className="text-[10px]">Opening hours</b>
        <span>Mon-Fri 9am-6pm</span>
        <span>Sat 9am-1pm</span>
        <span className="text-[#1d241e]/50">Sun closed</span>
      </span>
    </span>
  ),
  careersForm: (
    <span className="flex h-full flex-col justify-center gap-1.5 px-8">
      <span className="flex items-center justify-between rounded border border-[#1d241e]/15 bg-white px-2 py-1.5 text-[9px] text-[#1d241e]">
        <b>Sales executive · Shah Alam</b>
        <Button>Apply</Button>
      </span>
      <span className="grid grid-cols-2 gap-1.5">
        <Field label="Full name" />
        <Field label="Email" />
      </span>
      <span className="rounded border border-dashed border-[#1d241e]/30 py-1.5 text-center text-[8.5px] text-[#1d241e]/60">
        ⬆ Upload your CV (PDF)
      </span>
    </span>
  ),
  booking: (
    <span className="grid h-full grid-cols-[1.2fr_1fr] gap-2 p-3">
      <span className="grid grid-cols-7 content-center gap-0.5 text-center text-[7.5px] text-[#1d241e]">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={`rounded py-0.5 ${i === 17 ? "bg-[#344b37] font-bold text-white" : i % 7 === 6 ? "text-[#1d241e]/30" : ""}`}
          >
            {i + 1}
          </span>
        ))}
      </span>
      <span className="flex flex-col justify-center gap-1">
        {["10:00 am", "11:30 am", "2:00 pm", "4:30 pm"].map((t, i) => (
          <span
            key={t}
            className={`rounded border px-2 py-0.5 text-center text-[8.5px] ${i === 2 ? "border-[#344b37] bg-[#344b37] text-white" : "border-[#1d241e]/20 text-[#1d241e]"}`}
          >
            {t}
          </span>
        ))}
      </span>
    </span>
  ),
  gallery: (
    <>
      <span className="absolute inset-0 grid grid-cols-4 gap-1 p-3">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="rounded"
            style={{
              background: ["#aab996", "#7d9471", "#c9b79c", "#344b37"][i % 4],
            }}
          />
        ))}
      </span>
      <span className="absolute inset-0 grid place-items-center bg-black/55">
        <span className="h-[70%] w-[55%] rounded bg-gradient-to-br from-[#c9b79c] to-[#344b37] shadow-xl" />
        <span className="absolute left-3 text-[14px] text-white">‹</span>
        <span className="absolute right-3 text-[14px] text-white">›</span>
      </span>
    </>
  ),
  pdf: (
    <span className="flex h-full flex-col justify-center gap-2 px-8">
      {["Product catalogue 2026.pdf", "Company profile.pdf"].map((f) => (
        <span
          key={f}
          className="flex items-center gap-2 rounded border border-[#1d241e]/15 bg-white px-2 py-1.5"
        >
          <span className="grid h-6 w-5 place-items-center rounded-sm bg-red-600 text-[6.5px] font-bold text-white">
            PDF
          </span>
          <span className="flex-1 text-[9px] text-[#1d241e]">{f}</span>
          <Button>Download</Button>
        </span>
      ))}
    </span>
  ),
  blog: (
    <span className="grid h-full grid-cols-3 content-center gap-2 p-3">
      {["12 Mar", "28 Feb", "9 Feb"].map((d) => (
        <span
          key={d}
          className="flex flex-col gap-1 rounded bg-white p-1.5 shadow-sm"
        >
          <span className="h-8 rounded bg-[#aab996]" />
          <span className="text-[7.5px] text-[#1d241e]/50">{d}</span>
          <Line w="90%" dark h={4} />
          <Line w="70%" h={3} />
        </span>
      ))}
    </span>
  ),
  reviews: (
    <span className="flex h-full flex-col justify-center gap-1.5 px-6">
      <span className="flex items-center gap-1.5 text-[10px] text-[#1d241e]">
        <b className="text-[#4285f4]">G</b> <b>4.9</b>{" "}
        <span className="text-amber-500">★★★★★</span>{" "}
        <span className="text-[#1d241e]/50">128 reviews</span>
      </span>
      {["Fast and friendly service!", "Highly recommended."].map((r, i) => (
        <span
          key={r}
          className="rounded bg-white px-2 py-1 text-[8.5px] text-[#1d241e] shadow-sm"
        >
          <span className="text-amber-500">★★★★★</span> {r}{" "}
          <span className="text-[#1d241e]/45">· {i ? "Lim" : "Aisyah"}</span>
        </span>
      ))}
    </span>
  ),
  instagram: (
    <span className="flex h-full flex-col justify-center gap-1.5 px-8">
      <span className="text-[9.5px] font-semibold text-[#1d241e]">
        @yourbusiness · Follow us
      </span>
      <span className="grid grid-cols-4 gap-1">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="aspect-square rounded-sm"
            style={{
              background: ["#f9a8d4", "#fdba74", "#c4b5fd", "#aab996"][i % 4],
            }}
          />
        ))}
      </span>
    </span>
  ),
  newsletter: (
    <span className="flex h-full flex-col items-center justify-center gap-1.5 bg-[#344b37] px-8 text-center text-white">
      <b className="text-[11px]">Get our news and offers</b>
      <span className="text-[8.5px] opacity-80">
        One email a month. No spam.
      </span>
      <span className="flex w-full gap-1">
        <span className="h-5 flex-1 rounded bg-white px-1.5 text-left text-[8.5px] leading-5 text-[#1d241e]/40">
          you@email.com
        </span>
        <span className="rounded bg-white px-2 text-[8.5px] font-semibold leading-5 text-[#344b37]">
          Subscribe
        </span>
      </span>
    </span>
  ),
  catalogue: (
    <span className="grid h-full grid-cols-3 content-center gap-2 p-3">
      {["RM 89", "RM 120", "RM 45"].map((p) => (
        <span
          key={p}
          className="flex flex-col gap-1 rounded bg-white p-1.5 shadow-sm"
        >
          <span className="h-8 rounded bg-[#c9b79c]" />
          <Line w="80%" dark h={4} />
          <span className="text-[8.5px] font-semibold text-[#1d241e]">{p}</span>
          <span className="rounded bg-[#25d366] py-0.5 text-center text-[7px] font-semibold text-white">
            Order on WhatsApp
          </span>
        </span>
      ))}
    </span>
  ),
  filter: (
    <span className="flex h-full flex-col justify-center gap-1.5 px-5">
      <span className="rounded border border-[#1d241e]/20 bg-white px-2 py-1 text-[8.5px] text-[#1d241e]/45">
        🔍 Search products…
      </span>
      <span className="flex gap-1">
        {["All", "Pumps", "Valves", "Brand ▾"].map((c, i) => (
          <span
            key={c}
            className={`rounded-full px-2 py-0.5 text-[8px] ${i === 1 ? "bg-[#344b37] text-white" : "border border-[#1d241e]/20 text-[#1d241e]"}`}
          >
            {c}
          </span>
        ))}
      </span>
      <span className="grid grid-cols-4 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-7 rounded bg-[#aab996]/70" />
        ))}
      </span>
    </span>
  ),
  shop: (
    <span className="grid h-full grid-cols-[1.2fr_1fr] gap-2 p-3 text-[8.5px] text-[#1d241e]">
      <span className="flex flex-col justify-center gap-1.5">
        {["Herbal tea × 2", "Gift box × 1"].map((r) => (
          <span
            key={r}
            className="flex items-center gap-1.5 rounded bg-white p-1 shadow-sm"
          >
            <span className="size-5 rounded bg-[#c9b79c]" />
            {r}
          </span>
        ))}
      </span>
      <span className="flex flex-col justify-center gap-1 rounded bg-white p-2 shadow-sm">
        <span className="flex justify-between">
          <span>Total</span>
          <b>RM 148</b>
        </span>
        <span className="flex gap-1">
          <span className="flex-1 rounded border border-[#344b37] py-0.5 text-center text-[7.5px] font-semibold">
            FPX
          </span>
          <span className="flex-1 rounded border border-[#1d241e]/20 py-0.5 text-center text-[7.5px]">
            Card
          </span>
        </span>
        <Button>Pay now</Button>
      </span>
    </span>
  ),
  language: (
    <>
      <Page />
      <span className="absolute right-3 top-2.5 flex overflow-hidden rounded-full border border-[#1d241e]/20 bg-white text-[8.5px] text-[#1d241e] shadow">
        {["EN", "BM", "中文"].map((l, i) => (
          <span
            key={l}
            className={`px-2 py-0.5 ${i === 1 ? "bg-[#344b37] text-white" : ""}`}
          >
            {l}
          </span>
        ))}
      </span>
    </>
  ),
  popup: (
    <>
      <Page />
      <span className="absolute inset-0 grid place-items-center bg-black/45">
        <span className="relative flex w-[60%] flex-col items-center gap-1 rounded-lg bg-white p-2.5 text-center shadow-xl">
          <span className="absolute right-1.5 top-0.5 text-[9px] text-[#1d241e]/40">
            ✕
          </span>
          <b className="text-[12px] text-[#1d241e]">10% off your first order</b>
          <span className="text-[8px] text-[#1d241e]/60">
            Leave your email to get the code.
          </span>
          <Button>Get my code</Button>
        </span>
      </span>
    </>
  ),
  seo: (
    <span className="flex h-full flex-col justify-center gap-1 bg-white px-6">
      <span className="mb-1 rounded-full border border-[#1d241e]/15 px-2 py-0.5 text-[8.5px] text-[#1d241e]/60">
        industrial pumps selangor
      </span>
      <span className="text-[8px] text-[#1d241e]/55">
        www.yourbusiness.com.my
      </span>
      <span className="text-[11px] text-[#1a0dab]">
        Industrial Pumps in Selangor | Your Business
      </span>
      <span className="text-[8.5px] leading-snug text-[#1d241e]/70">
        Supplier of industrial pumps for factories in the Klang Valley. Fast
        delivery and service.
      </span>
    </span>
  ),
  ga4: (
    <span className="flex h-full flex-col justify-center gap-1 bg-white px-6">
      <span className="flex items-baseline justify-between text-[#1d241e]">
        <span className="text-[9px] text-[#1d241e]/60">
          Visitors this month
        </span>
        <b className="text-[13px]">1,248</b>
      </span>
      <span className="flex h-14 items-end gap-1">
        {[30, 45, 38, 60, 52, 70, 64, 85, 78, 92].map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm bg-[#f9ab00]"
            style={{ height: `${h}%` }}
          />
        ))}
      </span>
    </span>
  ),
  pixels: (
    <span className="flex h-full items-center justify-center gap-2 px-4 text-[8.5px] text-[#1d241e]">
      <span className="flex flex-col gap-1">
        <span className="rounded bg-[#1877f2] px-2 py-1 font-semibold text-white">
          Facebook ad
        </span>
        <span className="rounded bg-black px-2 py-1 font-semibold text-white">
          TikTok ad
        </span>
      </span>
      <span className="text-[14px] text-[#1d241e]/40">→</span>
      <span className="rounded bg-white p-2 shadow-sm">
        <span className="block text-[#1d241e]/60">Visitors from ads</span>
        <b className="text-[13px]">312</b>{" "}
        <span className="text-emerald-600">· 18 enquiries</span>
      </span>
    </span>
  ),
  crm: (
    <span className="flex h-full items-center justify-center gap-2 px-4 text-[8.5px] text-[#1d241e]">
      <span className="rounded bg-white p-2 shadow-sm">
        <b className="block">New enquiry</b>
        <span className="text-[#1d241e]/60">Aisyah · 50 pumps</span>
      </span>
      <span className="text-[14px] text-[#1d241e]/40">→</span>
      <span className="overflow-hidden rounded bg-white shadow-sm">
        <span className="block bg-[#344b37] px-2 py-0.5 font-semibold text-white">
          Your CRM
        </span>
        {["Aisyah · New", "Tan · Quoted", "Kumar · Won"].map((r) => (
          <span
            key={r}
            className="block border-t border-[#1d241e]/10 px-2 py-0.5"
          >
            {r}
          </span>
        ))}
      </span>
    </span>
  ),
};

export const hasFeaturePreview = (id: string) => id in previews;

/** The small window for one feature. */
export function FeaturePreview({ id }: { id: string }) {
  const body = previews[id];
  if (!body) return null;
  return (
    <span className="block overflow-hidden rounded-xl border border-line bg-panel shadow-[0_18px_40px_-16px_rgba(0,0,0,0.5)]">
      <span className="flex items-center gap-1 border-b border-line bg-panel px-2.5 py-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 rounded-full bg-ink/20" />
        ))}
        <span className="ml-1.5 text-[10.5px] text-muted">
          How it looks on your site
        </span>
      </span>
      <span className="relative block aspect-[16/8] bg-[#f6f4ee]">{body}</span>
    </span>
  );
}
