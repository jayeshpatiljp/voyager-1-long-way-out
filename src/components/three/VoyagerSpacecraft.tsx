"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { createDishTexture, createKaptonFoilTextures } from "@/lib/textures";

interface VoyagerSpacecraftProps {
  selectedSubsystem?: string | null;
  onSelectSubsystem?: (id: string) => void;
  autoRotate?: boolean;
  showTransmission?: boolean;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

const BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BEAM_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float ndv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
    float fresnel = pow(ndv, 1.6);
    float fade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.05, vUv.y);
    float pulse = 0.72 + 0.28 * sin(vUv.y * 28.0 - uTime * 4.5);
    vec3 col = mix(vec3(0.96, 0.78, 0.41), vec3(0.32, 0.80, 0.96), vUv.y);
    float alpha = clamp(fresnel * fade * pulse * 0.24, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function VoyagerSpacecraft({
  selectedSubsystem = null,
  onSelectSubsystem,
  autoRotate = true,
  showTransmission = true,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0.22, -0.5, 0.14],
}: VoyagerSpacecraftProps) {
  const rootRef = useRef<THREE.Group>(null);
  const pulseRing1Ref = useRef<THREE.Mesh>(null);
  const pulseRing2Ref = useRef<THREE.Mesh>(null);
  const pulseRing3Ref = useRef<THREE.Mesh>(null);
  const beamMatRef = useRef<THREE.ShaderMaterial>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const kapton = useMemo(() => createKaptonFoilTextures(), []);
  const dishTex = useMemo(() => createDishTexture(), []);

  // High-Gain Parabolic Dish profile (3.7m diameter -> radius 1.85)
  const dishGeometry = useMemo(() => {
    const points: THREE.Vector2[] = [];
    const radius = 1.85;
    const depth = 0.44;
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const r = t * radius;
      const y = depth * (t * t);
      points.push(new THREE.Vector2(r, y));
    }
    return new THREE.LatheGeometry(points, 64);
  }, []);

  // Exact endpoint-to-endpoint geometry transforms for converging tripod struts
  const tripodStruts = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    const tip = new THREE.Vector3(0, 1.11, 0);
    return [0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2 + 0.35;
      const r = 1.24;
      const base = new THREE.Vector3(Math.cos(a) * r, 0.44 * ((r / 1.85) * (r / 1.85)), Math.sin(a) * r);
      const mid = base.clone().add(tip).multiplyScalar(0.5);
      const dir = tip.clone().sub(base);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      return { position: mid, quaternion: quat, length: len };
    });
  }, []);

  // Exact underside radial structural ribs strictly BELOW the concave parabola (y = 0.44*(r/1.85)^2)
  const rearRibs = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return Array.from({ length: 12 }).map((_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const inner = new THREE.Vector3(Math.cos(angle) * 0.3, -0.14, Math.sin(angle) * 0.3);
      const outer = new THREE.Vector3(Math.cos(angle) * 1.55, 0.12, Math.sin(angle) * 1.55);
      const mid = inner.clone().add(outer).multiplyScalar(0.5);
      const dir = outer.clone().sub(inner);
      const len = dir.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      return { position: mid, quaternion: quat, length: len };
    });
  }, []);

  const beamUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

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
    const t = state.clock.elapsedTime;
    if (rootRef.current) {
      if (autoRotate) {
        rootRef.current.rotation.y += delta * 0.095;
      }
      // Subtle zero-gravity floating pitch & roll
      rootRef.current.position.y = position[1] + Math.sin(t * 0.55) * 0.065;
      rootRef.current.rotation.z = rotation[2] + Math.sin(t * 0.35) * 0.025;
    }
    if (beamMatRef.current) {
      beamMatRef.current.uniforms.uTime.value = t;
    }
    if (showTransmission && pulseRing1Ref.current && pulseRing2Ref.current && pulseRing3Ref.current) {
      const rings = [pulseRing1Ref.current, pulseRing2Ref.current, pulseRing3Ref.current];
      rings.forEach((ring, idx) => {
        const p = (t * 0.42 + idx / 3) % 1;
        ring.position.y = 1.15 + p * 6.2;
        ring.scale.setScalar(0.32 + p * 2.8);
        (ring.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * 0.42;
      });
    }
  });

  const hiEmissive = (id: string) => (isHighlighted(id) ? "#f4c869" : "#000000");
  const hiIntensity = (id: string) => (isHighlighted(id) ? 0.55 : 0);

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
            map={dishTex}
            color="#f2efe7"
            roughness={0.38}
            metalness={0.22}
            side={THREE.DoubleSide}
            emissive={hiEmissive("hga")}
            emissiveIntensity={hiIntensity("hga")}
          />
        </mesh>

        {/* Precision anodized rim ring */}
        <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.026, 12, 64]} />
          <meshStandardMaterial color="#d9c698" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Radial back structural ribs tucked cleanly beneath the dish */}
        {rearRibs.map((rib, i) => (
          <mesh key={`rib-${i}`} position={rib.position} quaternion={rib.quaternion}>
            <boxGeometry args={[0.024, rib.length, 0.05]} />
            <meshStandardMaterial color="#8f96a3" metalness={0.78} roughness={0.32} />
          </mesh>
        ))}

        {/* Central feed horn */}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.11, 0.16, 0.28, 20]} />
          <meshStandardMaterial color="#2a2e36" metalness={0.82} roughness={0.24} />
        </mesh>
        {/* Glowing X-band transmitter emitter tip */}
        <mesh position={[0, 0.29, 0]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#4cc9f0" />
        </mesh>

        {/* Subreflector + 3 exact converging tripod feed struts */}
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.25, 0.08, 0.12, 28]} />
          <meshStandardMaterial color="#ebe7dc" metalness={0.55} roughness={0.28} />
        </mesh>
        {tripodStruts.map((s, i) => (
          <mesh key={`strut-${i}`} position={s.position} quaternion={s.quaternion}>
            <cylinderGeometry args={[0.015, 0.018, s.length, 8]} />
            <meshStandardMaterial color="#d2d7df" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Volumetric X-band radio beam cone + pulsing carrier rings */}
      {showTransmission && (
        <group>
          <mesh position={[0, 4.35, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[1.45, 6.2, 32, 1, true]} />
            <shaderMaterial
              ref={beamMatRef}
              vertexShader={BEAM_VERT}
              fragmentShader={BEAM_FRAG}
              uniforms={beamUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh ref={pulseRing1Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.5, 0]}>
            <ringGeometry args={[0.42, 0.455, 64]} />
            <meshBasicMaterial
              color="#f4c869"
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh ref={pulseRing2Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, 0]}>
            <ringGeometry args={[0.42, 0.455, 64]} />
            <meshBasicMaterial
              color="#4cc9f0"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh ref={pulseRing3Ref} rotation={[Math.PI / 2, 0, 0]} position={[0, 4.8, 0]}>
            <ringGeometry args={[0.42, 0.455, 64]} />
            <meshBasicMaterial
              color="#9de6b5"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}

      {/* ==================== 2. DECAGONAL SPACECRAFT BUS (CRINKLED KAPTON GOLD) ==================== */}
      <group position={[0, -0.08, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.5, 10]} />
          <meshStandardMaterial
            map={kapton.map}
            bumpMap={kapton.bumpMap}
            bumpScale={0.045}
            color="#f0bd52"
            metalness={0.94}
            roughness={0.24}
          />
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
              <boxGeometry args={[0.42, 0.28, 0.032]} />
              <meshStandardMaterial color="#1a1f28" metalness={0.84} roughness={0.3} />
            </mesh>
          );
        })}
        {/* Lower electronics bay ring */}
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.62, 0.52, 0.16, 10]} />
          <meshStandardMaterial color="#181c24" metalness={0.75} roughness={0.38} />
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
          <cylinderGeometry args={[0.25, 0.25, 0.045, 36]} />
          <meshStandardMaterial
            color="#ffd873"
            metalness={0.98}
            roughness={0.14}
            emissive={isHighlighted("golden-record") ? "#f4c869" : "#664509"}
            emissiveIntensity={isHighlighted("golden-record") ? 0.9 : 0.28}
          />
        </mesh>
        <mesh position={[0, 0.025, 0]}>
          <ringGeometry args={[0.04, 0.22, 36]} />
          <meshStandardMaterial color="#ffe599" metalness={0.98} roughness={0.12} side={THREE.DoubleSide} />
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
        <mesh position={[1.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.055, 2.3, 8]} />
          <meshStandardMaterial color="#9fa6b0" metalness={0.82} roughness={0.28} />
        </mesh>
        {[1.35, 1.85, 2.35].map((xPos, idx) => (
          <group key={`rtg-${idx}`} position={[xPos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.165, 0.165, 0.44, 20]} />
              <meshStandardMaterial
                color="#1c2028"
                metalness={0.68}
                roughness={0.38}
                emissive={isHighlighted("rtg") ? "#f4c869" : "#ff6b1a"}
                emissiveIntensity={isHighlighted("rtg") ? 0.65 : 0.09}
              />
            </mesh>
            {[0, 1, 2, 3].map((f) => {
              const fa = (f / 4) * Math.PI * 2;
              return (
                <mesh key={`fin-${f}`} position={[Math.cos(fa) * 0.175, 0, Math.sin(fa) * 0.175]} rotation={[0, -fa, 0]}>
                  <boxGeometry args={[0.085, 0.4, 0.015]} />
                  <meshStandardMaterial color="#343a45" metalness={0.72} roughness={0.32} />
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
        <mesh position={[3.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.045, 6.4, 6]} />
          <meshStandardMaterial
            color="#b7c0cc"
            metalness={0.65}
            roughness={0.32}
            emissive={hiEmissive("mag")}
            emissiveIntensity={hiIntensity("mag")}
          />
        </mesh>
        {[1.0, 2.0, 3.0, 4.0, 5.0, 6.0].map((x) => (
          <mesh key={`truss-${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.068, 0.008, 6, 3]} />
            <meshStandardMaterial color="#8f9aa8" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[3.8, 0, 0]}>
          <boxGeometry args={[0.16, 0.1, 0.1]} />
          <meshStandardMaterial color="#f4c869" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[6.4, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.24, 14]} />
          <meshStandardMaterial
            color="#f4c869"
            metalness={0.92}
            roughness={0.18}
            emissive={isHighlighted("mag") ? "#f4c869" : "#4cc9f0"}
            emissiveIntensity={isHighlighted("mag") ? 0.9 : 0.35}
          />
        </mesh>
      </group>

      {/* ==================== 6. SCIENCE SCAN PLATFORM BOOM ==================== */}
      <group position={[-0.78, -0.1, 0.15]} rotation={[0, 0.12, 0.08]}>
        <mesh position={[-1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.055, 2.1, 8]} />
          <meshStandardMaterial color="#a6aeb8" metalness={0.82} roughness={0.28} />
        </mesh>

        <group position={[-2.15, 0.05, 0]}>
          <mesh>
            <boxGeometry args={[0.38, 0.32, 0.36]} />
            <meshStandardMaterial color="#1f2530" metalness={0.78} roughness={0.32} />
          </mesh>

          <group
            position={[-0.22, 0.14, 0.12]}
            onClick={handleSelect("iss")}
            onPointerOver={handleHover("iss")}
            onPointerOut={handleHover(null)}
          >
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.09, 0.42, 16]} />
              <meshStandardMaterial
                color="#e3dfd5"
                metalness={0.62}
                roughness={0.28}
                emissive={hiEmissive("iss")}
                emissiveIntensity={hiIntensity("iss")}
              />
            </mesh>
            <mesh position={[-0.04, -0.14, -0.12]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.055, 0.06, 0.24, 14]} />
              <meshStandardMaterial color="#c4c0b6" metalness={0.62} roughness={0.28} />
            </mesh>
          </group>

          <mesh
            position={[-0.18, -0.12, -0.1]}
            rotation={[0, 0, Math.PI / 2]}
            onClick={handleSelect("iris")}
            onPointerOver={handleHover("iris")}
            onPointerOut={handleHover(null)}
          >
            <cylinderGeometry args={[0.11, 0.09, 0.28, 16]} />
            <meshStandardMaterial
              color="#e6b74c"
              metalness={0.92}
              roughness={0.2}
              emissive={hiEmissive("iris")}
              emissiveIntensity={hiIntensity("iris")}
            />
          </mesh>
        </group>

        <mesh
          position={[-0.85, 0.14, 0.16]}
          onClick={handleSelect("crs")}
          onPointerOver={handleHover("crs")}
          onPointerOut={handleHover(null)}
        >
          <boxGeometry args={[0.24, 0.18, 0.22]} />
          <meshStandardMaterial
            color="#39404d"
            metalness={0.74}
            roughness={0.34}
            emissive={hiEmissive("crs")}
            emissiveIntensity={hiIntensity("crs")}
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
            color="#8c94a0"
            metalness={0.82}
            roughness={0.28}
            emissive={hiEmissive("lecp")}
            emissiveIntensity={hiIntensity("lecp")}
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
            color="#4a5260"
            metalness={0.76}
            roughness={0.32}
            emissive={hiEmissive("pls")}
            emissiveIntensity={hiIntensity("pls")}
          />
        </mesh>
      </group>

      {/* ==================== 7. PWS TWIN 10-METER V-ANTENNAS (ACTIVE) ==================== */}
      <group
        position={[-0.35, -0.34, -0.7]}
        onClick={handleSelect("pws")}
        onPointerOver={handleHover("pws")}
        onPointerOut={handleHover(null)}
      >
        <mesh position={[-1.3, -0.75, -1.3]} rotation={[0.45, 0, 0.88]}>
          <cylinderGeometry args={[0.011, 0.015, 3.6, 6]} />
          <meshStandardMaterial
            color="#e8b85a"
            metalness={0.9}
            roughness={0.22}
            emissive={isHighlighted("pws") ? "#4cc9f0" : "#5a3d0a"}
            emissiveIntensity={isHighlighted("pws") ? 1.0 : 0.16}
          />
        </mesh>
        <mesh position={[1.3, -0.75, -1.3]} rotation={[0.45, 0, -0.88]}>
          <cylinderGeometry args={[0.011, 0.015, 3.6, 6]} />
          <meshStandardMaterial
            color="#e8b85a"
            metalness={0.9}
            roughness={0.22}
            emissive={isHighlighted("pws") ? "#4cc9f0" : "#5a3d0a"}
            emissiveIntensity={isHighlighted("pws") ? 1.0 : 0.16}
          />
        </mesh>
      </group>
    </group>
  );
}
