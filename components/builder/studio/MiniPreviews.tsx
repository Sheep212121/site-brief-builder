"use client";

import { useAssetUrl } from "@/lib/assets";
import { resolveFonts, resolvePalette, type Brief, type VisualStyleId } from "@/lib/brief";
import { photoUrl } from "@/components/sections/shared";
import { projectBriefForStyle } from "@/lib/visual-styles";

function heroPreviewSrc(brief: Brief, coverUrl: string | null) {
  if (brief.coverPhoto && coverUrl) return coverUrl;
  return photoUrl(`${brief.businessType || "property"}-hero-wide`, 960, 560);
}

/** Crisp right-hand Colour Study live card used on Step 1 & Step 4. */
export function ColourStudyCard({ brief }: { brief: Brief }) {
  const pal = resolvePalette(brief);
  const fonts = resolveFonts(brief);
  const coverUrl = useAssetUrl(brief.coverPhoto?.id);
  const img = heroPreviewSrc(brief, coverUrl);
  const siteName = brief.siteName?.trim() || "Forma Atelier";
  const headline = brief.headline?.trim() || "Space for better living.";

  return (
    <div className="overflow-hidden rounded-xl border border-black/10 shadow-[0_14px_34px_-22px_rgba(0,0,0,0.35)]" style={{ background: pal.bg, color: pal.text }}>
      <div className="flex items-center justify-between px-4 py-2.5 text-[11px]" style={{ borderBottom: `1px solid color-mix(in srgb, ${pal.text} 10%, transparent)` }}>
        <span className="font-semibold tracking-tight" style={{ fontFamily: fonts.headVar }}>
          {siteName}
        </span>
        <span className="flex flex-col gap-[3px]" aria-hidden>
          <span className="h-[1.5px] w-3.5 rounded-full" style={{ background: pal.text }} />
          <span className="h-[1.5px] w-3.5 rounded-full" style={{ background: pal.text }} />
        </span>
      </div>
      <div className="relative aspect-[16/9] w-full overflow-hidden" style={{ background: pal.surface }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={siteName} className="h-full w-full object-cover" />
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-3.5" style={{ background: pal.accent, color: pal.accentInk }}>
        <span className="line-clamp-1 text-[19px] leading-tight" style={{ fontFamily: fonts.headVar }}>
          {headline}
        </span>
        <span
          className="shrink-0 rounded-md px-2.5 py-1.5 text-[10px] font-medium"
          style={{ background: pal.secondary, color: pal.text }}
        >
          Get in touch
        </span>
      </div>
    </div>
  );
}

/** Miniature live-tinted visual direction thumbnail for Step 2 Style cards & Brand sample. */
export function MiniStyleCardPreview({ brief, styleId }: { brief: Brief; styleId: VisualStyleId }) {
  const styledBrief = projectBriefForStyle(brief, styleId);
  const pal = resolvePalette(styledBrief);
  const fonts = resolveFonts(styledBrief);
  const coverUrl = useAssetUrl(brief.coverPhoto?.id);
  const img = heroPreviewSrc(brief, coverUrl);
  const siteName = brief.siteName?.trim() || "Forma Atelier";
  const headline = brief.headline?.trim() || "Space for better living.";
  const desc = brief.description?.trim() || "Architecture and interiors shaped by light, material and the way you live.";
  const industryLabel = (brief.businessType || "architecture").toUpperCase();

  const headerBar = (centered = false) => (
    <div
      className={`flex items-center px-3 py-2 text-[8px] ${centered ? "justify-between" : "justify-between"}`}
      style={{ borderBottom: `1px solid color-mix(in srgb, ${pal.text} 10%, transparent)`, background: pal.bg, color: pal.text }}
    >
      <span className="font-semibold tracking-tight">{siteName}</span>
      <span className="flex gap-2 opacity-65">
        <span>Services</span>
        <span>About</span>
        <span>Contact</span>
      </span>
    </div>
  );

  if (styleId === "minimal") {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10 flex flex-col" style={{ background: pal.bg, color: pal.text }}>
        {headerBar(true)}
        <div className="flex flex-1 flex-col items-center justify-center px-5 pt-2 text-center">
          <span className="text-[6px] tracking-[0.16em] opacity-55">{industryLabel}</span>
          <div className="mt-1 line-clamp-1 text-[15px] leading-tight" style={{ fontFamily: fonts.headVar }}>
            {headline}
          </div>
          <p className="mt-1 line-clamp-1 max-w-[34ch] text-[7px] opacity-65">{desc}</p>
          <span className="mt-2 rounded px-2.5 py-1 text-[7px] font-medium" style={{ background: pal.accent, color: pal.accentInk }}>
            Get in touch
          </span>
        </div>
        <div className="mx-3 mb-2 h-[42%] overflow-hidden rounded">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    );
  }

  if (styleId === "bold") {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10 flex flex-col" style={{ background: pal.bg, color: pal.text }}>
        {headerBar()}
        <div className="relative flex-1 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/15" />
          <div className="absolute inset-0 flex flex-col justify-center px-4 text-white">
            <span className="text-[6px] tracking-[0.16em] opacity-80">{industryLabel}</span>
            <div className="mt-1 line-clamp-2 text-[14px] font-bold uppercase tracking-tight leading-[1.08]" style={{ fontFamily: fonts.headVar }}>
              {headline}
            </div>
            <p className="mt-1 line-clamp-2 max-w-[30ch] text-[7px] text-white/80">{desc}</p>
            <span className="mt-2 self-start rounded px-2.5 py-1 text-[7px] font-medium" style={{ background: pal.accent, color: pal.accentInk }}>
              Get in touch
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (styleId === "editorial") {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10 flex flex-col" style={{ background: pal.bg, color: pal.text }}>
        {headerBar()}
        <div className="px-4 pt-3 pb-2">
          <span className="text-[6px] tracking-[0.16em] opacity-55">{industryLabel}</span>
          <div className="mt-1 line-clamp-1 text-[16px] leading-tight" style={{ fontFamily: fonts.headVar }}>
            {headline}
          </div>
          <p className="mt-1 line-clamp-1 max-w-[32ch] text-[7px] opacity-65">{desc}</p>
          <span className="mt-2 inline-block rounded px-2.5 py-1 text-[7px] font-medium" style={{ background: pal.accent, color: pal.accentInk }}>
            Get in touch
          </span>
        </div>
        <div className="mt-auto h-[38%] w-full overflow-hidden border-t" style={{ borderColor: `color-mix(in srgb, ${pal.text} 14%, transparent)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    );
  }

  if (styleId === "contrast") {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10 flex flex-col" style={{ background: pal.bg, color: pal.text }}>
        {headerBar()}
        <div className="grid flex-1 grid-cols-[1.05fr_0.95fr]">
          <div className="overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt="" className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col justify-center px-3.5 py-3" style={{ background: pal.accent, color: pal.accentInk }}>
            <span className="text-[6px] tracking-[0.16em] opacity-80">{industryLabel}</span>
            <div className="mt-1 line-clamp-2 text-[13px] font-semibold leading-[1.1]" style={{ fontFamily: fonts.headVar }}>
              {headline}
            </div>
            <p className="mt-1 line-clamp-2 text-[6.5px] opacity-80">{desc}</p>
            <span className="mt-2 self-start rounded px-2 py-0.5 text-[7px] font-medium" style={{ background: pal.secondary, color: pal.text }}>
              Get in touch
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (styleId === "spotlight") {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10 flex flex-col" style={{ background: pal.bg, color: pal.text }}>
        {headerBar()}
        <div className="relative flex-1 p-2" style={{ background: pal.surface }}>
          <div className="h-full w-full overflow-hidden rounded-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt="" className="h-full w-full object-cover" />
          </div>
          <div
            className="absolute left-3.5 bottom-3.5 w-[54%] rounded-lg p-3 shadow-md"
            style={{ background: pal.bg, color: pal.text }}
          >
            <span className="text-[5.5px] tracking-[0.16em] opacity-55">{industryLabel}</span>
            <div className="mt-0.5 line-clamp-2 text-[11px] font-semibold leading-[1.12]" style={{ fontFamily: fonts.headVar }}>
              {headline}
            </div>
            <span className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[6.5px] font-medium" style={{ background: pal.accent, color: pal.accentInk }}>
              Get in touch
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Corporate (default)
  return (
    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10 flex flex-col" style={{ background: pal.bg, color: pal.text }}>
      {headerBar()}
      <div className="grid flex-1 grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col justify-center px-3.5 py-3" style={{ background: pal.surface }}>
          <span className="text-[6px] tracking-[0.16em] opacity-55">{industryLabel}</span>
          <div className="mt-1 line-clamp-2 text-[13px] font-semibold leading-[1.12]" style={{ fontFamily: fonts.headVar }}>
            {headline}
          </div>
          <p className="mt-1 line-clamp-2 text-[6.5px] opacity-70">{desc}</p>
          <span className="mt-2 self-start rounded px-2.5 py-0.5 text-[7px] font-medium" style={{ background: pal.accent, color: pal.accentInk }}>
            Get in touch
          </span>
        </div>
        <div className="overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" className="h-full w-full object-cover" />
        </div>
      </div>
    </div>
  );
}

/** Miniature live-tinted section card preview for Step 3 Section Library. */
export function MiniSectionCardPreview({ type, brief }: { type: string; brief: Brief }) {
  const pal = resolvePalette(brief);
  const siteName = brief.siteName?.trim() || "Forma Atelier";
  const boxStyle = { background: pal.bg, color: pal.text, borderColor: `color-mix(in srgb, ${pal.text} 12%, transparent)` };
  const lineBg = `color-mix(in srgb, ${pal.text} 14%, transparent)`;
  const mutedLine = `color-mix(in srgb, ${pal.text} 8%, transparent)`;
  const img = photoUrl(`${brief.businessType || "property"}-${type === "Gallery" ? "gallery-1" : "story"}`, 480, 320);

  if (type === "Values") {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3.5 flex flex-col justify-center gap-2" style={{ background: pal.accent, color: pal.accentInk, borderColor: "transparent" }}>
        <div className="flex items-center justify-between text-[9px] font-semibold">
          <span>Values</span>
          <span className="opacity-70">Principles</span>
        </div>
        {["Craftsmanship", "Clarity", "Care"].map((v) => (
          <div key={v} className="flex items-center justify-between border-t pt-1.5 text-[7.5px]" style={{ borderColor: "rgba(255,255,255,0.22)" }}>
            <span className="font-medium">{v}</span>
            <span className="h-1 w-20 rounded-full bg-white/40" />
          </div>
        ))}
      </div>
    );
  }

  if (type === "Team" || type === "ImageText") {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3 grid grid-cols-[0.9fr_1.1fr] gap-2.5 items-center" style={boxStyle}>
        <div className="h-full overflow-hidden rounded" style={{ background: pal.surface }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="text-[9px] font-semibold">{type === "Team" ? "Team" : "About"}</div>
          <p className="text-[7px] leading-relaxed opacity-75">
            {siteName} shapes clear, thoughtful work tailored around each client brief.
          </p>
          <div className="h-1 w-4/5 rounded-full" style={{ background: lineBg }} />
          <div className="h-1 w-3/5 rounded-full" style={{ background: mutedLine }} />
        </div>
      </div>
    );
  }

  if (type === "Gallery" || type === "Portfolio" || type === "CaseStudy") {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3 flex flex-col justify-between" style={boxStyle}>
        <div className="text-[9px] font-semibold">{type === "Gallery" ? "Gallery" : type === "CaseStudy" ? "Case study" : "Portfolio"}</div>
        <div className={`grid flex-1 mt-1.5 gap-1.5 ${type === "Portfolio" ? "grid-cols-2" : "grid-cols-3"}`}>
          {[0, 1, ...(type === "Portfolio" ? [] : [2])].map((n) => (
            <div key={n} className="overflow-hidden rounded" style={{ background: pal.surface }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(`${brief.businessType || "property"}-gallery-${n + 1}`, 300, 220)} alt="" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "Features" || type === "Pricing" || type === "Products") {
    const cols = type === "Products" ? 4 : 3;
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3 flex flex-col justify-between" style={boxStyle}>
        <div className="text-[9px] font-semibold">{type === "Features" ? "Services" : type === "Pricing" ? "Pricing" : "Products"}</div>
        <div className={`mt-1.5 grid flex-1 gap-1.5`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((_, i) => (
            <div
              key={i}
              className="rounded border p-1.5 flex flex-col justify-between"
              style={{
                background: i === 1 && type === "Pricing" ? pal.accent : pal.surface,
                color: i === 1 && type === "Pricing" ? pal.accentInk : pal.text,
                borderColor: `color-mix(in srgb, ${pal.text} 10%, transparent)`,
              }}
            >
              <div className="h-1 w-2/3 rounded-full bg-current opacity-60" />
              <div className="space-y-1">
                <div className="h-1 w-full rounded-full bg-current opacity-20" />
                <div className="h-1 w-4/5 rounded-full bg-current opacity-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "Testimonials") {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3.5 flex flex-col items-center justify-center text-center gap-1.5" style={{ background: pal.surface, color: pal.text, borderColor: "transparent" }}>
        <div className="text-[11px] font-serif italic opacity-90">&ldquo;A clear, effortless process from first sketch to launch.&rdquo;</div>
        <div className="text-[7px] uppercase tracking-wider opacity-60">Client review · 5.0</div>
      </div>
    );
  }

  if (type === "Elements") {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3 relative" style={boxStyle}>
        <div className="text-[9px] font-semibold">Free Canvas (Canva)</div>
        <div className="mt-1.5 relative h-[68%] rounded border border-dashed" style={{ borderColor: pal.accent, background: pal.surface }}>
          <div className="absolute left-2 top-2 w-[45%] rounded px-1.5 py-1 text-[7px] font-semibold border" style={{ background: pal.bg, borderColor: pal.accent }}>
            Drag X/Y
          </div>
          <div className="absolute right-2 top-3 w-[36%] h-[58%] rounded" style={{ background: pal.secondary }} />
          <div className="absolute left-3 bottom-2 rounded px-2 py-0.5 text-[6px]" style={{ background: pal.accent, color: pal.accentInk }}>
            Resize
          </div>
        </div>
      </div>
    );
  }

  if (type === "Process" || type === "Milestones") {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3.5 flex flex-col justify-between" style={boxStyle}>
        <div className="text-[9px] font-semibold">{type === "Process" ? "Process" : "Milestones"}</div>
        <div className="grid grid-cols-3 gap-2">
          {["01", "02", "03"].map((n) => (
            <div key={n} className="space-y-1">
              <span className="inline-flex size-4 items-center justify-center rounded-full text-[7px] font-bold" style={{ background: pal.accent, color: pal.accentInk }}>
                {n}
              </span>
              <div className="h-1 w-4/5 rounded-full" style={{ background: lineBg }} />
              <div className="h-1 w-3/5 rounded-full" style={{ background: mutedLine }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Logos / Stats / Faq / Insights / Locations / Custom
  return (
    <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border p-3.5 flex flex-col justify-between" style={boxStyle}>
      <div className="text-[9px] font-semibold">
        {type === "Logos" ? "Clients" : type === "Stats" ? "Key stats" : type === "Faq" ? "FAQ" : type === "Insights" ? "Insights" : type === "Locations" ? "Locations" : "Section"}
      </div>
      <div className="space-y-1.5">
        {[1, 2, 3].map((row) => (
          <div key={row} className="flex items-center justify-between border-t pt-1.5" style={{ borderColor: lineBg }}>
            <div className="h-1 w-2/5 rounded-full" style={{ background: lineBg }} />
            <div className="h-1 w-1/4 rounded-full" style={{ background: mutedLine }} />
          </div>
        ))}
      </div>
    </div>
  );
}
