"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import {
  PLANETS,
  ScaleMode,
  VOYAGER_1_WAYPOINTS,
  VOYAGER_2_WAYPOINTS,
  auToSceneRadius,
  getPlanetPositionAtYear,
  interpolateTrajectoryAtYear,
  sphericalToCartesian,
} from "@/data/astronomy";

interface SolarSystemSceneProps {
  year: number;
  scaleMode: ScaleMode;
  showOrbits: boolean;
  showVoyager2: boolean;
  showLabels?: boolean;
  selectedBody: string | null;
  onSelectBody: (id: string) => void;
}

export function SolarSystemScene({
  year,
  scaleMode,
  showOrbits,
  showVoyager2,
  showLabels = true,
  selectedBody,
  onSelectBody,
}: SolarSystemSceneProps) {
  const kuiperRef = useRef<THREE.Points>(null);

  const heliopauseRadius = useMemo(() => auToSceneRadius(121.6, scaleMode), [scaleMode]);

  // Precompute orbital ring points for each planet
  const orbitPaths = useMemo(() => {
    return PLANETS.map((planet) => {
      const pts: [number, number, number][] = [];
      const segments = 96;
      for (let i = 0; i <= segments; i++) {
        const lonDeg = (i / segments) * 360;
        const latDeg = Math.sin((lonDeg * Math.PI) / 180) * planet.inclinationDeg;
        pts.push(sphericalToCartesian(planet.semiMajorAxisAU, lonDeg, latDeg, scaleMode));
      }
      return { id: planet.id, pts };
    });
  }, [scaleMode]);

  // Precompute smooth Voyager 1 & 2 trajectory curves
  const v1CurvePoints = useMemo(() => {
    const raw = VOYAGER_1_WAYPOINTS.map((w) =>
      new THREE.Vector3(...sphericalToCartesian(w.au, w.eclipticLonDeg, w.eclipticLatDeg, scaleMode))
    );
    const curve = new THREE.CatmullRomCurve3(raw);
    return curve.getPoints(120).map((v) => [v.x, v.y, v.z] as [number, number, number]);
  }, [scaleMode]);

  const v2CurvePoints = useMemo(() => {
    const raw = VOYAGER_2_WAYPOINTS.map((w) =>
      new THREE.Vector3(...sphericalToCartesian(w.au, w.eclipticLonDeg, w.eclipticLatDeg, scaleMode))
    );
    const curve = new THREE.CatmullRomCurve3(raw);
    return curve.getPoints(120).map((v) => [v.x, v.y, v.z] as [number, number, number]);
  }, [scaleMode]);

  // Kuiper Belt (30 AU - 50 AU)
  const kuiperGeometry = useMemo(() => {
    const count = 900;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    let seed = 19900214;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const rMin = auToSceneRadius(30, scaleMode);
    const rMax = auToSceneRadius(50, scaleMode);
    for (let i = 0; i < count; i++) {
      const r = rMin + rand() * (rMax - rMin);
      const a = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 1.6;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [scaleMode]);

  const v1State = useMemo(
    () => interpolateTrajectoryAtYear(VOYAGER_1_WAYPOINTS, year, scaleMode),
    [year, scaleMode]
  );
  const v2State = useMemo(
    () => interpolateTrajectoryAtYear(VOYAGER_2_WAYPOINTS, year, scaleMode),
    [year, scaleMode]
  );

  useFrame((_, delta) => {
    if (kuiperRef.current) {
      kuiperRef.current.rotation.y += delta * 0.008;
    }
  });

  return (
    <group>
      {/* SUN */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectBody("sun");
        }}
      >
        <mesh>
          <sphereGeometry args={[1.35, 36, 36]} />
          <meshStandardMaterial
            color="#ffdfa0"
            emissive="#f5b951"
            emissiveIntensity={2.1}
            roughness={0.2}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.85, 32, 32]} />
          <meshBasicMaterial color="#e8a848" transparent opacity={0.14} depthWrite={false} />
        </mesh>
        <pointLight position={[0, 0, 0]} intensity={2.6} distance={140} decay={0.35} color="#fff0d4" />
        <Html
          position={[0, 1.9, 0]}
          center
          distanceFactor={28}
          zIndexRange={[10, 0]}
          style={{ display: showLabels ? "block" : "none" }}
        >
          <button
            type="button"
            onClick={() => onSelectBody("sun")}
            className="px-1.5 py-0.5 font-mono text-[10px] tracking-widest uppercase bg-[#080a0d]/80 border border-white/15 text-[#f0d8a8] hover:border-[#d5b578] transition-colors"
          >
            SUN
          </button>
        </Html>
      </group>

      {/* PLANETS & ORBITS */}
      {PLANETS.map((planet) => {
        const pos = getPlanetPositionAtYear(planet, year, scaleMode);
        const radius = scaleMode === "scientific" ? planet.radiusScientific : planet.radiusCinematic;
        const isSelected = selectedBody === planet.id;
        const orbit = orbitPaths.find((o) => o.id === planet.id);

        return (
          <group key={planet.id}>
            {showOrbits && orbit && (
              <Line
                points={orbit.pts}
                color={isSelected ? "#d5b578" : "#3a4556"}
                lineWidth={isSelected ? 1.5 : 0.8}
                transparent
                opacity={isSelected ? 0.85 : 0.45}
              />
            )}

            <group
              position={pos}
              onClick={(e) => {
                e.stopPropagation();
                onSelectBody(planet.id);
              }}
            >
              <mesh>
                <sphereGeometry args={[radius, 32, 32]} />
                <meshStandardMaterial
                  color={planet.color}
                  emissive={planet.emissive ?? "#000000"}
                  emissiveIntensity={isSelected ? 0.65 : 0.22}
                  roughness={0.65}
                />
              </mesh>

              {/* Saturn Rings */}
              {planet.hasRings && (
                <mesh rotation={[Math.PI / 2 - 0.42, 0.2, 0]}>
                  <ringGeometry args={[radius * 1.35, radius * 2.35, 48]} />
                  <meshStandardMaterial
                    color="#d8c395"
                    transparent
                    opacity={0.78}
                    side={THREE.DoubleSide}
                    roughness={0.7}
                  />
                </mesh>
              )}

              {/* Selection Halo */}
              {isSelected && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[radius * 1.5, radius * 1.65, 36]} />
                  <meshBasicMaterial color="#d5b578" side={THREE.DoubleSide} />
                </mesh>
              )}

              <Html
                position={[0, radius + 0.65, 0]}
                center
                distanceFactor={32}
                zIndexRange={[10, 0]}
                style={{ display: showLabels ? "block" : "none" }}
              >
                <button
                  type="button"
                  onClick={() => onSelectBody(planet.id)}
                  className={`px-1.5 py-0.5 font-mono text-[9px] tracking-widest uppercase border transition-colors ${
                    isSelected
                      ? "bg-[#d5b578] text-[#080a0d] border-[#d5b578]"
                      : "bg-[#080a0d]/75 text-[#e9e5db] border-white/15 hover:border-[#d5b578]"
                  }`}
                >
                  {planet.name}
                </button>
              </Html>
            </group>
          </group>
        );
      })}

      {/* KUIPER BELT */}
      <points ref={kuiperRef} geometry={kuiperGeometry}>
        <pointsMaterial color="#8fa0b5" size={0.14} transparent opacity={0.45} depthWrite={false} />
      </points>

      {/* HELIOPAUSE BOUNDARY (~121.6 AU) */}
      <group>
        <mesh>
          <sphereGeometry args={[heliopauseRadius, 48, 32]} />
          <meshBasicMaterial
            color="#35588c"
            wireframe
            transparent
            opacity={0.11}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[heliopauseRadius - 0.15, heliopauseRadius + 0.15, 96]} />
          <meshBasicMaterial
            color="#5882b8"
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <Html
          position={[heliopauseRadius * 0.72, 2.5, 0]}
          center
          distanceFactor={45}
          zIndexRange={[5, 0]}
          style={{ display: showLabels ? "block" : "none" }}
        >
          <button
            type="button"
            onClick={() => onSelectBody("heliopause")}
            className="px-2 py-0.5 font-mono text-[9px] tracking-widest uppercase bg-[#0c121c]/85 border border-[#5882b8]/40 text-[#9fc0eb]"
          >
            HELIOPAUSE (~121 AU)
          </button>
        </Html>
      </group>

      {/* VOYAGER 1 TRAJECTORY & MARKER */}
      <Line points={v1CurvePoints} color="#d5b578" lineWidth={2.2} transparent opacity={0.9} />
      <group
        position={v1State.position}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBody("voyager-1");
        }}
      >
        <mesh>
          <octahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color="#d5b578" emissive="#d5b578" emissiveIntensity={1.2} />
        </mesh>
        <Html
          position={[0, 0.9, 0]}
          center
          distanceFactor={30}
          zIndexRange={[15, 0]}
          style={{ display: showLabels ? "block" : "none" }}
        >
          <button
            type="button"
            onClick={() => onSelectBody("voyager-1")}
            className="px-2 py-0.5 font-mono text-[10px] tracking-widest uppercase bg-[#d5b578] text-[#080a0d] font-medium whitespace-nowrap shadow-lg"
          >
            VOYAGER 1 · {v1State.au.toFixed(1)} AU
          </button>
        </Html>
      </group>

      {/* VOYAGER 2 TRAJECTORY & MARKER (FOR COMPARISON) */}
      {showVoyager2 && (
        <>
          <Line
            points={v2CurvePoints}
            color="#7ea8be"
            lineWidth={1.6}
            dashed
            dashSize={0.5}
            gapSize={0.3}
            transparent
            opacity={0.75}
          />
          <group
            position={v2State.position}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBody("voyager-2");
            }}
          >
            <mesh>
              <octahedronGeometry args={[0.38, 0]} />
              <meshStandardMaterial color="#7ea8be" emissive="#7ea8be" emissiveIntensity={0.9} />
            </mesh>
            <Html
              position={[0, -0.9, 0]}
              center
              distanceFactor={30}
              zIndexRange={[12, 0]}
              style={{ display: showLabels ? "block" : "none" }}
            >
              <button
                type="button"
                onClick={() => onSelectBody("voyager-2")}
                className="px-2 py-0.5 font-mono text-[9px] tracking-widest uppercase bg-[#0c121c]/90 border border-[#7ea8be]/50 text-[#9ec7dc] whitespace-nowrap"
              >
                VOYAGER 2 · {v2State.au.toFixed(1)} AU
              </button>
            </Html>
          </group>
        </>
      )}
    </group>
  );
}
