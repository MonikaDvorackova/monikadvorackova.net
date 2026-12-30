// app/blog/[slug]/page.tsx
import fs from "fs/promises";
import path from "path";
import { notFound } from "next/navigation";
import matter from "gray-matter";
import React from "react";
import AnimatedBlogPost from "./AnimatedBlogPost";
import type { Metadata } from "next";

// --- types for resources ---
export type ResourceType =
  | "github" | "arxiv" | "wandb" | "mlflow" | "model" | "website"
  | "pdf" | "dataset" | "demo" | "colab" | "kaggle";

export type Resource = { type: ResourceType; href: string; label?: string };

type BlogPostMeta = {
  title: string;
  date: string;
  tags: string[];
  tldr?: string;
  description?: string;
  subtitle?: string;
  citations?: number;
  resources?: Resource[];
  readingTimeMin?: number;
};

const VALID_TYPES = [
  "github","arxiv","wandb","mlflow","model","website",
  "pdf","dataset","demo","colab","kaggle",
] as const satisfies readonly ResourceType[];

// ---- date normalization (YYYY-MM-DD) ----
function normalizeDate(input: unknown): string {
  if (input instanceof Date && !isNaN(input.getTime())) return input.toISOString().slice(0, 10);
  if (typeof input === "string") {
    const s = input.trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    const d = new Date(s);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return s;
  }
  return "";
}

// --- IO helpers ---
async function readPostRaw(slug: string): Promise<string | null> {
  const postsDir = path.join(process.cwd(), "posts");
  for (const ext of [".mdx", ".md"] as const) {
    try {
      return await fs.readFile(path.join(postsDir, `${slug}${ext}`), "utf8");
    } catch { /* try next */ }
  }
  return null;
}

// --- parsing helpers ---
function isResourceType(x: unknown): x is ResourceType {
  return typeof x === "string" && (VALID_TYPES as readonly string[]).includes(x);
}

function parseResources(raw: unknown): Resource[] {
  const arr: unknown[] =
    Array.isArray(raw) ? raw
    : typeof raw === "string" ? (() => { try { return JSON.parse(raw); } catch { return []; } })()
    : [];
  return arr
    .map((r): Resource | null => {
      const t = (r as { type?: unknown })?.type;
      const href = (r as { href?: unknown })?.href;
      const label = (r as { label?: unknown })?.label;
      if (!isResourceType(t) || typeof href !== "string") return null;
      return { type: t, href, label: typeof label === "string" ? label : undefined };
    })
    .filter((x): x is Resource => Boolean(x));
}

function parseTags(raw: unknown): string[] {
  return Array.isArray(raw) ? (raw as unknown[]).map(String) : raw ? [String(raw)] : [];
}

function estimateReadingTimeMinutes(markdownContent: string): number {
  const words = markdownContent.replace(/[`*#>\-\[\]\(\)_]/g, " ")
    .split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Drop a leading `# title` line when it duplicates frontmatter `title` (page already renders one H1). */
function stripLeadingDuplicateH1(markdown: string, articleTitle: string): string {
  const t = articleTitle.trim();
  if (!t) return markdown;
  const s = markdown.trimStart();
  const firstNl = s.indexOf("\n");
  const firstLine = (firstNl === -1 ? s : s.slice(0, firstNl)).trim();
  const m = firstLine.match(/^#\s+(.+)$/);
  if (!m || m[1].trim() !== t) return markdown;
  if (firstNl === -1) return "";
  return s.slice(firstNl + 1).replace(/^\n+/, "");
}

// --- Metadata ---
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const raw = await readPostRaw(slug);
  if (!raw) return { title: "Not found" };
  const { data } = matter(raw);
  const d = data as Record<string, unknown>;

  const title = String(d.title ?? "Untitled");
  const desc =
    (d.tldr != null && String(d.tldr).trim() !== ""
      ? String(d.tldr)
      : undefined) ??
    (d.description != null && String(d.description).trim() !== ""
      ? String(d.description)
      : undefined);
  const date = d.date ? normalizeDate(d.date) : undefined;

  const urlBase = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://monikadvorackova.net";
  const canonical = `${urlBase}/blog/${encodeURIComponent(slug)}`;

  return {
    title,
    description: desc,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description: desc,
      url: canonical,
      locale: "en_US",
      siteName: "Monika Dvořáčková",
      publishedTime: date,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
    },
  };
}

// --- Page ---
export default async function BlogPostPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const raw = await readPostRaw(slug);
  if (!raw) notFound();

  const { data, content } = matter(raw);
  const d = data as Record<string, unknown>;

  const title = String(d.title ?? "Untitled");
  const bodyMarkdown = stripLeadingDuplicateH1(content, title);

  const meta: BlogPostMeta = {
    title,
    date: normalizeDate(d.date),
    tags: parseTags(d.tags),
    tldr: d.tldr ? String(d.tldr) : undefined,
    description: d.description ? String(d.description) : undefined,
    subtitle: d.subtitle ? String(d.subtitle) : undefined,
    citations: typeof d.citations === "number" ? (d.citations as number) : undefined,
    resources: parseResources(d.resources),
    readingTimeMin: estimateReadingTimeMinutes(bodyMarkdown),
  };

  const jsonLdDescription = meta.tldr ?? meta.description;

  return (
    <>
      {/* JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: meta.title,
            datePublished: meta.date,
            description: jsonLdDescription,
            author: {
              "@type": "Person",
              name: "Monika Dvořáčková",
            },
            timeRequired: `PT${meta.readingTimeMin}M`,
          }),
        }}
      />
      <AnimatedBlogPost meta={meta} content={bodyMarkdown} />
    </>
  );
}