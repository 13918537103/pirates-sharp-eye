// items.js — modern anachronism items, flat vector art.
// Each draw(g, x, y, s): centered at (x,y), s = item height in px.
"use strict";
const ITEMS = {
  smartphone: { name: "Smartphone", w: 0.52, draw(g, x, y, s) {
    const w = s * 0.52, h = s;
    rect(g, x - w / 2, y - h / 2, w, h, "#20242c", "#0c0e12", s * 0.04, s * 0.09);
    rect(g, x - w / 2 + s * 0.05, y - h / 2 + s * 0.08, w - s * 0.1, h - s * 0.18, "#59c2ff", null, 0, s * 0.04);
    // app icons
    const r = rng(11);
    for (let i = 0; i < 6; i++) {
      const ix = x - w * 0.28 + (i % 2) * w * 0.36, iy = y - h * 0.28 + Math.floor(i / 2) * h * 0.2;
      rect(g, ix, iy, w * 0.2, w * 0.2, ["#ff6b6b", "#ffd93d", "#6bcb77", "#ff9f43", "#c56cf0", "#ffffff"][i], null, 0, 2);
    }
    circ(g, x, y + h * 0.42, s * 0.035, "#5a6270");
    line(g, x - w * 0.15, y - h * 0.44, x + w * 0.15, y - h * 0.44, "#5a6270", s * 0.025);
  }},
  laptop: { name: "Laptop", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s;
    // screen
    poly(g, [[x - w * 0.42, y - h * 0.5], [x + w * 0.42, y - h * 0.5], [x + w * 0.42, y + h * 0.18], [x - w * 0.42, y + h * 0.18]], "#2b3038", "#14171c", s * 0.04);
    rect(g, x - w * 0.37, y - h * 0.44, w * 0.74, h * 0.55, "#4fc3f7");
    rect(g, x - w * 0.37, y - h * 0.44, w * 0.74, h * 0.14, "#ffffff");
    circ(g, x - w * 0.31, y - h * 0.37, s * 0.03, "#ff5f57");
    circ(g, x - w * 0.24, y - h * 0.37, s * 0.03, "#febc2e");
    circ(g, x - w * 0.17, y - h * 0.37, s * 0.03, "#28c840");
    // base
    poly(g, [[x - w * 0.5, y + h * 0.18], [x + w * 0.5, y + h * 0.18], [x + w * 0.44, y + h * 0.5], [x - w * 0.44, y + h * 0.5]], "#8d99a6", "#14171c", s * 0.04);
    rect(g, x - w * 0.1, y + h * 0.24, w * 0.2, h * 0.12, "#6c7683", null, 0, 3);
  }},
  soda: { name: "Soda Can", w: 0.55, draw(g, x, y, s) {
    const w = s * 0.55, h = s;
    rect(g, x - w / 2, y - h / 2 + s * 0.06, w, h - s * 0.12, "#e63946", "#8f1d26", s * 0.035, s * 0.06);
    ell(g, x, y - h / 2 + s * 0.07, w / 2, s * 0.07, "#d7dde3", "#8f1d26", s * 0.03);
    ell(g, x, y + h / 2 - s * 0.07, w / 2, s * 0.06, "#b9c1c9", "#8f1d26", s * 0.03);
    // white swoosh
    g.beginPath();
    g.moveTo(x - w * 0.5, y + s * 0.05);
    g.quadraticCurveTo(x, y - s * 0.22, x + w * 0.5, y + s * 0.02);
    g.lineTo(x + w * 0.5, y + s * 0.14);
    g.quadraticCurveTo(x, y - s * 0.08, x - w * 0.5, y + s * 0.17);
    g.closePath();
    g.fillStyle = "#ffffff"; g.fill();
    rect(g, x - s * 0.06, y - h * 0.47, s * 0.12, s * 0.05, "#9aa3ab", null, 0, 2);
  }},
  headphones: { name: "Headphones", w: 1.05, draw(g, x, y, s) {
    const r = s * 0.42;
    g.beginPath();
    g.arc(x, y + s * 0.08, r, Math.PI, TAU);
    g.strokeStyle = "#2f3542"; g.lineWidth = s * 0.13; g.lineCap = "round"; g.stroke();
    g.beginPath();
    g.arc(x, y + s * 0.08, r, Math.PI * 1.15, Math.PI * 1.85);
    g.strokeStyle = "#ff4757"; g.lineWidth = s * 0.13; g.stroke();
    rect(g, x - r - s * 0.1, y - s * 0.02, s * 0.22, s * 0.46, "#ff4757", "#2f3542", s * 0.04, s * 0.09);
    rect(g, x + r - s * 0.12, y - s * 0.02, s * 0.22, s * 0.46, "#ff4757", "#2f3542", s * 0.04, s * 0.09);
    rect(g, x - r - s * 0.05, y + s * 0.06, s * 0.1, s * 0.3, "#57606f", null, 0, s * 0.05);
    rect(g, x + r - s * 0.07, y + s * 0.06, s * 0.1, s * 0.3, "#57606f", null, 0, s * 0.05);
  }},
  drone: { name: "Drone", w: 1.6, draw(g, x, y, s) {
    const w = s * 1.6;
    // arms
    line(g, x - w * 0.42, y - s * 0.28, x + w * 0.42, y + s * 0.18, "#3d4451", s * 0.07);
    line(g, x + w * 0.42, y - s * 0.28, x - w * 0.42, y + s * 0.18, "#3d4451", s * 0.07);
    // rotors
    for (const [rx, ry] of [[-w * 0.42, -s * 0.28], [w * 0.42, -s * 0.28], [-w * 0.42, s * 0.18], [w * 0.42, s * 0.18]]) {
      ell(g, x + rx, y + ry, s * 0.3, s * 0.06, "rgba(160,180,200,0.85)", "#3d4451", s * 0.025);
      circ(g, x + rx, y + ry, s * 0.05, "#ff4757");
    }
    rect(g, x - s * 0.22, y - s * 0.12, s * 0.44, s * 0.3, "#57606f", "#2f3542", s * 0.04, s * 0.08);
    circ(g, x, y + s * 0.03, s * 0.07, "#4fc3f7", "#2f3542", s * 0.03);
  }},
  tv: { name: "Flat-Screen TV", w: 1.55, draw(g, x, y, s) {
    const w = s * 1.55, h = s;
    rect(g, x - w / 2, y - h * 0.5, w, h * 0.82, "#14171c", "#000", s * 0.03, s * 0.04);
    rect(g, x - w / 2 + s * 0.05, y - h * 0.5 + s * 0.05, w - s * 0.1, h * 0.82 - s * 0.1, "#37a6ff");
    // cartoon on screen
    circ(g, x - w * 0.15, y - h * 0.12, s * 0.14, "#ffd93d");
    poly(g, [[x + w * 0.02, y + h * 0.2], [x + w * 0.2, y - h * 0.15], [x + w * 0.38, y + h * 0.2]], "#6bcb77");
    rect(g, x - w * 0.12, y + h * 0.32, w * 0.24, h * 0.1, "#2f3542");
    rect(g, x - w * 0.22, y + h * 0.42, w * 0.44, h * 0.08, "#3d4451", null, 0, 3);
  }},
  microwave: { name: "Microwave", w: 1.45, draw(g, x, y, s) {
    const w = s * 1.45, h = s;
    rect(g, x - w / 2, y - h / 2, w, h, "#c8ccd2", "#5a6270", s * 0.04, s * 0.06);
    rect(g, x - w * 0.46, y - h * 0.38, w * 0.62, h * 0.76, "#2f3542", "#5a6270", s * 0.03, s * 0.04);
    rect(g, x - w * 0.42, y - h * 0.32, w * 0.54, h * 0.64, "#4a5261");
    circ(g, x - w * 0.15, y + h * 0.05, s * 0.12, "#ffd93d"); // food inside
    rect(g, x + w * 0.22, y - h * 0.38, w * 0.22, h * 0.2, "#1fd1a5", null, 0, 3);
    circ(g, x + w * 0.33, y + h * 0.05, s * 0.07, "#57606f");
    circ(g, x + w * 0.33, y + h * 0.28, s * 0.07, "#57606f");
    line(g, x + w * 0.19, y - h * 0.1, x + w * 0.19, y + h * 0.38, "#8d99a6", s * 0.04);
  }},
  guitar: { name: "Electric Guitar", w: 0.75, draw(g, x, y, s) {
    const h = s, w = s * 0.75;
    g.save(); g.translate(x, y); g.rotate(-0.35);
    // neck
    rect(g, -s * 0.05, -h * 0.52, s * 0.1, h * 0.55, "#8a5a33", "#4a2f18", s * 0.03);
    rect(g, -s * 0.08, -h * 0.62, s * 0.16, h * 0.12, "#2f3542", null, 0, 3);
    // body
    g.beginPath();
    g.moveTo(0, h * 0.0);
    g.bezierCurveTo(-w * 0.55, -h * 0.05, -w * 0.5, h * 0.5, 0, h * 0.48);
    g.bezierCurveTo(w * 0.5, h * 0.5, w * 0.55, -h * 0.05, 0, h * 0.0);
    g.closePath();
    g.fillStyle = "#ff4757"; g.fill();
    g.strokeStyle = "#8f1d26"; g.lineWidth = s * 0.035; g.stroke();
    rect(g, -s * 0.04, h * 0.02, s * 0.08, h * 0.3, "#f5f0e6", null, 0, 2);
    circ(g, w * 0.2, h * 0.3, s * 0.04, "#2f3542");
    g.restore();
  }},
  sneaker: { name: "Sneaker", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s;
    g.beginPath();
    g.moveTo(x - w * 0.48, y + h * 0.28);
    g.lineTo(x - w * 0.44, y - h * 0.28);
    g.quadraticCurveTo(x - w * 0.2, y - h * 0.42, x - w * 0.05, y - h * 0.18);
    g.quadraticCurveTo(x + w * 0.18, y + h * 0.02, x + w * 0.46, y + h * 0.08);
    g.quadraticCurveTo(x + w * 0.5, y + h * 0.2, x + w * 0.46, y + h * 0.28);
    g.closePath();
    g.fillStyle = "#ffffff"; g.fill();
    g.strokeStyle = "#8d99a6"; g.lineWidth = s * 0.035; g.stroke();
    // sole
    rect(g, x - w * 0.48, y + h * 0.26, w * 0.96, h * 0.16, "#ff4757", "#8f1d26", s * 0.03, s * 0.07);
    // swoosh
    g.beginPath();
    g.moveTo(x - w * 0.3, y + h * 0.14);
    g.quadraticCurveTo(x, y + h * 0.1, x + w * 0.3, y - h * 0.1);
    g.strokeStyle = "#37a6ff"; g.lineWidth = s * 0.06; g.lineCap = "round"; g.stroke();
    // laces
    for (let i = 0; i < 3; i++) line(g, x - w * 0.28 + i * w * 0.09, y - h * 0.2 + i * h * 0.09, x - w * 0.16 + i * w * 0.09, y - h * 0.12 + i * h * 0.09, "#8d99a6", s * 0.03);
  }},
  baseballcap: { name: "Baseball Cap", w: 1.3, draw(g, x, y, s) {
    const w = s * 1.3, h = s;
    g.beginPath();
    g.arc(x - w * 0.08, y + h * 0.12, s * 0.4, Math.PI, TAU);
    g.closePath();
    g.fillStyle = "#37a6ff"; g.fill();
    g.strokeStyle = "#1b6ca8"; g.lineWidth = s * 0.035; g.stroke();
    // brim
    ell(g, x + w * 0.24, y + h * 0.14, w * 0.3, h * 0.1, "#1b6ca8", "#14507e", s * 0.03);
    line(g, x - w * 0.08, y - h * 0.28, x - w * 0.08, y + h * 0.1, "#1b6ca8", s * 0.025);
    circ(g, x - w * 0.08, y - h * 0.28, s * 0.045, "#ffd93d");
    txt(g, "NY", x - w * 0.08, y - h * 0.02, s * 0.2, "#ffffff");
  }},
  sunglasses: { name: "Sunglasses", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s * 0.5;
    line(g, x - w * 0.5, y - h * 0.2, x - w * 0.32, y - h * 0.1, "#2f3542", s * 0.05);
    line(g, x + w * 0.5, y - h * 0.2, x + w * 0.32, y - h * 0.1, "#2f3542", s * 0.05);
    rect(g, x - w * 0.34, y - h * 0.25, w * 0.28, h * 0.62, "#2f3542", "#14171c", s * 0.03, s * 0.08);
    rect(g, x + w * 0.06, y - h * 0.25, w * 0.28, h * 0.62, "#2f3542", "#14171c", s * 0.03, s * 0.08);
    line(g, x - w * 0.06, y - h * 0.05, x + w * 0.06, y - h * 0.05, "#2f3542", s * 0.05);
    line(g, x - w * 0.28, y - h * 0.12, x - w * 0.16, y + h * 0.1, "rgba(255,255,255,0.5)", s * 0.04);
    line(g, x + w * 0.12, y - h * 0.12, x + w * 0.24, y + h * 0.1, "rgba(255,255,255,0.5)", s * 0.04);
  }},
  wristwatch: { name: "Smart Watch", w: 0.7, draw(g, x, y, s) {
    const w = s * 0.7, h = s;
    rect(g, x - w * 0.22, y - h * 0.5, w * 0.44, h, "#ff9f43", "#c96f1e", s * 0.03, s * 0.06);
    rect(g, x - w * 0.42, y - h * 0.24, w * 0.84, h * 0.48, "#2f3542", "#14171c", s * 0.035, s * 0.1);
    rect(g, x - w * 0.32, y - h * 0.16, w * 0.64, h * 0.32, "#1fd1a5", null, 0, s * 0.06);
    txt(g, "12:45", x, y, s * 0.14, "#06283d");
    rect(g, x + w * 0.42, y - h * 0.06, w * 0.08, h * 0.12, "#57606f", null, 0, 2);
  }},
  flashlight: { name: "Flashlight", w: 1.4, draw(g, x, y, s) {
    const w = s * 1.4, h = s * 0.5;
    g.save(); g.translate(x, y); g.rotate(-0.15);
    rect(g, -w * 0.5, -h * 0.28, w * 0.62, h * 0.56, "#ffd93d", "#c9a227", s * 0.035, s * 0.06);
    poly(g, [[w * 0.12, -h * 0.28], [w * 0.34, -h * 0.48], [w * 0.34, h * 0.48], [w * 0.12, h * 0.28]], "#57606f", "#2f3542", s * 0.035);
    ell(g, w * 0.36, 0, h * 0.1, h * 0.46, "#fff8d6", "#2f3542", s * 0.03);
    rect(g, -w * 0.16, -h * 0.36, w * 0.12, h * 0.12, "#2f3542", null, 0, 2);
    // beam
    g.globalAlpha = 0.25;
    poly(g, [[w * 0.42, -h * 0.4], [w * 0.75, -h * 0.8], [w * 0.75, h * 0.8], [w * 0.42, h * 0.4]], "#fff8d6");
    g.globalAlpha = 1;
    g.restore();
  }},
  gameconsole: { name: "Game Controller", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s * 0.8;
    g.beginPath();
    g.moveTo(x - w * 0.32, y - h * 0.3);
    g.quadraticCurveTo(x, y - h * 0.45, x + w * 0.32, y - h * 0.3);
    g.quadraticCurveTo(x + w * 0.55, y - h * 0.1, x + w * 0.46, y + h * 0.35);
    g.quadraticCurveTo(x + w * 0.38, y + h * 0.55, x + w * 0.24, y + h * 0.3);
    g.quadraticCurveTo(x, y + h * 0.12, x - w * 0.24, y + h * 0.3);
    g.quadraticCurveTo(x - w * 0.38, y + h * 0.55, x - w * 0.46, y + h * 0.35);
    g.quadraticCurveTo(x - w * 0.55, y - h * 0.1, x - w * 0.32, y - h * 0.3);
    g.closePath();
    g.fillStyle = "#57606f"; g.fill();
    g.strokeStyle = "#2f3542"; g.lineWidth = s * 0.04; g.stroke();
    // d-pad
    rect(g, x - w * 0.32, y - h * 0.12, w * 0.16, h * 0.12, "#2f3542", null, 0, 2);
    rect(g, x - w * 0.28, y - h * 0.24, w * 0.08, h * 0.36, "#2f3542", null, 0, 2);
    // buttons
    circ(g, x + w * 0.22, y - h * 0.16, s * 0.05, "#ff4757");
    circ(g, x + w * 0.32, y - h * 0.04, s * 0.05, "#ffd93d");
    circ(g, x + w * 0.12, y - h * 0.04, s * 0.05, "#37a6ff");
    circ(g, x + w * 0.22, y + h * 0.08, s * 0.05, "#6bcb77");
  }},
  camera: { name: "Digital Camera", w: 1.4, draw(g, x, y, s) {
    const w = s * 1.4, h = s * 0.9;
    rect(g, x - w / 2, y - h * 0.32, w, h * 0.72, "#3d4451", "#14171c", s * 0.04, s * 0.08);
    rect(g, x - w * 0.18, y - h * 0.46, w * 0.3, h * 0.16, "#3d4451", "#14171c", s * 0.03, s * 0.04);
    circ(g, x + w * 0.05, y + h * 0.04, h * 0.3, "#57606f", "#14171c", s * 0.04);
    circ(g, x + w * 0.05, y + h * 0.04, h * 0.2, "#1b3a5c");
    circ(g, x + w * 0.0, y - h * 0.02, h * 0.06, "rgba(255,255,255,0.7)");
    rect(g, x - w * 0.44, y - h * 0.22, w * 0.14, h * 0.12, "#ffd93d", null, 0, 2);
    circ(g, x + w * 0.38, y - h * 0.2, s * 0.045, "#ff4757");
  }},
  selfie: { name: "Selfie Stick", w: 0.9, draw(g, x, y, s) {
    const h = s;
    g.save(); g.translate(x, y); g.rotate(0.3);
    line(g, 0, h * 0.5, 0, -h * 0.18, "#8d99a6", s * 0.05);
    rect(g, -s * 0.07, h * 0.3, s * 0.14, h * 0.22, "#2f3542", null, 0, s * 0.04);
    // phone on top
    rect(g, -s * 0.16, -h * 0.5, s * 0.32, h * 0.34, "#20242c", "#0c0e12", s * 0.03, s * 0.05);
    rect(g, -s * 0.12, -h * 0.46, s * 0.24, h * 0.26, "#59c2ff", null, 0, 2);
    circ(g, 0, -h * 0.33, s * 0.06, "#ffd93d");
    g.restore();
  }},
  pizza: { name: "Pizza Box", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s * 0.75;
    poly(g, [[x - w / 2, y - h * 0.1], [x + w / 2, y - h * 0.1], [x + w * 0.44, y + h * 0.5], [x - w * 0.44, y + h * 0.5]], "#d9a05b", "#8a5a33", s * 0.035);
    poly(g, [[x - w / 2, y - h * 0.1], [x - w * 0.4, y - h * 0.5], [x + w * 0.4, y - h * 0.5], [x + w / 2, y - h * 0.1]], "#e8b96f", "#8a5a33", s * 0.035);
    // pizza peeking
    ell(g, x, y - h * 0.08, w * 0.36, h * 0.16, "#ffd93d", "#c9822e", s * 0.03);
    circ(g, x - w * 0.14, y - h * 0.1, s * 0.05, "#e63946");
    circ(g, x + w * 0.08, y - h * 0.05, s * 0.05, "#e63946");
    circ(g, x + w * 0.2, y - h * 0.12, s * 0.04, "#e63946");
    txt(g, "PIZZA", x, y + h * 0.24, s * 0.16, "#8f1d26");
  }},
  burger: { name: "Fast-Food Burger", w: 1.2, draw(g, x, y, s) {
    const w = s * 1.2, h = s;
    // top bun
    g.beginPath();
    g.arc(x, y - h * 0.05, w * 0.46, Math.PI, TAU);
    g.closePath();
    g.fillStyle = "#e8a33d"; g.fill();
    g.strokeStyle = "#a86a1e"; g.lineWidth = s * 0.035; g.stroke();
    const r = rng(5);
    for (let i = 0; i < 6; i++) ell(g, x - w * 0.3 + r() * w * 0.6, y - h * 0.28 + r() * h * 0.14, s * 0.025, s * 0.015, "#fff3d6");
    rect(g, x - w * 0.48, y - h * 0.06, w * 0.96, h * 0.1, "#6bcb77", "#3e8e4e", s * 0.025, s * 0.04); // lettuce
    rect(g, x - w * 0.46, y + h * 0.03, w * 0.92, h * 0.12, "#7a4a21", "#4a2c12", s * 0.025, s * 0.05); // patty
    poly(g, [[x - w * 0.44, y + h * 0.02], [x + w * 0.44, y + h * 0.02], [x + w * 0.3, y + h * 0.12], [x - w * 0.2, y + h * 0.1]], "#ffd93d"); // cheese
    rect(g, x - w * 0.44, y + h * 0.15, w * 0.88, h * 0.16, "#e8a33d", "#a86a1e", s * 0.03, s * 0.07); // bottom bun
  }},
  coffee: { name: "Takeaway Coffee", w: 0.7, draw(g, x, y, s) {
    const w = s * 0.7, h = s;
    poly(g, [[x - w * 0.42, y - h * 0.3], [x + w * 0.42, y - h * 0.3], [x + w * 0.32, y + h * 0.5], [x - w * 0.32, y + h * 0.5]], "#f5f0e6", "#b9a888", s * 0.035);
    rect(g, x - w * 0.46, y - h * 0.42, w * 0.92, h * 0.14, "#8a5a33", "#4a2f18", s * 0.03, s * 0.04);
    rect(g, x - w * 0.38, y - h * 0.05, w * 0.76, h * 0.3, "#c9822e", null, 0, 3);
    circ(g, x, y + h * 0.1, s * 0.09, "#6b4423");
    // steam
    g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = s * 0.03;
    g.beginPath(); g.moveTo(x - s * 0.08, y - h * 0.48);
    g.quadraticCurveTo(x - s * 0.14, y - h * 0.58, x - s * 0.06, y - h * 0.66); g.stroke();
    g.beginPath(); g.moveTo(x + s * 0.08, y - h * 0.48);
    g.quadraticCurveTo(x + s * 0.14, y - h * 0.58, x + s * 0.06, y - h * 0.66); g.stroke();
  }},
  trafficcone: { name: "Traffic Cone", w: 0.9, draw(g, x, y, s) {
    const w = s * 0.9, h = s;
    poly(g, [[x - w * 0.12, y - h * 0.48], [x + w * 0.12, y - h * 0.48], [x + w * 0.38, y + h * 0.38], [x - w * 0.38, y + h * 0.38]], "#ff7f2a", "#c95a12", s * 0.035);
    poly(g, [[x - w * 0.22, y - h * 0.12], [x + w * 0.22, y - h * 0.12], [x + w * 0.27, y + h * 0.06], [x - w * 0.27, y + h * 0.06]], "#ffffff");
    rect(g, x - w * 0.5, y + h * 0.36, w, h * 0.14, "#ff7f2a", "#c95a12", s * 0.035, s * 0.04);
  }},
  lifebuoy: { name: "Modern Life Ring", w: 1.0, draw(g, x, y, s) {
    const r = s * 0.5;
    circ(g, x, y, r, "#ffffff", "#c8ccd2", s * 0.03);
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(x, y, r * 0.98, i * Math.PI / 2 + 0.25, i * Math.PI / 2 + Math.PI / 2 - 0.25);
      g.strokeStyle = "#ff4757"; g.lineWidth = s * 0.2; g.stroke();
    }
    circ(g, x, y, r * 0.5, null, "#c8ccd2", s * 0.03);
    // rope
    g.setLineDash([s * 0.06, s * 0.05]);
    circ(g, x, y, r * 1.08, null, "#d9c49a", s * 0.03);
    g.setLineDash([]);
  }},
  gps: { name: "GPS Navigator", w: 1.3, draw(g, x, y, s) {
    const w = s * 1.3, h = s * 0.9;
    rect(g, x - w / 2, y - h / 2, w, h, "#2f3542", "#14171c", s * 0.04, s * 0.08);
    rect(g, x - w * 0.44, y - h * 0.38, w * 0.88, h * 0.76, "#a8d5a2");
    // map roads
    line(g, x - w * 0.4, y + h * 0.1, x + w * 0.4, y - h * 0.15, "#ffffff", s * 0.05);
    line(g, x - w * 0.1, y - h * 0.35, x + w * 0.05, y + h * 0.35, "#ffffff", s * 0.04);
    // position arrow
    poly(g, [[x + w * 0.05, y - h * 0.05], [x + w * 0.16, y + h * 0.18], [x + w * 0.05, y + h * 0.1], [x - w * 0.06, y + h * 0.18]], "#37a6ff", "#1b6ca8", s * 0.02);
    rect(g, x - w * 0.1, y + h * 0.5, w * 0.2, h * 0.12, "#57606f", null, 0, 3);
  }},
  tablet: { name: "Tablet", w: 1.3, draw(g, x, y, s) {
    const w = s * 1.3, h = s;
    rect(g, x - w / 2, y - h / 2, w, h, "#20242c", "#0c0e12", s * 0.04, s * 0.07);
    rect(g, x - w * 0.44, y - h * 0.42, w * 0.88, h * 0.84, "#c56cf0");
    rect(g, x - w * 0.44, y - h * 0.42, w * 0.88, h * 0.2, "#ffffff");
    const cols = ["#ff6b6b", "#ffd93d", "#6bcb77", "#37a6ff"];
    for (let i = 0; i < 4; i++) rect(g, x - w * 0.36 + i * w * 0.2, y - h * 0.1, w * 0.14, w * 0.14, cols[i], null, 0, 3);
    circ(g, x, y + h * 0.46, s * 0.03, "#5a6270");
  }},
  speaker: { name: "Bluetooth Speaker", w: 0.8, draw(g, x, y, s) {
    const w = s * 0.8, h = s;
    rect(g, x - w / 2, y - h / 2, w, h, "#3d4451", "#14171c", s * 0.04, s * 0.14);
    const r = rng(9);
    g.fillStyle = "#57606f";
    for (let i = 0; i < 40; i++) {
      const px = x - w * 0.38 + r() * w * 0.76, py = y - h * 0.38 + r() * h * 0.76;
      circ(g, px, py, s * 0.018, "#57606f");
    }
    circ(g, x, y - h * 0.18, s * 0.13, "#2f3542", "#1fd1a5", s * 0.03);
    circ(g, x, y + h * 0.2, s * 0.13, "#2f3542", "#1fd1a5", s * 0.03);
    rect(g, x - w * 0.2, y - h * 0.54, w * 0.4, h * 0.06, "#1fd1a5", null, 0, 2);
  }},
  scooter: { name: "Kick Scooter", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s;
    circ(g, x - w * 0.34, y + h * 0.38, s * 0.12, "#2f3542", "#14171c", s * 0.03);
    circ(g, x + w * 0.34, y + h * 0.38, s * 0.12, "#2f3542", "#14171c", s * 0.03);
    circ(g, x - w * 0.34, y + h * 0.38, s * 0.05, "#8d99a6");
    circ(g, x + w * 0.34, y + h * 0.38, s * 0.05, "#8d99a6");
    line(g, x - w * 0.34, y + h * 0.32, x + w * 0.28, y + h * 0.32, "#1fd1a5", s * 0.07);
    line(g, x + w * 0.34, y + h * 0.34, x + w * 0.22, y - h * 0.42, "#1fd1a5", s * 0.06);
    line(g, x + w * 0.08, y - h * 0.42, x + w * 0.38, y - h * 0.42, "#2f3542", s * 0.06);
  }},
  skateboard: { name: "Skateboard", w: 1.6, draw(g, x, y, s) {
    const w = s * 1.6, h = s * 0.6;
    g.beginPath();
    g.moveTo(x - w * 0.5, y - h * 0.1);
    g.quadraticCurveTo(x - w * 0.56, y - h * 0.4, x - w * 0.42, y - h * 0.32);
    g.lineTo(x + w * 0.42, y - h * 0.18);
    g.quadraticCurveTo(x + w * 0.56, y - h * 0.28, x + w * 0.5, y + h * 0.02);
    g.lineTo(x - w * 0.42, y + h * 0.02);
    g.closePath();
    g.fillStyle = "#c56cf0"; g.fill();
    g.strokeStyle = "#7d3c98"; g.lineWidth = s * 0.035; g.stroke();
    circ(g, x - w * 0.3, y + h * 0.2, s * 0.09, "#ffd93d", "#c9a227", s * 0.025);
    circ(g, x + w * 0.3, y + h * 0.2, s * 0.09, "#ffd93d", "#c9a227", s * 0.025);
    txt(g, "★", x, y - h * 0.08, s * 0.18, "#ffd93d");
  }},
  umbrella: { name: "Neon Umbrella", w: 1.3, draw(g, x, y, s) {
    const w = s * 1.3, h = s;
    line(g, x, y - h * 0.1, x, y + h * 0.44, "#57606f", s * 0.045);
    g.beginPath(); g.arc(x + s * 0.07, y + h * 0.44, s * 0.07, 0, Math.PI);
    g.strokeStyle = "#57606f"; g.lineWidth = s * 0.045; g.stroke();
    g.beginPath();
    g.moveTo(x - w * 0.5, y - h * 0.05);
    g.quadraticCurveTo(x, y - h * 0.62, x + w * 0.5, y - h * 0.05);
    for (let i = 0; i < 4; i++) {
      const x1 = x + w * 0.5 - (i + 1) * w * 0.25;
      g.quadraticCurveTo(x + w * 0.5 - i * w * 0.25 - w * 0.125, y - h * 0.16, x1, y - h * 0.05);
    }
    g.closePath();
    g.fillStyle = "#ff4757"; g.fill();
    g.strokeStyle = "#8f1d26"; g.lineWidth = s * 0.03; g.stroke();
    // alternating panels
    for (let i = 0; i < 4; i += 2) {
      g.beginPath();
      const xa = x - w * 0.5 + i * w * 0.25, xb = xa + w * 0.25;
      g.moveTo(xa, y - h * 0.05);
      g.quadraticCurveTo((xa + xb) / 2, y - h * 0.16, xb, y - h * 0.05);
      g.quadraticCurveTo((xa + xb) / 2, y - h * 0.42, x, y - h * 0.5);
      g.closePath();
      g.fillStyle = "#ffd93d"; g.fill();
    }
    line(g, x, y - h * 0.5, x, y - h * 0.6, "#57606f", s * 0.04);
  }},
  backpack: { name: "Modern Backpack", w: 0.9, draw(g, x, y, s) {
    const w = s * 0.9, h = s;
    rect(g, x - w / 2, y - h * 0.38, w, h * 0.88, "#37a6ff", "#1b6ca8", s * 0.04, s * 0.16);
    rect(g, x - w * 0.32, y + h * 0.02, w * 0.64, h * 0.36, "#1b6ca8", "#14507e", s * 0.03, s * 0.08);
    line(g, x - w * 0.32, y + h * 0.14, x + w * 0.32, y + h * 0.14, "#ffd93d", s * 0.03);
    g.beginPath(); g.arc(x, y - h * 0.38, w * 0.2, Math.PI, TAU);
    g.strokeStyle = "#1b6ca8"; g.lineWidth = s * 0.06; g.stroke();
    rect(g, x - w * 0.1, y - h * 0.2, w * 0.2, h * 0.1, "#ffd93d", null, 0, 3);
  }},
  waterbottle: { name: "Sports Bottle", w: 0.5, draw(g, x, y, s) {
    const w = s * 0.5, h = s;
    rect(g, x - w / 2, y - h * 0.3, w, h * 0.8, "#1fd1a5", "#0e8f70", s * 0.035, s * 0.1);
    rect(g, x - w * 0.3, y - h * 0.46, w * 0.6, h * 0.18, "#2f3542", "#14171c", s * 0.03, s * 0.04);
    rect(g, x - w * 0.12, y - h * 0.54, w * 0.24, h * 0.1, "#57606f", null, 0, 2);
    rect(g, x - w * 0.5, y - h * 0.05, w, h * 0.22, "#ffffff", null, 0, 0);
    txt(g, "H₂O", x, y + h * 0.06, s * 0.13, "#0e8f70");
  }},
  flashlightlamp: { name: "LED Desk Lamp", w: 1.1, draw(g, x, y, s) {
    const w = s * 1.1, h = s;
    ell(g, x - w * 0.2, y + h * 0.44, w * 0.3, h * 0.08, "#2f3542", "#14171c", s * 0.03);
    line(g, x - w * 0.2, y + h * 0.4, x - w * 0.05, y - h * 0.05, "#57606f", s * 0.05);
    line(g, x - w * 0.05, y - h * 0.05, x + w * 0.25, y - h * 0.3, "#57606f", s * 0.05);
    poly(g, [[x + w * 0.12, y - h * 0.42], [x + w * 0.44, y - h * 0.22], [x + w * 0.34, y - h * 0.08], [x + w * 0.06, y - h * 0.26]], "#ff4757", "#8f1d26", s * 0.03);
    g.globalAlpha = 0.3;
    poly(g, [[x + w * 0.3, y - h * 0.12], [x + w * 0.55, y + h * 0.3], [x + w * 0.1, y + h * 0.3]], "#fff8d6");
    g.globalAlpha = 1;
  }},
  radio: { name: "Boombox", w: 1.6, draw(g, x, y, s) {
    const w = s * 1.6, h = s * 0.85;
    rect(g, x - w / 2, y - h * 0.3, w, h * 0.75, "#57606f", "#2f3542", s * 0.04, s * 0.06);
    g.beginPath(); g.arc(x, y - h * 0.3, w * 0.22, Math.PI, TAU);
    g.strokeStyle = "#2f3542"; g.lineWidth = s * 0.05; g.stroke();
    circ(g, x - w * 0.28, y + h * 0.08, h * 0.26, "#2f3542", "#14171c", s * 0.03);
    circ(g, x - w * 0.28, y + h * 0.08, h * 0.14, "#57606f");
    circ(g, x + w * 0.28, y + h * 0.08, h * 0.26, "#2f3542", "#14171c", s * 0.03);
    circ(g, x + w * 0.28, y + h * 0.08, h * 0.14, "#57606f");
    rect(g, x - w * 0.12, y - h * 0.16, w * 0.24, h * 0.2, "#ffd93d", "#c9a227", s * 0.025, 3);
    for (let i = 0; i < 3; i++) circ(g, x - w * 0.08 + i * w * 0.08, y + h * 0.2, s * 0.03, "#1fd1a5");
  }},
  hairdryer: { name: "Hair Dryer", w: 1.2, draw(g, x, y, s) {
    const w = s * 1.2, h = s;
    g.save(); g.translate(x, y); g.rotate(0.2);
    rect(g, -w * 0.45, -h * 0.22, w * 0.7, h * 0.4, "#ff6b9d", "#c2447a", s * 0.04, s * 0.14);
    poly(g, [[w * 0.25, -h * 0.16], [w * 0.48, -h * 0.12], [w * 0.48, h * 0.08], [w * 0.25, h * 0.12]], "#c2447a", "#8f2f58", s * 0.03);
    rect(g, -w * 0.28, h * 0.14, w * 0.2, h * 0.4, "#ff6b9d", "#c2447a", s * 0.035, s * 0.06);
    circ(g, -w * 0.32, -h * 0.02, h * 0.12, "#c2447a");
    for (let i = 0; i < 3; i++) line(g, -w * 0.4 + i * w * 0.06, -h * 0.1, -w * 0.4 + i * w * 0.06, h * 0.06, "#8f2f58", s * 0.02);
    g.restore();
  }},
  toaster: { name: "Toaster", w: 1.2, draw(g, x, y, s) {
    const w = s * 1.2, h = s * 0.85;
    rect(g, x - w / 2, y - h * 0.25, w, h * 0.7, "#c8ccd2", "#5a6270", s * 0.04, s * 0.16);
    rect(g, x - w * 0.32, y - h * 0.32, w * 0.26, h * 0.1, "#2f3542", null, 0, 3);
    rect(g, x + w * 0.06, y - h * 0.32, w * 0.26, h * 0.1, "#2f3542", null, 0, 3);
    // toast popping
    rect(g, x - w * 0.28, y - h * 0.52, w * 0.18, h * 0.24, "#e8a33d", "#a86a1e", s * 0.03, s * 0.05);
    rect(g, x + w * 0.1, y - h * 0.46, w * 0.18, h * 0.18, "#e8a33d", "#a86a1e", s * 0.03, s * 0.05);
    circ(g, x + w * 0.38, y + h * 0.1, s * 0.06, "#57606f");
    rect(g, x + w * 0.42, y - h * 0.05, w * 0.06, h * 0.14, "#ff4757", null, 0, 2);
  }},
  fan: { name: "Electric Fan", w: 1.1, draw(g, x, y, s) {
    const w = s * 1.1, h = s;
    line(g, x, y + h * 0.1, x, y + h * 0.4, "#57606f", s * 0.06);
    ell(g, x, y + h * 0.44, w * 0.3, h * 0.07, "#57606f", "#2f3542", s * 0.03);
    circ(g, x, y - h * 0.12, s * 0.36, "#d7dde3", "#57606f", s * 0.035);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + 0.5;
      ell(g, x + Math.cos(a) * s * 0.16, y - h * 0.12 + Math.sin(a) * s * 0.16, s * 0.14, s * 0.07, "#37a6ff", "#1b6ca8", s * 0.02, a);
    }
    circ(g, x, y - h * 0.12, s * 0.06, "#2f3542");
    // grille
    for (let i = 1; i < 4; i++) circ(g, x, y - h * 0.12, s * 0.36 * i / 4, null, "rgba(90,98,112,0.6)", s * 0.015);
  }},
  vr: { name: "VR Headset", w: 1.3, draw(g, x, y, s) {
    const w = s * 1.3, h = s * 0.7;
    rect(g, x - w / 2, y - h * 0.35, w, h * 0.7, "#f5f0e6", "#b9a888", s * 0.04, s * 0.16);
    rect(g, x - w * 0.44, y - h * 0.22, w * 0.88, h * 0.44, "#2f3542", null, 0, s * 0.1);
    circ(g, x - w * 0.18, y, h * 0.14, "#37a6ff");
    circ(g, x + w * 0.18, y, h * 0.14, "#37a6ff");
    line(g, x - w * 0.5, y - h * 0.1, x - w * 0.62, y - h * 0.3, "#b9a888", s * 0.05);
    line(g, x + w * 0.5, y - h * 0.1, x + w * 0.62, y - h * 0.3, "#b9a888", s * 0.05);
  }},
  robotvac: { name: "Robot Vacuum", w: 1.2, draw(g, x, y, s) {
    const w = s * 1.2, h = s * 0.55;
    ell(g, x, y + h * 0.1, w * 0.5, h * 0.45, "#2f3542", "#14171c", s * 0.035);
    ell(g, x, y - h * 0.05, w * 0.5, h * 0.4, "#57606f", "#2f3542", s * 0.03);
    circ(g, x, y - h * 0.08, s * 0.09, "#1fd1a5", "#0e8f70", s * 0.025);
    circ(g, x + w * 0.2, y - h * 0.12, s * 0.04, "#ff4757");
    g.beginPath(); g.arc(x, y - h * 0.05, w * 0.36, Math.PI * 1.1, Math.PI * 1.9);
    g.strokeStyle = "#8d99a6"; g.lineWidth = s * 0.02; g.stroke();
  }},
  energydrink: { name: "Energy Drink", w: 0.5, draw(g, x, y, s) {
    const w = s * 0.5, h = s;
    rect(g, x - w / 2, y - h / 2 + s * 0.05, w, h - s * 0.1, "#1fd1a5", "#0e8f70", s * 0.03, s * 0.05);
    ell(g, x, y - h / 2 + s * 0.06, w / 2, s * 0.06, "#d7dde3", "#0e8f70", s * 0.025);
    // lightning bolt
    poly(g, [[x + w * 0.1, y - h * 0.3], [x - w * 0.18, y + h * 0.05], [x - w * 0.02, y + h * 0.05], [x - w * 0.1, y + h * 0.32], [x + w * 0.18, y - h * 0.05], [x + w * 0.02, y - h * 0.05]], "#ffd93d", "#c9a227", s * 0.02);
  }},
  dumbbell: { name: "Chrome Dumbbell", w: 1.5, draw(g, x, y, s) {
    const w = s * 1.5, h = s * 0.5;
    line(g, x - w * 0.3, y, x + w * 0.3, y, "#8d99a6", s * 0.08);
    for (const sx of [-1, 1]) {
      rect(g, x + sx * w * 0.3 - w * 0.07, y - h * 0.45, w * 0.14, h * 0.9, "#57606f", "#2f3542", s * 0.03, s * 0.04);
      rect(g, x + sx * w * 0.42 - w * 0.06, y - h * 0.32, w * 0.12, h * 0.64, "#57606f", "#2f3542", s * 0.03, s * 0.04);
    }
  }},
  telescopeModern: { name: "Modern Telescope", w: 1.4, draw(g, x, y, s) {
    const w = s * 1.4, h = s;
    line(g, x - w * 0.2, y + h * 0.48, x, y + h * 0.05, "#57606f", s * 0.045);
    line(g, x + w * 0.2, y + h * 0.48, x, y + h * 0.05, "#57606f", s * 0.045);
    line(g, x, y + h * 0.48, x, y + h * 0.05, "#57606f", s * 0.045);
    g.save(); g.translate(x, y); g.rotate(-0.5);
    rect(g, -w * 0.4, -h * 0.1, w * 0.7, h * 0.2, "#ff4757", "#8f1d26", s * 0.035, s * 0.05);
    rect(g, w * 0.3, -h * 0.13, w * 0.12, h * 0.26, "#2f3542", null, 0, 3);
    rect(g, -w * 0.48, -h * 0.07, w * 0.1, h * 0.14, "#2f3542", null, 0, 3);
    g.restore();
  }},
  walkie: { name: "Walkie-Talkie", w: 0.55, draw(g, x, y, s) {
    const w = s * 0.55, h = s;
    line(g, x - w * 0.2, y - h * 0.5, x - w * 0.2, y - h * 0.28, "#2f3542", s * 0.05);
    rect(g, x - w / 2, y - h * 0.3, w, h * 0.8, "#ffd93d", "#c9a227", s * 0.035, s * 0.07);
    rect(g, x - w * 0.34, y - h * 0.2, w * 0.68, h * 0.2, "#1fd1a5", null, 0, 3);
    for (let i = 0; i < 3; i++) line(g, x - w * 0.3, y + h * 0.1 + i * h * 0.09, x + w * 0.3, y + h * 0.1 + i * h * 0.09, "#c9a227", s * 0.03);
    circ(g, x + w * 0.28, y - h * 0.34, s * 0.04, "#ff4757");
  }},
  ledstring: { name: "LED Strip Lights", w: 1.8, draw(g, x, y, s) {
    const w = s * 1.8, h = s * 0.5;
    g.beginPath();
    g.moveTo(x - w * 0.5, y - h * 0.2);
    g.quadraticCurveTo(x - w * 0.25, y + h * 0.4, x, y - h * 0.1);
    g.quadraticCurveTo(x + w * 0.25, y - h * 0.5, x + w * 0.5, y + h * 0.1);
    g.strokeStyle = "#2f3542"; g.lineWidth = s * 0.03; g.stroke();
    const cols = ["#ff4757", "#ffd93d", "#1fd1a5", "#37a6ff", "#c56cf0", "#ff9f43"];
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const px = x - w * 0.5 + t * w;
      const py = y + Math.sin(t * Math.PI * 2) * h * 0.25;
      circ(g, px, py, s * 0.06, cols[i]);
      g.globalAlpha = 0.3; circ(g, px, py, s * 0.11, cols[i]); g.globalAlpha = 1;
    }
  }},
  laptopStand: { name: "Ring Light", w: 1.0, draw(g, x, y, s) {
    const h = s;
    circ(g, x, y - h * 0.2, s * 0.3, null, "#f5f0e6", s * 0.09);
    circ(g, x, y - h * 0.2, s * 0.3, null, "rgba(255,248,214,0.5)", s * 0.16);
    line(g, x, y + h * 0.1, x, y + h * 0.42, "#57606f", s * 0.05);
    line(g, x - s * 0.16, y + h * 0.5, x, y + h * 0.42, "#57606f", s * 0.04);
    line(g, x + s * 0.16, y + h * 0.5, x, y + h * 0.42, "#57606f", s * 0.04);
    rect(g, x - s * 0.07, y - h * 0.28, s * 0.14, s * 0.18, "#20242c", null, 0, 3);
  }},
};

