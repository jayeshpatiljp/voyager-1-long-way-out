"use client";

import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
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
      className="relative z-10 scroll-mt-16 py-24 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[#020307] via-[#071122] to-[#020307] border-t border-white/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#f4c869] uppercase mb-3 flex items-center gap-3">
            <span className="w-6 h-px bg-[#f4c869]" />
            THE GOLDEN RECORD · TIME CAPSULE
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#f5f1e6] leading-tight mb-4">
            A message from one small world,{" "}
            <span className="italic gold-shimmer">carried into the unknown.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#c6cbd4] leading-relaxed">
            Chaired by Carl Sagan, a NASA committee assembled a 12-inch gold-plated copper disc
            containing sounds, music, spoken greetings in 55 languages, and 116 encoded images of
            Earth. Inspect the protective aluminum cover and the grooved disc below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Dedicated 3D Golden Record Studio Viewer */}
          <div className="lg:col-span-6">
            <div className="relative h-[400px] sm:h-[460px] border border-[#f4c869]/25 bg-radial from-[#131d30] via-[#050912] to-[#020307] shadow-[0_0_80px_rgba(244,200,105,0.12)]">
              <Canvas
                camera={{ position: [0, 0.15, 5.25], fov: 42 }}
                gl={{
                  antialias: true,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.22,
                }}
              >
                <color attach="background" args={["#04070e"]} />
                <Environment resolution={256} frames={1} environmentIntensity={1.1}>
                  <Lightformer
                    form="ring"
                    intensity={4}
                    color="#ffe7ad"
                    scale={10}
                    position={[5, 5, 6]}
                    target={[0, 0, 0]}
                  />
                  <Lightformer
                    form="rect"
                    intensity={2.4}
                    color="#e6eefc"
                    scale={[12, 4, 1]}
                    position={[-6, -3, 2]}
                    target={[0, 0, 0]}
                  />
                  <Lightformer
                    form="circle"
                    intensity={3}
                    color="#ffae4a"
                    scale={5}
                    position={[4, -5, 4]}
                    target={[0, 0, 0]}
                  />
                </Environment>
                <ambientLight intensity={0.3} color="#d4c6ab" />
                <directionalLight position={[4, 6, 5]} intensity={2.8} color="#fff1d1" />
                <pointLight position={[-4, -3, 3]} intensity={1.0} color="#ffe2b8" />
                <Sparkles
                  count={55}
                  scale={5.5}
                  size={1.6}
                  speed={0.25}
                  opacity={0.45}
                  color="#f4c869"
                />
                <GoldenRecord3D coverOpen={coverOpen} />
                <OrbitControls enablePan={false} minDistance={2.3} maxDistance={6.5} />
              </Canvas>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                <span className="font-mono text-[10px] text-[#939aa6] bg-[#020307]/85 px-2.5 py-1 border border-white/10 backdrop-blur-sm">
                  DRAG TO ROTATE · SCROLL TO ZOOM
                </span>
                <button
                  type="button"
                  onClick={() => setCoverOpen((v) => !v)}
                  className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-[#f4c869] to-[#d99a32] text-[#020307] font-mono text-[10px] font-semibold tracking-widest uppercase cursor-pointer hover:shadow-[0_0_24px_rgba(244,200,105,0.45)] transition-all"
                >
                  {coverOpen ? <Eye className="w-3.5 h-3.5" /> : <Disc className="w-3.5 h-3.5" />}
                  {coverOpen ? "CLOSE COVER" : "INSPECT GOLD DISC"}
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Archive Tabs */}
          <div className="lg:col-span-6 bg-[#040914]/75 border border-white/12 p-5 sm:p-7 backdrop-blur-md">
            <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-4 mb-5" role="tablist">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-3 py-1.5 font-mono text-[10px] tracking-wider uppercase border cursor-pointer transition-all ${
                    activeTab === t.id
                      ? "bg-[#f4c869] text-[#020307] border-[#f4c869] font-medium"
                      : "border-white/15 text-[#939aa6] hover:text-[#f5f1e6] hover:border-[#4cc9f0]/45"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === "cover" && (
              <div className="space-y-4">
                {GOLDEN_RECORD_COVER_SYMBOLS.map((sym) => (
                  <div key={sym.id} className="border-l-2 border-[#f4c869]/70 pl-4">
                    <p className="font-mono text-[10px] text-[#f4c869] uppercase">{sym.meaning}</p>
                    <h3 className="font-serif text-lg text-[#f5f1e6]">{sym.title}</h3>
                    <p className="text-xs text-[#c6cbd4] leading-relaxed mt-1">{sym.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "greetings" && (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                <p className="text-xs text-[#939aa6] mb-3">
                  Representative sample from the 55 spoken greetings recorded for the Golden Record:
                </p>
                {GREETINGS_SAMPLE.map((g) => (
                  <div key={g.language} className="p-3 bg-[#020307]/75 border border-white/10">
                    <div className="flex justify-between font-mono text-[10px] text-[#f4c869] mb-1">
                      <span>{g.language.toUpperCase()}</span>
                      <span className="text-[#8ce0ff]/80">{g.speaker}</span>
                    </div>
                    <p className="text-xs text-[#f5f1e6] italic">&ldquo;{g.text}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "sounds" && (
              <ul className="space-y-2 text-xs sm:text-sm text-[#c6cbd4]">
                {SOUNDS_OF_EARTH.map((s) => (
                  <li key={s} className="flex items-start gap-2.5 py-1.5 border-b border-white/5">
                    <span className="text-[#f4c869] font-mono">·</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === "music" && (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {MUSIC_SELECTIONS.map((m) => (
                  <div key={m.title} className="py-2 border-b border-white/10">
                    <p className="text-sm text-[#f5f1e6]">{m.title}</p>
                    <p className="font-mono text-[10px] text-[#f4c869] mt-0.5">{m.artist}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "images" && (
              <div className="space-y-3">
                <p className="text-xs text-[#c6cbd4] leading-relaxed">
                  116 analog-encoded photographs and scientific diagrams were selected to convey
                  humanity, Earth&apos;s biosphere, and our cosmic address:
                </p>
                <ul className="space-y-2 text-xs text-[#f5f1e6]">
                  {IMAGE_THEMES.map((theme) => (
                    <li key={theme} className="p-2.5 bg-[#020307]/75 border border-white/10">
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
