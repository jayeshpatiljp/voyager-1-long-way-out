"use client";

import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GoldenRecord3D } from "@/components/three/GoldenRecord3D";
import {
  GOLDEN_RECORD_COVER_SYMBOLS,
  GREETINGS_SAMPLE,
  IMAGE_THEMES,
  MUSIC_SELECTIONS,
  SOUNDS_OF_EARTH,
} from "@/data/goldenRecord";
import { Disc, Eye } from "lucide-react";

type RecordTab = "cover" | "greetings" | "sounds" | "music" | "images";

export function GoldenRecordSection() {
  const [coverOpen, setCoverOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<RecordTab>("cover");

  const tabs: { id: RecordTab; label: string }[] = [
    { id: "cover", label: "Cover Symbols" },
    { id: "greetings", label: "55 Greetings" },
    { id: "sounds", label: "Sounds of Earth" },
    { id: "music", label: "Music (27)" },
    { id: "images", label: "116 Images" },
  ];

  return (
    <section
      id="golden-record-section"
      aria-label="The Voyager Golden Record"
      className="relative z-10 py-24 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[#080a0d] via-[#0b0e14] to-[#080a0d] border-t border-white/12"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#d5b578] uppercase mb-3">
            THE GOLDEN RECORD · TIME CAPSULE
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#f0ece2] leading-tight mb-4">
            A message from one small world, carried into the unknown.
          </h2>
          <p className="text-sm sm:text-base text-[#c4c5c0] leading-relaxed">
            Chaired by Carl Sagan, a NASA committee assembled a 12-inch gold-plated copper disc
            containing sounds, music, spoken greetings in 55 languages, and 116 encoded images of
            Earth. Inspect the protective aluminum cover and the grooved disc below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Dedicated 3D Golden Record Viewer */}
          <div className="lg:col-span-6">
            <div className="relative h-[380px] sm:h-[440px] border border-white/12 bg-[#06080b]">
              <Canvas camera={{ position: [0, 0.3, 4.4], fov: 42 }}>
                <color attach="background" args={["#06080b"]} />
                <ambientLight intensity={0.45} />
                <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff3d6" />
                <pointLight position={[-4, -3, 3]} intensity={0.8} color="#7ea8be" />
                <GoldenRecord3D coverOpen={coverOpen} />
                <OrbitControls enablePan={false} minDistance={2.4} maxDistance={6.5} />
              </Canvas>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                <span className="font-mono text-[10px] text-[#8e9293] bg-[#080a0d]/85 px-2.5 py-1 border border-white/10">
                  DRAG TO ROTATE · SCROLL TO ZOOM
                </span>
                <button
                  type="button"
                  onClick={() => setCoverOpen((v) => !v)}
                  className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#d5b578] text-[#080a0d] font-mono text-[10px] tracking-widest uppercase cursor-pointer hover:bg-[#e5c98e]"
                >
                  {coverOpen ? <Eye className="w-3.5 h-3.5" /> : <Disc className="w-3.5 h-3.5" />}
                  {coverOpen ? "CLOSE COVER" : "INSPECT GOLD DISC"}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Archive Tabs */}
          <div className="lg:col-span-6 bg-[#0c121c]/45 border border-white/12 p-5 sm:p-6">
            <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-4 mb-5" role="tablist">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1.5 font-mono text-[10px] tracking-wider uppercase border cursor-pointer transition-colors ${
                    activeTab === t.id
                      ? "bg-[#d5b578] text-[#080a0d] border-[#d5b578]"
                      : "border-white/15 text-[#9ca1a2] hover:text-[#e9e5db]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === "cover" && (
              <div className="space-y-4">
                {GOLDEN_RECORD_COVER_SYMBOLS.map((sym) => (
                  <div key={sym.id} className="border-l border-[#d5b578]/60 pl-3.5">
                    <p className="font-mono text-[10px] text-[#d5b578] uppercase">{sym.meaning}</p>
                    <h3 className="font-serif text-lg text-[#f0ece2]">{sym.title}</h3>
                    <p className="text-xs text-[#c4c5c0] leading-relaxed mt-1">{sym.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "greetings" && (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                <p className="text-xs text-[#8e9293] mb-3">
                  Representative sample from the 55 spoken greetings recorded for the Golden Record:
                </p>
                {GREETINGS_SAMPLE.map((g) => (
                  <div key={g.language} className="p-3 bg-[#080a0d]/70 border border-white/10">
                    <div className="flex justify-between font-mono text-[10px] text-[#d5b578] mb-1">
                      <span>{g.language.toUpperCase()}</span>
                      <span className="text-[#8e9293]">{g.speaker}</span>
                    </div>
                    <p className="text-xs text-[#e9e5db] italic">&ldquo;{g.text}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "sounds" && (
              <ul className="space-y-2 text-xs sm:text-sm text-[#c4c5c0]">
                {SOUNDS_OF_EARTH.map((s) => (
                  <li key={s} className="flex items-start gap-2.5 py-1.5 border-b border-white/5">
                    <span className="text-[#d5b578] font-mono">·</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === "music" && (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {MUSIC_SELECTIONS.map((m) => (
                  <div key={m.title} className="py-2 border-b border-white/10">
                    <p className="text-sm text-[#f0ece2]">{m.title}</p>
                    <p className="font-mono text-[10px] text-[#d5b578] mt-0.5">{m.artist}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "images" && (
              <div className="space-y-3">
                <p className="text-xs text-[#c4c5c0] leading-relaxed">
                  116 analog-encoded photographs and scientific diagrams were selected to convey
                  humanity, Earth&apos;s biosphere, and our cosmic address:
                </p>
                <ul className="space-y-2 text-xs text-[#e9e5db]">
                  {IMAGE_THEMES.map((theme) => (
                    <li key={theme} className="p-2.5 bg-[#080a0d]/70 border border-white/10">
                      {theme}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
