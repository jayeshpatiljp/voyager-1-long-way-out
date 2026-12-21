"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { createStarSpriteTexture } from "@/lib/textures";

interface SpaceEnvironmentProps {
  starCount?: number;
}

const NEBULA_VERT = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const NEBULA_FRAG = /* glsl */ `
  varying vec3 vWorldDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 d = normalize(vWorldDir);

    // Rich obsidian deep-space base
    vec3 col = vec3(0.008, 0.012, 0.028);

    // Tilted Milky Way galactic band
    float band = exp(-pow(d.y * 2.2 + d.x * 0.55, 2.0) * 3.8);
    float n1 = fbm(d * 3.2 + vec3(1.4, -0.8, 0.5));
    float n2 = fbm(d * 6.4 - vec3(0.6, 1.2, 2.0));

    vec3 deepBlue = vec3(0.03, 0.08, 0.19);
    vec3 ionCyan = vec3(0.06, 0.22, 0.36);
    vec3 warmDust = vec3(0.16, 0.08, 0.10);

    col += band * deepBlue * smoothstep(0.28, 0.82, n1) * 1.15;
    col += band * ionCyan * smoothstep(0.45, 0.9, n2) * 0.65;
    col += band * warmDust * smoothstep(0.55, 0.95, n1 * n2 * 1.8) * 0.7;

    // Subtle polar interstellar indigo vignette
    col += vec3(0.015, 0.028, 0.055) * (1.0 - abs(d.y));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SpaceEnvironment({ starCount = 3400 }: SpaceEnvironmentProps) {
  const starsRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);

  const starSprite = useMemo(() => createStarSpriteTexture(), []);

  const starGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    let seed = 19770905;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < starCount; i++) {
      const r = 95 + rand() * 240;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const temp = rand();
      const boost = temp > 0.92 ? 1.4 : 0.85 + rand() * 0.25;
      if (temp > 0.84) {
        // Warm amber-gold star
        colors[i * 3] = 1.0 * boost;
        colors[i * 3 + 1] = 0.82 * boost;
        colors[i * 3 + 2] = 0.56 * boost;
      } else if (temp < 0.28) {
        // Electric blue-cyan star
        colors[i * 3] = 0.58 * boost;
        colors[i * 3 + 1] = 0.82 * boost;
        colors[i * 3 + 2] = 1.0 * boost;
      } else {
        // Starlight ivory
        colors[i * 3] = 0.95 * boost;
        colors[i * 3 + 1] = 0.94 * boost;
        colors[i * 3 + 2] = 0.92 * boost;
      }
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [starCount]);

  // Foreground drifting cosmic dust motes for parallax depth
  const dustGeometry = useMemo(() => {
    const count = 420;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    let seed = 20120825;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 60;
      pos[i * 3 + 1] = (rand() - 0.5) * 40;
      pos[i * 3 + 2] = (rand() - 0.5) * 60;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useFrame((_, delta) => {
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.0022;
    }
    if (dustRef.current) {
      dustRef.current.rotation.y -= delta * 0.006;
      dustRef.current.rotation.x += delta * 0.0012;
    }
  });

  return (
    <>
      <color attach="background" args={["#020307"]} />
      <fogExp2 attach="fog" args={["#03060f", 0.0024]} />

      {/* Studio-grade environment reflections for gold Kapton foil & titanium */}
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <Lightformer
          form="ring"
          intensity={3.5}
          color="#ffe2a8"
          scale={12}
          position={[14, 10, 10]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#4cc9f0"
          scale={[18, 6, 1]}
          position={[-14, -4, -10]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.0}
          color="#ff9b42"
          scale={6}
          position={[8, -8, 12]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Deep-space Nebula / Milky Way Sky Dome */}
      <mesh scale={380}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          vertexShader={NEBULA_VERT}
          fragmentShader={NEBULA_FRAG}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Dramatic Cinematic Three-Point Space Lighting */}
      <ambientLight intensity={0.16} color="#6d92c4" />
      <directionalLight position={[22, 12, 18]} intensity={3.2} color="#fff1d1" />
      <directionalLight position={[-18, -6, -14]} intensity={1.15} color="#4cc9f0" />
      <pointLight position={[6, -5, 8]} intensity={0.85} color="#f4c869" distance={40} />

      {/* Multi-color soft radial starfield */}
      <points ref={starsRef} geometry={starGeometry}>
        <pointsMaterial
          size={1.5}
          map={starSprite}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Foreground cosmic dust parallax layer */}
      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          size={0.18}
          map={starSprite}
          color="#9ad4ff"
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}
