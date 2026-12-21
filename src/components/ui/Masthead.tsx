"use client";

import React, { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { spaceAudio } from "@/lib/audio";
import { ExperienceMode } from "@/components/three/DocumentaryCanvas";

interface MastheadProps {
  activeMode: ExperienceMode;
  onSelectMode: (mode: ExperienceMode, sectionId?: string) => void;
}

export function Masthead({ activeMode, onSelectMode }: MastheadProps) {
  const [audioOn, setAudioOn] = useState(false);
  const [volume, setVolume] = useState(0.25);
  const [utcTime, setUtcTime] = useState("--:-- UTC");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hh = String(now.getUTCHours()).padStart(2, "0");
      const mm = String(now.getUTCMinutes()).padStart(2, "0");
      setUtcTime(`${hh}:${mm} UTC`);
    };
    updateClock();
    const id = setInterval(updateClock, 30_000);
    return () => clearInterval(id);
  }, []);

  const handleToggleAudio = () => {
    const next = spaceAudio.toggle();
    setAudioOn(next);
    if (next) spaceAudio.playCarrierPing();
  };

  const navItems: { label: string; mode?: ExperienceMode; sectionId: string }[] = [
    { label: "Story", mode: "story", sectionId: "chapters-section" },
    { label: "3D Universe", mode: "universe", sectionId: "universe-section" },
    { label: "Spacecraft", mode: "spacecraft", sectionId: "spacecraft-section" },
    { label: "Golden Record", sectionId: "golden-record-section" },
    { label: "Telemetry", sectionId: "telemetry-section" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between border-b border-white/12 bg-[#080a0d]/75 backdrop-blur-md">
      <a
        href="#hero-section"
        onClick={(e) => {
          e.preventDefault();
          onSelectMode("hero", "hero-section");
        }}
        className="font-mono text-xs tracking-[0.16em] text-[#e9e5db] hover:text-[#d5b578] transition-colors flex items-center gap-1.5"
      >
        VOYAGER <span className="text-[#d5b578]">·</span> 01
      </a>

      <nav aria-label="Primary documentary sections" className="hidden md:flex items-center gap-6">
        {navItems.map((item) => {
          const active = item.mode && activeMode === item.mode;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                if (item.mode) onSelectMode(item.mode, item.sectionId);
                else {
                  document.getElementById(item.sectionId)?.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className={`font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                active ? "text-[#d5b578]" : "text-[#9ca1a2] hover:text-[#e9e5db]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-3 sm:gap-4 font-mono text-[10px] tracking-[0.1em] text-[#9ca1a2]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioOn ? "Mute ambient soundscape" : "Enable ambient soundscape"}
            title="Synthesized deep-space ambience (optional)"
            className="flex items-center gap-1.5 px-2.5 py-1 border border-white/15 hover:border-[#d5b578] text-[#e9e5db] transition-colors cursor-pointer"
          >
            {audioOn ? (
              <Volume2 className="w-3.5 h-3.5 text-[#d5b578]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#8e9293]" />
            )}
            <span className="hidden sm:inline">{audioOn ? "AUDIO ON" : "AUDIO OFF"}</span>
          </button>
          {audioOn && (
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              aria-label="Ambient soundscape volume"
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setVolume(v);
                spaceAudio.setVolume(v);
              }}
              className="w-14 accent-[#d5b578] cursor-pointer hidden sm:block"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="signal-pulse" aria-hidden="true" />
          <span className="hidden sm:inline">TRANSMITTING</span>
          <span className="text-[#d9d5ca]">{utcTime}</span>
        </div>
      </div>
    </header>
  );
}
