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
import {
  createEarthTextures,
  createJupiterTexture,
  createSaturnTextures,
  createStarSpriteTexture,
} from "@/lib/textures";

interface SolarSystemSceneProps {
  year: number;
  scaleMode: ScaleMode;
  showOrbits: boolean;
  showVoyager2: boolean;
  showLabels?: boolean;
  selectedBody: string | null;
  onSelectBody: (id: string) => void;
}

const SUN_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUN_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;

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

  void main() {
    vec3 p = normalize(vPos) * 4.0 + vec3(uTime * 0.12, -uTime * 0.08, uTime * 0.05);
    float n = noise(p) * 0.6 + noise(p * 2.3) * 0.4;
    vec3 core = vec3(1.4, 1.05, 0.58);
    vec3 flare = vec3(1.25, 0.48, 0.12);
    vec3 col = mix(flare, core, smoothstep(0.25, 0.85, n));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const FRESNEL_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    vPos = position;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HELIOPAUSE_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    float ndv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
    float rim = pow(max(0.0, 1.0 - ndv), 2.8);
    float wave = 0.72 + 0.28 * sin(vPos.y * 0.35 + vPos.x * 0.2 - uTime * 0.8);
    vec3 col = mix(vec3(0.14, 0.44, 0.88), vec3(0.30, 0.82, 0.96), rim);
    float alpha = clamp(rim * wave * 0.42, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const ATMO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float ndv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
    float rim = pow(max(0.0, 1.0 - ndv), 2.6);
    gl_FragColor = vec4(uColor, clamp(rim * uIntensity, 0.0, 1.0));
  }
`;

const CORONA_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float ndv = clamp(abs(dot(normalize(vNormal), normalize(vViewDir))), 0.0, 1.0);
    float glow = pow(ndv, 3.6);
    vec3 col = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.85, 0.48), glow);
    gl_FragColor = vec4(col, glow * 0.65);
  }
`;

function createRadialRingGeometry(inner: number, outer: number, segments = 128): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(inner, outer, segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const r = v3.length();
    const u = (r - inner) / Math.max(0.0001, outer - inner);
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  return geo;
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
  const sunMatRef = useRef<THREE.ShaderMaterial>(null);
  const helioMatRef = useRef<THREE.ShaderMaterial>(null);
  const earthCloudsRef = useRef<THREE.Mesh>(null);
  const jupiterMoonsRef = useRef<THREE.Group>(null);
  const saturnTitanRef = useRef<THREE.Group>(null);

  const earthTex = useMemo(() => createEarthTextures(), []);
  const jupiterTex = useMemo(() => createJupiterTexture(), []);
  const saturnTex = useMemo(() => createSaturnTextures(), []);
  const starSprite = useMemo(() => createStarSpriteTexture(), []);

  const sunUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const helioUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const saturnRingGeo = useMemo(() => {
    const r = scaleMode === "scientific" ? 0.52 : 0.96;
    return createRadialRingGeometry(r * 1.28, r * 2.55, 128);
  }, [scaleMode]);

  const heliopauseRadius = useMemo(() => auToSceneRadius(121.6, scaleMode), [scaleMode]);

  const orbitPaths = useMemo(() => {
    return PLANETS.map((planet) => {
      const pts: [number, number, number][] = [];
      const segments = 128;
      for (let i = 0; i <= segments; i++) {
        const lonDeg = (i / segments) * 360;
        const latDeg = Math.sin((lonDeg * Math.PI) / 180) * planet.inclinationDeg;
        pts.push(sphericalToCartesian(planet.semiMajorAxisAU, lonDeg, latDeg, scaleMode));
      }
      return { id: planet.id, pts };
    });
  }, [scaleMode]);

  const v1CurvePoints = useMemo(() => {
    const raw = VOYAGER_1_WAYPOINTS.map((w) =>
      new THREE.Vector3(...sphericalToCartesian(w.au, w.eclipticLonDeg, w.eclipticLatDeg, scaleMode))
    );
    const curve = new THREE.CatmullRomCurve3(raw);
    return curve.getPoints(160).map((v) => [v.x, v.y, v.z] as [number, number, number]);
  }, [scaleMode]);

  const v2CurvePoints = useMemo(() => {
    const raw = VOYAGER_2_WAYPOINTS.map((w) =>
      new THREE.Vector3(...sphericalToCartesian(w.au, w.eclipticLonDeg, w.eclipticLatDeg, scaleMode))
    );
    const curve = new THREE.CatmullRomCurve3(raw);
    return curve.getPoints(160).map((v) => [v.x, v.y, v.z] as [number, number, number]);
  }, [scaleMode]);

  const kuiperGeometry = useMemo(() => {
    const count = 1600;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    let seed = 19900214;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const rMin = auToSceneRadius(30, scaleMode);
    const rMax = auToSceneRadius(54, scaleMode);
    for (let i = 0; i < count; i++) {
      const r = rMin + rand() * (rMax - rMin);
      const a = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 2.2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(a) * r;

      const icy = 0.55 + rand() * 0.45;
      colors[i * 3] = 0.58 * icy;
      colors[i * 3 + 1] = 0.78 * icy;
      colors[i * 3 + 2] = 0.96 * icy;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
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

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (sunMatRef.current) sunMatRef.current.uniforms.uTime.value = t;
    if (helioMatRef.current) helioMatRef.current.uniforms.uTime.value = t;
    if (kuiperRef.current) kuiperRef.current.rotation.y += delta * 0.008;
    if (earthCloudsRef.current) earthCloudsRef.current.rotation.y += delta * 0.06;
    if (jupiterMoonsRef.current) jupiterMoonsRef.current.rotation.y += delta * 0.35;
    if (saturnTitanRef.current) saturnTitanRef.current.rotation.y += delta * 0.22;
  });

  return (
    <group>
      {/* ==================== THE SUN (ANIMATED PLASMA + CORONA) ==================== */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelectBody("sun");
        }}
      >
        <mesh>
          <sphereGeometry args={[1.45, 48, 48]} />
          <shaderMaterial
            ref={sunMatRef}
            vertexShader={SUN_VERT}
            fragmentShader={SUN_FRAG}
            uniforms={sunUniforms}
          />
        </mesh>
        {/* Smooth volumetric radial solar corona (no hard concentric edge) */}
        <mesh>
          <sphereGeometry args={[3.9, 40, 40]} />
          <shaderMaterial
            vertexShader={FRESNEL_VERT}
            fragmentShader={CORONA_FRAG}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <pointLight position={[0, 0, 0]} intensity={4.2} distance={180} decay={0.32} color="#fff0d1" />
        <Html
          position={[0, 2.25, 0]}
          center
          distanceFactor={28}
          zIndexRange={[10, 0]}
          style={{ display: showLabels ? "block" : "none" }}
        >
          <button
            type="button"
            onClick={() => onSelectBody("sun")}
            className="px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] uppercase bg-[#020307]/85 border border-[#f4c869]/45 text-[#ffe3a3] hover:border-[#f4c869] transition-colors backdrop-blur-sm"
          >
            SOL
          </button>
        </Html>
      </group>

      {/* ==================== PLANETS & PBR ATMOSPHERES ==================== */}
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
                color={isSelected ? "#f4c869" : "#2f4e78"}
                lineWidth={isSelected ? 1.8 : 0.9}
                transparent
                opacity={isSelected ? 0.95 : 0.42}
              />
            )}

            <group
              position={pos}
              onClick={(e) => {
                e.stopPropagation();
                onSelectBody(planet.id);
              }}
            >
              {/* Planet Body */}
              {planet.id === "earth" ? (
                <>
                  <mesh>
                    <sphereGeometry args={[radius, 40, 40]} />
                    <meshStandardMaterial
                      map={earthTex.albedo}
                      roughness={0.55}
                      metalness={0.1}
                    />
                  </mesh>
                  <mesh ref={earthCloudsRef}>
                    <sphereGeometry args={[radius * 1.025, 36, 36]} />
                    <meshStandardMaterial
                      map={earthTex.clouds}
                      transparent
                      opacity={0.78}
                      depthWrite={false}
                      roughness={0.9}
                    />
                  </mesh>
                  {/* Electric Cyan Atmospheric Rim */}
                  <mesh>
                    <sphereGeometry args={[radius * 1.24, 32, 32]} />
                    <shaderMaterial
                      vertexShader={FRESNEL_VERT}
                      fragmentShader={ATMO_FRAG}
                      uniforms={{
                        uColor: { value: new THREE.Color("#4cc9f0") },
                        uIntensity: { value: 0.78 },
                      }}
                      transparent
                      depthWrite={false}
                      blending={THREE.AdditiveBlending}
                    />
                  </mesh>
                </>
              ) : planet.id === "jupiter" ? (
                <>
                  <mesh>
                    <sphereGeometry args={[radius, 48, 48]} />
                    <meshStandardMaterial
                      map={jupiterTex}
                      roughness={0.68}
                      metalness={0.05}
                    />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[radius * 1.12, 32, 32]} />
                    <shaderMaterial
                      vertexShader={FRESNEL_VERT}
                      fragmentShader={ATMO_FRAG}
                      uniforms={{
                        uColor: { value: new THREE.Color("#f0b575") },
                        uIntensity: { value: 0.35 },
                      }}
                      transparent
                      depthWrite={false}
                      blending={THREE.AdditiveBlending}
                    />
                  </mesh>
                  {/* 4 Galilean Moons: Io, Europa, Ganymede, Callisto */}
                  <group ref={jupiterMoonsRef}>
                    {[
                      { d: 1.55, r: 0.08, c: "#f2c14e" }, // Io (volcanic sulfur)
                      { d: 2.05, r: 0.07, c: "#c7e6f5" }, // Europa (ice)
                      { d: 2.65, r: 0.1, c: "#b8aa98" },  // Ganymede
                      { d: 3.25, r: 0.085, c: "#7a7268" }, // Callisto
                    ].map((m, idx) => (
                      <mesh
                        key={`galilean-${idx}`}
                        position={[
                          Math.cos(idx * 1.7) * radius * m.d,
                          (idx - 1.5) * 0.04,
                          Math.sin(idx * 1.7) * radius * m.d,
                        ]}
                      >
                        <sphereGeometry args={[m.r, 16, 16]} />
                        <meshStandardMaterial color={m.c} roughness={0.6} />
                      </mesh>
                    ))}
                  </group>
                </>
              ) : planet.id === "saturn" ? (
                <>
                  <mesh>
                    <sphereGeometry args={[radius, 48, 48]} />
                    <meshStandardMaterial map={saturnTex.body} roughness={0.62} />
                  </mesh>
                  {/* Cassini-Division Alpha Rings (Radial Polar UV Mapping) */}
                  <mesh geometry={saturnRingGeo} rotation={[Math.PI / 2 - 0.42, 0.22, 0]}>
                    <meshStandardMaterial
                      map={saturnTex.rings}
                      transparent
                      opacity={0.94}
                      side={THREE.DoubleSide}
                      roughness={0.55}
                    />
                  </mesh>
                  {/* Orbiting Titan */}
                  <group ref={saturnTitanRef}>
                    <mesh position={[radius * 3.1, 0.12, 0]}>
                      <sphereGeometry args={[0.11, 18, 18]} />
                      <meshStandardMaterial
                        color="#e09f4e"
                        emissive="#8a4c14"
                        emissiveIntensity={0.35}
                        roughness={0.7}
                      />
                    </mesh>
                  </group>
                </>
              ) : (
                <>
                  <mesh>
                    <sphereGeometry args={[radius, 36, 36]} />
                    <meshStandardMaterial
                      color={planet.color}
                      emissive={planet.emissive ?? "#000000"}
                      emissiveIntensity={isSelected ? 0.7 : 0.28}
                      roughness={0.5}
                    />
                  </mesh>
                  <mesh>
                    <sphereGeometry args={[radius * 1.18, 28, 28]} />
                    <shaderMaterial
                      vertexShader={FRESNEL_VERT}
                      fragmentShader={ATMO_FRAG}
                      uniforms={{
                        uColor: { value: new THREE.Color(planet.color) },
                        uIntensity: { value: 0.45 },
                      }}
                      transparent
                      depthWrite={false}
                      blending={THREE.AdditiveBlending}
                    />
                  </mesh>
                  {planet.id === "uranus" && (
                    <mesh rotation={[0.15, 0.4, 0.2]}>
                      <ringGeometry args={[radius * 1.35, radius * 1.68, 64]} />
                      <meshBasicMaterial
                        color="#a4e4ed"
                        transparent
                        opacity={0.28}
                        side={THREE.DoubleSide}
                      />
                    </mesh>
                  )}
                </>
              )}

              {/* Selection Halo */}
              {isSelected && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[radius * 1.6, radius * 1.72, 48]} />
                  <meshBasicMaterial color="#f4c869" side={THREE.DoubleSide} />
                </mesh>
              )}

              <Html
                position={[0, radius + 0.72, 0]}
                center
                distanceFactor={32}
                zIndexRange={[10, 0]}
                style={{ display: showLabels ? "block" : "none" }}
              >
                <button
                  type="button"
                  onClick={() => onSelectBody(planet.id)}
                  className={`px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] uppercase border transition-colors backdrop-blur-sm ${
                    isSelected
                      ? "bg-[#f4c869] text-[#020307] border-[#f4c869]"
                      : "bg-[#020307]/75 text-[#f5f1e6] border-white/15 hover:border-[#f4c869]"
                  }`}
                >
                  {planet.name}
                </button>
              </Html>
            </group>
          </group>
        );
      })}

      {/* ==================== KUIPER BELT (ICY PLANETESIMALS) ==================== */}
      <points ref={kuiperRef} geometry={kuiperGeometry}>
        <pointsMaterial
          size={0.34}
          map={starSprite}
          vertexColors
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* ==================== HELIOPAUSE PLASMA BOUNDARY (~121.6 AU) ==================== */}
      <group>
        <mesh>
          <sphereGeometry args={[heliopauseRadius, 64, 48]} />
          <shaderMaterial
            ref={helioMatRef}
            vertexShader={FRESNEL_VERT}
            fragmentShader={HELIOPAUSE_FRAG}
            uniforms={helioUniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[heliopauseRadius - 0.14, heliopauseRadius + 0.14, 128]} />
          <meshBasicMaterial
            color="#4cc9f0"
            transparent
            opacity={0.42}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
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
            className="px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] uppercase bg-[#07142b]/88 border border-[#4cc9f0]/45 text-[#8ce0ff] backdrop-blur-sm"
          >
            HELIOPAUSE (~121 AU)
          </button>
        </Html>
      </group>

      {/* ==================== VOYAGER 1 TRAJECTORY (GLOWING GOLD) ==================== */}
      <Line points={v1CurvePoints} color="#f4c869" lineWidth={2.6} transparent opacity={0.95} />
      <group
        position={v1State.position}
        onClick={(e) => {
          e.stopPropagation();
          onSelectBody("voyager-1");
        }}
      >
        <mesh>
          <octahedronGeometry args={[0.42, 0]} />
          <meshBasicMaterial color="#ffe49e" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.85, 20, 20]} />
          <meshBasicMaterial
            color="#f4c869"
            transparent
            opacity={0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <Html
          position={[0, 1.0, 0]}
          center
          distanceFactor={30}
          zIndexRange={[15, 0]}
          style={{ display: showLabels ? "block" : "none" }}
        >
          <button
            type="button"
            onClick={() => onSelectBody("voyager-1")}
            className="px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase bg-[#f4c869] text-[#020307] font-semibold whitespace-nowrap shadow-[0_0_20px_rgba(244,200,105,0.5)]"
          >
            VOYAGER 1 · {v1State.au.toFixed(1)} AU
          </button>
        </Html>
      </group>

      {/* ==================== VOYAGER 2 TRAJECTORY (ELECTRIC CYAN) ==================== */}
      {showVoyager2 && (
        <>
          <Line
            points={v2CurvePoints}
            color="#4cc9f0"
            lineWidth={1.7}
            dashed
            dashSize={0.55}
            gapSize={0.3}
            transparent
            opacity={0.82}
          />
          <group
            position={v2State.position}
            onClick={(e) => {
              e.stopPropagation();
              onSelectBody("voyager-2");
            }}
          >
            <mesh>
              <octahedronGeometry args={[0.36, 0]} />
              <meshBasicMaterial color="#8ce0ff" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.7, 16, 16]} />
              <meshBasicMaterial
                color="#4cc9f0"
                transparent
                opacity={0.22}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
            <Html
              position={[0, -1.0, 0]}
              center
              distanceFactor={30}
              zIndexRange={[12, 0]}
              style={{ display: showLabels ? "block" : "none" }}
            >
              <button
                type="button"
                onClick={() => onSelectBody("voyager-2")}
                className="px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase bg-[#07142b]/90 border border-[#4cc9f0]/55 text-[#8ce0ff] whitespace-nowrap"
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
