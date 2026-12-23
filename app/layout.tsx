import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { SiteGuard } from "@/components/SiteGuard";
import { STUDIO_NAME } from "@/components/Logo";
import "./globals.css";

export const metadata: Metadata = {
  title: `${STUDIO_NAME}: plan your business website and see the price`,
  description: "Choose your pages and a design, see the price in ringgit, and send the plan to our designer on WhatsApp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-[var(--app-bg)] text-[var(--app-text)]">
        <SiteGuard />
        {children}
      </body>
    </html>
  );
}
