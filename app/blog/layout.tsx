// app/blog/layout.tsx
import type { Metadata } from "next";
import BlogAmbientFrame from "@/components/BlogAmbientFrame";

export const metadata: Metadata = {
  title: "Blog",
  alternates: { canonical: "/blog" },
  description:
    "Articles on AI, machine learning, LLMs, RAG, MLOps, EU AI Act compliance, and responsible AI by Monika Dvořáčková.",
  openGraph: {
    type: "website",
    title: "Blog — Monika Dvořáčková",
    description:
      "Articles on AI, machine learning, LLMs, RAG, MLOps, EU AI Act compliance, and responsible AI.",
    siteName: "Monika Dvořáčková",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Monika Dvořáčková",
    description:
      "Articles on AI, machine learning, LLMs, RAG, MLOps, EU AI Act compliance, and responsible AI.",
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BlogAmbientFrame>{children}</BlogAmbientFrame>;
}
