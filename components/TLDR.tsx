"use client";

export default function TLDR({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <section className="article-tldr mt-5 mb-7 rounded-sm border-l-[3px] border-[#9a6f52] bg-[#f2e9df] px-5 py-4">
      <div className="mb-1.5 text-[11px] font-semibold tracking-[0.12em] text-[#76543f]">TL;DR</div>
      <p className="m-0 text-[14px] leading-[1.65] text-neutral-800 whitespace-pre-line">
        {text}
      </p>
    </section>
  );
}
