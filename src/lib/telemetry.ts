export type EpistemicLabel =
  | "LIVE TELEMETRY"
  | "NASA-REPORTED STATUS"
  | "CALCULATED POSITION"
  | "HISTORICAL MEASUREMENT"
  | "ILLUSTRATIVE SIMULATION";

export interface TelemetrySnapshot {
  timestampIso: string;
  sourceLabel: string;
  sourceUrl: string;
  epistemicLabel: EpistemicLabel;
  isHorizonsLive: boolean;
  distanceMiles: number;
  distanceKm: number;
  distanceAu: number;
  velocityMph: number;
  velocityKmS: number;
  oneWayLightSeconds: number;
  roundTripLightSeconds: number;
  missionElapsedDays: number;
  missionElapsedYears: number;
  coordinates: {
    eclipticLatDeg: number;
    eclipticLonDeg: number;
    constellation: string;
    ra: string;
    dec: string;
  };
  statusSummary: string;
  fallbackNotice?: string;
}

// Preserved V1 baseline: NASA's published Nov 18, 2026 one-light-day milestone
export const BASELINE_MILES = 16_094_779_996;
export const BASELINE_UTC_MS = Date.UTC(2026, 10, 18, 10, 16, 7);
export const SPEED_MPH = 38_000;
export const SPEED_KM_S = 16.99;
export const LIGHT_SPEED_MPH = 670_616_629.384;
export const MILES_PER_KM = 0.6213711922;
export const KM_PER_AU = 149_597_870.7;
export const LAUNCH_UTC_MS = Date.UTC(1977, 8, 5, 12, 56, 0);

export function computeCalculatedTelemetry(nowMs: number = Date.now()): TelemetrySnapshot {
  const hoursSinceBaseline = Math.max(0, nowMs - BASELINE_UTC_MS) / 3_600_000;
  const distanceMiles = BASELINE_MILES + hoursSinceBaseline * SPEED_MPH;
  const distanceKm = distanceMiles / MILES_PER_KM;
  const distanceAu = distanceKm / KM_PER_AU;
  const oneWayLightSeconds = distanceMiles / (LIGHT_SPEED_MPH / 3600);
  const roundTripLightSeconds = oneWayLightSeconds * 2;
  const missionElapsedDays = (nowMs - LAUNCH_UTC_MS) / 86_400_000;
  const missionElapsedYears = missionElapsedDays / 365.2425;

  return {
    timestampIso: new Date(nowMs).toISOString(),
    sourceLabel: "Extrapolated from NASA Nov 18, 2026 1-Light-Day Milestone",
    sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-1/",
    epistemicLabel: "CALCULATED POSITION",
    isHorizonsLive: false,
    distanceMiles,
    distanceKm,
    distanceAu,
    velocityMph: SPEED_MPH,
    velocityKmS: SPEED_KM_S,
    oneWayLightSeconds,
    roundTripLightSeconds,
    missionElapsedDays,
    missionElapsedYears,
    coordinates: {
      eclipticLatDeg: 35.0,
      eclipticLonDeg: 256.9,
      constellation: "Ophiuchus",
      ra: "17h 16m",
      dec: "+12° 02′",
    },
    statusSummary:
      "Engineering telemetry via the Flight Data Subsystem (FDS) resumed Dec 2026 while science-data operations remain carefully managed. Active instruments: MAG & PWS (carrier ≠ full science stream).",
  };
}

export function formatDurationHms(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}
