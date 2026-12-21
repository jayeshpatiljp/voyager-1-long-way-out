"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface GoldenRecord3DProps {
  coverOpen: boolean;
}

function createCoverTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Brushed gold-anodized aluminum background
  const grad = ctx.createRadialGradient(size / 2, size / 2, 40, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "#e5c470");
  grad.addColorStop(0.7, "#cfa54c");
  grad.addColorStop(1, "#a67f2e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "#2b200a";
  ctx.fillStyle = "#2b200a";
  ctx.lineWidth = 3;

  // Outer etched rim
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
  ctx.stroke();

  // 1. Top-Left: Disc & Stylus Diagram
  ctx.beginPath();
  ctx.arc(280, 280, 120, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(280, 280, 18, 0, Math.PI * 2);
  ctx.stroke();
  // Stylus arm
  ctx.beginPath();
  ctx.moveTo(410, 210);
  ctx.lineTo(315, 295);
  ctx.stroke();

  // 2. Top-Right: Video Waveform & Raster Scan
  ctx.strokeRect(590, 180, 220, 140);
  ctx.beginPath();
  for (let x = 0; x < 200; x += 6) {
    const y = 250 + Math.sin(x * 0.25) * 28 + Math.cos(x * 0.11) * 14;
    if (x === 0) ctx.moveTo(600 + x, y);
    else ctx.lineTo(600 + x, y);
  }
  ctx.stroke();

  // Calibration circle (center-right)
  ctx.strokeRect(640, 360, 140, 140);
  ctx.beginPath();
  ctx.arc(710, 430, 44, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Bottom-Left: 14-Pulsar Galactic Map
  const px = 310;
  const py = 690;
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + 0.2;
    const len = 70 + ((i * 37) % 110);
    const ex = px + Math.cos(angle) * len;
    const ey = py + Math.sin(angle) * len;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    // Binary tick marks
    for (let t = 1; t <= 4; t++) {
      const mx = px + Math.cos(angle) * (len * (0.35 + t * 0.12));
      const my = py + Math.sin(angle) * (len * (0.35 + t * 0.12));
      const nx = -Math.sin(angle) * 6;
      const ny = Math.cos(angle) * 6;
      ctx.beginPath();
      ctx.moveTo(mx - nx, my - ny);
      ctx.lineTo(mx + nx, my + ny);
      ctx.stroke();
    }
  }

  // 4. Bottom-Right: Hydrogen Hyperfine Transition
  ctx.beginPath();
  ctx.arc(640, 720, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(780, 720, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(682, 720);
  ctx.lineTo(738, 720);
  ctx.stroke();
  // Spin arrows
  ctx.beginPath();
  ctx.moveTo(640, 670);
  ctx.lineTo(640, 645);
  ctx.moveTo(780, 770);
  ctx.lineTo(780, 795);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createDiscTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "#f2d688");
  grad.addColorStop(0.28, "#d4a84f");
  grad.addColorStop(0.95, "#e8c56e");
  grad.addColorStop(1, "#9c7426");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine phonograph grooves
  for (let r = 160; r < 490; r += 4) {
    ctx.strokeStyle = r % 16 === 0 ? "rgba(60, 40, 10, 0.28)" : "rgba(255, 240, 190, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center label engraving
  ctx.fillStyle = "#5c4212";
  ctx.font = "600 18px monospace";
  ctx.textAlign = "center";
  ctx.fillText("THE SOUNDS OF EARTH", size / 2, size / 2 - 48);
  ctx.font = "500 13px monospace";
  ctx.fillText("VOYAGER · NASA · JPL", size / 2, size / 2 + 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function GoldenRecord3D({ coverOpen }: GoldenRecord3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coverRef = useRef<THREE.Group>(null);

  const coverTexture = useMemo(() => createCoverTexture(), []);
  const discTexture = useMemo(() => createDiscTexture(), []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Gentle museum-showcase oscillation so the engraved face & grooves stay toward the viewer
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.36;
      groupRef.current.rotation.x = 0.14 + Math.cos(state.clock.elapsedTime * 0.35) * 0.06;
    }
    if (coverRef.current) {
      const targetZ = coverOpen ? 0.95 : 0.1;
      const targetX = coverOpen ? 1.45 : 0;
      coverRef.current.position.z += (targetZ - coverRef.current.position.z) * Math.min(1, delta * 5);
      coverRef.current.position.x += (targetX - coverRef.current.position.x) * Math.min(1, delta * 5);
    }
  });

  return (
    <group ref={groupRef} rotation={[0.2, -0.3, 0]}>
      {/* Gold-plated Copper Disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 0.06, 64]} />
        <meshStandardMaterial
          map={discTexture}
          metalness={0.92}
          roughness={0.22}
          color="#f0cf7b"
        />
      </mesh>
      {/* Center spindle hole */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 24]} />
        <meshStandardMaterial color="#080a0d" roughness={0.9} />
      </mesh>

      {/* Protective Aluminum Cover with Etched Diagrams */}
      <group ref={coverRef} position={[0, 0, 0.12]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.64, 1.64, 0.04, 64]} />
          <meshStandardMaterial
            map={coverTexture}
            metalness={0.86}
            roughness={0.28}
            color="#e8c674"
          />
        </mesh>
      </group>
    </group>
  );
}
