// scenes.js — 20 painted scene backgrounds + anachronism hotspots.
// Backgrounds: img/levelN.jpg (1280x720, painterly style).
// spots: {item, x, y, s, r} in scene pixels; item drawn with soft ground shadow.
"use strict";

const SCENE_IMAGES = [];

// per-level streaming: boot gates on menu art only; level 1 loads with the
// menu, each next level is prefetched while the current one is being played.
for (let i = 0; i < 20; i++) SCENE_IMAGES.push(null);
const levelJobs = [];
function loadLevel(i) {
  if (levelJobs[i]) return levelJobs[i];
  const im = new Image();
  SCENE_IMAGES[i] = im;
  levelJobs[i] = new Promise(res => {
    im.onload = () => { if (typeof invalidateScene === "function") invalidateScene(); res(); };
    im.onerror = () => res();
    im.src = "img/level" + (i + 1) + ".webp";
  });
  return levelJobs[i];
}
function loadMenu() {
  const menu = new Image();
  const p = new Promise(res => { menu.onload = res; menu.onerror = res; });
  menu.src = "img/menu.webp";
  SCENE_IMAGES.menu = menu;
  return p;
}
function imgJob(im, src) {
  return new Promise(res => { im.onload = res; im.onerror = res; im.src = src; });
}

// soft elliptical ground shadow so items sit into the painting
function itemShadow(g, x, y, s, wRatio) {
  g.save();
  const gr = g.createRadialGradient(x, y + s * 0.46, 1, x, y + s * 0.46, s * (wRatio || 0.6) * 0.6);
  gr.addColorStop(0, "rgba(20,12,6,0.34)");
  gr.addColorStop(1, "rgba(20,12,6,0)");
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(x, y + s * 0.46, s * (wRatio || 0.6) * 0.6, s * 0.13, 0, 0, TAU);
  g.fill();
  g.restore();
}

