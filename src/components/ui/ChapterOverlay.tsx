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
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => onChapterChange(idx),
          onEnterBack: () => onChapterChange(idx),
        });

        gsap.fromTo(
          el,
          { opacity: 0.25, y: 42 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "top 40%",
              scrub: 0.6,
            },
          }
        );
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
      className="relative z-10 py-20 px-4 sm:px-8 lg:px-16"
    >
      {/* Minimal Glassmorphic Sticky Chapter Progress Rail */}
      <div className="sticky top-16 z-20 mb-16 py-3 px-5 bg-[#020307]/70 border-b border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#f4c869] uppercase">
            CH {String(activeChapterIndex + 1).padStart(2, "0")} / 06
          </span>
          <div className="flex items-center gap-2" role="tablist" aria-label="Jump to chapter">
            {CHAPTERS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={idx === activeChapterIndex}
                aria-label={`Jump to chapter ${c.number}: ${c.shortTitle}`}
                onClick={() => jumpToChapter(idx)}
                className={`h-[2px] transition-all duration-500 cursor-pointer ${
                  idx === activeChapterIndex
                    ? "w-12 bg-[#f4c869] shadow-[0_0_10px_#f4c869]"
                    : "w-5 bg-white/25 hover:bg-[#4cc9f0]"
                }`}
              />
            ))}
          </div>
          <span className="hidden md:inline font-mono text-[10px] tracking-[0.14em] text-[#f5f1e6]/70 uppercase">
            {CHAPTERS[activeChapterIndex]?.shortTitle}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex border border-white/15 font-mono text-[10px] bg-[#07142b]/40">
            <button
              type="button"
              onClick={() => setNoteLevel("brief")}
              className={`px-3 py-1 uppercase tracking-wider cursor-pointer transition-colors ${
                noteLevel === "brief" ? "bg-[#f4c869] text-[#020307] font-medium" : "text-[#939aa6] hover:text-[#f5f1e6]"
              }`}
            >
              Mission Brief
            </button>
            <button
              type="button"
              onClick={() => setNoteLevel("science")}
              className={`px-3 py-1 uppercase tracking-wider cursor-pointer transition-colors ${
                noteLevel === "science" ? "bg-[#4cc9f0] text-[#020307] font-medium" : "text-[#939aa6] hover:text-[#f5f1e6]"
              }`}
            >
              Science Notes
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeChapterIndex === 0}
              onClick={() => jumpToChapter(activeChapterIndex - 1)}
              aria-label="Previous chapter"
              className="p-1.5 border border-white/15 text-[#f5f1e6] disabled:opacity-30 hover:border-[#f4c869] hover:text-[#f4c869] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={activeChapterIndex === CHAPTERS.length - 1}
              onClick={() => jumpToChapter(activeChapterIndex + 1)}
              aria-label="Next chapter"
              className="p-1.5 border border-white/15 text-[#f5f1e6] disabled:opacity-30 hover:border-[#f4c869] hover:text-[#f4c869] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Alternating Asymmetric Editorial Chapters letting the 3D Cosmos breathe */}
      <div className="space-y-36 lg:space-y-52 max-w-6xl mx-auto">
        {CHAPTERS.map((chapter, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <article
              key={chapter.id}
              id={`chapter-card-${chapter.id}`}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              <div
                className={`lg:col-span-6 space-y-5 p-6 sm:p-8 bg-gradient-to-br from-[#030712]/82 via-[#050b18]/72 to-[#020307]/60 backdrop-blur-lg border-l border-[#f4c869]/45 ${
                  reversed ? "lg:order-2" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#f4c869] uppercase">
                      {chapter.kicker}
                    </p>
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#8ce0ff]/80 uppercase mt-1.5">
                      {chapter.date}
                    </p>
                  </div>
                  <span className="font-serif italic text-3xl text-white/15 select-none">
                    {chapter.number}
                  </span>
                </div>

                <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight leading-[1.05] text-[#f5f1e6] whitespace-pre-line">
                  {chapter.title}
                </h2>

                <p className="text-base sm:text-lg leading-relaxed text-[#f5f1e6]/90">
                  {chapter.lead}
                </p>

                <p className="text-sm sm:text-base leading-relaxed text-[#c6cbd4]">
                  {chapter.body}
                </p>

                {chapter.quote && (
                  <blockquote className="border-l-2 border-[#4cc9f0] pl-5 py-2 my-5 bg-[#07142b]/55">
                    <p className="font-serif italic text-base sm:text-lg text-[#f5f1e6] leading-relaxed">
                      &ldquo;{chapter.quote.text}&rdquo;
                    </p>
                    <footer className="font-mono text-[10px] tracking-[0.14em] text-[#4cc9f0] mt-2 uppercase">
                      — {chapter.quote.attribution}
                    </footer>
                  </blockquote>
                )}

                <div
                  className={`border-l-2 pl-4 py-1.5 ${
                    noteLevel === "brief" ? "border-[#f4c869]" : "border-[#4cc9f0]"
                  }`}
                >
                  <p
                    className={`font-mono text-[10px] tracking-[0.14em] uppercase mb-1 ${
                      noteLevel === "brief" ? "text-[#f4c869]" : "text-[#4cc9f0]"
                    }`}
                  >
                    {noteLevel === "brief" ? "MISSION BRIEF" : "SCIENCE NOTES"}
                  </p>
                  <p className="text-xs sm:text-sm text-[#c6cbd4] leading-relaxed">
                    {noteLevel === "brief" ? chapter.missionBrief : chapter.scienceNotes}
                  </p>
                </div>

                <p className="font-mono text-[11px] text-[#939aa6] pt-1">{chapter.note}</p>
              </div>

              <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                <figure className="group relative overflow-hidden bg-[#020307] shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
                  {/* Delicate gold corner brackets */}
                  <span className="absolute top-0 left-0 w-5 h-5 border-t border-l border-[#f4c869]/70 z-10 pointer-events-none" />
                  <span className="absolute top-0 right-0 w-5 h-5 border-t border-r border-[#f4c869]/70 z-10 pointer-events-none" />
                  <span className="absolute bottom-8 left-0 w-5 h-5 border-b border-l border-[#f4c869]/70 z-10 pointer-events-none" />
                  <span className="absolute bottom-8 right-0 w-5 h-5 border-b border-r border-[#f4c869]/70 z-10 pointer-events-none" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={chapter.image}
                    alt={chapter.alt}
                    loading={idx === 0 ? "eager" : "lazy"}
                    className="w-full aspect-[4/3] object-cover opacity-95 group-hover:scale-[1.04] transition-transform duration-1000 ease-out"
                  />
                  <figcaption className="px-4 py-2.5 bg-[#020307]/90 border-t border-white/10 font-mono text-[10px] tracking-[0.12em] text-[#939aa6] flex justify-between items-center">
                    <span>{chapter.credit}</span>
                    <span className="text-[#f4c869]">CH {chapter.number}</span>
                  </figcaption>
                </figure>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
