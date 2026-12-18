"use client";

import type { ReactNode } from "react";
import BlogScrollLock from "@/components/BlogScrollLock";
import { useTimeOfDayLighting } from "@/hooks/useTimeOfDayLighting";

export default function BlogAmbientFrame({ children }: { children: ReactNode }) {
  const { period, transitionsReady } = useTimeOfDayLighting();

  return (
    <div
      className="blog-ambient-palette flex h-dvh min-h-0 flex-col overflow-hidden bg-gradient-to-br from-[#fdf2e9] to-[#f8e9dc]"
      data-time-period={period}
      data-ambient-ready={transitionsReady ? "true" : "false"}
    >
      <BlogScrollLock />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </div>
      <footer className="blog-ambient-surface shrink-0 border-t border-black/10 py-3 text-center text-[10px] font-light leading-snug text-neutral-700">
        © 2027 Monika Dvorackova
      </footer>
    </div>
  );
}
