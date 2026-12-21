export type SubsystemStatus = "ON" | "OFF" | "DEGRADED" | "PASSIVE";

export interface SpacecraftSubsystem {
  id: string;
  code: string;
  name: string;
  status: SubsystemStatus;
  statusDetail: string;
  purpose: string;
  scientificFunction: string;
  historicalRole: string;
  specs: string[];
  sourceLabel: string;
  sourceUrl: string;
  focusOffset: [number, number, number];
}

export const SPACECRAFT_SUBSYSTEMS: SpacecraftSubsystem[] = [
  {
    id: "hga",
    code: "HGA",
    name: "High-Gain Parabolic Antenna",
    status: "ON",
    statusDetail: "Active · Pointed toward Earth",
    purpose: "Primary deep-space communications link with NASA's Deep Space Network (DSN).",
    scientificFunction:
      "Transmits engineering and science telemetry at X-band (8.4 GHz) and S-band (2.3 GHz) across more than 173 AU.",
    historicalRole:
      "Returned every Voyager 1 image of Jupiter, Saturn, Titan, and the Pale Blue Dot, and continues to carry interstellar science data.",
    specs: ["Diameter: 3.7 m (12 ft)", "Transmit power: ~20 W X-band", "Beamwidth: ~0.5°"],
    sourceLabel: "NASA / JPL Voyager Spacecraft",
    sourceUrl: "https://science.nasa.gov/mission/voyager/spacecraft/",
    focusOffset: [0, 1.5, 2.4],
  },
  {
    id: "mag",
    code: "MAG",
    name: "Triaxial Fluxgate Magnetometer",
    status: "ON",
    statusDetail: "Active · One of 2 remaining science instruments",
    purpose: "Measures the strength and direction of magnetic fields around the spacecraft.",
    scientificFunction:
      "Distinguishes the Sun's heliospheric magnetic field from the interstellar magnetic field.",
    historicalRole:
      "Mapped Jupiter and Saturn's magnetospheres and tracked the magnetic boundary at the heliopause in 2012.",
    specs: ["Boom length: 13 m (43 ft) fiberglass truss", "2 low-field + 2 high-field sensors"],
    sourceLabel: "NASA / JPL Voyager Instruments",
    sourceUrl: "https://voyager.jpl.nasa.gov/mission/spacecraft/instruments/mag/",
    focusOffset: [4.2, 0.4, 2.8],
  },
  {
    id: "pws",
    code: "PWS",
    name: "Plasma Wave Subsystem",
    status: "ON",
    statusDetail: "Active · One of 2 remaining science instruments",
    purpose: "Measures electron plasma oscillations and radio waves in space.",
    scientificFunction:
      "Provides direct measurements of interstellar electron plasma density via twin 10-meter V-antennas.",
    historicalRole:
      "Delivered the decisive 2013 proof that Voyager 1 had entered interstellar space in August 2012.",
    specs: ["Twin 10 m beryllium-copper antennas", "Frequency range: 10 Hz – 56 kHz"],
    sourceLabel: "NASA / JPL PWS",
    sourceUrl: "https://voyager.jpl.nasa.gov/mission/spacecraft/instruments/pws/",
    focusOffset: [-2.4, -0.6, 2.2],
  },
  {
    id: "crs",
    code: "CRS",
    name: "Cosmic Ray Subsystem",
    status: "OFF",
    statusDetail: "Turned OFF Feb 25, 2025 to conserve power",
    purpose: "Measured high-energy cosmic ray nuclei and electrons.",
    scientificFunction:
      "Tracked the sharp drop in solar cosmic rays and rise in galactic cosmic rays across the heliopause.",
    historicalRole:
      "Operated for over 47 years before engineers shut it down in February 2025 to extend mission life.",
    specs: ["7 solid-state particle telescopes", "Energy range: 1 – 500 MeV/nucleon"],
    sourceLabel: "NASA / JPL Mission Status",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
    focusOffset: [-1.4, 0.4, 2.2],
  },
  {
    id: "lecp",
    code: "LECP",
    name: "Low-Energy Charged Particles",
    status: "OFF",
    statusDetail: "Turned OFF Apr 17, 2026 to conserve power",
    purpose: "Measured lower-energy ions and electrons in planetary magnetospheres and interstellar space.",
    scientificFunction:
      "Characterized ion populations at the termination shock and heliopause.",
    historicalRole:
      "Operated nearly 49 years until NASA JPL turned it off on April 17, 2026 following a power dip during a roll maneuver.",
    specs: ["Rotating platform (every 48–192 s)", "Energy range: ~10 keV – 30 MeV"],
    sourceLabel: "NASA / JPL Mission Status",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
    focusOffset: [-1.8, -0.2, 2.0],
  },
  {
    id: "pls",
    code: "PLS",
    name: "Plasma Science Experiment",
    status: "OFF",
    statusDetail: "Data ceased Feb 1, 2007 (power/degradation)",
    purpose: "Measured the velocity, density, and temperature of solar wind plasma ions.",
    scientificFunction:
      "Used four Faraday cup detectors oriented toward Earth/Sun.",
    historicalRole:
      "Studied solar wind out to the outer heliosphere before its sensor degraded in 2007.",
    specs: ["4 modulated Faraday cups", "Energy range: 10 eV – 5950 eV"],
    sourceLabel: "NASA / JPL PLS",
    sourceUrl: "https://voyager.jpl.nasa.gov/mission/spacecraft/instruments/pls/",
    focusOffset: [-1.2, 0.6, 2.0],
  },
  {
    id: "iss",
    code: "ISS",
    name: "Imaging Science Subsystem",
    status: "OFF",
    statusDetail: "Turned OFF Feb 14, 1990 after Pale Blue Dot",
    purpose: "Captured high-resolution visible-light photographs of planets, moons, and rings.",
    scientificFunction:
      "Dual wide-angle (200 mm) and narrow-angle (1500 mm) vidicon cameras on the scan platform.",
    historicalRole:
      "Discovered active volcanoes on Io, mapped Saturn's rings, and captured the Pale Blue Dot before permanent shutdown.",
    specs: ["800 × 800 px slow-scan vidicon", "8-position filter wheel per camera"],
    sourceLabel: "NASA / JPL ISS",
    sourceUrl: "https://voyager.jpl.nasa.gov/mission/spacecraft/instruments/iss/",
    focusOffset: [-2.8, 0.2, 1.8],
  },
  {
    id: "iris",
    code: "IRIS",
    name: "Infrared Interferometer Spectrometer",
    status: "OFF",
    statusDetail: "Turned OFF June 1998",
    purpose: "Measured planetary thermal energy balance and atmospheric composition.",
    scientificFunction:
      "Fourier-transform Michelson interferometer + radiometer on the scan platform.",
    historicalRole:
      "Detected organic molecules in Titan's atmosphere and measured helium abundance at Jupiter and Saturn.",
    specs: ["Spectral range: 2.5 – 50 μm", "50 cm Cassegrain telescope"],
    sourceLabel: "NASA / JPL IRIS",
    sourceUrl: "https://voyager.jpl.nasa.gov/mission/spacecraft/instruments/iris/",
    focusOffset: [-2.6, -0.3, 1.8],
  },
  {
    id: "rtg",
    code: "MHW-RTG",
    name: "Radioisotope Thermoelectric Generators (×3)",
    status: "DEGRADED",
    statusDetail: "Active · ~220 W remaining (down from ~470 W)",
    purpose: "Generates electrical power from the radioactive decay of plutonium-238.",
    scientificFunction:
      "Thermocouples convert heat from Pu-238 oxide spheres into electricity, losing ~4 W/year.",
    historicalRole:
      "Enabled Voyager 1 to operate far beyond Jupiter where solar panels would be ineffective.",
    specs: ["3 MHW-RTG units on deployable boom", "Launch output: ~470 W DC at 30 V"],
    sourceLabel: "NASA / JPL Power",
    sourceUrl: "https://voyager.jpl.nasa.gov/mission/spacecraft/",
    focusOffset: [2.4, -0.5, 2.2],
  },
  {
    id: "golden-record",
    code: "RECORD",
    name: "The Voyager Golden Record",
    status: "PASSIVE",
    statusDetail: "Mounted on spacecraft bus · Lifetime > 1 billion years",
    purpose: "Time capsule carrying Earth's sounds, music, greetings, and images.",
    scientificFunction:
      "12-inch gold-plated copper phonograph disc protected by an aluminum cover etched with playback instructions.",
    historicalRole:
      "Curated by a committee chaired by Carl Sagan as humanity's message to any future finder.",
    specs: ["Diameter: 30 cm (12 in)", "16-2/3 RPM · 116 images · 55 languages"],
    sourceLabel: "NASA / JPL Golden Record",
    sourceUrl: "https://science.nasa.gov/mission/voyager/voyager-golden-record-overview/",
    focusOffset: [0.3, -0.2, 2.2],
  },
];
