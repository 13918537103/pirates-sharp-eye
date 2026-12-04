// props.js — era-correct pirate props & environment pieces.
// All functions take (g, x, y, s) where s is a characteristic size.
"use strict";

// ---------- environment ----------
function skyDay(g, horizon) {
  vgrad(g, 0, 0, W, horizon, [[0, "#7ec8e3"], [0.6, "#a8dcf0"], [1, "#ffe9c4"]]);
  // sun
  circ(g, 1080, 110, 52, "#fff3b0");
  g.globalAlpha = 0.35; circ(g, 1080, 110, 78, "#fff3b0"); g.globalAlpha = 1;
  clouds(g, 7);
}
function skySunset(g, horizon) {
  vgrad(g, 0, 0, W, horizon, [[0, "#2c3e6b"], [0.45, "#c65d7b"], [0.8, "#f2994a"], [1, "#ffd93d"]]);
  circ(g, 640, horizon - 40, 60, "#ffe9a3");
  g.globalAlpha = 0.4; circ(g, 640, horizon - 40, 95, "#ffcf6b"); g.globalAlpha = 1;
  clouds(g, 13, "rgba(255,200,160,0.8)");
}
function skyNight(g, horizon) {
  vgrad(g, 0, 0, W, horizon, [[0, "#0b1d3a"], [0.7, "#16324f"], [1, "#274b6d"]]);
  const r = rng(42);
  for (let i = 0; i < 90; i++) {
    const sx = r() * W, sy = r() * horizon * 0.9;
    g.globalAlpha = 0.4 + r() * 0.6;
    circ(g, sx, sy, 0.8 + r() * 1.6, "#ffffff");
  }
  g.globalAlpha = 1;
  // moon
  circ(g, 1050, 110, 46, "#f5f0d8");
  circ(g, 1032, 100, 40, "#16324f");
  circ(g, 1062, 122, 8, "rgba(200,195,160,0.5)");
}
function skyStorm(g, horizon) {
  vgrad(g, 0, 0, W, horizon, [[0, "#3d4a5c"], [0.6, "#5c6b7a"], [1, "#8a97a3"]]);
  clouds(g, 21, "rgba(70,80,95,0.9)", 1.4);
}
function clouds(g, seed, color, scale) {
  const r = rng(seed);
  const sc = scale || 1;
  g.fillStyle = color || "rgba(255,255,255,0.9)";
  for (let i = 0; i < 5; i++) {
    const cx = 100 + r() * 1100, cy = 50 + r() * 160, cs = (30 + r() * 40) * sc;
    g.beginPath();
    g.arc(cx, cy, cs, 0, TAU);
    g.arc(cx + cs * 0.9, cy + cs * 0.15, cs * 0.75, 0, TAU);
    g.arc(cx - cs * 0.9, cy + cs * 0.2, cs * 0.7, 0, TAU);
    g.fill();
  }
}
function sea(g, y, h, deep, light) {
  vgrad(g, 0, y, W, h, [[0, light || "#3fa7c9"], [1, deep || "#1b6ca8"]]);
  const r = rng(77);
  g.strokeStyle = "rgba(255,255,255,0.35)";
  g.lineWidth = 2.5;
  for (let i = 0; i < 26; i++) {
    const wx = r() * W, wy = y + 14 + r() * (h - 20), wl = 24 + r() * 60;
    g.beginPath();
    g.moveTo(wx, wy);
    g.quadraticCurveTo(wx + wl / 2, wy - 5, wx + wl, wy);
    g.stroke();
  }
}
function sandFloor(g, y) {
  vgrad(g, 0, y, W, H - y, [[0, "#f2d8a7"], [1, "#e0b878"]]);
  const r = rng(31);
  g.fillStyle = "rgba(160,120,60,0.35)";
  for (let i = 0; i < 60; i++) circ(g, r() * W, y + 10 + r() * (H - y - 16), 1 + r() * 2.4, "rgba(160,120,60,0.35)");
}
function deckFloor(g, y) {
  wood(g, 0, y, W, H - y, "#a9743f", "#7a4f28", 6);
  // plank nails
  const r = rng(19);
  for (let i = 0; i < 24; i++) circ(g, r() * W, y + 12 + r() * (H - y - 20), 2.4, "#5c3a1c");
}
function stoneFloor(g, y) {
  rect(g, 0, y, W, H - y, "#8a8f96");
  const r = rng(23);
  for (let row = 0; row < 4; row++) {
    const yy = y + row * (H - y) / 4;
    line(g, 0, yy, W, yy, "#6c7178", 3);
    for (let i = 0; i < 8; i++) {
      const xx = (i + (row % 2) * 0.5) * W / 8 + r() * 20;
      line(g, xx, yy, xx, yy + (H - y) / 4, "#6c7178", 3);
    }
  }
}
function caveWall(g) {
  vgrad(g, 0, 0, W, H, [[0, "#3a3f4a"], [1, "#23262e"]]);
  const r = rng(55);
  for (let i = 0; i < 30; i++) {
    const cx = r() * W, cy = r() * H, cr = 20 + r() * 70;
    g.globalAlpha = 0.25;
    ell(g, cx, cy, cr, cr * 0.6, r() > 0.5 ? "#4a505c" : "#1a1d24", null, 0, r());
    g.globalAlpha = 1;
  }
}
function jungleBg(g) {
  vgrad(g, 0, 0, W, H, [[0, "#9fd8a0"], [0.5, "#5da865"], [1, "#2e6b3e"]]);
  const r = rng(61);
  for (let i = 0; i < 14; i++) {
    const tx = r() * W, ty = r() * H * 0.7;
    g.globalAlpha = 0.3;
    ell(g, tx, ty, 60 + r() * 90, 40 + r() * 50, r() > 0.5 ? "#1e5230" : "#7cc47f");
    g.globalAlpha = 1;
  }
}

