import * as THREE from "three";

function createSeededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Generates a soft circular radial glow sprite for crisp, non-square stars.
 */
export function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.22, "rgba(255,248,232,0.85)");
    grad.addColorStop(0.55, "rgba(180,210,255,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates crinkled Gold Kapton MLI foil albedo + bump maps for Voyager 1's bus.
 */
export function createKaptonFoilTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d");

  const rand = createSeededRandom(1977);
  if (cctx && bctx) {
    cctx.fillStyle = "#d9a23b";
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);

    // Crinkled angular facets mimicking multi-layer Kapton insulation
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 14 + rand() * 38;
      const sides = 3 + Math.floor(rand() * 3);
      const bright = rand();

      const drawPoly = (ctx: CanvasRenderingContext2D) => {
        ctx.beginPath();
        for (let s = 0; s < sides; s++) {
          const a = (s / sides) * Math.PI * 2 + rand() * 0.8;
          const pr = r * (0.6 + rand() * 0.6);
          const px = x + Math.cos(a) * pr;
          const py = y + Math.sin(a) * pr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      drawPoly(cctx);
      const l = 42 + bright * 34;
      cctx.fillStyle = `hsla(${38 + rand() * 10}, 78%, ${l}%, 0.42)`;
      cctx.fill();
      cctx.strokeStyle = `rgba(255, 224, 140, ${0.08 + bright * 0.14})`;
      cctx.lineWidth = 1;
      cctx.stroke();

      drawPoly(bctx);
      const g = Math.floor(55 + bright * 175);
      bctx.fillStyle = `rgba(${g},${g},${g},0.48)`;
      bctx.fill();
    }

    // Subtle blanket seam lines
    cctx.strokeStyle = "rgba(85, 52, 8, 0.45)";
    cctx.lineWidth = 2;
    for (let y = 0; y < size; y += 128) {
      cctx.beginPath();
      cctx.moveTo(0, y);
      cctx.lineTo(size, y);
      cctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Generates High-Gain Antenna dish panel seams & subtle micro-texture.
 */
export function createDishTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "#d8d4c8");
    grad.addColorStop(0.55, "#eeebe2");
    grad.addColorStop(0.92, "#e1ddd3");
    grad.addColorStop(1, "#b8b3a6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(90, 96, 104, 0.22)";
    ctx.lineWidth = 1.5;
    for (let r = 64; r < size / 2; r += 64) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(size / 2, size / 2);
      ctx.lineTo(size / 2 + Math.cos(a) * size * 0.5, size / 2 + Math.sin(a) * size * 0.5);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates Earth albedo + translucent swirling cloud layer textures.
 */
export function createEarthTextures(): {
  albedo: THREE.CanvasTexture;
  clouds: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const aCanvas = document.createElement("canvas");
  aCanvas.width = w;
  aCanvas.height = h;
  const actx = aCanvas.getContext("2d");

  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const cctx = cCanvas.getContext("2d");

  const rand = createSeededRandom(19900214);

  if (actx && cctx) {
    // Deep sapphire ocean gradient
    const oceanGrad = actx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, "#0b2244");
    oceanGrad.addColorStop(0.5, "#0d3a73");
    oceanGrad.addColorStop(1, "#091d3a");
    actx.fillStyle = oceanGrad;
    actx.fillRect(0, 0, w, h);

    // Continental landmasses
    for (let i = 0; i < 55; i++) {
      const cx = rand() * w;
      const cy = 70 + rand() * (h - 140);
      const rx = 25 + rand() * 90;
      const ry = 18 + rand() * 55;
      const grad = actx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      const isArid = rand() > 0.65;
      grad.addColorStop(0, isArid ? "rgba(182, 152, 102, 0.85)" : "rgba(48, 106, 72, 0.88)");
      grad.addColorStop(0.65, isArid ? "rgba(128, 112, 74, 0.6)" : "rgba(38, 86, 62, 0.65)");
      grad.addColorStop(1, "rgba(13, 58, 115, 0)");
      actx.fillStyle = grad;
      actx.beginPath();
      actx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      actx.fill();
    }

    // Subtle city-light amber dust specks
    actx.fillStyle = "rgba(255, 212, 130, 0.45)";
    for (let i = 0; i < 160; i++) {
      const x = rand() * w;
      const y = 90 + rand() * (h - 180);
      actx.fillRect(x, y, 1.5, 1.5);
    }

    // Polar ice caps
    const topCap = actx.createLinearGradient(0, 0, 0, 62);
    topCap.addColorStop(0, "rgba(232, 240, 250, 0.96)");
    topCap.addColorStop(1, "rgba(232, 240, 250, 0)");
    actx.fillStyle = topCap;
    actx.fillRect(0, 0, w, 62);

    const botCap = actx.createLinearGradient(0, h - 55, 0, h);
    botCap.addColorStop(0, "rgba(232, 240, 250, 0)");
    botCap.addColorStop(1, "rgba(232, 240, 250, 0.94)");
    actx.fillStyle = botCap;
    actx.fillRect(0, h - 55, w, 55);

    // Cloud bands & wisps
    cctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rx = 40 + rand() * 140;
      const ry = 8 + rand() * 24;
      const cg = cctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      cg.addColorStop(0, `rgba(240, 246, 255, ${0.18 + rand() * 0.28})`);
      cg.addColorStop(1, "rgba(240, 246, 255, 0)");
      cctx.fillStyle = cg;
      cctx.beginPath();
      cctx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(aCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  const clouds = new THREE.CanvasTexture(cCanvas);
  clouds.colorSpace = THREE.SRGBColorSpace;
  return { albedo, clouds };
}

/**
 * Generates Jupiter banded gas giant texture with Great Red Spot.
 */
export function createJupiterTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  const rand = createSeededRandom(19790305);

  if (ctx) {
    const bandColors = [
      "#6b5b4f",
      "#bfa07a",
      "#9d6747",
      "#e8d4b7",
      "#b57b52",
      "#d9be99",
      "#8c5438",
      "#e5cfb0",
      "#c48d63",
      "#6f5848",
      "#d6bfa0",
      "#5f5046",
    ];

    const bandH = h / bandColors.length;
    bandColors.forEach((col, i) => {
      const grad = ctx.createLinearGradient(0, i * bandH, 0, (i + 1) * bandH);
      grad.addColorStop(0, col);
      grad.addColorStop(0.5, i % 2 === 0 ? "#d9bfa0" : col);
      grad.addColorStop(1, bandColors[(i + 1) % bandColors.length]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, i * bandH, w, bandH + 2);
    });

    // Atmospheric turbulence waves
    for (let i = 0; i < 180; i++) {
      const y = rand() * h;
      const x = rand() * w;
      const rw = 40 + rand() * 140;
      const rh = 3 + rand() * 10;
      ctx.fillStyle =
        rand() > 0.5
          ? `rgba(244, 226, 198, ${0.08 + rand() * 0.14})`
          : `rgba(120, 65, 38, ${0.08 + rand() * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // The Great Red Spot
    const gx = w * 0.62;
    const gy = h * 0.62;
    const spotGrad = ctx.createRadialGradient(gx, gy, 8, gx, gy, 74);
    spotGrad.addColorStop(0, "#b8432b");
    spotGrad.addColorStop(0.45, "#cf643e");
    spotGrad.addColorStop(0.75, "#e09c6f");
    spotGrad.addColorStop(1, "rgba(217, 190, 153, 0)");
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 74, 42, -0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(245, 225, 195, 0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 54, 28, -0.05, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates Saturn soft golden banded texture + detailed Cassini-division ring texture.
 */
export function createSaturnTextures(): {
  body: THREE.CanvasTexture;
  rings: THREE.CanvasTexture;
} {
  const bw = 512;
  const bh = 256;
  const bCanvas = document.createElement("canvas");
  bCanvas.width = bw;
  bCanvas.height = bh;
  const bctx = bCanvas.getContext("2d");

  if (bctx) {
    const grad = bctx.createLinearGradient(0, 0, 0, bh);
    grad.addColorStop(0, "#8f856e");
    grad.addColorStop(0.18, "#cbb88d");
    grad.addColorStop(0.32, "#e8d6a8");
    grad.addColorStop(0.48, "#d4bc89");
    grad.addColorStop(0.62, "#f0dfb6");
    grad.addColorStop(0.78, "#bfa574");
    grad.addColorStop(1, "#7d745f");
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, bw, bh);

    for (let y = 0; y < bh; y += 6) {
      bctx.fillStyle = `rgba(255, 240, 200, ${0.04 + Math.sin(y * 0.25) * 0.03})`;
      bctx.fillRect(0, y, bw, 2);
    }
  }

  const rw = 512;
  const rh = 32;
  const rCanvas = document.createElement("canvas");
  rCanvas.width = rw;
  rCanvas.height = rh;
  const rctx = rCanvas.getContext("2d");

  if (rctx) {
    rctx.clearRect(0, 0, rw, rh);
    for (let x = 0; x < rw; x++) {
      const t = x / rw;
      let alpha = 0;
      let lum = 215;

      // C Ring (inner faint)
      if (t > 0.05 && t < 0.22) {
        alpha = 0.22 + 0.1 * Math.sin(t * 220);
        lum = 180;
      }
      // B Ring (bright dense)
      else if (t >= 0.22 && t < 0.58) {
        alpha = 0.78 + 0.18 * Math.sin(t * 320);
        lum = 232;
      }
      // Cassini Division (sharp dark gap)
      else if (t >= 0.58 && t < 0.65) {
        alpha = 0.05;
        lum = 120;
      }
      // A Ring (outer crisp)
      else if (t >= 0.65 && t < 0.92) {
        alpha = 0.58 + 0.16 * Math.sin(t * 290);
        // Encke gap
        if (t > 0.84 && t < 0.855) alpha = 0.06;
        lum = 210;
      }
      // F Ring (thin outer wisp)
      else if (t >= 0.94 && t < 0.96) {
        alpha = 0.3;
        lum = 225;
      }

      const r = Math.min(255, Math.floor(lum * 1.02));
      const g = Math.min(255, Math.floor(lum * 0.93));
      const b = Math.min(255, Math.floor(lum * 0.74));
      rctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      rctx.fillRect(x, 0, 1, rh);
    }
  }

  const body = new THREE.CanvasTexture(bCanvas);
  body.colorSpace = THREE.SRGBColorSpace;
  const rings = new THREE.CanvasTexture(rCanvas);
  rings.colorSpace = THREE.SRGBColorSpace;
  return { body, rings };
}
