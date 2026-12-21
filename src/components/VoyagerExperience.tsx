"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExperienceMode } from "@/components/three/DocumentaryCanvas";
import { Masthead } from "@/components/ui/Masthead";
import { OpeningHero } from "@/components/ui/OpeningHero";
import { ChapterOverlay } from "@/components/ui/ChapterOverlay";
import { UniverseControls } from "@/components/ui/UniverseControls";
import { SpacecraftExplorerHUD } from "@/components/ui/SpacecraftExplorerHUD";
import { TelemetryPanel } from "@/components/ui/TelemetryPanel";
import { Footer } from "@/components/ui/Footer";
import { ScaleMode } from "@/data/astronomy";
import { CHAPTERS } from "@/data/chapters";
import { spaceAudio } from "@/lib/audio";

gsap.registerPlugin(ScrollTrigger);

const DocumentaryCanvas = dynamic(
  () => import("@/components/three/DocumentaryCanvas").then((m) => m.DocumentaryCanvas),
  { ssr: false }
);

const GoldenRecordSection = dynamic(
  () => import("@/components/ui/GoldenRecordSection").then((m) => m.GoldenRecordSection),
  { ssr: false }
);

export function VoyagerExperience() {
  const [mode, setMode] = useState<ExperienceMode>("hero");
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [universeYear, setUniverseYear] = useState(2026.97);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState(false);
  const [scaleMode, setScaleMode] = useState<ScaleMode>("scientific");
  const [showOrbits, setShowOrbits] = useState(true);
  const [showVoyager2, setShowVoyager2] = useState(true);
  const [selectedBody, setSelectedBody] = useState<string | null>(null);
  const [selectedSubsystem, setSelectedSubsystem] = useState<string | null>("hga");

  // Section-level ScrollTrigger mode switching (without hijacking scroll)
  useEffect(() => {
    const sections: { id: string; targetMode: ExperienceMode }[] = [
      { id: "hero-section", targetMode: "hero" },
      { id: "chapters-section", targetMode: "story" },
      { id: "universe-section", targetMode: "universe" },
      { id: "spacecraft-section", targetMode: "spacecraft" },
    ];

    const triggers = sections
      .map(({ id, targetMode }) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onEnter: () => setMode(targetMode),
          onEnterBack: () => setMode(targetMode),
        });
      })
      .filter(Boolean);

    return () => {
      triggers.forEach((t) => t?.kill());
    };
  }, []);

  // Timeline animation loop in 3D Universe mode
  useEffect(() => {
    if (!isPlayingTimeline) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setUniverseYear((prev) => {
        const next = prev + dt * 3.2;
        if (next >= 2026.97) {
          setIsPlayingTimeline(false);
          return 2026.97;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingTimeline]);

  const handleSelectMode = useCallback((nextMode: ExperienceMode, sectionId?: string) => {
    setMode(nextMode);
    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleChapterChange = useCallback((idx: number) => {
    setActiveChapterIndex(idx);
    spaceAudio.playCarrierPing();
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Persistent 3D WebGL Canvas */}
      <DocumentaryCanvas
        mode={mode}
        activeChapterIndex={activeChapterIndex}
        universeYear={universeYear}
        scaleMode={scaleMode}
        showOrbits={showOrbits}
        showVoyager2={showVoyager2}
        selectedBody={selectedBody}
        onSelectBody={(id) => setSelectedBody(id)}
        selectedSubsystem={selectedSubsystem}
        onSelectSubsystem={(id) => setSelectedSubsystem(id)}
      />

      {/* Screen-reader live announcement */}
      <div className="sr-only" aria-live="polite">
        {mode === "story"
          ? `Chapter ${activeChapterIndex + 1}: ${CHAPTERS[activeChapterIndex]?.shortTitle}`
          : `Viewing ${mode} mode`}
      </div>

      <Masthead activeMode={mode} onSelectMode={handleSelectMode} />

      <main id="main-content">
        <OpeningHero
          onBeginJourney={() => handleSelectMode("story", "chapters-section")}
          onExploreSpacecraft={() => handleSelectMode("spacecraft", "spacecraft-section")}
        />

        <ChapterOverlay
          activeChapterIndex={activeChapterIndex}
          onChapterChange={handleChapterChange}
        />

        <UniverseControls
          isActive={mode === "universe"}
          onActivate={() => setMode("universe")}
          year={universeYear}
          onYearChange={(y) => {
            setIsPlayingTimeline(false);
            setUniverseYear(y);
          }}
          isPlaying={isPlayingTimeline}
          onTogglePlay={() => {
            if (universeYear >= 2026.9) setUniverseYear(1977.68);
            setIsPlayingTimeline((p) => !p);
          }}
          scaleMode={scaleMode}
          onScaleModeChange={setScaleMode}
          showOrbits={showOrbits}
          onToggleOrbits={() => setShowOrbits((o) => !o)}
          showVoyager2={showVoyager2}
          onToggleVoyager2={() => setShowVoyager2((v) => !v)}
          selectedBody={selectedBody}
          onSelectBody={setSelectedBody}
        />

        <SpacecraftExplorerHUD
          isActive={mode === "spacecraft"}
          onActivate={() => setMode("spacecraft")}
          selectedSubsystem={selectedSubsystem}
          onSelectSubsystem={setSelectedSubsystem}
        />

        <GoldenRecordSection />

        <TelemetryPanel />
      </main>

      <Footer />
    </div>
  );
}