// ---------- props ----------
function barrel(g, x, y, s) {
  const w = s * 0.72, h = s;
  g.beginPath();
  g.moveTo(x - w * 0.42, y - h / 2);
  g.quadraticCurveTo(x - w * 0.58, y, x - w * 0.42, y + h / 2);
  g.lineTo(x + w * 0.42, y + h / 2);
  g.quadraticCurveTo(x + w * 0.58, y, x + w * 0.42, y - h / 2);
  g.closePath();
  g.fillStyle = "#9c6b3a"; g.fill();
  g.strokeStyle = "#5c3a1c"; g.lineWidth = s * 0.035; g.stroke();
  for (const t of [-0.28, 0.28]) {
    g.beginPath();
    g.moveTo(x - w * 0.5, y + h * t);
    g.quadraticCurveTo(x, y + h * t + s * 0.04, x + w * 0.5, y + h * t);
    g.strokeStyle = "#4a4f57"; g.lineWidth = s * 0.07; g.stroke();
  }
  line(g, x - w * 0.15, y - h * 0.46, x - w * 0.18, y + h * 0.46, "#7a4f28", s * 0.02);
  line(g, x + w * 0.15, y - h * 0.46, x + w * 0.18, y + h * 0.46, "#7a4f28", s * 0.02);
}
function crate(g, x, y, s) {
  rect(g, x - s / 2, y - s / 2, s, s, "#b98a52", "#6b4423", s * 0.04);
  line(g, x - s / 2, y - s / 2, x + s / 2, y + s / 2, "#6b4423", s * 0.05);
  line(g, x + s / 2, y - s / 2, x - s / 2, y + s / 2, "#6b4423", s * 0.05);
  rect(g, x - s / 2, y - s / 2, s, s * 0.14, "#8a5f33");
  rect(g, x - s / 2, y + s / 2 - s * 0.14, s, s * 0.14, "#8a5f33");
}
function chest(g, x, y, s, open) {
  const w = s * 1.2, h = s * 0.8;
  if (open) {
    // lid up
    g.beginPath();
    g.moveTo(x - w / 2, y - h * 0.1);
    g.quadraticCurveTo(x, y - h * 0.9, x + w / 2, y - h * 0.1);
    g.closePath();
    g.fillStyle = "#8a5f33"; g.fill();
    g.strokeStyle = "#4a2f18"; g.lineWidth = s * 0.04; g.stroke();
    // gold
    ell(g, x, y - h * 0.05, w * 0.42, h * 0.2, "#ffd93d", "#c9a227", s * 0.03);
    const r = rng(3);
    for (let i = 0; i < 10; i++) circ(g, x - w * 0.3 + r() * w * 0.6, y - h * 0.12 + r() * h * 0.12, s * 0.05, "#ffe98a", "#c9a227", 1.5);
  }
  rect(g, x - w / 2, y - h * 0.1, w, h * 0.6, "#9c6b3a", "#4a2f18", s * 0.04, s * 0.05);
  line(g, x - w / 2, y + h * 0.12, x + w / 2, y + h * 0.12, "#4a2f18", s * 0.03);
  rect(g, x - s * 0.08, y + h * 0.02, s * 0.16, s * 0.2, "#ffd93d", "#c9a227", s * 0.025, 3);
  for (const sx of [-1, 1]) rect(g, x + sx * w * 0.36 - s * 0.04, y - h * 0.1, s * 0.08, h * 0.6, "#c9a227");
}
function cannon(g, x, y, s, flip) {
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1);
  // carriage
  poly(g, [[-s * 0.3, s * 0.1], [s * 0.35, s * 0.1], [s * 0.25, s * 0.42], [-s * 0.2, s * 0.42]], "#8a5f33", "#4a2f18", s * 0.03);
  circ(g, -s * 0.12, s * 0.42, s * 0.12, "#5c3a1c", "#3a2410", s * 0.03);
  circ(g, s * 0.18, s * 0.42, s * 0.12, "#5c3a1c", "#3a2410", s * 0.03);
  // barrel
  g.save(); g.rotate(-0.12);
  poly(g, [[-s * 0.42, -s * 0.14], [s * 0.5, -s * 0.09], [s * 0.5, s * 0.09], [-s * 0.42, s * 0.14]], "#3d4451", "#14171c", s * 0.035);
  ell(g, s * 0.5, 0, s * 0.05, s * 0.09, "#14171c");
  circ(g, -s * 0.46, 0, s * 0.06, "#3d4451", "#14171c", s * 0.03);
  g.restore();
  g.restore();
}
function palm(g, x, y, s, lean) {
  const ln = lean || 0.2;
  // trunk
  g.beginPath();
  g.moveTo(x - s * 0.05, y);
  g.quadraticCurveTo(x + s * ln * 0.5, y - s * 0.6, x + s * ln, y - s);
  g.lineTo(x + s * ln + s * 0.08, y - s);
  g.quadraticCurveTo(x + s * ln * 0.5 + s * 0.08, y - s * 0.6, x + s * 0.07, y);
  g.closePath();
  g.fillStyle = "#9c6b3a"; g.fill();
  g.strokeStyle = "#6b4423"; g.lineWidth = s * 0.02; g.stroke();
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    line(g, x + s * ln * t * t - s * 0.03, y - s * t, x + s * ln * t * t + s * 0.09, y - s * t, "#6b4423", s * 0.018);
  }
  // fronds
  const tx = x + s * ln + s * 0.04, ty = y - s;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.95 + i * Math.PI * 0.32;
    const ex = tx + Math.cos(a) * s * 0.55, ey = ty + Math.sin(a) * s * 0.4 + s * 0.12;
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(tx + Math.cos(a) * s * 0.35, ty + Math.sin(a) * s * 0.35 - s * 0.1, ex, ey);
    g.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.3 + s * 0.06, tx, ty);
    g.fillStyle = i % 2 ? "#3e8e4e" : "#5cb85c"; g.fill();
  }
  circ(g, tx - s * 0.04, ty + s * 0.06, s * 0.05, "#6b4423");
  circ(g, tx + s * 0.05, ty + s * 0.08, s * 0.05, "#6b4423");
}
function rock(g, x, y, s, color) {
  poly(g, [[x - s * 0.5, y + s * 0.3], [x - s * 0.42, y - s * 0.15], [x - s * 0.15, y - s * 0.38], [x + s * 0.2, y - s * 0.3], [x + s * 0.48, y + s * 0.05], [x + s * 0.42, y + s * 0.3]], color || "#8a8f96", "#5a5f66", s * 0.03);
  line(g, x - s * 0.15, y - s * 0.35, x - s * 0.05, y + s * 0.25, "rgba(0,0,0,0.15)", s * 0.025);
}
function skull(g, x, y, s) {
  circ(g, x, y - s * 0.1, s * 0.38, "#f5f0e6", "#b9a888", s * 0.03);
  rect(g, x - s * 0.2, y + s * 0.12, s * 0.4, s * 0.22, "#f5f0e6", "#b9a888", s * 0.03, s * 0.06);
  circ(g, x - s * 0.14, y - s * 0.12, s * 0.09, "#2f3542");
  circ(g, x + s * 0.14, y - s * 0.12, s * 0.09, "#2f3542");
  poly(g, [[x, y + s * 0.0], [x - s * 0.05, y + s * 0.1], [x + s * 0.05, y + s * 0.1]], "#2f3542");
  for (let i = 0; i < 3; i++) line(g, x - s * 0.1 + i * s * 0.1, y + s * 0.16, x - s * 0.1 + i * s * 0.1, y + s * 0.3, "#b9a888", s * 0.02);
}
function jollyRoger(g, x, y, s) {
  // flag on pole; x,y = pole base
  line(g, x, y, x, y - s * 1.5, "#5c3a1c", s * 0.05);
  const fw = s * 0.9, fh = s * 0.6, fx = x, fy = y - s * 1.5;
  g.beginPath();
  g.moveTo(fx, fy);
  g.quadraticCurveTo(fx + fw * 0.5, fy - fh * 0.12, fx + fw, fy + fh * 0.06);
  g.lineTo(fx + fw * 0.94, fy + fh);
  g.quadraticCurveTo(fx + fw * 0.5, fy + fh * 0.85, fx, fy + fh);
  g.closePath();
  g.fillStyle = "#1c1f26"; g.fill();
  skull(g, fx + fw * 0.45, fy + fh * 0.42, s * 0.4);
  // crossbones
  line(g, fx + fw * 0.2, fy + fh * 0.72, fx + fw * 0.7, fy + fh * 0.86, "#f5f0e6", s * 0.045);
  line(g, fx + fw * 0.7, fy + fh * 0.72, fx + fw * 0.2, fy + fh * 0.86, "#f5f0e6", s * 0.045);
}
function anchor(g, x, y, s) {
  circ(g, x, y - s * 0.42, s * 0.09, null, "#4a4f57", s * 0.05);
  line(g, x, y - s * 0.33, x, y + s * 0.35, "#4a4f57", s * 0.07);
  line(g, x - s * 0.22, y - s * 0.18, x + s * 0.22, y - s * 0.18, "#4a4f57", s * 0.06);
  g.beginPath();
  g.moveTo(x - s * 0.32, y + s * 0.1);
  g.quadraticCurveTo(x - s * 0.3, y + s * 0.42, x, y + s * 0.42);
  g.quadraticCurveTo(x + s * 0.3, y + s * 0.42, x + s * 0.32, y + s * 0.1);
  g.strokeStyle = "#4a4f57"; g.lineWidth = s * 0.07; g.stroke();
  poly(g, [[x - s * 0.38, y + s * 0.06], [x - s * 0.24, y + s * 0.1], [x - s * 0.32, y + s * 0.22]], "#4a4f57");
  poly(g, [[x + s * 0.38, y + s * 0.06], [x + s * 0.24, y + s * 0.1], [x + s * 0.32, y + s * 0.22]], "#4a4f57");
}
function wheel(g, x, y, s) {
  circ(g, x, y, s * 0.36, null, "#8a5f33", s * 0.08);
  circ(g, x, y, s * 0.1, "#9c6b3a", "#5c3a1c", s * 0.03);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8;
    line(g, x + Math.cos(a) * s * 0.1, y + Math.sin(a) * s * 0.1, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, "#8a5f33", s * 0.055);
    circ(g, x + Math.cos(a) * s * 0.5, y + Math.sin(a) * s * 0.5, s * 0.045, "#9c6b3a", "#5c3a1c", s * 0.02);
  }
  // stand
  rect(g, x - s * 0.08, y + s * 0.36, s * 0.16, s * 0.4, "#6b4423");
}
function lantern(g, x, y, s, lit) {
  line(g, x, y - s * 0.6, x, y - s * 0.42, "#4a4f57", s * 0.04);
  rect(g, x - s * 0.16, y - s * 0.42, s * 0.32, s * 0.1, "#4a4f57", null, 0, 3);
  rect(g, x - s * 0.2, y - s * 0.32, s * 0.4, s * 0.56, lit ? "#ffe98a" : "#c8ccd2", "#4a4f57", s * 0.04, s * 0.05);
  if (lit) { g.globalAlpha = 0.3; circ(g, x, y - s * 0.04, s * 0.5, "#ffe98a"); g.globalAlpha = 1; }
  line(g, x, y - s * 0.3, x, y + s * 0.22, "#4a4f57", s * 0.025);
  rect(g, x - s * 0.16, y + s * 0.24, s * 0.32, s * 0.08, "#4a4f57", null, 0, 3);
}
function ropeCoil(g, x, y, s) {
  for (let i = 3; i >= 1; i--) {
    ell(g, x, y, s * 0.5 * i / 3, s * 0.3 * i / 3, null, "#d9c49a", s * 0.07);
  }
  g.beginPath();
  g.moveTo(x + s * 0.4, y);
  g.quadraticCurveTo(x + s * 0.7, y + s * 0.1, x + s * 0.8, y + s * 0.3);
  g.strokeStyle = "#d9c49a"; g.lineWidth = s * 0.06; g.stroke();
}
function sailMast(g, x, y, s, sailColor) {
  // mast from deck y up s; sail billowing
  line(g, x, y, x, y - s, "#6b4423", s * 0.045);
  line(g, x - s * 0.42, y - s * 0.88, x + s * 0.42, y - s * 0.88, "#6b4423", s * 0.03);
  g.beginPath();
  g.moveTo(x - s * 0.4, y - s * 0.86);
  g.quadraticCurveTo(x + s * 0.15, y - s * 0.6, x - s * 0.36, y - s * 0.28);
  g.lineTo(x + s * 0.36, y - s * 0.28);
  g.quadraticCurveTo(x + s * 0.5, y - s * 0.6, x + s * 0.4, y - s * 0.86);
  g.closePath();
  g.fillStyle = sailColor || "#f5f0e6"; g.fill();
  g.strokeStyle = "#b9a888"; g.lineWidth = s * 0.02; g.stroke();
  line(g, x - s * 0.38, y - s * 0.57, x + s * 0.42, y - s * 0.57, "rgba(185,168,136,0.6)", s * 0.015);
}
function shipHull(g, x, y, w, h, color) {
  // side view hull, x,y = center of deck line
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.lineTo(x + w / 2, y);
  g.quadraticCurveTo(x + w * 0.46, y + h, x + w * 0.3, y + h);
  g.lineTo(x - w * 0.34, y + h);
  g.quadraticCurveTo(x - w * 0.5, y + h * 0.8, x - w / 2, y);
  g.closePath();
  g.fillStyle = color || "#7a4f28"; g.fill();
  g.strokeStyle = "#4a2f18"; g.lineWidth = h * 0.06; g.stroke();
  // stripe + gunports
  rect(g, x - w * 0.46, y + h * 0.18, w * 0.92, h * 0.16, "#c9a227");
  for (let i = 0; i < 5; i++) rect(g, x - w * 0.36 + i * w * 0.17, y + h * 0.5, w * 0.07, h * 0.22, "#2f2418", "#4a2f18", 2, 3);
}
function shipDistant(g, x, y, s, sunset) {
  const hull = sunset ? "#3a2c3a" : "#5c3a1c";
  shipHull(g, x, y, s * 1.6, s * 0.4, hull);
  line(g, x - s * 0.3, y, x - s * 0.3, y - s * 0.9, hull, s * 0.04);
  line(g, x + s * 0.3, y, x + s * 0.3, y - s * 0.75, hull, s * 0.04);
  poly(g, [[x - s * 0.3, y - s * 0.88], [x - s * 0.05, y - s * 0.7], [x - s * 0.3, y - s * 0.3]], sunset ? "#5c4a5c" : "#f5f0e6");
  poly(g, [[x + s * 0.3, y - s * 0.73], [x + s * 0.55, y - s * 0.55], [x + s * 0.3, y - s * 0.25]], sunset ? "#5c4a5c" : "#f5f0e6");
}
function tent(g, x, y, s, color) {
  poly(g, [[x - s * 0.6, y + s * 0.4], [x, y - s * 0.5], [x + s * 0.6, y + s * 0.4]], color || "#c9b48a", "#8a7a55", s * 0.03);
  poly(g, [[x - s * 0.12, y + s * 0.4], [x, y - s * 0.1], [x + s * 0.12, y + s * 0.4]], "#4a3f2a");
  line(g, x, y - s * 0.5, x - s * 0.75, y + s * 0.42, "#8a7a55", s * 0.02);
  line(g, x, y - s * 0.5, x + s * 0.75, y + s * 0.42, "#8a7a55", s * 0.02);
}
function campfire(g, x, y, s) {
  line(g, x - s * 0.4, y + s * 0.2, x + s * 0.35, y + s * 0.32, "#6b4423", s * 0.1);
  line(g, x + s * 0.4, y + s * 0.2, x - s * 0.35, y + s * 0.32, "#8a5f33", s * 0.1);
  g.beginPath();
  g.moveTo(x - s * 0.25, y + s * 0.15);
  g.quadraticCurveTo(x - s * 0.3, y - s * 0.25, x, y - s * 0.55);
  g.quadraticCurveTo(x + s * 0.05, y - s * 0.25, x + s * 0.25, y - s * 0.1);
  g.quadraticCurveTo(x + s * 0.3, y + s * 0.1, x + s * 0.2, y + s * 0.18);
  g.closePath();
  g.fillStyle = "#ff7f2a"; g.fill();
  g.beginPath();
  g.moveTo(x - s * 0.12, y + s * 0.14);
  g.quadraticCurveTo(x - s * 0.1, y - s * 0.15, x + s * 0.02, y - s * 0.3);
  g.quadraticCurveTo(x + s * 0.14, y - s * 0.05, x + s * 0.12, y + s * 0.14);
  g.closePath();
  g.fillStyle = "#ffd93d"; g.fill();
  g.globalAlpha = 0.25; circ(g, x, y - s * 0.1, s * 0.7, "#ff9f43"); g.globalAlpha = 1;
}
function hammock(g, x, y, s) {
  line(g, x - s * 0.6, y - s * 0.3, x - s * 0.6, y + s * 0.3, "#6b4423", s * 0.05);
  line(g, x + s * 0.6, y - s * 0.3, x + s * 0.6, y + s * 0.3, "#6b4423", s * 0.05);
  g.beginPath();
  g.moveTo(x - s * 0.58, y - s * 0.2);
  g.quadraticCurveTo(x, y + s * 0.35, x + s * 0.58, y - s * 0.2);
  g.quadraticCurveTo(x, y + s * 0.12, x - s * 0.58, y - s * 0.2);
  g.closePath();
  g.fillStyle = "#c9b48a"; g.fill();
  g.strokeStyle = "#8a7a55"; g.lineWidth = s * 0.02; g.stroke();
}
function bottleRum(g, x, y, s) {
  rect(g, x - s * 0.14, y - s * 0.1, s * 0.28, s * 0.6, "#2e6b3e", "#1e4a2a", s * 0.03, s * 0.06);
  rect(g, x - s * 0.06, y - s * 0.42, s * 0.12, s * 0.34, "#2e6b3e", "#1e4a2a", s * 0.025);
  rect(g, x - s * 0.07, y - s * 0.5, s * 0.14, s * 0.1, "#c9a227", null, 0, 2);
  rect(g, x - s * 0.12, y + s * 0.05, s * 0.24, s * 0.22, "#f5f0e6", null, 0, 2);
  txt(g, "RUM", x, y + s * 0.16, s * 0.1, "#6b4423");
}
function mug(g, x, y, s) {
  rect(g, x - s * 0.22, y - s * 0.3, s * 0.44, s * 0.6, "#8d99a6", "#57606f", s * 0.03, s * 0.04);
  g.beginPath(); g.arc(x + s * 0.28, y, s * 0.16, -Math.PI / 2, Math.PI / 2);
  g.strokeStyle = "#57606f"; g.lineWidth = s * 0.06; g.stroke();
  ell(g, x, y - s * 0.3, s * 0.22, s * 0.06, "#f5f0e6", "#57606f", s * 0.02);
}
function mapScroll(g, x, y, s) {
  rect(g, x - s * 0.5, y - s * 0.35, s, s * 0.7, "#e8d5a3", "#b9a888", s * 0.03, s * 0.03);
  ell(g, x - s * 0.5, y, s * 0.07, s * 0.38, "#d9c49a", "#b9a888", s * 0.025);
  ell(g, x + s * 0.5, y, s * 0.07, s * 0.38, "#d9c49a", "#b9a888", s * 0.025);
  // dashed route + X
  g.setLineDash([s * 0.05, s * 0.04]);
  g.beginPath();
  g.moveTo(x - s * 0.35, y + s * 0.2);
  g.quadraticCurveTo(x - s * 0.1, y - s * 0.25, x + s * 0.25, y - s * 0.05);
  g.strokeStyle = "#8f1d26"; g.lineWidth = s * 0.025; g.stroke();
  g.setLineDash([]);
  line(g, x + s * 0.2, y - s * 0.12, x + s * 0.32, y, "#8f1d26", s * 0.04);
  line(g, x + s * 0.32, y - s * 0.12, x + s * 0.2, y, "#8f1d26", s * 0.04);
  circ(g, x - s * 0.35, y + s * 0.2, s * 0.04, "#3e8e4e");
}
function compassRose(g, x, y, s) {
  circ(g, x, y, s * 0.5, "#e8d5a3", "#b9a888", s * 0.03);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, len = i % 2 ? s * 0.28 : s * 0.44;
    poly(g, [[x + Math.cos(a) * len, y + Math.sin(a) * len], [x + Math.cos(a + 0.35) * s * 0.1, y + Math.sin(a + 0.35) * s * 0.1], [x + Math.cos(a - 0.35) * s * 0.1, y + Math.sin(a - 0.35) * s * 0.1]], i % 2 ? "#8a7a55" : "#8f1d26");
  }
  circ(g, x, y, s * 0.07, "#c9a227");
}
function telescope(g, x, y, s) {
  g.save(); g.translate(x, y); g.rotate(-0.35);
  rect(g, -s * 0.5, -s * 0.08, s * 0.4, s * 0.16, "#c9a227", "#8a6a1a", s * 0.03, s * 0.03);
  rect(g, -s * 0.1, -s * 0.1, s * 0.35, s * 0.2, "#d9b23a", "#8a6a1a", s * 0.03, s * 0.03);
  rect(g, s * 0.25, -s * 0.13, s * 0.3, s * 0.26, "#e8c54a", "#8a6a1a", s * 0.03, s * 0.03);
  g.restore();
}
function cutlass(g, x, y, s, angle) {
  g.save(); g.translate(x, y); g.rotate(angle || -0.6);
  g.beginPath();
  g.moveTo(-s * 0.1, 0);
  g.quadraticCurveTo(s * 0.3, -s * 0.18, s * 0.55, -s * 0.05);
  g.quadraticCurveTo(s * 0.3, -s * 0.02, -s * 0.1, s * 0.06);
  g.closePath();
  g.fillStyle = "#c8ccd2"; g.fill();
  g.strokeStyle = "#8d99a6"; g.lineWidth = s * 0.02; g.stroke();
  g.beginPath(); g.arc(-s * 0.16, s * 0.02, s * 0.12, -Math.PI * 0.6, Math.PI * 0.7);
  g.strokeStyle = "#c9a227"; g.lineWidth = s * 0.05; g.stroke();
  rect(g, -s * 0.3, -s * 0.03, s * 0.14, s * 0.08, "#6b4423", null, 0, 3);
  g.restore();
}
function musket(g, x, y, s, angle) {
  g.save(); g.translate(x, y); g.rotate(angle || -0.9);
  rect(g, -s * 0.5, -s * 0.03, s * 0.75, s * 0.06, "#57606f", "#2f3542", s * 0.015);
  poly(g, [[-s * 0.5, -s * 0.03], [-s * 0.72, s * 0.1], [-s * 0.55, s * 0.14], [-s * 0.35, s * 0.03]], "#8a5f33", "#4a2f18", s * 0.02);
  rect(g, -s * 0.2, -s * 0.06, s * 0.1, s * 0.05, "#c9a227", null, 0, 2);
  g.restore();
}
function powderKeg(g, x, y, s) {
  barrel(g, x, y, s);
  txt(g, "☠", x, y, s * 0.3, "#1c1f26");
}
function fishingNet(g, x, y, s) {
  g.strokeStyle = "rgba(217,196,154,0.8)"; g.lineWidth = s * 0.015;
  for (let i = 0; i <= 6; i++) {
    line(g, x - s * 0.5 + i * s / 6, y - s * 0.4, x - s * 0.4 + i * s / 6, y + s * 0.4, "rgba(217,196,154,0.8)", s * 0.015);
    line(g, x - s * 0.5, y - s * 0.4 + i * s * 0.8 / 6, x + s * 0.5, y - s * 0.3 + i * s * 0.8 / 6, "rgba(217,196,154,0.8)", s * 0.015);
  }
}
function fish(g, x, y, s, color) {
  ell(g, x, y, s * 0.4, s * 0.18, color || "#7ec8e3", "#4a8aa8", s * 0.025);
  poly(g, [[x + s * 0.35, y], [x + s * 0.55, y - s * 0.15], [x + s * 0.55, y + s * 0.15]], color || "#7ec8e3", "#4a8aa8", s * 0.025);
  circ(g, x - s * 0.22, y - s * 0.04, s * 0.035, "#1c1f26");
  g.beginPath(); g.arc(x - s * 0.05, y, s * 0.12, -0.8, 0.8);
  g.strokeStyle = "#4a8aa8"; g.lineWidth = s * 0.02; g.stroke();
}
function seagull(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.5, y);
  g.quadraticCurveTo(x - s * 0.25, y - s * 0.3, x, y);
  g.quadraticCurveTo(x + s * 0.25, y - s * 0.3, x + s * 0.5, y);
  g.strokeStyle = "#f5f0e6"; g.lineWidth = s * 0.08; g.lineCap = "round"; g.stroke();
}
function coconut(g, x, y, s) {
  circ(g, x, y, s * 0.5, "#6b4423", "#4a2f18", s * 0.04);
  circ(g, x - s * 0.12, y - s * 0.1, s * 0.06, "#4a2f18");
  circ(g, x + s * 0.1, y - s * 0.12, s * 0.06, "#4a2f18");
  circ(g, x, y + s * 0.08, s * 0.06, "#4a2f18");
}
function banana(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.45, y - s * 0.1);
  g.quadraticCurveTo(x, y + s * 0.45, x + s * 0.45, y - s * 0.15);
  g.quadraticCurveTo(x + s * 0.4, y + s * 0.05, x, y + s * 0.2);
  g.quadraticCurveTo(x - s * 0.35, y + s * 0.1, x - s * 0.45, y - s * 0.1);
  g.closePath();
  g.fillStyle = "#ffd93d"; g.fill();
  g.strokeStyle = "#c9a227"; g.lineWidth = s * 0.03; g.stroke();
}
function pineapple(g, x, y, s) {
  ell(g, x, y + s * 0.12, s * 0.28, s * 0.36, "#e8a33d", "#a86a1e", s * 0.03);
  for (let i = -2; i <= 2; i++) line(g, x - s * 0.2, y + s * 0.12 + i * s * 0.12, x + s * 0.2, y + s * 0.12 + i * s * 0.12 - s * 0.08, "#a86a1e", s * 0.015);
  for (let i = -1; i <= 1; i++) {
    poly(g, [[x + i * s * 0.08, y - s * 0.2], [x + i * s * 0.22, y - s * 0.55], [x + i * s * 0.08 + s * 0.08, y - s * 0.2]], "#3e8e4e");
  }
}
function starfish(g, x, y, s, color) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? s * 0.2 : s * 0.5;
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  poly(g, pts, color || "#ff9f43", "#c96f1e", s * 0.03);
}
function shell(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s * 0.3);
  g.arc(x, y + s * 0.3, s * 0.45, Math.PI * 1.15, Math.PI * 1.85);
  g.closePath();
  g.fillStyle = "#f5d8c4"; g.fill();
  g.strokeStyle = "#c9a088"; g.lineWidth = s * 0.03; g.stroke();
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * 1.2 + i * Math.PI * 0.2;
    line(g, x, y + s * 0.3, x + Math.cos(a) * s * 0.42, y + s * 0.3 + Math.sin(a) * s * 0.42, "#c9a088", s * 0.02);
  }
}
function crab(g, x, y, s) {
  ell(g, x, y, s * 0.32, s * 0.22, "#e63946", "#8f1d26", s * 0.03);
  for (const sx of [-1, 1]) {
    circ(g, x + sx * s * 0.45, y - s * 0.12, s * 0.12, "#e63946", "#8f1d26", s * 0.025);
    for (let i = 0; i < 3; i++) line(g, x + sx * s * 0.25, y + s * 0.05 + i * s * 0.06, x + sx * s * 0.5, y + s * 0.15 + i * s * 0.08, "#8f1d26", s * 0.03);
  }
  circ(g, x - s * 0.1, y - s * 0.18, s * 0.05, "#1c1f26");
  circ(g, x + s * 0.1, y - s * 0.18, s * 0.05, "#1c1f26");
}
function turtle(g, x, y, s) {
  ell(g, x, y, s * 0.4, s * 0.28, "#3e8e4e", "#2a6236", s * 0.03);
  ell(g, x, y, s * 0.28, s * 0.18, "#5cb85c", "#2a6236", s * 0.02);
  circ(g, x + s * 0.45, y - s * 0.05, s * 0.1, "#5cb85c", "#2a6236", s * 0.025);
  for (const [fx, fy] of [[-0.3, 0.25], [0.25, 0.25], [-0.3, -0.25], [0.25, -0.25]]) ell(g, x + s * fx, y + s * fy, s * 0.1, s * 0.06, "#5cb85c", "#2a6236", s * 0.02);
  circ(g, x + s * 0.48, y - s * 0.08, s * 0.025, "#1c1f26");
}
function parrotProp(g, x, y, s, bodyColor) {
  const bc = bodyColor || "#e63946";
  // tail
  poly(g, [[x - s * 0.1, y + s * 0.2], [x - s * 0.45, y + s * 0.55], [x - s * 0.3, y + s * 0.6], [x - s * 0.02, y + s * 0.3]], "#37a6ff", "#1b6ca8", s * 0.02);
  ell(g, x, y, s * 0.26, s * 0.34, bc, "#8f1d26", s * 0.025);
  ell(g, x - s * 0.06, y + s * 0.05, s * 0.14, s * 0.22, "#ffd93d", null, 0, -0.2);
  circ(g, x + s * 0.08, y - s * 0.32, s * 0.18, bc, "#8f1d26", s * 0.025);
  // beak
  g.beginPath();
  g.moveTo(x + s * 0.22, y - s * 0.36);
  g.quadraticCurveTo(x + s * 0.4, y - s * 0.32, x + s * 0.32, y - s * 0.2);
  g.quadraticCurveTo(x + s * 0.24, y - s * 0.24, x + s * 0.2, y - s * 0.26);
  g.closePath();
  g.fillStyle = "#2f3542"; g.fill();
  circ(g, x + s * 0.12, y - s * 0.36, s * 0.045, "#ffffff");
  circ(g, x + s * 0.13, y - s * 0.36, s * 0.025, "#1c1f26");
  // feet
  line(g, x - s * 0.05, y + s * 0.32, x - s * 0.05, y + s * 0.42, "#c9a227", s * 0.03);
  line(g, x + s * 0.08, y + s * 0.32, x + s * 0.08, y + s * 0.42, "#c9a227", s * 0.03);
}
function pirateHat(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.55, y + s * 0.1);
  g.quadraticCurveTo(x - s * 0.3, y - s * 0.45, x, y - s * 0.35);
  g.quadraticCurveTo(x + s * 0.3, y - s * 0.45, x + s * 0.55, y + s * 0.1);
  g.quadraticCurveTo(x, y + s * 0.28, x - s * 0.55, y + s * 0.1);
  g.closePath();
  g.fillStyle = "#1c1f26"; g.fill();
  g.strokeStyle = "#c9a227"; g.lineWidth = s * 0.035; g.stroke();
  skull(g, x, y - s * 0.08, s * 0.3);
}
function goldPile(g, x, y, s) {
  const r = rng(8);
  ell(g, x, y + s * 0.2, s * 0.6, s * 0.22, "#c9a227");
  for (let i = 0; i < 16; i++) {
    const cx = x - s * 0.5 + r() * s, cy = y + s * 0.15 - r() * s * 0.35;
    circ(g, cx, cy, s * 0.07, "#ffd93d", "#c9a227", 1.5);
  }
  // goblet
  poly(g, [[x + s * 0.2, y - s * 0.3], [x + s * 0.4, y - s * 0.3], [x + s * 0.34, y - s * 0.05], [x + s * 0.26, y - s * 0.05]], "#ffd93d", "#c9a227", s * 0.02);
  rect(g, x + s * 0.27, y - s * 0.05, s * 0.06, s * 0.12, "#ffd93d", "#c9a227", s * 0.015);
}
function torch(g, x, y, s, lit) {
  line(g, x, y + s * 0.5, x, y - s * 0.1, "#6b4423", s * 0.08);
  rect(g, x - s * 0.09, y - s * 0.18, s * 0.18, s * 0.14, "#4a4f57", null, 0, 3);
  if (lit) {
    g.beginPath();
    g.moveTo(x - s * 0.12, y - s * 0.18);
    g.quadraticCurveTo(x - s * 0.15, y - s * 0.45, x, y - s * 0.6);
    g.quadraticCurveTo(x + s * 0.15, y - s * 0.4, x + s * 0.12, y - s * 0.18);
    g.closePath();
    g.fillStyle = "#ff7f2a"; g.fill();
    g.beginPath();
    g.moveTo(x - s * 0.06, y - s * 0.2);
    g.quadraticCurveTo(x, y - s * 0.45, x + s * 0.06, y - s * 0.2);
    g.closePath();
    g.fillStyle = "#ffd93d"; g.fill();
    g.globalAlpha = 0.2; circ(g, x, y - s * 0.35, s * 0.5, "#ff9f43"); g.globalAlpha = 1;
  }
}
function stalactite(g, x, y, s, down) {
  const d = down ? 1 : -1;
  poly(g, [[x - s * 0.2, y], [x + s * 0.2, y], [x + s * 0.02, y + d * s]], "#4a505c", "#33373f", s * 0.03);
}
function waterfall(g, x, y, w, h) {
  vgrad(g, x, y, w, h, [[0, "rgba(180,225,245,0.95)"], [1, "rgba(120,190,225,0.85)"]]);
  const r = rng(14);
  g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const lx = x + r() * w;
    line(g, lx, y + r() * h * 0.3, lx + (r() - 0.5) * 8, y + h * (0.5 + r() * 0.5), "rgba(255,255,255,0.6)", 3);
  }
  ell(g, x + w / 2, y + h, w * 0.8, h * 0.08, "rgba(220,240,250,0.8)");
}
function vines(g, x, y, s) {
  g.strokeStyle = "#2a6236"; g.lineWidth = s * 0.03;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + s * 0.2, y + s * 0.5, x - s * 0.1, y + s);
  g.stroke();
  for (let i = 1; i < 5; i++) {
    const t = i / 5, lx = x + Math.sin(t * 5) * s * 0.12, ly = y + t * s;
    ell(g, lx + s * 0.08, ly, s * 0.09, s * 0.045, "#3e8e4e", "#2a6236", 1.5, 0.5);
  }
}
function tombstone(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.3, y + s * 0.5);
  g.lineTo(x - s * 0.3, y - s * 0.2);
  g.arc(x, y - s * 0.2, s * 0.3, Math.PI, TAU);
  g.lineTo(x + s * 0.3, y + s * 0.5);
  g.closePath();
  g.fillStyle = "#8a8f96"; g.fill();
  g.strokeStyle = "#5a5f66"; g.lineWidth = s * 0.03; g.stroke();
  txt(g, "RIP", x, y - s * 0.05, s * 0.18, "#5a5f66");
  line(g, x - s * 0.15, y + s * 0.15, x + s * 0.15, y + s * 0.15, "#5a5f66", s * 0.02);
}
function flagPennant(g, x, y, s, color) {
  line(g, x, y, x, y - s, "#6b4423", s * 0.04);
  poly(g, [[x, y - s], [x + s * 0.7, y - s * 0.85], [x, y - s * 0.6]], color || "#e63946", "#8f1d26", s * 0.02);
}
function tableWood(g, x, y, w, h) {
  rect(g, x - w / 2, y - h * 0.5, w, h * 0.22, "#9c6b3a", "#5c3a1c", 3, 4);
  rect(g, x - w * 0.42, y - h * 0.28, w * 0.08, h * 0.78, "#7a4f28", "#5c3a1c", 2);
  rect(g, x + w * 0.34, y - h * 0.28, w * 0.08, h * 0.78, "#7a4f28", "#5c3a1c", 2);
}
function stool(g, x, y, s) {
  ell(g, x, y - s * 0.3, s * 0.3, s * 0.1, "#9c6b3a", "#5c3a1c", s * 0.03);
  line(g, x - s * 0.2, y - s * 0.25, x - s * 0.26, y + s * 0.4, "#7a4f28", s * 0.06);
  line(g, x + s * 0.2, y - s * 0.25, x + s * 0.26, y + s * 0.4, "#7a4f28", s * 0.06);
  line(g, x, y - s * 0.25, x, y + s * 0.4, "#7a4f28", s * 0.06);
}
function cardDeck(g, x, y, s) {
  for (let i = 2; i >= 0; i--) {
    g.save(); g.translate(x + i * s * 0.12, y - i * s * 0.06); g.rotate((i - 1) * 0.15);
    rect(g, -s * 0.25, -s * 0.35, s * 0.5, s * 0.7, "#f5f0e6", "#b9a888", s * 0.02, s * 0.04);
    if (i === 0) { txt(g, "♠", 0, 0, s * 0.3, "#1c1f26"); }
    g.restore();
  }
}
function dice(g, x, y, s) {
  rect(g, x - s * 0.3, y - s * 0.3, s * 0.6, s * 0.6, "#f5f0e6", "#b9a888", s * 0.03, s * 0.08);
  circ(g, x - s * 0.12, y - s * 0.12, s * 0.05, "#1c1f26");
  circ(g, x + s * 0.12, y + s * 0.12, s * 0.05, "#1c1f26");
  circ(g, x, y, s * 0.05, "#1c1f26");
}
function jailBars(g, x, y, w, h) {
  rect(g, x, y, w, h * 0.06, "#4a4f57");
  rect(g, x, y + h * 0.94, w, h * 0.06, "#4a4f57");
  const n = Math.round(w / 34);
  for (let i = 0; i <= n; i++) rect(g, x + i * w / n - 3, y, 6, h, "#57606f", "#2f3542", 1.5);
}
function wantedPoster(g, x, y, s) {
  rect(g, x - s * 0.4, y - s * 0.55, s * 0.8, s * 1.1, "#e8d5a3", "#b9a888", s * 0.025, 2);
  txt(g, "WANTED", x, y - s * 0.38, s * 0.16, "#6b4423");
  circ(g, x, y - s * 0.05, s * 0.2, "#d9c49a", "#b9a888", s * 0.02);
  // face scribble
  circ(g, x - s * 0.07, y - s * 0.1, s * 0.03, "#6b4423");
  circ(g, x + s * 0.07, y - s * 0.1, s * 0.03, "#6b4423");
  g.beginPath(); g.arc(x, y + s * 0.02, s * 0.08, 0.2, Math.PI - 0.2);
  g.strokeStyle = "#6b4423"; g.lineWidth = s * 0.02; g.stroke();
  txt(g, "5000", x, y + s * 0.3, s * 0.16, "#8f1d26");
  txt(g, "DOUBLOONS", x, y + s * 0.44, s * 0.09, "#6b4423");
}
function lighthouse(g, x, y, s) {
  poly(g, [[x - s * 0.16, y], [x + s * 0.16, y], [x + s * 0.11, y - s * 0.8], [x - s * 0.11, y - s * 0.8]], "#f5f0e6", "#b9a888", s * 0.02);
  for (let i = 0; i < 3; i++) {
    const t0 = 0.15 + i * 0.25;
    poly(g, [[x - s * (0.16 - t0 * 0.06), y - s * t0], [x + s * (0.16 - t0 * 0.06), y - s * t0], [x + s * (0.16 - (t0 + 0.12) * 0.06), y - s * (t0 + 0.12)], [x - s * (0.16 - (t0 + 0.12) * 0.06), y - s * (t0 + 0.12)]], "#e63946");
  }
  rect(g, x - s * 0.13, y - s * 0.95, s * 0.26, s * 0.15, "#2f3542");
  rect(g, x - s * 0.09, y - s * 0.92, s * 0.18, s * 0.1, "#ffe98a");
  poly(g, [[x - s * 0.15, y - s * 0.95], [x + s * 0.15, y - s * 0.95], [x, y - s * 1.1]], "#e63946", "#8f1d26", s * 0.02);
  g.globalAlpha = 0.25;
  poly(g, [[x, y - s * 0.88], [x + s * 0.9, y - s * 1.15], [x + s * 0.9, y - s * 0.6]], "#ffe98a");
  g.globalAlpha = 1;
}
function rowboat(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.6, y - s * 0.1);
  g.quadraticCurveTo(x, y + s * 0.35, x + s * 0.6, y - s * 0.1);
  g.lineTo(x + s * 0.5, y - s * 0.18);
  g.quadraticCurveTo(x, y + s * 0.15, x - s * 0.5, y - s * 0.18);
  g.closePath();
  g.fillStyle = "#9c6b3a"; g.fill();
  g.strokeStyle = "#5c3a1c"; g.lineWidth = s * 0.03; g.stroke();
  line(g, x - s * 0.3, y - s * 0.12, x + s * 0.35, y - s * 0.35, "#6b4423", s * 0.04);
}
function dockPlanks(g, x, y, w, h) {
  wood(g, x, y, w, h, "#b98a52", "#8a5f33", 4);
  for (let i = 0; i < 4; i++) {
    const px = x + w * (0.1 + i * 0.27);
    rect(g, px, y + h, w * 0.04, h * 0.8, "#7a4f28", "#5c3a1c", 2);
  }
}
function seaweed(g, x, y, s) {
  g.strokeStyle = "#2a6236"; g.lineWidth = s * 0.05; g.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    g.beginPath();
    g.moveTo(x + i * s * 0.15, y);
    g.quadraticCurveTo(x + i * s * 0.15 + s * 0.15, y - s * 0.4, x + i * s * 0.15 - s * 0.05, y - s * 0.8);
    g.stroke();
  }
}
function bubbles(g, x, y, s, seed) {
  const r = rng(seed || 4);
  for (let i = 0; i < 6; i++) {
    const bx = x + (r() - 0.5) * s, by = y - r() * s * 1.5, br = s * 0.04 + r() * s * 0.06;
    circ(g, bx, by, br, null, "rgba(220,240,250,0.7)", 2);
  }
}
function coral(g, x, y, s, color) {
  const c = color || "#ff6b9d";
  g.strokeStyle = c; g.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    g.lineWidth = s * 0.09;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + i * s * 0.15, y - s * 0.3, x + i * s * 0.25, y - s * 0.55);
    g.stroke();
    circ(g, x + i * s * 0.25, y - s * 0.55, s * 0.06, c);
  }
}
function sharkFin(g, x, y, s) {
  g.beginPath();
  g.moveTo(x - s * 0.4, y + s * 0.1);
  g.quadraticCurveTo(x - s * 0.1, y - s * 0.6, x + s * 0.15, y - s * 0.55);
  g.quadraticCurveTo(x + s * 0.1, y - s * 0.2, x + s * 0.4, y + s * 0.1);
  g.closePath();
  g.fillStyle = "#5c6b7a"; g.fill();
  g.strokeStyle = "#3d4a5c"; g.lineWidth = s * 0.03; g.stroke();
  ell(g, x, y + s * 0.12, s * 0.55, s * 0.06, "rgba(255,255,255,0.4)");
}
function volcano(g, x, y, s) {
  poly(g, [[x - s * 0.8, y], [x - s * 0.18, y - s * 0.85], [x + s * 0.18, y - s * 0.85], [x + s * 0.8, y]], "#5c4a3a", "#3a2f24", s * 0.03);
  poly(g, [[x - s * 0.18, y - s * 0.85], [x + s * 0.18, y - s * 0.85], [x + s * 0.1, y - s * 0.7], [x - s * 0.1, y - s * 0.7]], "#ff7f2a");
  g.globalAlpha = 0.5;
  circ(g, x, y - s * 0.95, s * 0.12, "#8a8f96");
  circ(g, x + s * 0.1, y - s * 1.1, s * 0.16, "#8a8f96");
  g.globalAlpha = 1;
  // lava trickle
  g.beginPath();
  g.moveTo(x - s * 0.05, y - s * 0.72);
  g.quadraticCurveTo(x - s * 0.15, y - s * 0.4, x - s * 0.08, y - s * 0.1);
  g.strokeStyle = "#ff7f2a"; g.lineWidth = s * 0.05; g.stroke();
}
function fortWall(g, x, y, w, h) {
  rect(g, x, y, w, h, "#9c9488", "#6b645a", 3);
  const n = Math.round(w / 60);
  for (let i = 0; i < n; i++) rect(g, x + i * w / n + 6, y - h * 0.12, w / n - 24, h * 0.12, "#9c9488", "#6b645a", 3);
  const r = rng(29);
  for (let i = 0; i < 14; i++) {
    const bx = x + r() * w, by = y + r() * h;
    rect(g, bx, by, 30 + r() * 30, 14, "rgba(107,100,90,0.4)", null, 0, 3);
  }
}
function marketAwning(g, x, y, w, h, c1, c2) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    g.beginPath();
    g.moveTo(x + i * w / n, y);
    g.lineTo(x + (i + 1) * w / n, y);
    g.lineTo(x + (i + 1) * w / n, y + h * 0.7);
    g.arc(x + (i + 0.5) * w / n, y + h * 0.7, w / n / 2, 0, Math.PI);
    g.closePath();
    g.fillStyle = i % 2 ? (c2 || "#f5f0e6") : (c1 || "#e63946");
    g.fill();
  }
  rect(g, x - 4, y - 8, w + 8, 10, "#6b4423", null, 0, 3);
}
function fruitStall(g, x, y, s) {
  tableWood(g, x, y, s * 1.4, s * 0.8);
  const r = rng(17);
  for (let i = 0; i < 6; i++) circ(g, x - s * 0.5 + r() * s, y - s * 0.45 - r() * s * 0.1, s * 0.08, ["#e63946", "#ff9f43", "#ffd93d", "#6bcb77"][i % 4], "rgba(0,0,0,0.2)", 1.5);
}