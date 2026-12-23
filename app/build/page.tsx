import type { Metadata } from "next";
import { Builder } from "@/components/builder/Builder";
import { STUDIO_NAME } from "@/components/Logo";

export const metadata: Metadata = {
  title: `Customize your website | ${STUDIO_NAME}`,
  description: "Choose your package, customize your pages live like Canva, preview your instant RM quote, and send your order.",
};

export default function BuildPage() {
  return <Builder />;
}
