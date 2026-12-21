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
      className="relative z-10 min-h-screen flex flex-col justify-end pb-14 pt-24 px-6 sm:px-12 lg:px-20 pointer-events-none"
    >
      <div className="max-w-2xl pointer-events-auto">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#d5b578] mb-4">
          WE SENT A MESSAGE INTO THE COSMOS. IT IS STILL TRAVELLING.
        </p>

        <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-medium tracking-tight leading-[0.98] text-[#f0ece2] mb-5">
          VOYAGER 1
          <span className="block text-2xl sm:text-3xl lg:text-4xl italic text-[#d5b578] mt-3 font-normal">
            THE LONG WAY OUT.
          </span>
        </h1>

        <p className="text-base sm:text-lg leading-relaxed text-[#e9e5db]/85 max-w-xl mb-8">
          An interstellar journey. A message from Earth. A machine that continues beyond the
          boundaries of the Sun&apos;s influence.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBeginJourney}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#d5b578] text-[#080a0d] font-mono text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#e5c98e] transition-colors cursor-pointer"
          >
            BEGIN THE JOURNEY
            <ArrowDown className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onExploreSpacecraft}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 border border-white/25 bg-[#080a0d]/70 text-[#e9e5db] font-mono text-xs tracking-[0.14em] uppercase hover:border-[#d5b578] hover:text-[#d5b578] transition-colors cursor-pointer backdrop-blur-sm"
          >
            <Compass className="w-4 h-4" />
            EXPLORE THE SPACECRAFT
          </button>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-white/12 pt-4 font-mono text-[10px] tracking-[0.14em] text-[#8e9293] uppercase">
        <span>LAUNCHED SEPTEMBER 5, 1977 · TITAN IIIE-CENTAUR</span>
        <span className="hidden sm:inline">SCROLL TO ENTER THE MISSION TIMELINE ↓</span>
      </div>
    </section>
  );
}
