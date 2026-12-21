export interface PlanetDefinition {
  id: string;
  name: string;
  semiMajorAxisAU: number;
  orbitalPeriodYears: number;
  meanLongitudeJ2000Deg: number;
  inclinationDeg: number;
  radiusScientific: number;
  radiusCinematic: number;
  color: string;
  emissive?: string;
  hasRings?: boolean;
  description: string;
}

export interface TrajectoryWaypoint {
  year: number;
  label: string;
  au: number;
  eclipticLonDeg: number;
  eclipticLatDeg: number;
}

export const PLANETS: PlanetDefinition[] = [
  {
    id: "earth",
    name: "Earth",
    semiMajorAxisAU: 1.0,
    orbitalPeriodYears: 1.0,
    meanLongitudeJ2000Deg: 100.46,
    inclinationDeg: 0.0,
    radiusScientific: 0.24,
    radiusCinematic: 0.48,
    color: "#4a8fe7",
    emissive: "#112b4d",
    description: "1.00 AU · Origin of Voyager 1 (Sep 5, 1977) and subject of the Pale Blue Dot.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    semiMajorAxisAU: 5.204,
    orbitalPeriodYears: 11.862,
    meanLongitudeJ2000Deg: 34.4,
    inclinationDeg: 1.31,
    radiusScientific: 0.62,
    radiusCinematic: 1.15,
    color: "#d4a97d",
    emissive: "#3b2414",
    description: "5.20 AU · Encountered Mar 5, 1979. Gravity assist accelerated Voyager 1 past solar escape.",
  },
  {
    id: "saturn",
    name: "Saturn",
    semiMajorAxisAU: 9.582,
    orbitalPeriodYears: 29.457,
    meanLongitudeJ2000Deg: 49.94,
    inclinationDeg: 2.49,
    radiusScientific: 0.52,
    radiusCinematic: 0.96,
    color: "#e2cc99",
    emissive: "#3a301a",
    hasRings: true,
    description: "9.58 AU · Encountered Nov 12, 1980. Titan flyby bent Voyager 1 +35° north of the ecliptic.",
  },
  {
    id: "uranus",
    name: "Uranus",
    semiMajorAxisAU: 19.218,
    orbitalPeriodYears: 84.02,
    meanLongitudeJ2000Deg: 313.23,
    inclinationDeg: 0.77,
    radiusScientific: 0.36,
    radiusCinematic: 0.65,
    color: "#8ccfd9",
    emissive: "#16353b",
    description: "19.22 AU · Visited exclusively by Voyager 2 on Jan 24, 1986.",
  },
  {
    id: "neptune",
    name: "Neptune",
    semiMajorAxisAU: 30.11,
    orbitalPeriodYears: 164.8,
    meanLongitudeJ2000Deg: 304.88,
    inclinationDeg: 1.77,
    radiusScientific: 0.35,
    radiusCinematic: 0.63,
    color: "#4d78d6",
    emissive: "#101e45",
    description: "30.11 AU · Visited exclusively by Voyager 2 on Aug 25, 1989.",
  },
];

// Authoritative heliocentric ecliptic waypoints for Voyager 1 (JPL Horizons -31)
export const VOYAGER_1_WAYPOINTS: TrajectoryWaypoint[] = [
  { year: 1977.68, label: "Launch (Earth)", au: 1.0, eclipticLonDeg: 342.7, eclipticLatDeg: 0.0 },
  { year: 1979.18, label: "Jupiter Flyby", au: 5.2, eclipticLonDeg: 118.0, eclipticLatDeg: 1.1 },
  { year: 1980.87, label: "Saturn / Titan", au: 9.54, eclipticLonDeg: 184.5, eclipticLatDeg: 2.3 },
  { year: 1990.12, label: "Pale Blue Dot", au: 40.5, eclipticLonDeg: 247.0, eclipticLatDeg: 31.8 },
  { year: 2012.65, label: "Heliopause", au: 121.6, eclipticLonDeg: 254.5, eclipticLatDeg: 34.8 },
  { year: 2026.97, label: "Present (1+ Light-Day)", au: 173.2, eclipticLonDeg: 256.9, eclipticLatDeg: 35.0 },
];

