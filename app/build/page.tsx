import type { Metadata } from "next";
import { Builder } from "@/components/builder/Builder";

export const metadata: Metadata = {
  title: "Build your brief | Brief Builder",
  description: "Pick your style, arrange your sections and send your designer a prompt and a picture of your website.",
};

export default function BuildPage() {
  return <Builder />;
}