function placeItems(g, spots) {
  for (const sp of spots) {
    const it = ITEMS[sp.item];
    if (!sp.air) {
      itemShadow(g, sp.x, sp.y, sp.s, it.w);
      // tight contact shadow at the base so the object sits into the painting
      g.save();
      g.fillStyle = "rgba(15,10,5,0.28)";
      g.beginPath();
      g.ellipse(sp.x, sp.y + sp.s * 0.47, sp.s * (it.w || 0.6) * 0.42, sp.s * 0.07, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    drawItemImage(g, sp.item, sp.x, sp.y, sp.s);
  }
}

// ---- painted pirate characters (same brush style as backgrounds) ----
const CHAR_IMGS = {};
const CHAR_NAMES = ["captain", "sailor", "gunner", "cook", "lass", "ghost", "lookout", "portrait"];
function loadChars() {
  const jobs = [];
  for (const n of CHAR_NAMES) {
    const im = new Image();
    CHAR_IMGS[n] = im;
    jobs.push(imgJob(im, "img/chars/" + n + ".webp"));
  }
  return Promise.all(jobs);
}
// feet-anchored, gentle idle sway/bob so scenes feel alive.
// Height follows ground perspective: a ~1.75m person spans 250px at the near
// plane (feet y=720) and shrinks linearly toward the horizon (y=430).
const CHAR_SCALE = { sailor: 0.82, lookout: 0.92, ghost: 1, captain: 1.04, gunner: 1.02, cook: 0.98, lass: 0.96 };
function charHeight(c) {
  if (c.float || c.fix) return c.h; // ghosts / distant decks keep authored size
  const horizon = 430, near = 720, nearH = 250;
  const f = Math.max(0.35, Math.min(1, (c.y - horizon) / (near - horizon)));
  return Math.round(nearH * f * (CHAR_SCALE[c.k] || 1));
}
function drawChar(g, c, t) {
  const im = CHAR_IMGS[c.k];
  if (!im || !im.complete || !im.naturalWidth) return;
  const h = charHeight(c), w = h * im.naturalWidth / im.naturalHeight;
  const ph = (c.ph || 0) + c.x * 0.01;
  g.save();
  g.translate(c.x, c.y);
  if (c.float) {
    g.translate(0, Math.sin(t * 0.0012 + ph) * 6);
    g.globalAlpha = 0.88;
  } else {
    // breathing: tiny vertical scale around the feet
    g.scale(1, 1 + 0.006 * Math.sin(t * 0.0016 + ph));
    g.rotate(0.012 * Math.sin(t * 0.0009 + ph));
    // soft ground shadow
    g.fillStyle = "rgba(15,10,5,0.25)";
    g.beginPath(); g.ellipse(0, 2, w * 0.42, h * 0.035, 0, 0, TAU); g.fill();
  }
  if (c.flip) g.scale(-1, 1);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  g.drawImage(im, -w / 2, -h, w, h);
  g.restore();
}
function drawChars(g, chars, t) {
  if (!chars) return;
  for (const c of chars) drawChar(g, c, t);
}

// ---- per-scene ambient motion: shimmer / bubbles / embers / rain / motes ----
function drawSceneFx(g, fx, t) {
  if (!fx) return;
  const r = rng(fx.length * 31 + 7);
  g.save();
  if (fx === "shimmer") {
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = 400 + r() * 200, ph = r() * 6;
      g.globalAlpha = 0.10 + 0.10 * Math.sin(t * 0.002 + ph);
      g.fillStyle = "#ffe9b0";
      g.beginPath(); g.ellipse(x + Math.sin(t * 0.0007 + ph) * 8, y, 10 + r() * 16, 1.6, 0, 0, TAU); g.fill();
    }
  } else if (fx === "bubbles") {
    for (let i = 0; i < 22; i++) {
      const x0 = r() * W, sp = 0.02 + r() * 0.03, ph = r() * 700;
      const y = H - ((t * sp + ph) % (H + 60));
      const x = x0 + Math.sin(t * 0.001 + i) * 12;
      g.globalAlpha = 0.22;
      g.strokeStyle = "rgba(220,245,255,0.8)"; g.lineWidth = 1.4;
      g.beginPath(); g.arc(x, y, 2 + r() * 5, 0, TAU); g.stroke();
    }
  } else if (fx === "embers") {
    for (let i = 0; i < 24; i++) {
      const x0 = 480 + r() * 320, sp = 0.03 + r() * 0.05, ph = r() * 700;
      const y = 500 - ((t * sp + ph) % 460);
      const x = x0 + Math.sin(t * 0.002 + i) * 16;
      g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 0.004 + i);
      g.fillStyle = i % 3 ? "#ff9a4d" : "#ffd93d";
      g.beginPath(); g.arc(x, y, 1.2 + r() * 2, 0, TAU); g.fill();
    }
  } else if (fx === "rain") {
    g.strokeStyle = "rgba(210,230,250,0.30)"; g.lineWidth = 1.3;
    for (let i = 0; i < 60; i++) {
      const x0 = r() * (W + 200), sp = 0.5 + r() * 0.4, ph = r() * 800;
      const y = (t * sp + ph) % (H + 80) - 40;
      const x = x0 - y * 0.22;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 16); g.stroke();
    }
    const cyc = t % 6200;
    if (cyc < 140) { g.globalAlpha = 0.16 * (1 - cyc / 140); g.fillStyle = "#eaf4ff"; g.fillRect(0, 0, W, H); }
  } else if (fx === "motes") {
    for (let i = 0; i < 16; i++) {
      const x = r() * W, y0 = r() * H, ph = r() * 6;
      const y = (y0 + t * 0.008) % H;
      g.globalAlpha = 0.10 + 0.08 * Math.sin(t * 0.0015 + ph);
      g.fillStyle = "#ffe9b0";
      g.beginPath(); g.arc(x + Math.sin(t * 0.0008 + ph) * 10, y, 1.4 + r() * 1.6, 0, TAU); g.fill();
    }
  } else if (fx === "mist") {
    for (let i = 0; i < 5; i++) {
      const x = ((r() * W + t * 0.012 * (i % 2 ? 1 : -1)) % (W + 400)) - 200;
      const y = 380 + r() * 260;
      g.globalAlpha = 0.05;
      g.fillStyle = "#bcd8e8";
      g.beginPath(); g.ellipse(x, y, 180 + r() * 120, 34, 0, 0, TAU); g.fill();
    }
  }
  g.restore();
}

// ambience kind per level (index = imgIdx)
const SCENE_AMB = [
  "shimmer", "shimmer", "inside", "inside", "shimmer",
  "shimmer", "shimmer", "mist", "bubbles", "inside",
  "motes", "shimmer", "inside", "rain", "motes",
  "shimmer", "embers", "inside", "mist", "inside",
];

function S(imgIdx, spots, chars, fx) {
  return {
    imgIdx,
    spots,
    chars: chars || [],
    fx: fx || null,
    amb: SCENE_AMB[imgIdx] || "shimmer",
    draw(g) {
      const im = SCENE_IMAGES[imgIdx];
      if (im && im.complete && im.naturalWidth) g.drawImage(im, 0, 0, W, H);
      else { vgrad(g, 0, 0, W, H, [[0, "#1b6ca8"], [1, "#06283d"]]); }
      placeItems(g, this.spots);
    },
  };
}

