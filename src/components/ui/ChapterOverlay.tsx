"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS } from "@/data/chapters";
import { ChevronLeft, ChevronRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface ChapterOverlayProps {
  activeChapterIndex: number;
  onChapterChange: (index: number) => void;
}

export function ChapterOverlay({
  activeChapterIndex,
  onChapterChange,
}: ChapterOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [noteLevel, setNoteLevel] = useState<"brief" | "science">("brief");

  useEffect(() => {
    const ctx = gsap.context(() => {
      CHAPTERS.forEach((ch, idx) => {
        const el = document.getElementById(`chapter-card-${ch.id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => onChapterChange(idx),
          onEnterBack: () => onChapterChange(idx),
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, [onChapterChange]);

  const jumpToChapter = (idx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    onChapterChange(clamped);
    const el = document.getElementById(`chapter-card-${CHAPTERS[clamped].id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section
      id="chapters-section"
      ref={containerRef}
      aria-label="Six historical chapters of Voyager 1"
      className="relative z-10 py-16 px-4 sm:px-8 lg:px-16"
    >
      {/* Sticky Chapter Progress & Quick Jump Bar */}
      <div className="sticky top-16 z-20 mb-12 py-3 px-4 bg-[#080a0d]/85 border border-white/12 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#d5b578] uppercase">
            CHAPTER {String(activeChapterIndex + 1).padStart(2, "0")} / 06
          </span>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Jump to chapter">
            {CHAPTERS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={idx === activeChapterIndex}
                aria-label={`Jump to chapter ${c.number}: ${c.shortTitle}`}
                onClick={() => jumpToChapter(idx)}
                className={`h-1 transition-all cursor-pointer ${
                  idx === activeChapterIndex
                    ? "w-10 bg-[#d5b578]"
                    : "w-5 bg-[#747879]/60 hover:bg-[#e9e5db]"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex border border-white/15 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setNoteLevel("brief")}
              className={`px-2.5 py-1 uppercase tracking-wider cursor-pointer ${
                noteLevel === "brief" ? "bg-[#d5b578] text-[#080a0d]" : "text-[#9ca1a2]"
              }`}
            >
              Mission Brief
            </button>
            <button
              type="button"
              onClick={() => setNoteLevel("science")}
              className={`px-2.5 py-1 uppercase tracking-wider cursor-pointer ${
                noteLevel === "science" ? "bg-[#d5b578] text-[#080a0d]" : "text-[#9ca1a2]"
              }`}
            >
              Science Notes
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeChapterIndex === 0}
              onClick={() => jumpToChapter(activeChapterIndex - 1)}
              aria-label="Previous chapter"
              className="p-1.5 border border-white/15 text-[#e9e5db] disabled:opacity-30 hover:border-[#d5b578] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={activeChapterIndex === CHAPTERS.length - 1}
              onClick={() => jumpToChapter(activeChapterIndex + 1)}
              aria-label="Next chapter"
              className="p-1.5 border border-white/15 text-[#e9e5db] disabled:opacity-30 hover:border-[#d5b578] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Continuous Scroll-Driven Narrative Chapters */}
      <div className="space-y-28 lg:space-y-40 max-w-6xl mx-auto">
        {CHAPTERS.map((chapter, idx) => (
          <article
            key={chapter.id}
            id={`chapter-card-${chapter.id}`}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-[#080a0d]/78 border border-white/10 p-6 sm:p-10 backdrop-blur-md"
          >
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#d5b578] uppercase">
                  {chapter.kicker}
                </p>
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#8e9293] uppercase mt-1.5">
                  {chapter.date}
                </p>
              </div>

              <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight leading-[1.08] text-[#f0ece2] whitespace-pre-line">
                {chapter.title}
              </h2>

              <p className="text-base sm:text-lg leading-relaxed text-[#e3e0d8]">
                {chapter.lead}
              </p>

              <p className="text-sm sm:text-base leading-relaxed text-[#c4c5c0]">
                {chapter.body}
              </p>

              {chapter.quote && (
                <blockquote className="border-l-2 border-[#d5b578] pl-4 py-1 my-4 bg-[#0c121c]/60">
                  <p className="font-serif italic text-base text-[#f0ece2]/95 leading-relaxed">
                    &ldquo;{chapter.quote.text}&rdquo;
                  </p>
                  <footer className="font-mono text-[10px] tracking-wider text-[#d5b578] mt-2 uppercase">
                    — {chapter.quote.attribution}
                  </footer>
                </blockquote>
              )}

              <div className="border-l border-[#d5b578] pl-3.5 py-1.5">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#d5b578] uppercase mb-1">
                  {noteLevel === "brief" ? "MISSION BRIEF" : "SCIENCE NOTES"}
                </p>
                <p className="text-xs sm:text-sm text-[#c4c5c0] leading-relaxed">
                  {noteLevel === "brief" ? chapter.missionBrief : chapter.scienceNotes}
                </p>
              </div>

              <p className="font-mono text-[11px] text-[#8e9293] pt-1">
                {chapter.note}
              </p>
            </div>

            <div className="lg:col-span-6">
              <figure className="relative overflow-hidden border border-white/12 bg-[#0c121c]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={chapter.image}
                  alt={chapter.alt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  className="w-full aspect-[4/3] object-cover opacity-90 hover:scale-[1.02] transition-transform duration-700"
                />
                <figcaption className="px-3 py-2 bg-[#080a0d]/90 border-t border-white/10 font-mono text-[10px] tracking-[0.1em] text-[#9ca1a2] flex justify-between items-center">
                  <span>{chapter.credit}</span>
                  <span>CH {chapter.number}</span>
                </figcaption>
              </figure>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
