// util.js — drawing helpers, deterministic RNG
"use strict";
const W = 1280, H = 720;
const TAU = Math.PI * 2;

// deterministic RNG (mulberry32) so scene decorations are stable frame to frame
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

// polygon helper: pts = [[x,y],...]
function poly(g, pts, fill, stroke, lw) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.lineJoin = "round"; g.stroke(); }
}

function rect(g, x, y, w, h, fill, stroke, lw, r) {
  g.beginPath();
  if (r) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
}

function circ(g, x, y, r, fill, stroke, lw) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
}

function ell(g, x, y, rx, ry, fill, stroke, lw, rot) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
}

function line(g, x1, y1, x2, y2, color, lw, cap) {
  g.beginPath();
  g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = color; g.lineWidth = lw || 3;
  g.lineCap = cap || "round";
  g.stroke();
}

function vgrad(g, x, y, w, h, stops) {
  const gr = g.createLinearGradient(x, y, x, y + h);
  for (const [t, c] of stops) gr.addColorStop(t, c);
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
}

function txt(g, s, x, y, size, color, align, font, bold) {
  g.fillStyle = color;
  g.font = (bold === false ? "" : "bold ") + size + "px " + (font || "'Trebuchet MS', Verdana, sans-serif");
  g.textAlign = align || "center";
  g.textBaseline = "middle";
  g.fillText(s, x, y);
}

// wood plank surface
function wood(g, x, y, w, h, base, dark, planks) {
  rect(g, x, y, w, h, base);
  const n = planks || Math.max(2, Math.round(h / 34));
  for (let i = 1; i < n; i++) {
    const yy = y + (h / n) * i;
    line(g, x, yy, x + w, yy, dark, 2);
  }
  // grain flecks
  const r = rng((x * 7 + y * 13) | 0);
  g.fillStyle = dark;
  for (let i = 0; i < n * 3; i++) {
    const fx = x + r() * w, fy = y + r() * h;
    g.globalAlpha = 0.35;
    ell(g, fx, fy, 4 + r() * 6, 1.2, dark);
    g.globalAlpha = 1;
  }
}