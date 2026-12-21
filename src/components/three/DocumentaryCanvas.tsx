"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
import { createEarthTextures } from "@/lib/textures";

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

function HeroEarthBeacon() {
  const tex = useMemo(() => createEarthTextures(), []);
  return (
    <group position={[-8.5, 4.4, -26]}>
      <mesh>
        <sphereGeometry args={[0.55, 36, 36]} />
        <meshStandardMaterial map={tex.albedo} roughness={0.48} emissive="#164e96" emissiveIntensity={0.65} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.78, 28, 28]} />
        <meshBasicMaterial
          color="#4cc9f0"
          transparent
          opacity={0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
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
  const { camera, pointer } = useThree();
  const targetPos = useRef(new THREE.Vector3(3.4, 2.0, 5.8));
  const lookAtTarget = useRef(new THREE.Vector3(0.4, 0.1, 0));
  const currentLookAt = useRef(new THREE.Vector3(0.4, 0.1, 0));

  useEffect(() => {
    if (mode === "hero") {
      targetPos.current.set(3.4, 1.85, 5.8);
      lookAtTarget.current.set(-0.6, 0.15, 0);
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
    if (mode === "universe") return;
    const desired = targetPos.current.clone();
    // Subtle Awwwards mouse parallax in opening hero
    if (mode === "hero") {
      desired.x += pointer.x * 0.65;
      desired.y += pointer.y * 0.35;
    }
    const speed = Math.min(1, delta * 2.2);
    camera.position.lerp(desired, speed);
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
        className="fixed inset-0 z-0 flex items-center justify-center bg-[#020307] text-center p-6"
        role="img"
        aria-label="Static deep-space fallback background"
      >
        <div className="max-w-md border border-white/15 bg-[#07142b]/80 p-6">
          <p className="font-mono text-xs tracking-widest text-[#f4c869] uppercase mb-2">
            WebGL Unavailable
          </p>
          <p className="text-sm text-[#f5f1e6]/80">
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
        dpr={[1, 2]}
        camera={{ position: [4.8, 2.8, 8.8], fov: 44, near: 0.1, far: 650 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
        }}
      >
        <SpaceEnvironment />

        <CameraChoreographer
          mode={mode}
          activeChapterIndex={activeChapterIndex}
          selectedSubsystem={selectedSubsystem}
        />

        <group visible={mode === "hero" || mode === "spacecraft"}>
          <group visible={mode === "hero"}>
            <HeroEarthBeacon />
          </group>

          <VoyagerSpacecraft
            selectedSubsystem={selectedSubsystem}
            onSelectSubsystem={mode === "spacecraft" ? onSelectSubsystem : undefined}
            autoRotate={mode === "hero" || !selectedSubsystem}
            showTransmission={true}
            scale={mode === "hero" ? 0.80 : 0.86}
            position={mode === "hero" ? [1.85, -0.15, 0] : [0, 0, 0]}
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
            dampingFactor={0.055}
            minDistance={2.2}
            maxDistance={98}
            enablePan={mode === "universe"}
          />
        )}

        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={0.78} mipmapBlur intensity={0.58} radius={0.55} />
          <Vignette eskil={false} offset={0.22} darkness={0.62} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
