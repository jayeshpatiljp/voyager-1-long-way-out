"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SpaceEnvironmentProps {
  starCount?: number;
}

export function SpaceEnvironment({ starCount = 2600 }: SpaceEnvironmentProps) {
  const starsRef = useRef<THREE.Points>(null);

  const starGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    // Deterministic seeded PRNG so SSR/CSR & rerenders stay consistent
    let seed = 19770905;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < starCount; i++) {
      const r = 110 + rand() * 240;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Subtle stellar temperature variation (cool blue-white to warm amber)
      const temp = rand();
      if (temp > 0.85) {
        colors[i * 3] = 0.96;
        colors[i * 3 + 1] = 0.84;
        colors[i * 3 + 2] = 0.68;
      } else if (temp < 0.25) {
        colors[i * 3] = 0.72;
        colors[i * 3 + 1] = 0.82;
        colors[i * 3 + 2] = 0.98;
      } else {
        colors[i * 3] = 0.9;
        colors[i * 3 + 1] = 0.91;
        colors[i * 3 + 2] = 0.94;
      }
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [starCount]);

  useFrame((_, delta) => {
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.0025;
    }
  });

  return (
    <>
      <color attach="background" args={["#06080b"]} />
      <fogExp2 attach="fog" args={["#06080b", 0.0032]} />

      <ambientLight intensity={0.22} color="#8fa8c8" />
      <directionalLight position={[28, 16, 22]} intensity={2.4} color="#fff5e4" />
      <pointLight position={[-18, -10, -16]} intensity={0.45} color="#4d78b8" />

      <points ref={starsRef} geometry={starGeometry}>
        <pointsMaterial
          size={0.55}
          vertexColors
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}
