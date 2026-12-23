"use client";

import { useSite } from "./SiteContext";
import { useAssetUrl } from "@/lib/assets";

/** The client's logo image when they gave one, else the site name in the heading font. */
export function Logo({ className = "text-lg", scale = 1 }: { className?: string; scale?: number }) {
  const { siteName, logo, logoHeight } = useSite();
  const url = useAssetUrl(logo?.id);
  if (logo && url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img data-logo src={url} alt={siteName} style={{ height: logoHeight * scale }} className="block w-auto max-w-[220px] object-contain" />;
  return (
    <span data-logo style={{ fontFamily: "var(--f-head)" }} className={`${className} font-semibold tracking-tight`}>
      {siteName}
    </span>
  );
}