const SCENES = [
// 1. The Pirate Deck — open deck planks, rail, barrel tops
S(0, [
  { item: "smartphone",   x: 420,  y: 600, s: 58, r: 34 },
  { item: "soda",         x: 1105, y: 585, s: 52, r: 30 },
  { item: "headphones",   x: 800,  y: 655, s: 60, r: 38 },
  { item: "sneaker",      x: 600,  y: 665, s: 62, r: 42 },
  { item: "baseballcap",  x: 300,  y: 480, s: 56, r: 36 },
  { item: "sunglasses",   x: 760,  y: 620, s: 54, r: 36 },
], [{ k: "sailor", x: 1000, y: 705, h: 175 }], "shimmer"),
// 2. Tropical Beach — open sand
S(1, [
  { item: "waterbottle",  x: 520,  y: 600, s: 56, r: 30 },
  { item: "selfie",       x: 660,  y: 560, s: 76, r: 40 },
  { item: "backpack",     x: 350,  y: 560, s: 70, r: 40 },
  { item: "scooter",      x: 800,  y: 640, s: 80, r: 48 },
  { item: "umbrella",     x: 1090, y: 430, s: 92, r: 52 },
  { item: "speaker",      x: 950,  y: 540, s: 56, r: 32 },
], [{ k: "lass", x: 180, y: 690, h: 170 }], "shimmer"),
// 3. Smuggler's Cove — stone floor, barrel/crate tops
S(2, [
  { item: "flashlight",   x: 330,  y: 640, s: 64, r: 40 },
  { item: "energydrink",  x: 450,  y: 445, s: 48, r: 28 },
  { item: "gps",          x: 580,  y: 400, s: 60, r: 38 },
  { item: "robotvac",     x: 880,  y: 660, s: 64, r: 40 },
  { item: "walkie",       x: 1050, y: 560, s: 52, r: 30 },
  { item: "ledstring",    x: 520,  y: 190, s: 78, r: 50, air: 1 },
], [{ k: "gunner", x: 1000, y: 700, h: 170, flip: 1 }], "motes"),
// 4. Port Tavern — bar counter, table, floor
S(3, [
  { item: "tv",           x: 555,  y: 205, s: 74, r: 50 },
  { item: "coffee",       x: 300,  y: 350, s: 52, r: 30 },
  { item: "pizza",        x: 800,  y: 440, s: 68, r: 44 },
  { item: "gameconsole",  x: 620,  y: 660, s: 60, r: 40 },
  { item: "radio",        x: 430,  y: 620, s: 66, r: 44 },
  { item: "wristwatch",   x: 1050, y: 620, s: 48, r: 28 },
], [{ k: "cook", x: 1180, y: 705, h: 165, flip: 1 }], "motes"),
// 5. The Crow's Nest — basket, sky
S(4, [
  { item: "drone",        x: 300,  y: 250, s: 82, r: 52, air: 1 },
  { item: "tablet",       x: 560,  y: 640, s: 62, r: 40 },
  { item: "telescopeModern", x: 760, y: 560, s: 68, r: 42 },
  { item: "vr",           x: 640,  y: 690, s: 58, r: 38 },
  { item: "camera",       x: 720,  y: 660, s: 58, r: 38 },
  { item: "energydrink",  x: 500,  y: 585, s: 46, r: 26 },
], [{ k: "lookout", x: 640, y: 618, h: 130 }], null),
// 6. Treasure Island — sand around dig hole
S(5, [
  { item: "gps",          x: 520,  y: 640, s: 62, r: 40 },
  { item: "dumbbell",     x: 1050, y: 640, s: 68, r: 44 },
  { item: "soda",         x: 420,  y: 470, s: 48, r: 28 },
  { item: "flashlight",   x: 700,  y: 680, s: 60, r: 38 },
  { item: "baseballcap",  x: 900,  y: 560, s: 54, r: 34 },
  { item: "skateboard",   x: 1150, y: 560, s: 74, r: 48 },
], [{ k: "sailor", x: 250, y: 700, h: 170 }], "shimmer"),
// 7. Naval Battle — deck, rail, sky
S(6, [
  { item: "walkie",       x: 430,  y: 480, s: 54, r: 32 },
  { item: "trafficcone",  x: 640,  y: 640, s: 60, r: 36 },
  { item: "lifebuoy",     x: 520,  y: 380, s: 62, r: 38, air: 1 },
  { item: "smartphone",   x: 820,  y: 660, s: 52, r: 30 },
  { item: "fan",          x: 1080, y: 480, s: 62, r: 40 },
  { item: "drone",        x: 640,  y: 200, s: 78, r: 50, air: 1 },
], [{ k: "gunner", x: 980, y: 700, h: 175, flip: 1 }], "shimmer"),
// 8. The Ghost Ship — deck, barrels, rigging
S(7, [
  { item: "ledstring",    x: 400,  y: 200, s: 80, r: 52, air: 1 },
  { item: "laptop",       x: 560,  y: 640, s: 64, r: 44 },
  { item: "speaker",      x: 850,  y: 440, s: 54, r: 32 },
  { item: "hairdryer",    x: 950,  y: 660, s: 60, r: 38 },
  { item: "vr",           x: 350,  y: 480, s: 58, r: 38 },
  { item: "flashlightlamp", x: 1150, y: 560, s: 62, r: 40 },
], [{ k: "ghost", x: 1000, y: 560, h: 180, float: 1 }], "mist"),
// 9. Under the Sea — seabed sand
S(8, [
  { item: "waterbottle",  x: 480,  y: 640, s: 54, r: 30 },
  { item: "camera",       x: 640,  y: 680, s: 60, r: 40 },
  { item: "sneaker",      x: 880,  y: 660, s: 58, r: 38 },
  { item: "wristwatch",   x: 1050, y: 620, s: 48, r: 28 },
  { item: "soda",         x: 350,  y: 620, s: 46, r: 26 },
  { item: "gameconsole",  x: 760,  y: 560, s: 58, r: 38 },
], [], "bubbles"),
// 10. Captain's Quarters — desk, floor
S(9, [
  { item: "laptop",       x: 560,  y: 380, s: 64, r: 44 },
  { item: "coffee",       x: 700,  y: 400, s: 48, r: 28 },
  { item: "flashlightlamp", x: 380, y: 380, s: 60, r: 38 },
  { item: "tablet",       x: 480,  y: 640, s: 60, r: 38 },
  { item: "headphones",   x: 900,  y: 330, s: 56, r: 36 },
  { item: "robotvac",     x: 760,  y: 680, s: 62, r: 40 },
], [{ k: "captain", x: 1080, y: 700, h: 185, flip: 1 }], "motes"),
// 11. Jungle Ruins — stone floor, steps
S(10, [
  { item: "camera",       x: 420,  y: 640, s: 60, r: 40 },
  { item: "backpack",     x: 900,  y: 640, s: 68, r: 40 },
  { item: "smartphone",   x: 640,  y: 560, s: 50, r: 30 },
  { item: "drone",        x: 300,  y: 200, s: 76, r: 48, air: 1 },
  { item: "waterbottle",  x: 560,  y: 690, s: 52, r: 30 },
  { item: "sneaker",      x: 1080, y: 680, s: 56, r: 38 },
], [{ k: "lass", x: 200, y: 700, h: 170 }], "motes"),
// 12. Mermaid Lagoon — sunglasses on mermaid face, sand/rocks
S(11, [
  { item: "sunglasses",   x: 1010, y: 215, s: 44, r: 28 },
  { item: "selfie",       x: 900,  y: 480, s: 70, r: 40 },
  { item: "lifebuoy",     x: 640,  y: 560, s: 62, r: 38, air: 1 },
  { item: "soda",         x: 350,  y: 620, s: 46, r: 26 },
  { item: "hairdryer",    x: 1150, y: 560, s: 56, r: 36 },
  { item: "speaker",      x: 480,  y: 680, s: 52, r: 32 },
], [{ k: "sailor", x: 250, y: 690, h: 165 }], "shimmer"),
// 13. The Brig — floor, barrels, beams
S(12, [
  { item: "smartphone",   x: 350,  y: 640, s: 50, r: 30 },
  { item: "tablet",       x: 900,  y: 640, s: 58, r: 38 },
  { item: "pizza",        x: 640,  y: 660, s: 64, r: 42 },
  { item: "gameconsole",  x: 480,  y: 690, s: 56, r: 38 },
  { item: "ledstring",    x: 640,  y: 200, s: 76, r: 50, air: 1 },
  { item: "energydrink",  x: 1080, y: 680, s: 46, r: 26 },
], [{ k: "gunner", x: 1000, y: 700, h: 150, flip: 1 }], "motes"),
// 14. Storm at Sea — ship deck/rail, sky
S(13, [
  { item: "lifebuoy",     x: 520,  y: 430, s: 60, r: 38, air: 1 },
  { item: "umbrella",     x: 760,  y: 380, s: 76, r: 44 },
  { item: "flashlight",   x: 640,  y: 500, s: 56, r: 36 },
  { item: "gps",          x: 850,  y: 470, s: 56, r: 36 },
  { item: "soda",         x: 450,  y: 480, s: 44, r: 26 },
  { item: "drone",        x: 250,  y: 200, s: 72, r: 46, air: 1 },
], [{ k: "captain", x: 795, y: 400, h: 48, fix: 1, flip: 1 }], "rain"),
// 15. Port Royal Market — stall tables, street
S(14, [
  { item: "pizza",        x: 640,  y: 520, s: 64, r: 42 },
  { item: "burger",       x: 1020, y: 520, s: 58, r: 38 },
  { item: "coffee",       x: 280,  y: 560, s: 48, r: 28 },
  { item: "scooter",      x: 560,  y: 680, s: 76, r: 46 },
  { item: "smartphone",   x: 800,  y: 660, s: 50, r: 30 },
  { item: "trafficcone",  x: 950,  y: 680, s: 56, r: 34 },
], [{ k: "cook", x: 150, y: 700, h: 170 }, { k: "lass", x: 1150, y: 690, h: 160, flip: 1 }], "motes"),
// 16. The Lighthouse — rocks, dock, hut
S(15, [
  { item: "telescopeModern", x: 480, y: 560, s: 64, r: 40 },
  { item: "radio",        x: 350,  y: 520, s: 62, r: 42 },
  { item: "flashlightlamp", x: 700, y: 520, s: 58, r: 38 },
  { item: "coffee",       x: 600,  y: 500, s: 46, r: 26 },
  { item: "wristwatch",   x: 850,  y: 640, s: 46, r: 28 },
  { item: "ledstring",    x: 200,  y: 350, s: 70, r: 46, air: 1 },
], [{ k: "lookout", x: 950, y: 700, h: 175, flip: 1 }], "shimmer"),
// 17. Volcano Isle — dark sand, rocks
S(16, [
  { item: "toaster",      x: 420,  y: 640, s: 60, r: 40 },
  { item: "fan",          x: 900,  y: 640, s: 62, r: 40 },
  { item: "microwave",    x: 640,  y: 680, s: 66, r: 44 },
  { item: "energydrink",  x: 540,  y: 600, s: 46, r: 26 },
  { item: "sunglasses",   x: 270,  y: 330, s: 44, r: 28 },
  { item: "skateboard",   x: 1100, y: 680, s: 72, r: 46 },
], [{ k: "sailor", x: 1000, y: 700, h: 150, flip: 1 }], "embers"),
// 18. The Fort — courtyard, barrels, sky
S(17, [
  { item: "walkie",       x: 480,  y: 640, s: 52, r: 32 },
  { item: "trafficcone",  x: 760,  y: 660, s: 58, r: 36 },
  { item: "camera",       x: 350,  y: 480, s: 56, r: 38 },
  { item: "smartphone",   x: 640,  y: 600, s: 50, r: 30 },
  { item: "drone",        x: 640,  y: 180, s: 74, r: 48, air: 1 },
  { item: "speaker",      x: 950,  y: 480, s: 52, r: 32 },
], [{ k: "gunner", x: 200, y: 700, h: 175 }], "motes"),
// 19. Shipwreck Graveyard — sand, hulls
S(18, [
  { item: "robotvac",     x: 640,  y: 640, s: 60, r: 40 },
  { item: "tv",           x: 420,  y: 600, s: 68, r: 46 },
  { item: "sneaker",      x: 850,  y: 660, s: 56, r: 38 },
  { item: "waterbottle",  x: 550,  y: 680, s: 50, r: 28 },
  { item: "headphones",   x: 1050, y: 640, s: 54, r: 36 },
  { item: "selfie",       x: 760,  y: 560, s: 68, r: 40 },
], [{ k: "ghost", x: 900, y: 560, h: 170, float: 1 }], "mist"),
// 20. The Victory Feast — banquet table, deck, bunting
S(19, [
  { item: "burger",       x: 480,  y: 480, s: 56, r: 36 },
  { item: "pizza",        x: 700,  y: 460, s: 62, r: 40 },
  { item: "speaker",      x: 250,  y: 480, s: 54, r: 32 },
  { item: "camera",       x: 400,  y: 660, s: 58, r: 38 },
  { item: "ledstring",    x: 640,  y: 160, s: 78, r: 50, air: 1 },
  { item: "gameconsole",  x: 900,  y: 660, s: 58, r: 38 },
  { item: "coffee",       x: 1080, y: 560, s: 46, r: 26 },
], [{ k: "captain", x: 150, y: 700, h: 180 }, { k: "cook", x: 1150, y: 690, h: 165, flip: 1 }], "motes"),
];