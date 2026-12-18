// app/blog/[slug]/layout.tsx

import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";
import { Metadata } from "next";
import { ReactNode } from "react";
import Link from "next/link";
import BlogScrollLock from "@/components/BlogScrollLock";

async function getPostTitle(slug: string): Promise<string> {
  try {
    const postsDir = path.join(process.cwd(), "posts");
    const mdPath = path.join(postsDir, `${slug}.md`);
    const mdxPath = path.join(postsDir, `${slug}.mdx`);
    let file: string;
    try {
      file = await fs.readFile(mdPath, "utf-8");
    } catch {
      file = await fs.readFile(mdxPath, "utf-8");
    }
    const { data } = matter(file);
    return String(data.title || slug);
  } catch {
    return slug;
  }
}

export async function generateMetadata(
  props: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await props.params;
  const title = await getPostTitle(slug);
  return { title, alternates: { canonical: `/blog/${encodeURIComponent(slug)}` } };
}

export default function BlogPostLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div data-blog-article className="flex min-h-0 min-w-0 flex-1 flex-col">
      <BlogScrollLock />
      <nav aria-label="Article navigation" className="page-gutter-x shrink-0 border-b border-black/10 bg-[#fdf2e9]">
        <div className="mx-auto max-w-[800px]">
          <Link
            href="/blog#writings"
            scroll={false}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-neutral-700 hover:text-neutral-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004cff]"
          >
            <span aria-hidden="true">←</span> Back to Writings
          </Link>
        </div>
      </nav>
      <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain">
        {children}
      </div>
    </div>
  );
}
