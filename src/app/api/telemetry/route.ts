import { NextResponse } from "next/server";
import { computeCalculatedTelemetry, KM_PER_AU, LIGHT_SPEED_MPH, MILES_PER_KM } from "@/lib/telemetry";

export const revalidate = 3600;

export async function GET() {
  const baseline = computeCalculatedTelemetry(Date.now());

  try {
    const now = new Date();
    const stop = new Date(now.getTime() + 60_000);
    const fmt = (d: Date) => d.toISOString().slice(0, 16).replace("T", " ");

    const url = new URL("https://ssd.jpl.nasa.gov/api/horizons.api");
    url.searchParams.set("format", "json");
    url.searchParams.set("COMMAND", "'-31'");
    url.searchParams.set("OBJ_DATA", "'NO'");
    url.searchParams.set("MAKE_EPHEM", "'YES'");
    url.searchParams.set("EPHEM_TYPE", "'VECTORS'");
    url.searchParams.set("CENTER", "'500@399'");
    url.searchParams.set("START_TIME", `'${fmt(now)}'`);
    url.searchParams.set("STOP_TIME", `'${fmt(stop)}'`);
    url.searchParams.set("STEP_SIZE", "'1 m'");
    url.searchParams.set("VEC_TABLE", "'2'");
    url.searchParams.set("OUT_UNITS", "'KM-S'");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Horizons HTTP ${res.status}`);
    }

    const json = (await res.json()) as { result?: string };
    const text = json.result ?? "";
    const soeIdx = text.indexOf("$$SOE");
    const eoeIdx = text.indexOf("$$EOE");
    if (soeIdx === -1 || eoeIdx === -1) {
      throw new Error("Horizons ephemeris block not found");
    }

    const block = text.slice(soeIdx, eoeIdx);
    const xMatch = block.match(/X\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/i);
    const yMatch = block.match(/Y\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/i);
    const zMatch = block.match(/Z\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/i);
    const vxMatch = block.match(/VX\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/i);
    const vyMatch = block.match(/VY\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/i);
    const vzMatch = block.match(/VZ\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/i);

    if (!xMatch || !yMatch || !zMatch) {
      throw new Error("Horizons vector parse failed");
    }

    const x = parseFloat(xMatch[1]);
    const y = parseFloat(yMatch[1]);
    const z = parseFloat(zMatch[1]);
    const distanceKm = Math.sqrt(x * x + y * y + z * z);
    const distanceMiles = distanceKm * MILES_PER_KM;
    const distanceAu = distanceKm / KM_PER_AU;
    const oneWayLightSeconds = distanceMiles / (LIGHT_SPEED_MPH / 3600);

    let velocityKmS = baseline.velocityKmS;
    if (vxMatch && vyMatch && vzMatch) {
      const vx = parseFloat(vxMatch[1]);
      const vy = parseFloat(vyMatch[1]);
      const vz = parseFloat(vzMatch[1]);
      velocityKmS = Math.sqrt(vx * vx + vy * vy + vz * vz);
    }

    return NextResponse.json({
      ...baseline,
      isHorizonsLive: true,
      epistemicLabel: "CALCULATED POSITION",
      sourceLabel: "NASA JPL Horizons Ephemeris (Target -31, Geocentric)",
      sourceUrl: "https://ssd.jpl.nasa.gov/horizons/",
      distanceKm,
      distanceMiles,
      distanceAu,
      velocityKmS,
      velocityMph: velocityKmS * MILES_PER_KM * 3600,
      oneWayLightSeconds,
      roundTripLightSeconds: oneWayLightSeconds * 2,
    });
  } catch {
    return NextResponse.json({
      ...baseline,
      fallbackNotice:
        "CURRENT HORIZONS EPHEMERIS UNAVAILABLE — LAST VERIFIED MILESTONE EXTRAPOLATION SHOWN.",
    });
  }
}
