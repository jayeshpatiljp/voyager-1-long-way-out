"use client";

import React from "react";
import { SPACECRAFT_SUBSYSTEMS, SubsystemStatus } from "@/data/spacecraft";
import { ExternalLink, RotateCcw } from "lucide-react";

interface SpacecraftExplorerHUDProps {
  isActive: boolean;
  onActivate: () => void;
  selectedSubsystem: string | null;
  onSelectSubsystem: (id: string | null) => void;
}

function statusBadgeClass(status: SubsystemStatus): string {
  switch (status) {
    case "ON":
      return "bg-[#b1c4ad]/20 text-[#b1c4ad] border-[#b1c4ad]/40";
    case "DEGRADED":
      return "bg-[#d5b578]/20 text-[#d5b578] border-[#d5b578]/40";
    case "PASSIVE":
      return "bg-[#7ea8be]/20 text-[#9ec7dc] border-[#7ea8be]/40";
    case "OFF":
    default:
      return "bg-white/5 text-[#8e9293] border-white/15";
  }
}

export function SpacecraftExplorerHUD({
  isActive,
  onActivate,
  selectedSubsystem,
  onSelectSubsystem,
}: SpacecraftExplorerHUDProps) {
  const activeItem =
    SPACECRAFT_SUBSYSTEMS.find((s) => s.id === selectedSubsystem) ?? SPACECRAFT_SUBSYSTEMS[0];

  return (
    <section
      id="spacecraft-section"
      aria-label="Interactive 3D Voyager 1 Technical Explorer"
      className="relative z-10 min-h-screen py-20 px-4 sm:px-8 lg:px-12 flex flex-col justify-between pointer-events-none"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pointer-events-auto">
        <div className="bg-[#080a0d]/85 border border-white/12 p-5 backdrop-blur-md max-w-lg">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#d5b578] uppercase mb-2">
            SPACECRAFT TECHNICAL EXPLORER
          </p>
          <h2 className="font-serif text-3xl text-[#f0ece2] mb-2">
            Anatomy of an Interstellar Explorer
          </h2>
          <p className="text-xs sm:text-sm text-[#c4c5c0] leading-relaxed">
            Click directly on Voyager 1&apos;s 3D components or select a subsystem below. To survive
            nearly 50 years on declining plutonium power, most science instruments have been
            intentionally shut down — only MAG and PWS remain active.
          </p>
          {!isActive && (
            <button
              type="button"
              onClick={onActivate}
              className="mt-4 px-4 py-2 bg-[#d5b578] text-[#080a0d] font-mono text-[10px] tracking-widest uppercase cursor-pointer hover:bg-[#e5c98e]"
            >
              INSPECT 3D SPACECRAFT
            </button>
          )}
        </div>
      </div>

      {/* Bottom Split: Subsystem Selector + Detailed Technical Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-auto pointer-events-auto">
        <div className="lg:col-span-5 bg-[#080a0d]/88 border border-white/12 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] tracking-[0.14em] text-[#9ca1a2] uppercase">
              SUBSYSTEMS (10)
            </span>
            {selectedSubsystem && (
              <button
                type="button"
                onClick={() => onSelectSubsystem(null)}
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[#d5b578] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                RESET VIEW
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {SPACECRAFT_SUBSYSTEMS.map((sub) => {
              const selected = activeItem.id === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    onActivate();
                    onSelectSubsystem(sub.id);
                  }}
                  className={`p-2.5 text-left border transition-colors cursor-pointer ${
                    selected
                      ? "border-[#d5b578] bg-[#d5b578]/12"
                      : "border-white/10 hover:border-white/30 bg-[#0c121c]/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-mono text-[10px] text-[#d5b578]">{sub.code}</span>
                    <span
                      className={`px-1.5 py-0.5 font-mono text-[8px] border uppercase ${statusBadgeClass(
                        sub.status
                      )}`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#e9e5db] truncate">{sub.name}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#080a0d]/90 border border-white/12 p-5 sm:p-6 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-mono text-xs tracking-[0.14em] text-[#d5b578] uppercase">
              {activeItem.code} · {activeItem.statusDetail}
            </span>
            <span
              className={`px-2 py-0.5 font-mono text-[10px] border uppercase ${statusBadgeClass(
                activeItem.status
              )}`}
            >
              STATUS: {activeItem.status}
            </span>
          </div>

          <h3 className="font-serif text-2xl text-[#f0ece2] mb-3">{activeItem.name}</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm text-[#c4c5c0] mb-4">
            <div>
              <p className="font-mono text-[10px] text-[#8e9293] uppercase mb-1">PURPOSE</p>
              <p className="leading-relaxed">{activeItem.purpose}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] text-[#8e9293] uppercase mb-1">
                SCIENTIFIC FUNCTION
              </p>
              <p className="leading-relaxed">{activeItem.scientificFunction}</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#e3e0d8] leading-relaxed mb-4">
            <strong className="font-mono text-[10px] text-[#d5b578] uppercase mr-2">
              HISTORICAL ROLE:
            </strong>
            {activeItem.historicalRole}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div className="flex flex-wrap gap-2">
              {activeItem.specs.map((sp) => (
                <span
                  key={sp}
                  className="px-2 py-1 bg-[#0c121c] border border-white/10 font-mono text-[10px] text-[#c4c5c0]"
                >
                  {sp}
                </span>
              ))}
            </div>
            <a
              href={activeItem.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] text-[#d5b578] hover:underline"
            >
              {activeItem.sourceLabel}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
