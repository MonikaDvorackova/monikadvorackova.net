// app/blog/[slug]/AnimatedBlogPost.tsx
"use client";

import React from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import ArticleHeader from "@/components/ArticleHeader";
import Link from "next/link";
import { motion } from "framer-motion";
import ResourceIcons, { type Resource as ResourceItem } from "@/components/ResourceIcons";
import TLDR from "@/components/TLDR";
import MermaidBlock from "@/components/MermaidBlock";
import { formatTagLabel } from "@/lib/formatTagLabel";
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";

interface PostMeta {
  title: string;
  date: string;
  tags?: string[];
  resources?: ResourceItem[];
  citations?: number;
  tldr?: string;
  description?: string;
  subtitle?: string;
}

interface AnimatedBlogPostProps {
  meta: PostMeta;
  content: string;
}

type CodeProps = React.HTMLAttributes<HTMLElement> & {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
  node?: unknown;
};

function extractText(children: React.ReactNode): string {
  return React.Children.toArray(children).join("").replace(/\n$/, "");
}

function MarkdownComponents() {
  return {
    h1: ({ children }: { children?: React.ReactNode }) => (
      <h1 className="font-light text-neutral-900 mb-4 text-center">{children}</h1>
    ),
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 className="font-medium text-neutral-800 mb-3 text-center">{children}</h2>
    ),
    p: ({ children }: { children?: React.ReactNode }) => (
      <p className="mb-3">{children}</p>
    ),
    table: ({ children }: { children?: React.ReactNode }) => (
      <div className="post-table-scroll">
        <table>{children}</table>
      </div>
    ),
    a: ({
      href,
      children,
      ...props
    }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string }) => {
      const url = href || "";
      const isAigovRepo =
        url === "https://github.com/MonikaDvorackova/aigov-compliance-engine" ||
        url === "https://github.com/MonikaDvorackova/aigov-compliance-engine/";
      const isGovBase = url === "https://govbase.dev" || url === "https://govbase.dev/";

      if (isAigovRepo || isGovBase) {
        const icon = isAigovRepo ? (
          <FaGithub size={14} color="#171515" />
        ) : (
          <FaExternalLinkAlt size={12} color="#444444" />
        );

        return (
          <Link
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center font-mono font-bold text-[#2563eb] hover:underline"
            {...(props as Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">)}
          >
            <span className="inline-flex" style={{ marginRight: 12 }}>
              {icon}
            </span>
            <span className="text-[0.85em]">{children}</span>
          </Link>
        );
      }

      return (
        <a href={url} {...props}>
          {children}
        </a>
      );
    },
    strong: ({ children }: { children?: React.ReactNode }) => {
      // Keep semantic emphasis, but avoid bold styling in articles.
      return <strong className="font-normal text-inherit">{children}</strong>;
    },
    pre: ({ children }: { children?: React.ReactNode }) => {
      // react-markdown wraps fenced blocks as <pre><code class="language-...">...</code></pre>
      // Keep block-level rendering valid by handling Mermaid (and styling) at the <pre> level.
      if (React.isValidElement(children) && (children.props as { className?: string })?.className) {
        const className = (children.props as { className?: string }).className || "";
        const match = /language-(\w+)/.exec(className);
        const language = match?.[1];
        const value = extractText((children.props as { children?: React.ReactNode }).children);

        if (language === "mermaid") {
          return <MermaidBlock chart={value} />;
        }
      }

      return (
        <pre
          className="my-6 overflow-x-auto"
          style={{ marginLeft: "auto", marginRight: "auto", width: "fit-content", maxWidth: "100%" }}
        >
          {children}
        </pre>
      );
    },
    code: ({ inline, className, children, node: _node, ...props }: CodeProps) => {
      const isInline = inline ?? !className;
      if (isInline) {
        return (
          <code
            className="inline font-mono font-semibold text-[0.95em] leading-[1.65] text-[#76543f]"
            style={{ fontWeight: 700 }}
            {...props}
          >
            {children}
          </code>
        );
      }

      return (
        <code
          className="block whitespace-pre font-mono font-bold text-[0.95em] leading-[1.65] text-[#2563eb]"
          style={{ fontWeight: 700 }}
          {...props}
        >
          {children}
        </code>
      );
    },
  };
}

export default function AnimatedBlogPost({ meta, content }: AnimatedBlogPostProps) {
  const components = MarkdownComponents();
  const summaryBlurb = meta.tldr?.trim() || meta.description?.trim();

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-[#fef8f3] to-[#f9f5ef] font-sans text-neutral-900 pb-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <motion.header
        className="blog-ambient-surface page-gutter-x"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <ArticleHeader />
      </motion.header>
      <div className="page-gutter-x">
        <div className="max-w-[800px] mx-auto">
          <div className="mb-2 flex flex-wrap justify-center gap-1">
            {(meta.tags || []).map((tag, index) => {
              const tagLabel = formatTagLabel(tag);
              return (
                <motion.div
                  key={`${tag}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                >
                  <Link
                    href={`/tags/${encodeURIComponent(tag)}`}
                    aria-label={`View all posts with tag: ${tagLabel}`}
                    className="inline-block rounded-full border border-[#c7b5a7] px-2.5 py-1 text-[11px] leading-tight text-[#6a5142]"
                  >
                    {tagLabel}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.0 }}
          >
            <h1 className="mb-3 text-center font-medium tracking-[-0.03em] text-neutral-900 text-[2rem] leading-tight sm:text-[2.15rem]">
              {meta.title}
            </h1>

            {meta.subtitle ? (
              <p className="mb-4 text-center text-sm leading-relaxed text-neutral-600">{meta.subtitle}</p>
            ) : null}

            {summaryBlurb ? (
              <div className="mobile-pad">
                <TLDR text={summaryBlurb} />
              </div>
            ) : null}

            <article>
              <div className="mobile-pad prose post-body max-w-[720px] mx-auto text-left text-neutral-900 px-4 py-3 sm:px-5 sm:py-5">
                <Markdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>
                  {content}
                </Markdown>
              </div>

              {meta.resources?.length ? (
                <div className="mobile-pad mx-auto max-w-[720px] px-4 pb-12 sm:px-5">
                  <div className="mt-6 border-t border-black/10 pt-6">
                    <div className="flex justify-center">
                      <ResourceIcons resources={meta.resources} showLabels sizeClassName="h-4 w-4" className="justify-center gap-x-5 text-neutral-700" />
                    </div>
                  </div>
                </div>
              ) : null}

              <style jsx global>{`
                .mobile-pad {
                  box-sizing: border-box;
                  width: 100%;
                  margin: 0 auto;
                }

                .mobile-pad img,
                .mobile-pad video,
                .mobile-pad pre,
                .mobile-pad code {
                  max-width: 100%;
                  overflow-wrap: anywhere;
                }

                .prose .katex-display {
                  padding: 0.25rem 0;
                }

                @media (max-width: 639px) {
                  .prose .katex-display {
                    font-size: 0.82em;
                  }
                }

                .post-table-scroll {
                  max-width: 100%;
                  overflow-x: auto;
                }

                .prose .post-table-scroll table {
                  width: 100%;
                  overflow-wrap: normal;
                }

                .prose .post-table-scroll th,
                .prose .post-table-scroll td {
                  padding: 0.45rem 0.5rem !important;
                  text-align: left;
                  vertical-align: top;
                }

                .prose .post-table-scroll th:first-child,
                .prose .post-table-scroll td:first-child {
                  white-space: nowrap;
                }

                .mermaid-rendered svg {
                  max-width: 100%;
                  height: auto;
                }
              `}</style>
            </article>
          </motion.main>
        </div>
      </div>
    </motion.div>
  );
}