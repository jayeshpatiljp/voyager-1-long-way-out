"use client";

import React from "react";
import { Pause, Play, Info, Compass } from "lucide-react";
import {
  KEY_HISTORICAL_DATES,
  PLANETS,
  ScaleMode,
  VOYAGER_1_WAYPOINTS,
  VOYAGER_2_WAYPOINTS,
  interpolateTrajectoryAtYear,
} from "@/data/astronomy";

interface UniverseControlsProps {
  isActive: boolean;
  onActivate: () => void;
  year: number;
  onYearChange: (year: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  scaleMode: ScaleMode;
  onScaleModeChange: (mode: ScaleMode) => void;
  showOrbits: boolean;
  onToggleOrbits: () => void;
  showVoyager2: boolean;
  onToggleVoyager2: () => void;
  selectedBody: string | null;
  onSelectBody: (id: string | null) => void;
}

export function UniverseControls({
  isActive,
  onActivate,
  year,
  onYearChange,
  isPlaying,
  onTogglePlay,
  scaleMode,
  onScaleModeChange,
  showOrbits,
  onToggleOrbits,
  showVoyager2,
  onToggleVoyager2,
  selectedBody,
  onSelectBody,
}: UniverseControlsProps) {
  const v1 = interpolateTrajectoryAtYear(VOYAGER_1_WAYPOINTS, year, scaleMode);
  const v2 = interpolateTrajectoryAtYear(VOYAGER_2_WAYPOINTS, year, scaleMode);

  const selectedPlanet = PLANETS.find((p) => p.id === selectedBody);

  return (
    <section
      id="universe-section"
      aria-label="Interactive 3D Solar System and Voyager trajectories"
      className="relative z-10 min-h-screen flex flex-col justify-between py-20 px-4 sm:px-8 lg:px-12 pointer-events-none"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 pointer-events-auto">
        <div className="bg-[#080a0d]/85 border border-white/12 p-4 sm:p-5 backdrop-blur-md max-w-xl">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#d5b578] uppercase">
              INTERACTIVE 3D HELIOSPHERE & TRAJECTORY
            </span>
            {!isActive && (
              <button
                type="button"
                onClick={onActivate}
                className="px-3 py-1 bg-[#d5b578] text-[#080a0d] font-mono text-[10px] tracking-widest uppercase cursor-pointer hover:bg-[#e5c98e]"
              >
                ENTER 3D EXPLORER
              </button>
            )}
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#f0ece2] mb-2">
            The Outer Solar System &amp; Beyond
          </h2>
          <p className="text-xs sm:text-sm text-[#c4c5c0] leading-relaxed">
            Drag to rotate, scroll to zoom, right-drag to pan, and click any planet or spacecraft.
            Compare Voyager 1&apos;s +35° northward interstellar climb with Voyager 2&apos;s -36°
            southward path.
          </p>
        </div>

        {/* Scale Mode & Disclosure */}
        <div className="bg-[#080a0d]/85 border border-white/12 p-4 backdrop-blur-md max-w-sm">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="font-mono text-[10px] tracking-[0.12em] text-[#9ca1a2] uppercase">
              VIEWING SCALE:
            </span>
            <button
              type="button"
              onClick={() => onScaleModeChange("scientific")}
              className={`px-2 py-1 font-mono text-[10px] uppercase border cursor-pointer ${
                scaleMode === "scientific"
                  ? "bg-[#d5b578] text-[#080a0d] border-[#d5b578]"
                  : "border-white/15 text-[#c4c5c0]"
              }`}
            >
              Scientific
            </button>
            <button
              type="button"
              onClick={() => onScaleModeChange("cinematic")}
              className={`px-2 py-1 font-mono text-[10px] uppercase border cursor-pointer ${
                scaleMode === "cinematic"
                  ? "bg-[#d5b578] text-[#080a0d] border-[#d5b578]"
                  : "border-white/15 text-[#c4c5c0]"
              }`}
            >
              Cinematic
            </button>
          </div>

          <p className="flex items-start gap-2 text-[11px] text-[#9ca1a2] leading-snug">
            <Info className="w-3.5 h-3.5 text-[#d5b578] shrink-0 mt-0.5" />
            <span>
              <strong>Scale Disclosure:</strong> Planetary radii are enlarged and heliocentric
              distances use logarithmic AU compression so 1 AU (Earth) and 173+ AU (Interstellar)
              remain inspectable in one scene.
            </span>
          </p>
        </div>
      </div>

      {/* Selected Body / Spacecraft Detail Card */}
      {selectedBody && (
        <div className="my-auto self-end bg-[#080a0d]/90 border border-[#d5b578]/40 p-5 max-w-sm backdrop-blur-md pointer-events-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] tracking-[0.14em] text-[#d5b578] uppercase">
              SELECTED OBJECT
            </span>
            <button
              type="button"
              onClick={() => onSelectBody(null)}
              className="font-mono text-[10px] text-[#9ca1a2] hover:text-[#e9e5db] cursor-pointer"
            >
              CLOSE ✕
            </button>
          </div>
          {selectedBody === "voyager-1" ? (
            <>
              <h3 className="font-serif text-xl text-[#f0ece2] mb-1">Voyager 1 (JPL -31)</h3>
              <p className="font-mono text-xs text-[#d5b578] mb-2">
                {v1.au.toFixed(2)} AU · Ecliptic Lat {v1.latDeg >= 0 ? "+" : ""}
                {v1.latDeg.toFixed(1)}°
              </p>
              <p className="text-xs text-[#c4c5c0] leading-relaxed">
                Crossed the heliopause on Aug 25, 2012 (~121.6 AU) and reached one light-day from
                Earth on Nov 18, 2026.
              </p>
            </>
          ) : selectedBody === "voyager-2" ? (
            <>
              <h3 className="font-serif text-xl text-[#f0ece2] mb-1">Voyager 2 (JPL -32)</h3>
              <p className="font-mono text-xs text-[#7ea8be] mb-2">
                {v2.au.toFixed(2)} AU · Ecliptic Lat {v2.latDeg.toFixed(1)}°
              </p>
              <p className="text-xs text-[#c4c5c0] leading-relaxed">
                The only spacecraft to visit all four giant planets (Jupiter, Saturn, Uranus,
                Neptune). Crossed the heliopause on Nov 5, 2018 (~119.7 AU).
              </p>
            </>
          ) : selectedBody === "sun" ? (
            <>
              <h3 className="font-serif text-xl text-[#f0ece2] mb-1">The Sun</h3>
              <p className="text-xs text-[#c4c5c0] leading-relaxed">
                Generates the solar wind that carves out the heliosphere — a protective plasma
                bubble extending roughly 120 AU into the interstellar medium.
              </p>
            </>
          ) : selectedBody === "heliopause" ? (
            <>
              <h3 className="font-serif text-xl text-[#f0ece2] mb-1">The Heliopause</h3>
              <p className="text-xs text-[#c4c5c0] leading-relaxed">
                The boundary (~120–122 AU) where the Sun&apos;s outward solar wind pressure balances
                against the cold interstellar plasma between stars.
              </p>
            </>
          ) : selectedPlanet ? (
            <>
              <h3 className="font-serif text-xl text-[#f0ece2] mb-1">{selectedPlanet.name}</h3>
              <p className="text-xs text-[#c4c5c0] leading-relaxed">{selectedPlanet.description}</p>
            </>
          ) : null}
        </div>
      )}

      {/* Bottom Time Controller & Layer Toggles */}
      <div className="bg-[#080a0d]/88 border border-white/12 p-4 sm:p-5 backdrop-blur-md pointer-events-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onActivate();
                onTogglePlay();
              }}
              aria-label={isPlaying ? "Pause time simulation" : "Play time simulation"}
              className="flex items-center gap-2 px-3 py-1.5 bg-[#d5b578] text-[#080a0d] font-mono text-[10px] tracking-widest uppercase cursor-pointer hover:bg-[#e5c98e]"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? "PAUSE" : "PLAY TIMELINE"}
            </button>

            <span className="font-mono text-sm text-[#f0ece2]">
              EPOCH: <strong className="text-[#d5b578]">{Math.floor(year)}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px]">
            <button
              type="button"
              onClick={onToggleOrbits}
              className={`px-2.5 py-1 border uppercase tracking-wider cursor-pointer ${
                showOrbits
                  ? "border-[#d5b578] text-[#d5b578]"
                  : "border-white/15 text-[#8e9293]"
              }`}
            >
              {showOrbits ? "Orbits: ON" : "Orbits: OFF"}
            </button>
            <button
              type="button"
              onClick={onToggleVoyager2}
              className={`px-2.5 py-1 border uppercase tracking-wider cursor-pointer ${
                showVoyager2
                  ? "border-[#7ea8be] text-[#9ec7dc]"
                  : "border-white/15 text-[#8e9293]"
              }`}
            >
              {showVoyager2 ? "Voyager 2: ON" : "Voyager 2: OFF"}
            </button>
            <button
              type="button"
              onClick={onActivate}
              className="flex items-center gap-1.5 px-2.5 py-1 border border-white/20 text-[#e9e5db] hover:border-[#d5b578] uppercase tracking-wider cursor-pointer"
            >
              <Compass className="w-3 h-3" />
              Focus Universe
            </button>
          </div>
        </div>

        {/* Scrubber */}
        <input
          type="range"
          min={1977.68}
          max={2026.97}
          step={0.05}
          value={year}
          aria-label="Mission timeline year"
          onChange={(e) => {
            onActivate();
            onYearChange(parseFloat(e.target.value));
          }}
          className="w-full accent-[#d5b578] cursor-pointer mb-3"
        />

        {/* Key Historical Dates */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {KEY_HISTORICAL_DATES.map((d) => {
            const active = Math.abs(year - d.year) < 0.8;
            return (
              <button
                key={d.label}
                type="button"
                onClick={() => {
                  onActivate();
                  onYearChange(d.year);
                }}
                className={`px-2 py-1.5 text-left border transition-colors cursor-pointer ${
                  active
                    ? "border-[#d5b578] bg-[#d5b578]/15"
                    : "border-white/10 hover:border-white/30"
                }`}
              >
                <span className="block font-mono text-[10px] text-[#d5b578]">{d.label}</span>
                <span className="block text-[11px] text-[#c4c5c0] truncate">{d.title}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
