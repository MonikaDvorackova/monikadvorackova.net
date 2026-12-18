"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ClientBlog from "@/components/ClientBlog";
import PublicationsList, { PUBLICATIONS_DATA } from "@/components/PublicationsList";
import WritingList from "@/components/WritingList";

type ResourceType =
  | "github" | "arxiv" | "wandb" | "mlflow" | "model" | "website"
  | "pdf" | "dataset" | "demo" | "colab" | "kaggle";

type Resource = { type: ResourceType; href: string; label?: string };

interface Post {
  slug: string;
  title: string;
  cardTitle?: string;
  description?: string;
  date: string;
  tags: string[];
  tldr?: string;
  resources?: Resource[];
  readingMinutes?: number;
  type: string;
}

function isResourceArray(v: unknown): v is Resource[] {
  return Array.isArray(v) && v.every(
    (r) =>
      r &&
      typeof r === "object" &&
      typeof (r as Resource).type === "string" &&
      typeof (r as Resource).href === "string"
  );
}

function normalizePosts(data: unknown): Post[] {
  if (!Array.isArray(data)) return [];
  const out: Post[] = [];
  for (const item of data) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.slug !== "string" || typeof obj.title !== "string") continue;
    out.push({
      slug: obj.slug,
      title: obj.title,
      cardTitle: typeof obj.cardTitle === "string" ? obj.cardTitle : undefined,
      description: typeof obj.description === "string" ? obj.description : undefined,
      date: typeof obj.date === "string" ? obj.date : "",
      tags: Array.isArray(obj.tags) ? obj.tags.map(String) : [],
      tldr: typeof obj.tldr === "string" ? obj.tldr : undefined,
      resources: isResourceArray(obj.resources) ? obj.resources : undefined,
      readingMinutes:
        typeof obj.readingMinutes === "number" ? obj.readingMinutes : undefined,
      type: typeof obj.type === "string" ? obj.type : "article",
    });
  }
  return Array.from(new Map(out.map((p) => [p.slug, p])).values());
}

function SectionLabel({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <div className="w-full pb-2 sm:pb-3">
      <h2 id={id} className="text-center text-[9px] sm:text-[10px] font-semibold tracking-[0.18em] uppercase text-black/35">
        {children}
      </h2>
    </div>
  );
}

