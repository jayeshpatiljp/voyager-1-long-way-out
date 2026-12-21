export interface Chapter {
  id: string;
  number: string;
  kicker: string;
  shortTitle: string;
  date: string;
  year: number;
  image: string;
  alt: string;
  credit: string;
  title: string;
  lead: string;
  body: string;
  note: string;
  missionBrief: string;
  scienceNotes: string;
  quote?: {
    text: string;
    attribution: string;
  };
  sceneTarget: {
    focusBody: "earth" | "jupiter" | "saturn" | "pale-blue-dot" | "heliopause" | "interstellar";
    cameraPos: [number, number, number];
    cameraTarget: [number, number, number];
  };
}

export const CHAPTERS: Chapter[] = [
  {
    id: "departure",
    number: "01",
    kicker: "01 — THE DEPARTURE",
    shortTitle: "The Departure",
    date: "SEPTEMBER 5, 1977 · CAPE CANAVERAL",
    year: 1977.68,
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia21/pia21746/PIA21746.jpg?fit=clip&h=1536&w=1536",
    alt: "Voyager 1 launches aboard a Titan IIIE-Centaur rocket from Cape Canaveral in 1977",
    credit: "IMAGE: NASA / JPL-CALTECH",
    title: "A small machine,\na very long goodbye.",
    lead: "On September 5, 1977, Voyager 1 left Earth on a journey planned to last four years. Its first assignment was simple to say and astonishing to do: visit Jupiter and Saturn, then keep going.",
    body: "It was built to work alone, billions of miles from help. Cameras and scientific instruments would turn unfamiliar worlds into places we could study from home. A gold-plated record carried greetings, music and images chosen to represent life on Earth.",
    note: "A journey measured in decades, told one encounter at a time.",
    missionBrief:
      "Launched 16 days after its twin Voyager 2, Voyager 1 took a faster, shorter trajectory toward Jupiter and Saturn using a rare 176-year alignment of the outer planets.",
    scienceNotes:
      "Liftoff occurred at 12:56:00 UTC on a Titan IIIE-Centaur (TC-7). The 721.9 kg spacecraft relies on three MHW-RTGs (plutonium-238) because sunlight at Jupiter is 27× weaker than at Earth.",
    sceneTarget: {
      focusBody: "earth",
      cameraPos: [6, 3.5, 9],
      cameraTarget: [0, 0, 0],
    },
  },
  {
    id: "jupiter",
    number: "02",
    kicker: "02 — JUPITER",
    shortTitle: "Jupiter",
    date: "MARCH 5, 1979 · FIRST PLANETARY ENCOUNTER",
    year: 1979.18,
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia00/pia00029/PIA00029.jpg?fit=clip&w=1800",
    alt: "Jupiter and its Great Red Spot, photographed by Voyager 1",
    credit: "IMAGE: NASA / JPL-CALTECH",
    title: "A planet that makes\nweather into worlds.",
    lead: "When Voyager 1 swept past Jupiter, it found a planet more restless than the telescope images had suggested. The Great Red Spot is a storm so large that Earth could fit inside it.",
    body: "The spacecraft discovered a thin ring around the giant planet and two small moons, Thebe and Metis. At Io, it saw active volcanoes — the first ever observed beyond Earth. Jupiter’s gravity bent Voyager’s path onward toward Saturn.",
    note: "A flyby is a quick visit: the planet’s gravity helps bend a spacecraft onto its next path.",
    missionBrief:
      "Closest approach to Jupiter occurred on March 5, 1979, at 349,000 km from the planet's center. Voyager 1 returned over 18,000 images of the Jovian system.",
    scienceNotes:
      "Io's silicate volcanism is driven by tidal heating from its orbital Laplace resonance with Europa and Ganymede. Jupiter's gravity assist accelerated Voyager 1 past solar escape velocity.",
    sceneTarget: {
      focusBody: "jupiter",
      cameraPos: [14, 4, 14],
      cameraTarget: [10, 0, 8],
    },
  },
  {
    id: "saturn",
    number: "03",
    kicker: "03 — SATURN",
    shortTitle: "Saturn",
    date: "NOVEMBER 12, 1980 · CLOSEST APPROACH",
    year: 1980.87,
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia01/pia01969/PIA01969.jpg?fit=clip&h=900&w=1600",
    alt: "Saturn and its rings seen by Voyager 1",
    credit: "IMAGE: NASA / JPL",
    title: "The rings were\nnot a single ring.",
    lead: "Saturn’s rings looked like smooth bands from Earth. Voyager revealed a more intricate scene: narrow rings, gaps, bright spokes and countless pieces of ice and rock catching the light.",
    body: "Voyager 1 found five new moons and a previously unknown ring. Its close study of Saturn’s moon Titan also changed the mission’s route: the spacecraft was sent northward, away from the plane where most planets orbit.",
    note: "A planetary visit can change the plan. Titan’s gravity sent Voyager on a new heading.",
    missionBrief:
      "On November 12, 1980, Voyager 1 passed 124,000 km above Saturn's cloud tops after flying within 6,490 km of Titan, revealing Titan's dense nitrogen-methane atmosphere.",
    scienceNotes:
      "Passing under Saturn's south pole to achieve the Titan occultation deflected Voyager 1 upward at +35° ecliptic latitude, permanently ending its planetary flybys and beginning its interstellar climb.",
    sceneTarget: {
      focusBody: "saturn",
      cameraPos: [-12, 7, 16],
      cameraTarget: [-8, 1, 12],
    },
  },
  {
    id: "pale-blue-dot",
    number: "04",
    kicker: "04 — THE PALE BLUE DOT",
    shortTitle: "Pale Blue Dot",
    date: "FEBRUARY 14, 1990 · 3.7 BILLION MILES FROM THE SUN",
    year: 1990.12,
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia23/pia23645/PIA23645.jpg?fit=clip&w=1600",
    alt: "Earth as a tiny blue dot in a sunbeam, photographed by Voyager 1",
    credit: "IMAGE: NASA / JPL-CALTECH",
    title: "A portrait of home,\nfrom far away.",
    lead: "Voyager turned its camera back toward the planets. Earth appeared as a tiny blue point, suspended in a ray of sunlight: the Pale Blue Dot.",
    body: "The picture was taken from about 3.7 billion miles away. The camera was later switched off to save power for instruments that could keep studying the space around the spacecraft. It is a photograph, and a reminder of just how small our home looks from far away.",
    note: "The Pale Blue Dot is a real Voyager 1 photograph, not an artist’s illustration.",
    missionBrief:
      "At Carl Sagan's urging, NASA commanded Voyager 1 to turn around 32° above the ecliptic and capture a 60-frame 'Family Portrait' of the Solar System before powering down its cameras forever.",
    scienceNotes:
      "Captured on February 14, 1990 from ~40.5 AU using the Narrow-Angle Camera through blue, green, and violet filters. Earth spans roughly 0.12 pixels inside a scattered-light sunbeam.",
    quote: {
      text: "Look again at that dot. That's here. That's home. That's us. On it everyone you love, everyone you know, everyone you ever heard of, every human being who ever was, lived out their lives.",
      attribution: "Carl Sagan, Pale Blue Dot (1994)",
    },
    sceneTarget: {
      focusBody: "pale-blue-dot",
      cameraPos: [0, 12, 26],
      cameraTarget: [0, 0, 0],
    },
  },
  {
    id: "interstellar",
    number: "05",
    kicker: "05 — INTO INTERSTELLAR SPACE",
    shortTitle: "Interstellar",
    date: "AUGUST 25, 2012 · BEYOND THE SUN’S BUBBLE",
    year: 2012.65,
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia17/pia17462/PIA17462.jpg?fit=clip&h=1536&w=1536",
    alt: "NASA artist concept of Voyager 1 entering interstellar space",
    credit: "IMAGE: NASA / JPL-CALTECH",
    title: "Past the Sun’s\ninvisible boundary.",
    lead: "The Sun sends out a stream of particles that surrounds the planets in a vast bubble. In 2012, Voyager 1 crossed the bubble’s outer boundary into interstellar space — the space between stars.",
    body: "No spacecraft had travelled there before. Voyager’s instruments began measuring a new environment directly. This is not the edge of the universe, or the end of the journey; it is the beginning of a new kind of exploration.",
    note: "Interstellar means “between stars.” Voyager 1 is the first human-made explorer there.",
    missionBrief:
      "At roughly 121.6 AU from the Sun, Voyager 1 crossed the heliopause — where the Sun's solar wind gives way to the cold, dense plasma of the local interstellar medium.",
    scienceNotes:
      "Confirmed in 2013 via the Plasma Wave Subsystem (PWS): electron plasma oscillations jumped ~40× in density (from ~0.002 to ~0.08 cm⁻³) while solar-wind cosmic rays dropped sharply.",
    sceneTarget: {
      focusBody: "heliopause",
      cameraPos: [-16, 22, 34],
      cameraTarget: [-4, 8, 6],
    },
  },
  {
    id: "still-transmitting",
    number: "06",
    kicker: "06 — STILL TRANSMITTING",
    shortTitle: "Still Transmitting",
    date: "DECEMBER 2026 · BEYOND ONE LIGHT-DAY",
    year: 2026.97,
    image:
      "https://assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia17/pia17462/PIA17462.jpg?fit=clip&h=1536&w=1536",
    alt: "NASA artist concept of Voyager 1 continuing through interstellar space",
    credit: "IMAGE: NASA / JPL",
    title: "A message, still\non its way.",
    lead: "Voyager 1 carries the Golden Record: a gold-plated disc with music, greetings in 55 languages, and sounds and pictures of Earth. On November 18, 2026, it became the first human-made object to reach one light-day from Earth.",
    body: "In December 2026, NASA reported that Voyager 1 resumed returning engineering data through its Flight Data Subsystem (FDS) after a communications interruption while engineers continued evaluating science-data operations. With RTG electrical power declining by roughly 4 watts per year, engineers have carefully powered down instruments over the decades — leaving only MAG and PWS active today.",
    note: "One light-day is the distance a radio signal travels in 24 hours: about 16.1 billion miles (~173 AU).",
    missionBrief:
      "At over 173 AU away, a single radio command from NASA's Deep Space Network takes ~24 hours to reach Voyager 1, and ~24 hours for the reply to return.",
    scienceNotes:
      "Following the shutdown of CRS (Feb 25, 2025) and LECP (Apr 17, 2026) to conserve RTG power, only the Magnetometer (MAG) and Plasma Wave Subsystem (PWS) remain powered on.",
    sceneTarget: {
      focusBody: "interstellar",
      cameraPos: [-12, 26, 42],
      cameraTarget: [-8, 14, 4],
    },
  },
];
