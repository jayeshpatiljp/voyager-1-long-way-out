"use client";

import React from "react";
import { ArrowDown, Compass } from "lucide-react";

interface OpeningHeroProps {
  onBeginJourney: () => void;
  onExploreSpacecraft: () => void;
}

export function OpeningHero({ onBeginJourney, onExploreSpacecraft }: OpeningHeroProps) {
  return (
    <section
      id="hero-section"
      aria-label="Opening sequence"
      className="relative z-10 min-h-screen flex flex-col justify-between pb-10 pt-24 px-6 sm:px-12 lg:px-20 pointer-events-none"
    >
      {/* Subtle top-left mission beacon leaving center/right wide open for 3D Voyager 1 */}
      <div className="flex flex-wrap items-center gap-3 pointer-events-auto">
        <span className="inline-flex items-center gap-2 px-3 py-1 border border-[#4cc9f0]/30 bg-[#07142b]/55 backdrop-blur-md font-mono text-[10px] tracking-[0.18em] text-[#8ce0ff] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4cc9f0] shadow-[0_0_8px_#4cc9f0]" />
          INTERSTELLAR · &gt;173 AU · 1+ LIGHT-DAY
        </span>
        <span className="hidden sm:inline font-mono text-[10px] tracking-[0.18em] text-[#939aa6] uppercase">
          RA 17H 16M · DEC +12°02′ · OPHIUCHUS
        </span>
      </div>

      {/* Bottom-left dramatic editorial lockup */}
      <div className="max-w-2xl pointer-events-auto my-auto pt-24 sm:pt-32">
        <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#f4c869]/90 mb-5 flex items-center gap-3">
          <span className="w-8 h-px bg-[#f4c869]/70" />
          WE SENT A MESSAGE INTO THE COSMOS. IT IS STILL TRAVELLING.
        </p>

        <h1 className="font-serif text-6xl sm:text-7xl lg:text-[6.5rem] font-medium tracking-[-0.03em] leading-[0.92] text-[#f5f1e6] mb-5 drop-shadow-[0_6px_32px_rgba(0,0,0,0.85)]">
          VOYAGER 1
          <span className="block text-2xl sm:text-4xl lg:text-[2.6rem] italic mt-3 font-normal tracking-normal gold-shimmer">
            The long way out.
          </span>
        </h1>

        <p className="text-base sm:text-lg leading-relaxed text-[#f5f1e6]/80 max-w-lg mb-9 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          An interstellar journey. A message from Earth. A machine that continues beyond the
          boundaries of the Sun&apos;s influence.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBeginJourney}
            className="group inline-flex items-center gap-3 px-7 py-4 bg-gradient-to-r from-[#f4c869] via-[#ffe099] to-[#d99a32] text-[#020307] font-mono text-xs font-semibold tracking-[0.16em] uppercase hover:shadow-[0_0_32px_rgba(244,200,105,0.45)] transition-all duration-300 cursor-pointer"
          >
            BEGIN THE JOURNEY
            <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={onExploreSpacecraft}
            className="inline-flex items-center gap-2.5 px-7 py-4 border border-[#4cc9f0]/35 bg-[#07142b]/45 text-[#f5f1e6] font-mono text-xs tracking-[0.16em] uppercase hover:border-[#f4c869] hover:text-[#f4c869] transition-all duration-300 cursor-pointer backdrop-blur-md"
          >
            <Compass className="w-4 h-4" />
            EXPLORE THE SPACECRAFT
          </button>
        </div>
      </div>

      {/* Bottom hairline telemetry bar */}
      <div className="mt-10 flex items-center justify-between border-t border-white/12 pt-4 font-mono text-[10px] tracking-[0.16em] text-[#939aa6] uppercase">
        <span>LAUNCHED SEP 5, 1977 · TITAN IIIE-CENTAUR</span>
        <span className="hidden sm:inline text-[#f4c869]/80">
          SCROLL TO TRAVERSE THE SOLAR SYSTEM ↓
        </span>
      </div>
    </section>
  );
}
