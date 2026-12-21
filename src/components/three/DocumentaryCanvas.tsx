"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { SpaceEnvironment } from "./SpaceEnvironment";
import { VoyagerSpacecraft } from "./VoyagerSpacecraft";
import { SolarSystemScene } from "./SolarSystemScene";
import { CHAPTERS } from "@/data/chapters";
import { ScaleMode } from "@/data/astronomy";
import { SPACECRAFT_SUBSYSTEMS } from "@/data/spacecraft";

export type ExperienceMode = "hero" | "story" | "universe" | "spacecraft";

interface DocumentaryCanvasProps {
  mode: ExperienceMode;
  activeChapterIndex: number;
  universeYear: number;
  scaleMode: ScaleMode;
  showOrbits: boolean;
  showVoyager2: boolean;
  selectedBody: string | null;
  onSelectBody: (id: string) => void;
  selectedSubsystem: string | null;
  onSelectSubsystem: (id: string) => void;
}

function CameraChoreographer({
  mode,
  activeChapterIndex,
  selectedSubsystem,
}: {
  mode: ExperienceMode;
  activeChapterIndex: number;
  selectedSubsystem: string | null;
}) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(3.2, 2.1, 6.2));
  const lookAtTarget = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (mode === "hero") {
      targetPos.current.set(3.4, 2.0, 5.8);
      lookAtTarget.current.set(0.2, 0.1, 0);
    } else if (mode === "story") {
      const ch = CHAPTERS[activeChapterIndex] ?? CHAPTERS[0];
      targetPos.current.set(...ch.sceneTarget.cameraPos);
      lookAtTarget.current.set(...ch.sceneTarget.cameraTarget);
    } else if (mode === "spacecraft") {
      const sub = SPACECRAFT_SUBSYSTEMS.find((s) => s.id === selectedSubsystem);
      if (sub) {
        targetPos.current.set(...sub.focusOffset);
        lookAtTarget.current.set(0, 0, 0);
      } else {
        targetPos.current.set(4.6, 2.4, 6.2);
        lookAtTarget.current.set(0, 0, 0);
      }
    } else if (mode === "universe") {
      targetPos.current.set(0, 26, 42);
      lookAtTarget.current.set(0, 0, 0);
    }
  }, [mode, activeChapterIndex, selectedSubsystem]);

  useFrame((_, delta) => {
    // In interactive universe mode, let OrbitControls own the camera after initial transition
    if (mode === "universe") return;
    const speed = Math.min(1, delta * 2.4);
    camera.position.lerp(targetPos.current, speed);
    currentLookAt.current.lerp(lookAtTarget.current, speed);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}

export function DocumentaryCanvas({
  mode,
  activeChapterIndex,
  universeYear,
  scaleMode,
  showOrbits,
  showVoyager2,
  selectedBody,
  onSelectBody,
  selectedSubsystem,
  onSelectSubsystem,
}: DocumentaryCanvasProps) {
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) {
    return (
      <div
        className="fixed inset-0 z-0 flex items-center justify-center bg-[#06080b] text-center p-6"
        role="img"
        aria-label="Static deep-space fallback background"
      >
        <div className="max-w-md border border-white/15 bg-[#0c121c]/80 p-6">
          <p className="font-mono text-xs tracking-widest text-[#d5b578] uppercase mb-2">
            WebGL Unavailable
          </p>
          <p className="text-sm text-[#e9e5db]/80">
            Your browser or device does not currently support WebGL 3D rendering. All narrative
            chapters, NASA photographs, telemetry data, and Golden Record archives remain fully
            accessible below.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-0 pointer-events-auto" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [4.8, 2.8, 8.5], fov: 45, near: 0.1, far: 600 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <SpaceEnvironment />

        <CameraChoreographer
          mode={mode}
          activeChapterIndex={activeChapterIndex}
          selectedSubsystem={selectedSubsystem}
        />

        <group visible={mode === "hero" || mode === "spacecraft"}>
          {/* Distant small blue Earth in opening sequence */}
          <group position={[-14, -3.5, -28]} visible={mode === "hero"}>
            <mesh>
              <sphereGeometry args={[0.65, 24, 24]} />
              <meshStandardMaterial
                color="#4a8fe7"
                emissive="#1b4682"
                emissiveIntensity={0.85}
                roughness={0.5}
              />
            </mesh>
          </group>

          <VoyagerSpacecraft
            selectedSubsystem={selectedSubsystem}
            onSelectSubsystem={mode === "spacecraft" ? onSelectSubsystem : undefined}
            autoRotate={mode === "hero" || !selectedSubsystem}
            showTransmission={true}
            scale={mode === "hero" ? 0.92 : 0.85}
            position={mode === "hero" ? [0.6, -0.2, 0] : [0, 0, 0]}
          />
        </group>

        <group visible={mode === "story" || mode === "universe"}>
          <SolarSystemScene
            year={mode === "story" ? CHAPTERS[activeChapterIndex]?.year ?? 1977.68 : universeYear}
            scaleMode={scaleMode}
            showOrbits={showOrbits}
            showVoyager2={showVoyager2}
            showLabels={mode === "universe"}
            selectedBody={selectedBody}
            onSelectBody={onSelectBody}
          />
        </group>

        {(mode === "universe" || mode === "spacecraft") && (
          <OrbitControls
            enableDamping
            dampingFactor={0.06}
            minDistance={2.2}
            maxDistance={95}
            enablePan={mode === "universe"}
          />
        )}

        <EffectComposer>
          <Bloom luminanceThreshold={0.82} mipmapBlur intensity={0.45} radius={0.6} />
          <Vignette eskil={false} offset={0.18} darkness={0.72} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
