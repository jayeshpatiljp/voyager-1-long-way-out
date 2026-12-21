export interface CoverSymbol {
  id: string;
  title: string;
  meaning: string;
  detail: string;
}

export const GOLDEN_RECORD_COVER_SYMBOLS: CoverSymbol[] = [
  {
    id: "disc-diagram",
    title: "Disc & Stylus Diagram",
    meaning: "Top-left: How to play the record",
    detail:
      "Shows the record and stylus from above and the side, with binary numbers indicating the rotation speed (16-2/3 revolutions per minute, expressed in units of the hydrogen transition time).",
  },
  {
    id: "waveform",
    title: "Video Waveform & Raster",
    meaning: "Top-right & center-right: How to decode the 116 images",
    detail:
      "Illustrates the analog video signal waveform, vertical scan lines, and the first calibration image (a circle) so an alien finder can reconstruct the raster pictures.",
  },
  {
    id: "pulsar-map",
    title: "14-Pulsar Galactic Map",
    meaning: "Bottom-left: Where Earth is located",
    detail:
      "14 radiating lines point from the Sun toward 14 known pulsars, with tick marks encoding each pulsar's period in binary to triangulate our Solar System in space and time.",
  },
  {
    id: "hydrogen",
    title: "Hydrogen Hyperfine Transition",
    meaning: "Bottom-right: Universal clock & ruler",
    detail:
      "Depicts the two lowest states of the neutral hydrogen atom. Its spin-flip transition (1420 MHz / 21 cm) provides a universal physical unit of time (~0.704 ns) and length.",
  },
];

export const GREETINGS_SAMPLE = [
  { language: "English", speaker: "Nick Sagan (age 6)", text: "Hello from the children of planet Earth." },
  { language: "Sumerian", speaker: "David Owen", text: "May all be well." },
  { language: "French", speaker: "Alexandra Littauer", text: "Bonjour tout le monde." },
  { language: "Hindi", speaker: "Omar Khilnani", text: "Dharti ke waasiyon ki taraf se namaskar." },
  { language: "Japanese", speaker: "Mari Noda", text: "Konnichiwa. Ogenki desu ka?" },
  { language: "Mandarin", speaker: "Liang Ku", text: "Hope everyone's well. We are thinking about you all." },
  { language: "Arabic", speaker: "Amahl Shakh", text: "Greetings to our friends in the stars." },
  { language: "Spanish", speaker: "Ada Jiménez", text: "Hola y saludos a todos." },
];

export const SOUNDS_OF_EARTH = [
  "Music of the Spheres (Johannes Kepler harmony)",
  "Volcanoes, Earthquake, Thunder & Rain",
  "Surf, Crickets, Frogs & Birds",
  "Chimpanzee, Wild Dog & Humpback Whale Songs",
  "Footsteps, Heartbeat & Laughter (Ann Druyan EEG brainwaves)",
  "First Tools, Tame Dog, Herding Sheep & Blacksmith",
  "Tractor, Riveter, Morse Code, Ship, Horse & Cart",
  "Train, Bus, Auto, F-111 Flyby & Saturn V Liftoff",
];

export const MUSIC_SELECTIONS = [
  { title: "Brandenburg Concerto No. 2 in F, First Movement", artist: "J.S. Bach (Munich Bach Orchestra)" },
  { title: "Kinds of Flowers (Gamelan)", artist: "Court Gamelan of Pura Paku Alaman, Java" },
  { title: "Johnny B. Goode", artist: "Chuck Berry" },
  { title: "Dark Was the Night, Cold Was the Ground", artist: "Blind Willie Johnson" },
  { title: "Jaat Kahan Ho", artist: "Kesarbai Kerkar (India)" },
  { title: "String Quartet No. 13 in B-flat, Cavatina", artist: "Ludwig van Beethoven" },
  { title: "Flowing Streams (Guqin)", artist: "Guan Pinghu (China)" },
  { title: "Melancholy Blues", artist: "Louis Armstrong and His Hot Seven" },
];

export const IMAGE_THEMES = [
  "Calibration Circle & Solar System Location",
  "Mathematical Definitions & Physical Units",
  "Human DNA Structure, Anatomy & Reproduction",
  "Earth's Continents, Oceans, Trees & Wildlife",
  "Human Culture: Cooking, Architecture, Music & Flight",
  "Arecibo Radio Telescope & Page of Newton's Principia",
];
