import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const buildYear = String(new Date().getFullYear());

// A published site with nowhere to send orders loses every client, so refuse to build one.
if (
  staticExport &&
  process.env.ALLOW_NO_ORDERS !== "1" &&
  !process.env.NEXT_PUBLIC_DESIGNER_WHATSAPP?.trim() &&
  !process.env.NEXT_PUBLIC_DESIGNER_EMAIL?.trim() &&
  !process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL?.trim()
) {
  throw new Error(
    "Orders have nowhere to go. Set NEXT_PUBLIC_DESIGNER_WHATSAPP, NEXT_PUBLIC_DESIGNER_EMAIL or NEXT_PUBLIC_LEAD_WEBHOOK_URL " +
      "(in .env.local, or as GitHub repository variables; see docs/lead-sheet/README.md). For a demo build, set ALLOW_NO_ORDERS=1.",
  );
}

const turbopack = {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
};

const nextConfig: NextConfig = staticExport
  ? {
      output: "export",
      trailingSlash: true,
      basePath,
      images: { unoptimized: true },
      productionBrowserSourceMaps: false,
      env: { NEXT_PUBLIC_BUILD_YEAR: buildYear },
      compiler: {
        removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
      },
      turbopack,
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      productionBrowserSourceMaps: false,
      env: { NEXT_PUBLIC_BUILD_YEAR: buildYear },
      compiler: {
        removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
      },
      turbopack,
    };

export default nextConfig;