// draw an item by key
function drawItem(g, key, x, y, s) {
  const it = ITEMS[key];
  if (!it) return;
  g.save();
  it.draw(g, x, y, s);
  g.restore();
}

// ---- painterly finish: harmonize colors, brush grain, soft edge ----
const ITEM_SPRITES = {};
function buildItemSprites() {
  const S0 = 200; // master sprite height
  for (const key of Object.keys(ITEMS)) {
    const it = ITEMS[key];
    const w = Math.ceil(S0 * it.w) + 40, h = S0 + 40;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const cg = c.getContext("2d");
    it.draw(cg, w / 2, h / 2, S0);
    // pixel pass: pull saturated sticker colors toward the warm painting palette
    const id = cg.getImageData(0, 0, w, h), d = id.data;
    const r = rng(key.length * 97 + 13);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) continue;
      let R = d[i], G = d[i + 1], B = d[i + 2];
      const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
      const sat = mx ? (mx - mn) / mx : 0;
      const lum = 0.299 * R + 0.587 * G + 0.114 * B;
      const ds = 0.25 + 0.45 * sat; // desaturate vivid colors hardest
      R += (lum - R) * ds; G += (lum - G) * ds; B += (lum - B) * ds;
      R = R * 0.86 + 238 * 0.14; G = G * 0.86 + 190 * 0.14; B = B * 0.86 + 140 * 0.14; // warm ambient
      const n = (r() - 0.5) * 16; // per-pixel grain
      d[i] = Math.max(0, Math.min(255, R + n));
      d[i + 1] = Math.max(0, Math.min(255, G + n));
      d[i + 2] = Math.max(0, Math.min(255, B + n));
    }
    cg.putImageData(id, 0, 0);
    // brush dabs (only on drawn pixels)
    cg.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 420; i++) {
      const px = r() * w, py = r() * h;
      cg.fillStyle = r() > 0.5 ? "rgba(255,240,210,0.06)" : "rgba(70,40,25,0.06)";
      cg.beginPath();
      cg.ellipse(px, py, 1 + r() * 3, 0.6 + r() * 1.4, r() * 3, 0, TAU);
      cg.fill();
    }
    // directional light: warm top-left, cool bottom shade
    const gr = cg.createLinearGradient(0, 0, w * 0.35, h);
    gr.addColorStop(0, "rgba(255,225,160,0.22)");
    gr.addColorStop(0.5, "rgba(255,225,160,0.02)");
    gr.addColorStop(1, "rgba(40,20,60,0.20)");
    cg.fillStyle = gr;
    cg.fillRect(0, 0, w, h);
    // soften hard vector outlines: erode alpha edge ~1px
    const id2 = cg.getImageData(0, 0, w, h), d2 = id2.data;
    const src = new Uint8ClampedArray(d2);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = (y * w + x) * 4;
        if (src[i + 3] === 0) continue;
        const a = Math.min(src[i + 3], src[i - 4 + 3], src[i + 4 + 3], src[i - w * 4 + 3], src[i + w * 4 + 3]);
        d2[i + 3] = a * 0.55 + src[i + 3] * 0.45;
      }
    }
    cg.putImageData(id2, 0, 0);
    cg.globalCompositeOperation = "source-over";
    ITEM_SPRITES[key] = { c, w, h, S0 };
  }
}
function drawItemSprite(g, key, x, y, s) {
  const sp = ITEM_SPRITES[key];
  if (!sp) { drawItem(g, key, x, y, s); return; }
  const k = s / sp.S0;
  const dw = sp.w * k, dh = sp.h * k;
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(sp.c, x - dw / 2, y - dh / 2, dw, dh);
  g.restore();
}

// ---- painted item art: same brush style as the scene backgrounds ----
const ITEM_IMGS = {};
function loadItemImages() {
  const jobs = [];
  for (const key of Object.keys(ITEMS)) {
    if (key === "laptopStand") continue; // unused prop, no painted art
    const im = new Image();
    jobs.push(new Promise(res => { im.onload = res; im.onerror = res; }));
    im.src = "img/items/" + key + ".png";
    ITEM_IMGS[key] = im;
  }
  return Promise.all(jobs);
}
function drawItemImage(g, key, x, y, s) {
  const im = ITEM_IMGS[key];
  if (!im || !im.complete || !im.naturalWidth) { drawItemSprite(g, key, x, y, s); return; }
  const k = s / im.naturalHeight;
  const dw = im.naturalWidth * k, dh = s;
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(im, x - dw / 2, y - dh / 2, dw, dh);
  g.restore();
}