function SectionPanel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="overflow-visible rounded-2xl bg-white/35 py-3 backdrop-blur-sm sm:py-5"
      style={{
        marginTop: 10,
        paddingLeft: "clamp(0.65rem, 2vw, 1.25rem)",
        paddingRight: "clamp(0.65rem, 2vw, 1.25rem)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.5), 0 6px 28px rgba(0,0,0,0.05)",
      }}
    >
      {children}
    </div>
  );
}

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/posts", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(`GET /api/posts failed: ${res.status} ${text}`);
        }
        const text = await res.text();
        if (!text.trim()) return [];
        try {
          return JSON.parse(text) as unknown;
        } catch (e) {
          console.error("GET /api/posts: invalid or empty JSON", e);
          return [];
        }
      })
      .then((data) => {
        setPosts(normalizePosts(data));
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setTimeout(() => setIsLoaded(true), 300);
      });
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const raw = window.location.hash.replace(/^#/, "");
    if (!["aigov", "software", "writings"].includes(raw)) return;
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(raw);
      if (raw === "writings") section?.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: raw === "writings" ? "auto" : "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [isLoaded]);

  const softwarePosts = posts.filter(
    (p) => p.type === "software" && p.slug !== "atlas" && !/^di[-_]?360(?:[-_]|$)/i.test(p.slug)
  );
  const articlePosts = posts.filter(
    (p) => p.type !== "software" && p.type !== "publication"
  );

  const hasSoftware = true;
  const hasPublications = PUBLICATIONS_DATA.length > 0;
  const publicationsTopPad = hasSoftware;
  const writingsTopPad = hasSoftware || hasPublications;

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-x-clip w-full text-neutral-900">
      <motion.div
        className="flex min-w-0 flex-1 flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <main className="flex min-w-0 flex-1 flex-col py-6 sm:py-10 md:py-12">
          <div className="page-gutter-x w-full max-w-5xl mx-auto flex flex-col pb-6 sm:pb-10">
            {hasSoftware && (
              <motion.section
                id="software"
                className="w-full scroll-mt-20"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 24 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <div className="w-full max-w-3xl mx-auto">
                  <SectionLabel>Research &amp; Software</SectionLabel>
                  <SectionPanel>
                    <ClientBlog posts={[
                      { slug: "agent-reliability-local-labs", title: "AI Agent Reliability from Scratch", date: "2026", tags: ["Agents", "Python", "Evaluation"], description: "Seven local Python labs on approval, state read-back, safe retries, and uncertain outcomes.", resources: [{ type: "github", href: "https://github.com/MonikaDvorackova/ai-agent-reliability-from-scratch", label: "GitHub: AI Agent Reliability from Scratch" }] },
                      { slug: "worldconsistmem-reproduction", title: "WorldConsistMem Experiments", date: "2026", tags: ["World Models", "Evaluation", "Reproducibility"], description: "A reproducible symbolic smoke benchmark for cross-query consistency in evolving synthetic worlds.", resources: [{ type: "github", href: "https://github.com/MonikaDvorackova/worldconsistmem-experiments", label: "GitHub: WorldConsistMem Experiments" }] },
                      { slug: "latent-dynamics-bench", title: "Latent Dynamics Benchmark", date: "2026", tags: ["World Models", "Evaluation", "Python"], description: "Fits a linear dynamics model on seeded synthetic trajectories and measures multi-step rollout error on held-out trajectories against a persistence baseline.", externalHref: "https://github.com/MonikaDvorackova/latent-dynamics-bench" },
                      { slug: "agent-reliability-bench", title: "Agent Reliability Benchmark", date: "2026", tags: ["Agents", "Evaluation", "Python"], description: "A deterministic benchmark for checking whether observed tool-call sequences match the expected protocol.", externalHref: "https://github.com/MonikaDvorackova/agent-reliability-bench" },
                      ...softwarePosts,
                      { slug: "aigov-core-external", title: "AIGov Core", date: "2026", tags: ["Open Source", "Rust", "AI Governance"], description: "Rust engine: append-only decision evidence, policy evaluation, deterministic governance replay, audit exports and verification endpoints.", externalHref: "https://github.com/AIGovDev/aigov-core" },
                      { slug: "decision-reconstructability-research", title: "Decision Reconstructability Research", date: "2026", tags: ["Research", "Auditability"], description: "Published JAIKE paper (DOI: 10.37819/Jaike.26.0013): explains why model outputs alone cannot reconstruct decisions and identifies decision-time evidence needed for audit.", externalHref: "https://doi.org/10.37819/Jaike.26.0013" },
                      { slug: "huggingface-evaluate-lazy-imports", title: "Hugging Face Evaluate — lazy imports · Open PR #833", date: "2026", tags: ["Open Source", "Python", "Performance"], description: "I replaced eager package imports with lazy loading, preserved all 50 public exports, and added regression tests. In a local Python 3.10/macOS benchmark, plain import evaluate fell from 1.419 s to 0.024 s (~59×); some other imports were unchanged or slower. Six focused tests passed. PR #833 is open.", externalHref: "https://github.com/huggingface/evaluate/pull/833" },
                      { slug: "huggingface-datasets-fsspec-contribution", title: "Hugging Face Datasets — User-Agent fix · Open PR #8866", date: "2026", tags: ["Open Source", "Python", "fsspec"], description: "I forwarded DownloadConfig.user_agent through fsspec HTTP/HTTPS requests, preserved explicit User-Agent headers and existing proxy behavior, and added regression tests. 146 tests passed in my local validation. PR #8866 is open.", externalHref: "https://github.com/huggingface/datasets/pull/8866" }
                    ]} />
                  </SectionPanel>
                </div>
              </motion.section>
            )}

            {hasPublications && (
              <div
                className={`w-full${publicationsTopPad ? " mt-7 sm:mt-10" : ""}`}
              >
                <motion.section
                  className="w-full"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 24 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  <div className="w-full max-w-3xl mx-auto">
                    <SectionLabel>Publications</SectionLabel>
                    <SectionPanel>
                      <PublicationsList />
                    </SectionPanel>
                  </div>
                </motion.section>
              </div>
            )}

            {true && (
              <div className={`w-full${writingsTopPad ? " mt-7 sm:mt-10" : ""}`}>
                <motion.section
                  id="writings"
                  aria-labelledby="writings-heading"
                  tabIndex={-1}
                  className="w-full scroll-mt-6"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: isLoaded ? 1 : 0, y: isLoaded ? 0 : 24 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                >
                  <div className="w-full max-w-3xl mx-auto">
                    <SectionLabel id="writings-heading">Writing &amp; Speaking</SectionLabel>
                    <SectionPanel>
                      <WritingList posts={articlePosts} />
                    </SectionPanel>
                  </div>
                </motion.section>
              </div>
            )}
          </div>
        </main>
      </motion.div>
    </div>
  );
}
