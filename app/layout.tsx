import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brief Builder: design the website you want, then send it",
  description: "Pick your sections, layouts, spacing and style. Get an AI-ready prompt and a picture of your design to send to your web designer.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-[var(--app-bg)] text-[var(--app-text)]">{children}</body>
    </html>
  );
}
