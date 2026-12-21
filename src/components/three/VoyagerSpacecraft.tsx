"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

interface VoyagerSpacecraftProps {
  selectedSubsystem?: string | null;
  onSelectSubsystem?: (id: string) => void;
  autoRotate?: boolean;
  showTransmission?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export function VoyagerSpacecraft({
  selectedSubsystem = null,
  onSelectSubsystem,
  autoRotate = true,
  showTransmission = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0.25, -0.45, 0.12],
}: VoyagerSpacecraftProps) {
  const rootRef = useRef<THREE.Group>(null);
  const pulseRing1Ref = useRef<THREE.Mesh>(null);
  const pulseRing2Ref = useRef<THREE.Mesh>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Parabolic High-Gain Antenna dish profile (3.7m diameter -> radius 1.85)
  const dishGeometry = useMemo(() => {
    const points: THREE.Vector2[] = [];
    const radius = 1.85;
    const depth = 0.42;
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const r = t * radius;
      const y = depth * (t * t);
      points.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(points, 48);
  }, []);

  const handleSelect = (id: string) => (e: ThreeEvent<MouseEvent>) => {
    if (!onSelectSubsystem) return;
    e.stopPropagation();
    onSelectSubsystem(id);
  };

  const handleHover = (id: string | null) => (e: ThreeEvent<PointerEvent>) => {
    if (!onSelectSubsystem) return;
    e.stopPropagation();
    setHoveredId(id);
    if (typeof document !== "undefined") {
      document.body.style.cursor = id ? "pointer" : "auto";
    }
  };

  const isHighlighted = (id: string) => selectedSubsystem === id || hoveredId === id;

  useFrame((state, delta) => {
    if (autoRotate && rootRef.current) {
      rootRef.current.rotation.y += delta * 0.08;
    }
    if (showTransmission && pulseRing1Ref.current && pulseRing2Ref.current) {
      const t = state.clock.elapsedTime * 0.55;
      const p1 = t % 1;
      const p2 = (t + 0.5) % 1;

      pulseRing1Ref.current.position.y = 1.2 + p1 * 5.5;
      pulseRing1Ref.current.scale.setScalar(0.35 + p1 * 2.4);
      (pulseRing1Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - p1) * 0.35;

      pulseRing2Ref.current.position.y = 1.2 + p2 * 5.5;
      pulseRing2Ref.current.scale.setScalar(0.35 + p2 * 2.4);
      (pulseRing2Ref.current.material as THREE.MeshBasicMaterial).opacity = (1 - p2) * 0.35;
    }
  });

  const goldFoilEmissive = (id: string) => (isHighlighted(id) ? "#d5b578" : "#000000");
  const goldFoilEmissiveIntensity = (id: string) => (isHighlighted(id) ? 0.38 : 0);

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* ==================== 1. HIGH-GAIN PARABOLIC ANTENNA (HGA) ==================== */}
      <group
        position={[0, 0.25, 0]}
        onClick={handleSelect("hga")}
        onPointerOver={handleHover("hga")}
        onPointerOut={handleHover(null)}
      >
        <mesh geometry={dishGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color="#e7e4dc"
            roughness={0.52}
            metalness={0.12}
            side={THREE.DoubleSide}
            emissive={goldFoilEmissive("hga")}
            emissiveIntensity={goldFoilEmissiveIntensity("hga")}
          />
        </mesh>

        {/* Dish rim ring */}
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.025, 10, 48]} />
          <meshStandardMaterial color="#b7b3a8" metalness={0.6} roughness={0.35} />
        </mesh>

        {/* Radial back structural ribs */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <mesh
              key={`rib-${i}`}
              position={[Math.cos(angle) * 0.92, 0.09, Math.sin(angle) * 0.92]}
              rotation={[0, -angle, -0.22]}
            >
              <boxGeometry args={[1.75, 0.04, 0.022]} />
              <meshStandardMaterial color="#8f9396" metalness={0.65} roughness={0.4} />
            </mesh>
          );
        })}

        {/* Central feed horn */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.11, 0.16, 0.26, 16]} />
          <meshStandardMaterial color="#2a2d32" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Subreflector + 3 tripod feed struts */}
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.24, 0.08, 0.12, 24]} />
          <meshStandardMaterial color="#d9d6ce" metalness={0.4} roughness={0.4} />
        </mesh>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2 + 0.3;
          const x1 = Math.cos(a) * 1.18;
          const z1 = Math.sin(a) * 1.18;
          return (
            <mesh
              key={`strut-${i}`}
              position={[x1 * 0.5, 0.65, z1 * 0.5]}
              rotation={[z1 * 0.68, 0, -x1 * 0.68]}
            >
              <cylinderGeometry args={[0.016, 0.016, 1.48, 8]} />
              <meshStandardMaterial color="#b4b7ba" metalness={0.75} roughness={0.3} />
            </mesh>
          );
        })}
      </group>

      {/* Subtle radio transmission waves along HGA boresight */}
      {showTransmission && (
        <group>
          <mesh ref={pulseRing1Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.5, 0]}>
            <ringGeometry args={[0.42, 0.46, 48]} />
            <meshBasicMaterial
              color="#d5b578"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh ref={pulseRing2Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 3.5, 0]}>
            <ringGeometry args={[0.42, 0.46, 48]} />
            <meshBasicMaterial
              color="#b1c4ad"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* ==================== 2. DECAGONAL SPACECRAFT BUS ==================== */}
      <group position={[0, -0.08, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.5, 10]} />
          <meshStandardMaterial color="#c99b3b" metalness={0.82} roughness={0.32} />
        </mesh>
        {/* Thermal louvers around bus */}
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh
              key={`louver-${i}`}
              position={[Math.cos(a) * 0.91, 0, Math.sin(a) * 0.91]}
              rotation={[0, -a + Math.PI / 2, 0]}
            >
              <boxGeometry args={[0.42, 0.28, 0.03]} />
              <meshStandardMaterial color="#25282e" metalness={0.75} roughness={0.38} />
            </mesh>
          );
        })}
        {/* Lower electronics bay ring */}
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.62, 0.52, 0.16, 10]} />
          <meshStandardMaterial color="#1c1f24" metalness={0.6} roughness={0.45} />
        </mesh>
      </group>

      {/* ==================== 3. THE GOLDEN RECORD ==================== */}
      <group
        position={[0.78, -0.08, 0.52]}
        rotation={[0, 0.58, Math.PI / 2]}
        onClick={handleSelect("golden-record")}
        onPointerOver={handleHover("golden-record")}
        onPointerOut={handleHover(null)}
      >
        <mesh>
          <cylinderGeometry args={[0.24, 0.24, 0.04, 32]} />
          <meshStandardMaterial
            color="#e3be67"
            metalness={0.92}
            roughness={0.18}
            emissive={isHighlighted("golden-record") ? "#d5b578" : "#3a2a0a"}
            emissiveIntensity={isHighlighted("golden-record") ? 0.6 : 0.15}
          />
        </mesh>
        <mesh position={[0, 0.024, 0]}>
          <ringGeometry args={[0.04, 0.21, 32]} />
          <meshStandardMaterial color="#f0d58a" metalness={0.95} roughness={0.15} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* ==================== 4. 3x MHW-RTG POWER BOOM ==================== */}
      <group
        position={[0.75, -0.15, -0.45]}
        rotation={[0, -0.5, -0.22]}
        onClick={handleSelect("rtg")}
        onPointerOver={handleHover("rtg")}
        onPointerOut={handleHover(null)}
      >
        {/* RTG support boom */}
        <mesh position={[1.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.055, 2.3, 8]} />
          <meshStandardMaterial color="#8c9094" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* 3 MHW-RTG cylinders in tandem */}
        {[1.35, 1.85, 2.35].map((xPos, idx) => (
          <group key={`rtg-${idx}`} position={[xPos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.16, 0.16, 0.44, 16]} />
              <meshStandardMaterial
                color="#1c1f24"
                metalness={0.5}
                roughness={0.5}
                emissive={goldFoilEmissive("rtg")}
                emissiveIntensity={goldFoilEmissiveIntensity("rtg")}
              />
            </mesh>
            {/* Cooling fins */}
            {[0, 1, 2, 3].map((f) => {
              const fa = (f / 4) * Math.PI * 2;
              return (
                <mesh key={`fin-${f}`} position={[Math.cos(fa) * 0.17, 0, Math.sin(fa) * 0.17]} rotation={[0, -fa, 0]}>
                  <boxGeometry args={[0.08, 0.4, 0.015]} />
                  <meshStandardMaterial color="#2b2f36" metalness={0.6} roughness={0.4} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* ==================== 5. 13-METER MAGNETOMETER BOOM ==================== */}
      <group
        position={[0.7, -0.05, 0.65]}
        rotation={[0.06, -0.75, 0.04]}
        onClick={handleSelect("mag")}
        onPointerOver={handleHover("mag")}
        onPointerOut={handleHover(null)}
      >
        {/* Long triangular fiberglass truss */}
        <mesh position={[3.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.045, 6.4, 6]} />
          <meshStandardMaterial
            color="#a7aab0"
            metalness={0.45}
            roughness={0.45}
            emissive={goldFoilEmissive("mag")}
            emissiveIntensity={goldFoilEmissiveIntensity("mag")}
          />
        </mesh>
        {/* Truss cross rings */}
        {[1.0, 2.0, 3.0, 4.0, 5.0, 6.0].map((x) => (
          <mesh key={`truss-${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.065, 0.008, 6, 3]} />
            <meshStandardMaterial color="#7e8287" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {/* Mid-span & tip fluxgate sensors */}
        <mesh position={[3.8, 0, 0]}>
          <boxGeometry args={[0.16, 0.1, 0.1]} />
          <meshStandardMaterial color="#d5b578" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[6.4, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.22, 12]} />
          <meshStandardMaterial
            color="#d5b578"
            metalness={0.8}
            roughness={0.25}
            emissive={goldFoilEmissive("mag")}
            emissiveIntensity={goldFoilEmissiveIntensity("mag")}
          />
        </mesh>
      </group>

      {/* ==================== 6. SCIENCE SCAN PLATFORM BOOM ==================== */}
      <group position={[-0.78, -0.1, 0.15]} rotation={[0, 0.12, 0.08]}>
        {/* Science boom */}
        <mesh position={[-1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.055, 2.1, 8]} />
          <meshStandardMaterial color="#8f9398" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Scan platform head */}
        <group position={[-2.15, 0.05, 0]}>
          <mesh>
            <boxGeometry args={[0.38, 0.32, 0.36]} />
            <meshStandardMaterial color="#23262c" metalness={0.65} roughness={0.4} />
          </mesh>

          {/* ISS Narrow & Wide Angle Cameras */}
          <group
            position={[-0.22, 0.14, 0.12]}
            onClick={handleSelect("iss")}
            onPointerOver={handleHover("iss")}
            onPointerOut={handleHover(null)}
          >
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.09, 0.42, 16]} />
              <meshStandardMaterial
                color="#d8d6cf"
                metalness={0.5}
                roughness={0.35}
                emissive={goldFoilEmissive("iss")}
                emissiveIntensity={goldFoilEmissiveIntensity("iss")}
              />
            </mesh>
            <mesh position={[-0.04, -0.14, -0.12]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.06, 0.24, 14]} />
              <meshStandardMaterial color="#b4b2aa" metalness={0.5} roughness={0.35} />
            </mesh>
          </group>

          {/* IRIS Infrared Spectrometer */}
          <mesh
            position={[-0.18, -0.12, -0.1]}
            rotation={[0, 0, Math.PI / 2]}
            onClick={handleSelect("iris")}
            onPointerOver={handleHover("iris")}
            onPointerOut={handleHover(null)}
          >
            <cylinderGeometry args={[0.11, 0.09, 0.28, 16]} />
            <meshStandardMaterial
              color="#c89b3b"
              metalness={0.8}
              roughness={0.3}
              emissive={goldFoilEmissive("iris")}
              emissiveIntensity={goldFoilEmissiveIntensity("iris")}
            />
          </mesh>
        </group>

        {/* Boom-mounted Particle Instruments: CRS, LECP, PLS */}
        <mesh
          position={[-0.85, 0.14, 0.16]}
          onClick={handleSelect("crs")}
          onPointerOver={handleHover("crs")}
          onPointerOut={handleHover(null)}
        >
          <boxGeometry args={[0.24, 0.18, 0.22]} />
          <meshStandardMaterial
            color="#393e46"
            metalness={0.6}
            roughness={0.4}
            emissive={goldFoilEmissive("crs")}
            emissiveIntensity={goldFoilEmissiveIntensity("crs")}
          />
        </mesh>

        <mesh
          position={[-1.35, -0.14, 0.18]}
          onClick={handleSelect("lecp")}
          onPointerOver={handleHover("lecp")}
          onPointerOut={handleHover(null)}
        >
          <cylinderGeometry args={[0.11, 0.11, 0.22, 14]} />
          <meshStandardMaterial
            color="#7a7f86"
            metalness={0.7}
            roughness={0.35}
            emissive={goldFoilEmissive("lecp")}
            emissiveIntensity={goldFoilEmissiveIntensity("lecp")}
          />
        </mesh>

        <mesh
          position={[-0.65, 0.16, -0.18]}
          onClick={handleSelect("pls")}
          onPointerOver={handleHover("pls")}
          onPointerOut={handleHover(null)}
        >
          <cylinderGeometry args={[0.09, 0.12, 0.16, 12]} />
          <meshStandardMaterial
            color="#4a4e54"
            metalness={0.65}
            roughness={0.4}
            emissive={goldFoilEmissive("pls")}
            emissiveIntensity={goldFoilEmissiveIntensity("pls")}
          />
        </mesh>
      </group>

      {/* ==================== 7. PWS TWIN 10-METER V-ANTENNAS ==================== */}
      <group
        position={[-0.35, -0.34, -0.7]}
        onClick={handleSelect("pws")}
        onPointerOver={handleHover("pws")}
        onPointerOut={handleHover(null)}
      >
        <mesh position={[-1.3, -0.75, -1.3]} rotation={[0.45, 0, 0.88]}>
          <cylinderGeometry args={[0.01, 0.014, 3.6, 6]} />
          <meshStandardMaterial
            color="#d5b578"
            metalness={0.85}
            roughness={0.25}
            emissive={goldFoilEmissive("pws")}
            emissiveIntensity={goldFoilEmissiveIntensity("pws")}
          />
        </mesh>
        <mesh position={[1.3, -0.75, -1.3]} rotation={[0.45, 0, -0.88]}>
          <cylinderGeometry args={[0.01, 0.014, 3.6, 6]} />
          <meshStandardMaterial
            color="#d5b578"
            metalness={0.85}
            roughness={0.25}
            emissive={goldFoilEmissive("pws")}
            emissiveIntensity={goldFoilEmissiveIntensity("pws")}
          />
        </mesh>
      </group>
    </group>
  );
}
