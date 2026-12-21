"use client";

import React, { useEffect, useState } from "react";
import {
  BASELINE_UTC_MS,
  TelemetrySnapshot,
  computeCalculatedTelemetry,
  formatDurationHms,
} from "@/lib/telemetry";
import { SPACECRAFT_SUBSYSTEMS } from "@/data/spacecraft";
import { ExternalLink, Radio } from "lucide-react";

export function TelemetryPanel() {
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(() =>
    computeCalculatedTelemetry(BASELINE_UTC_MS)
  );

  useEffect(() => {
    setTelemetry(computeCalculatedTelemetry(Date.now()));
    let active = true;
    fetch("/api/telemetry")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: TelemetrySnapshot | null) => {
        if (active && data) setTelemetry(data);
      })
      .catch(() => {
        // Keep baseline calculation
      });

    const interval = setInterval(() => {
      setTelemetry((prev) => ({
        ...computeCalculatedTelemetry(),
        isHorizonsLive: prev.isHorizonsLive,
        sourceLabel: prev.sourceLabel,
        fallbackNotice: prev.fallbackNotice,
      }));
    }, 60_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const instruments = SPACECRAFT_SUBSYSTEMS.filter((s) =>
    ["mag", "pws", "lecp", "crs", "pls", "iss", "iris"].includes(s.id)
  );

  return (
    <section
      id="telemetry-section"
      aria-label="Mission Telemetry and Instrument Status"
      className="relative z-10 py-20 px-4 sm:px-8 lg:px-16 bg-[#080a0d]/92 border-t border-white/12"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-6 border-b border-white/12">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="signal-pulse" aria-hidden="true" />
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#d5b578] uppercase">
                MISSION CONTROL TELEMETRY · DSN / JPL HORIZONS
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#f0ece2]">
              Distance, Light Time &amp; Spacecraft Status
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 border border-[#d5b578]/40 bg-[#d5b578]/10 font-mono text-[10px] text-[#d5b578] uppercase">
              {telemetry.epistemicLabel}
            </span>
            <span className="px-2.5 py-1 border border-[#b1c4ad]/40 bg-[#b1c4ad]/10 font-mono text-[10px] text-[#b1c4ad] uppercase">
              NASA-REPORTED STATUS
            </span>
          </div>
        </div>

        {telemetry.fallbackNotice && (
          <div className="mb-6 px-4 py-2.5 border border-[#d5b578]/35 bg-[#0c121c] font-mono text-[11px] text-[#d5b578]">
            {telemetry.fallbackNotice}
          </div>
        )}

        {/* Primary Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 border border-white/12 bg-[#0c121c]/60">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#9ca1a2] uppercase mb-2">
              DISTANCE FROM EARTH (MILES)
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-[#e6dcc5]">
              {(telemetry.distanceMiles / 1e9).toFixed(4)}B mi
            </p>
            <p className="font-mono text-[10px] text-[#8e9293] mt-1.5">
              {Math.round(telemetry.distanceMiles).toLocaleString("en-US")} miles
            </p>
          </div>

          <div className="p-5 border border-white/12 bg-[#0c121c]/60">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#9ca1a2] uppercase mb-2">
              DISTANCE (KM &amp; AU)
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-[#e6dcc5]">
              {(telemetry.distanceKm / 1e9).toFixed(4)}B km
            </p>
            <p className="font-mono text-[10px] text-[#d5b578] mt-1.5">
              {telemetry.distanceAu.toFixed(3)} AU (Astronomical Units)
            </p>
          </div>

          <div className="p-5 border border-white/12 bg-[#0c121c]/60">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#9ca1a2] uppercase mb-2">
              ONE-WAY LIGHT TRAVEL TIME
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-[#e6dcc5]">
              {formatDurationHms(telemetry.oneWayLightSeconds)}
            </p>
            <p className="font-mono text-[10px] text-[#8e9293] mt-1.5">
              Round-trip delay: {formatDurationHms(telemetry.roundTripLightSeconds)}
            </p>
          </div>

          <div className="p-5 border border-white/12 bg-[#0c121c]/60">
            <p className="font-mono text-[10px] tracking-[0.12em] text-[#9ca1a2] uppercase mb-2">
              VELOCITY &amp; MISSION ELAPSED
            </p>
            <p className="font-serif text-2xl sm:text-3xl text-[#e6dcc5]">
              {telemetry.velocityKmS.toFixed(2)} km/s
            </p>
            <p className="font-mono text-[10px] text-[#8e9293] mt-1.5">
              {Math.round(telemetry.velocityMph).toLocaleString("en-US")} mph ·{" "}
              {telemetry.missionElapsedYears.toFixed(2)} yrs elapsed
            </p>
          </div>
        </div>

        {/* Coordinates & Instrument Status */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-5 border border-white/12 bg-[#0c121c]/40 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[#d5b578] uppercase">
              <Radio className="w-3.5 h-3.5" />
              COORDINATES &amp; COMMUNICATIONS
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="font-mono text-[10px] text-[#8e9293]">ECLIPTIC LATITUDE</dt>
                <dd className="font-mono text-[#e9e5db] mt-0.5">
                  +{telemetry.coordinates.eclipticLatDeg.toFixed(1)}° North
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-[#8e9293]">ECLIPTIC LONGITUDE</dt>
                <dd className="font-mono text-[#e9e5db] mt-0.5">
                  {telemetry.coordinates.eclipticLonDeg.toFixed(1)}°
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-[#8e9293]">CONSTELLATION</dt>
                <dd className="font-mono text-[#e9e5db] mt-0.5">
                  {telemetry.coordinates.constellation}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] text-[#8e9293]">RA / DEC (J2000)</dt>
                <dd className="font-mono text-[#e9e5db] mt-0.5">
                  {telemetry.coordinates.ra} / {telemetry.coordinates.dec}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#c4c5c0] leading-relaxed border-t border-white/10 pt-3">
              {telemetry.statusSummary}
            </p>

            <div className="text-[10px] font-mono text-[#8e9293] space-y-1">
              <p>SOURCE: {telemetry.sourceLabel}</p>
              <p>EPOCH: {telemetry.timestampIso}</p>
              <a
                href={telemetry.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#d5b578] hover:underline"
              >
                NASA / JPL Voyager Mission Data <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 p-5 border border-white/12 bg-[#0c121c]/40">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#d5b578] uppercase">
                SCIENCE INSTRUMENT STATUS (NASA-REPORTED)
              </span>
              <span className="font-mono text-[10px] text-[#8e9293]">2 OF 7 SCIENCE INSTRUMENTS ACTIVE</span>
            </div>

            <div className="divide-y divide-white/10">
              {instruments.map((inst) => (
                <div
                  key={inst.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono text-[#d5b578] mr-2">{inst.code}</span>
                    <span className="text-[#e9e5db]">{inst.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-[#8e9293]">
                      {inst.statusDetail}
                    </span>
                    <span
                      className={`px-2 py-0.5 font-mono text-[9px] border uppercase ${
                        inst.status === "ON"
                          ? "border-[#b1c4ad]/50 text-[#b1c4ad] bg-[#b1c4ad]/10"
                          : "border-white/15 text-[#8e9293]"
                      }`}
                    >
                      {inst.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