// Authoritative heliocentric ecliptic waypoints for Voyager 2 (JPL Horizons -32)
export const VOYAGER_2_WAYPOINTS: TrajectoryWaypoint[] = [
  { year: 1977.63, label: "Launch (Earth)", au: 1.0, eclipticLonDeg: 327.0, eclipticLatDeg: 0.0 },
  { year: 1979.52, label: "Jupiter Flyby", au: 5.2, eclipticLonDeg: 129.0, eclipticLatDeg: 1.2 },
  { year: 1981.65, label: "Saturn Flyby", au: 9.55, eclipticLonDeg: 196.0, eclipticLatDeg: 2.1 },
  { year: 1986.06, label: "Uranus Flyby", au: 19.2, eclipticLonDeg: 258.0, eclipticLatDeg: 0.5 },
  { year: 1989.65, label: "Neptune Flyby", au: 30.1, eclipticLonDeg: 281.0, eclipticLatDeg: -2.0 },
  { year: 2018.85, label: "Heliopause", au: 119.7, eclipticLonDeg: 289.0, eclipticLatDeg: -35.8 },
  { year: 2026.97, label: "Present", au: 145.6, eclipticLonDeg: 291.2, eclipticLatDeg: -36.0 },
];

export type ScaleMode = "scientific" | "cinematic";

/**
 * Maps heliocentric distance in AU to scene units.
 * Uses logarithmic radial compression so inner planets (1 AU) and interstellar space (173 AU)
 * can be inspected in a single 3D viewport without linear clipping.
 */
export function auToSceneRadius(au: number, mode: ScaleMode): number {
  if (mode === "scientific") {
    return 3.2 + 14.5 * Math.log10(1 + au);
  }
  return 2.8 + 11.2 * Math.log10(1 + au * 1.15);
}

export function sphericalToCartesian(
  au: number,
  lonDeg: number,
  latDeg: number,
  mode: ScaleMode
): [number, number, number] {
  const r = auToSceneRadius(au, mode);
  const lon = (lonDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;
  const cosLat = Math.cos(lat);
  const x = r * cosLat * Math.cos(lon);
  const y = r * Math.sin(lat);
  const z = -r * cosLat * Math.sin(lon);
  return [x, y, z];
}

export function getPlanetPositionAtYear(
  planet: PlanetDefinition,
  year: number,
  mode: ScaleMode
): [number, number, number] {
  const yearsSinceJ2000 = year - 2000.0;
  const lonDeg =
    planet.meanLongitudeJ2000Deg + (360 / planet.orbitalPeriodYears) * yearsSinceJ2000;
  const latDeg = Math.sin((lonDeg * Math.PI) / 180) * planet.inclinationDeg;
  return sphericalToCartesian(planet.semiMajorAxisAU, lonDeg, latDeg, mode);
}

export function interpolateTrajectoryAtYear(
  waypoints: TrajectoryWaypoint[],
  year: number,
  mode: ScaleMode
): { position: [number, number, number]; au: number; latDeg: number; lonDeg: number } {
  const clamped = Math.max(waypoints[0].year, Math.min(waypoints[waypoints.length - 1].year, year));
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (clamped >= a.year && clamped <= b.year) {
      const t = (clamped - a.year) / (b.year - a.year);
      const au = a.au + (b.au - a.au) * t;
      const lonDeg = a.eclipticLonDeg + (b.eclipticLonDeg - a.eclipticLonDeg) * t;
      const latDeg = a.eclipticLatDeg + (b.eclipticLatDeg - a.eclipticLatDeg) * t;
      return {
        position: sphericalToCartesian(au, lonDeg, latDeg, mode),
        au,
        latDeg,
        lonDeg,
      };
    }
  }
  const last = waypoints[waypoints.length - 1];
  return {
    position: sphericalToCartesian(last.au, last.eclipticLonDeg, last.eclipticLatDeg, mode),
    au: last.au,
    latDeg: last.eclipticLatDeg,
    lonDeg: last.eclipticLonDeg,
  };
}

export const KEY_HISTORICAL_DATES = [
  { label: "1977", title: "Launch", year: 1977.68 },
  { label: "1979", title: "Jupiter", year: 1979.18 },
  { label: "1980", title: "Saturn", year: 1980.87 },
  { label: "1990", title: "Pale Blue Dot", year: 1990.12 },
  { label: "2012", title: "Heliopause", year: 2012.65 },
  { label: "Present", title: "Interstellar", year: 2026.97 },
];
