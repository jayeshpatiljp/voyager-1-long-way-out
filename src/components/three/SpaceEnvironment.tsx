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

    // Rich velvet obsidian deep-space void for maximum cinema contrast
    vec3 col = vec3(0.003, 0.005, 0.014);

    // Tilted Milky Way galactic band
    float band = exp(-pow(d.y * 2.5 + d.x * 0.5, 2.0) * 4.5);
    float n1 = fbm(d * 3.4 + vec3(1.4, -0.8, 0.5));
    float n2 = fbm(d * 6.8 - vec3(0.6, 1.2, 2.0));

    vec3 deepIndigo = vec3(0.015, 0.042, 0.115);
    vec3 ionCyan = vec3(0.025, 0.095, 0.18);
    vec3 cosmicAmber = vec3(0.085, 0.038, 0.052);

    col += band * deepIndigo * smoothstep(0.32, 0.84, n1) * 1.1;
    col += band * ionCyan * smoothstep(0.48, 0.92, n2) * 0.6;
    col += band * cosmicAmber * smoothstep(0.56, 0.95, n1 * n2 * 1.9) * 0.55;

    // Subtle deep-blue horizon glow
    col += vec3(0.004, 0.010, 0.024) * (1.0 - abs(d.y));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SpaceEnvironment({ starCount = 3800 }: SpaceEnvironmentProps) {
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
      const boost = temp > 0.93 ? 1.35 : 0.72 + rand() * 0.32;
      if (temp > 0.84) {
        colors[i * 3] = 1.0 * boost;
        colors[i * 3 + 1] = 0.82 * boost;
        colors[i * 3 + 2] = 0.56 * boost;
      } else if (temp < 0.28) {
        colors[i * 3] = 0.62 * boost;
        colors[i * 3 + 1] = 0.82 * boost;
        colors[i * 3 + 2] = 1.0 * boost;
      } else {
        colors[i * 3] = 0.95 * boost;
        colors[i * 3 + 1] = 0.94 * boost;
        colors[i * 3 + 2] = 0.92 * boost;
      }
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [starCount]);

  const dustGeometry = useMemo(() => {
    const count = 360;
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
    if (starsRef.current) starsRef.current.rotation.y += delta * 0.002;
    if (dustRef.current) {
      dustRef.current.rotation.y -= delta * 0.005;
      dustRef.current.rotation.x += delta * 0.001;
    }
  });

  return (
    <>
      <color attach="background" args={["#020307"]} />
      <fogExp2 attach="fog" args={["#02040a", 0.0022]} />

      {/* Warm-gold + cool-silver studio reflections (avoiding green tint on gold) */}
      <Environment resolution={256} frames={1} environmentIntensity={0.9}>
        <Lightformer
          form="ring"
          intensity={3.6}
          color="#ffe4ad"
          scale={12}
          position={[14, 10, 10]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#cfe0ff"
          scale={[18, 6, 1]}
          position={[-14, -4, -10]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.2}
          color="#ffaa4d"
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

      <ambientLight intensity={0.14} color="#7296cc" />
      <directionalLight position={[22, 12, 18]} intensity={3.4} color="#fff2d6" />
      <directionalLight position={[-18, -6, -14]} intensity={1.05} color="#b0cffc" />
      <pointLight position={[6, -5, 8]} intensity={0.8} color="#f4c869" distance={40} />

      <points ref={starsRef} geometry={starGeometry}>
        <pointsMaterial
          size={1.4}
          map={starSprite}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          size={0.16}
          map={starSprite}
          color="#b6d8ff"
          transparent
          opacity={0.32}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
}
