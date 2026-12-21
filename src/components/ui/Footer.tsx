"use client";

import React from "react";
import { ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/12 bg-[#080a0d] py-8 px-4 sm:px-8 lg:px-16">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[10px] tracking-[0.1em] text-[#8e9293]">
        <div className="space-y-1">
          <p className="text-[#e9e5db]">
            AN INDEPENDENT EDUCATIONAL EXPERIENCE ABOUT NASA&apos;S VOYAGER 1 MISSION.
          </p>
          <p>
            Not affiliated with or endorsed by NASA or the Jet Propulsion Laboratory. Imagery
            credited to NASA / JPL-Caltech.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <a
            href="https://science.nasa.gov/mission/voyager/voyager-1/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#d5b578] hover:text-[#e9e5db]"
          >
            NASA VOYAGER 1 <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://ssd.jpl.nasa.gov/horizons/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#d5b578] hover:text-[#e9e5db]"
          >
            JPL HORIZONS <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
