// game.js — main loop, state machine, UI, mascot, particles, save
"use strict";
(function () {
const cv = document.getElementById("game");
const g = cv.getContext("2d");

// ---------- fit to window ----------
function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  cv.style.width = (W * s) + "px";
  cv.style.height = (H * s) + "px";
}
window.addEventListener("resize", fit);
fit();

// ---------- save ----------
let save = { unlocked: 0, stars: [] };
try {
  const raw = localStorage.getItem("pirate_eye_save");
  if (raw) save = JSON.parse(raw);
} catch (e) {}
if (!Array.isArray(save.stars)) save.stars = [];
while (save.stars.length < LEVELS.length) save.stars.push(0);
let tutorialDone = false;
try { tutorialDone = localStorage.getItem("pirate_eye_tut") === "1"; } catch (e) {}
function persist() { try { localStorage.setItem("pirate_eye_save", JSON.stringify(save)); } catch (e) {} }

// ---------- state ----------
const ST = { MENU: 0, LEVELS: 1, PLAY: 2, PAUSE: 3, WIN: 4, LOSE: 5, TUT: 6 };
let state = ST.MENU;
let levelIdx = 0;
let found = [];
let lives = 3;
let timeLeft = 90;
let totalTime = 90;
let hintsUsed = 0;
let hintIdx = null, hintUntil = 0;
let playing = false;
let muted = false;
let shakeUntil = 0;
let lastActivity = 0, lastIdleAt = 0;
let toastMsg = "", toastUntil = 0;
let winStars = 0;
let adCooldown = 0; // levels since last commercial
let sceneCache = null; // offscreen canvas for static scene
let sceneCacheIdx = -1;
let bonusTime = 0;

// parrot bubble
let bubbleText = "", bubbleFull = "", bubbleChars = 0, bubbleHideAt = 0;
let parrotFace = "normal", faceResetAt = 0;

// particles
let fxParts = [];
let ambientParts = [];
for (let i = 0; i < 24; i++) ambientParts.push({ x: Math.random() * W, y: Math.random() * H, v: 6 + Math.random() * 14, r: 1 + Math.random() * 2.4, ph: Math.random() * TAU });

// buttons registry (rebuilt per frame draw; hit-tested on click)
let buttons = [];
function btn(id, x, y, w, h, label, opts) {
  buttons.push(Object.assign({ id, x, y, w, h, label }, opts || {}));
}

// ---------- scene cache ----------
let booting = true;
function renderScene(idx) {
  if (sceneCacheIdx === idx && sceneCache) return sceneCache;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const cg = c.getContext("2d");
  const sc = LEVELS[idx].scene;
  sc.draw.call(sc, cg, 0);
  sceneCache = c; sceneCacheIdx = idx;
  return c;
}
function invalidateScene() { sceneCache = null; sceneCacheIdx = -1; }

// ---------- flow ----------
function say(text, face, hold) {
  bubbleFull = text; bubbleChars = 0; bubbleText = "";
  bubbleHideAt = performance.now() + (hold || 4200);
  parrotFace = face || "normal";
  faceResetAt = performance.now() + (hold || 4200);
  Sfx.speak(text);
}
function toast(msg) { toastMsg = msg; toastUntil = performance.now() + 2000; }

function startLevel(idx, skipIntro) {
  const bg = SCENE_IMAGES[idx];
  if (!bg || !bg.complete || !bg.naturalWidth) { toast("Still hoisting the sails... one moment!"); return; }
  levelIdx = idx;
  found = []; lives = 3; hintsUsed = 0; hintIdx = null;
  bubbleFull = ""; bubbleText = ""; bubbleChars = 0; toastUntil = 0;
  totalTime = LEVELS[idx].time; timeLeft = totalTime; bonusTime = 0;
  renderScene(idx);
  lastActivity = performance.now(); lastIdleAt = performance.now();
  fxParts = [];
  if (!tutorialDone && idx === 0) {
    state = ST.TUT; playing = false;
    return;
  }
  state = ST.PLAY; playing = true;
  Poki.gameplayStart();
  Sfx.setAmbient(LEVELS[idx].scene.amb);
  if (!skipIntro) say(LEVELS[idx].intro, "think", 6000);
}
function beginPlay() {
  tutorialDone = true;
  try { localStorage.setItem("pirate_eye_tut", "1"); } catch (e) {}
  state = ST.PLAY; playing = true;
  Poki.gameplayStart();
  Sfx.setAmbient(LEVELS[0].scene.amb);
  say(LEVELS[0].intro, "think", 6000);
}
function pauseGame() {
  if (state !== ST.PLAY) return;
  state = ST.PAUSE; playing = false;
  Poki.gameplayStop();
  Sfx.stopVoice(); Sfx.stopAmbient();
  Sfx.click();
}
function resumeGame() {
  state = ST.PLAY; playing = true;
  lastActivity = performance.now();
  Poki.gameplayStart();
  Sfx.setAmbient(LEVELS[levelIdx].scene.amb);
  Sfx.click();
}
function calcStars() {
  let s = 1;
  if (lives >= 2) s++;
  if (timeLeft >= totalTime * 0.3 && hintsUsed === 0) s++;
  return s;
}
function win() {
  playing = false; state = ST.WIN;
  bubbleFull = ""; bubbleText = ""; toastUntil = 0;
  winStars = calcStars();
  save.stars[levelIdx] = Math.max(save.stars[levelIdx], winStars);
  save.unlocked = Math.max(save.unlocked, Math.min(levelIdx + 1, LEVELS.length - 1));
  persist();
  Poki.gameplayStop();
  Sfx.stopVoice(); Sfx.stopAmbient();
  Sfx.win();
  say(LINES.win[Math.floor(Math.random() * LINES.win.length)], "happy", 6000);
  for (let i = 0; i < 40; i++) spawnBurst(Math.random() * W, Math.random() * H * 0.6, 1);
}
function lose(reason) {
  playing = false; state = ST.LOSE;
  bubbleFull = ""; bubbleText = ""; toastUntil = 0;
  Poki.gameplayStop();
  Sfx.stopVoice(); Sfx.stopAmbient();
  Sfx.lose();
  const arr = reason === "time" ? LINES.loseTime : LINES.loseLives;
  say(arr[Math.floor(Math.random() * arr.length)], "sad", 6000);
}
function nextLevel() {
  const nxt = levelIdx + 1;
  if (nxt >= LEVELS.length) { state = ST.LEVELS; Sfx.stopVoice(); Sfx.stopAmbient(); Sfx.click(); return; }
  adCooldown++;
  if (adCooldown >= 3) {
    adCooldown = 0;
    Poki.commercialBreak().then(() => startLevel(nxt));
  } else startLevel(nxt);
}
function useHint() {
  if (state !== ST.PLAY) return;
  const remaining = LEVELS[levelIdx].spots.map((s, i) => i).filter(i => !found.includes(i));
  if (!remaining.length) return;
  if (hintsUsed >= 1) {
    // extra hint via rewarded ad
    Poki.rewardedBreak().then(ok => {
      if (ok) { doHint(remaining); }
      else toast("No ad available — keep searching!");
    });
    return;
  }
  doHint(remaining);
}
function doHint(remaining) {
  hintsUsed++;
  hintIdx = remaining[Math.floor(Math.random() * remaining.length)];
  hintUntil = performance.now() + 3000;
  Sfx.hint();
  say(LINES.hint, "think", 3000);
  markActivity();
}
function markActivity() { lastActivity = performance.now(); }

// ---------- input ----------
function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  const cx = (e.clientX - r.left) / r.width * W;
  const cy = (e.clientY - r.top) / r.height * H;
  return [cx, cy];
}
cv.addEventListener("pointerdown", function (e) {
  Sfx.init(); Sfx.resume();
  const [x, y] = canvasPos(e);
  // buttons first
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      onButton(b.id);
      return;
    }
  }
  if (state === ST.PLAY) clickScene(x, y);
});
function onButton(id) {
  Sfx.click();
  switch (id) {
    case "play": startLevel(Math.min(save.unlocked, LEVELS.length - 1)); break;
    case "levels": state = ST.LEVELS; Sfx.stopVoice(); Sfx.stopAmbient(); break;
    case "menu": state = ST.MENU; playing = false; Sfx.stopVoice(); Sfx.stopAmbient(); break;
    case "pause": pauseGame(); break;
    case "resume": resumeGame(); break;
    case "retry": startLevel(levelIdx, true); break;
    case "next": nextLevel(); break;
    case "hint": useHint(); break;
    case "mute": muted = !muted; Sfx.setMuted(muted); if (muted) Sfx.stopVoice(); break;
    case "tutgo": beginPlay(); break;
    case "rewardTime":
      Poki.rewardedBreak().then(ok => {
        if (ok) {
          timeLeft = 30; bonusTime = 30; lives = Math.max(lives, 1);
          state = ST.PLAY; playing = true;
          Poki.gameplayStart();
          say("Bonus time! Make it count, matey!", "happy", 3500);
        } else {
          toast("No ad available right now.");
        }
      });
      break;
    default:
      if (id.startsWith("lv")) {
        const n = parseInt(id.slice(2), 10);
        if (n <= save.unlocked) startLevel(n);
        else { Sfx.miss(); toast("Locked! Finish earlier levels first, arrr!"); }
      }
  }
}
function clickScene(x, y) {
  const spots = LEVELS[levelIdx].spots;
  let hit = -1, best = 1e9;
  spots.forEach((sp, i) => {
    if (found.includes(i)) return;
    const d = Math.hypot(x - sp.px, y - sp.py);
    if (d < sp.pr * 1.25 && d < best) { hit = i; best = d; }
  });
  if (hit >= 0) {
    found.push(hit);
    markActivity();
    spawnBurst(spots[hit].px, spots[hit].py, 14);
    Sfx.hit();
    say(LINES.good[Math.floor(Math.random() * LINES.good.length)], "happy", 2400);
    toast("⭐ " + spots[hit].name + " — that ain't from 1715!");
    if (found.length === spots.length) win();
  } else {
    // ignore clicks on already-found
    for (const i of found) {
      const sp = spots[i];
      if (Math.hypot(x - sp.px, y - sp.py) < sp.pr * 1.25) return;
    }
    lives--;
    markActivity();
    shakeUntil = performance.now() + 320;
    Sfx.miss();
    say(LINES.bad[Math.floor(Math.random() * LINES.bad.length)], "shock", 2600);
    if (lives <= 0) lose("lives");
  }
}
window.addEventListener("keydown", function (e) {
  if ((e.key === "p" || e.key === "P" || e.key === " " || e.key === "Escape")) {
    if (state === ST.PLAY) pauseGame();
    else if (state === ST.PAUSE) resumeGame();
  }
});

// ---------- particles ----------
function spawnBurst(x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = 60 + Math.random() * 160;
    fxParts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.9 + Math.random() * 0.5, t: 0, r: 2 + Math.random() * 3.5, c: ["#ffd93d", "#fff3b0", "#ff9f43", "#ffffff"][Math.floor(Math.random() * 4)] });
  }
}
function updateParts(dt) {
  for (let i = fxParts.length - 1; i >= 0; i--) {
    const p = fxParts[i];
    p.t += dt;
    if (p.t > p.life) { fxParts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt;
  }
}
function drawParts() {
  for (const p of fxParts) {
    g.globalAlpha = 1 - p.t / p.life;
    // star shape
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? p.r * 0.45 : p.r;
      pts.push([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r]);
    }
    poly(g, pts, p.c);
  }
  g.globalAlpha = 1;
}
function drawAmbient(t) {
  g.fillStyle = "rgba(255,243,176,0.35)";
  for (const p of ambientParts) {
    const yy = (p.y - t * 0.001 * p.v) % H;
    const y = yy < 0 ? yy + H : yy;
    const x = p.x + Math.sin(t * 0.001 + p.ph) * 14;
    g.globalAlpha = 0.14 + 0.14 * Math.sin(t * 0.002 + p.ph);
    circ(g, x, y, p.r, "#fff3b0");
  }
  g.globalAlpha = 1;
}

// ---------- drawing: UI pieces ----------
const FONT = "'Trebuchet MS', Verdana, sans-serif";
function panel(x, y, w, h, fill, stroke, r) {
  g.save();
  g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 14; g.shadowOffsetY = 4;
  rect(g, x, y, w, h, fill || "rgba(20,32,48,0.92)", stroke || "#c9a227", 3, r == null ? 14 : r);
  g.restore();
}
function drawButton(b) {
  const disabled = b.disabled;
  const fill = disabled ? "rgba(60,70,85,0.8)" : (b.fill || "#c9a227");
  const stroke = disabled ? "#4a5568" : (b.stroke || "#8a6a1a");
  rect(g, b.x, b.y, b.w, b.h, fill, stroke, 3, 12);
  // top highlight
  g.globalAlpha = 0.25;
  rect(g, b.x + 3, b.y + 3, b.w - 6, b.h * 0.4, "#ffffff", null, 0, 9);
  g.globalAlpha = 1;
  txt(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.size || 22, disabled ? "#8a97a8" : (b.color || "#2a1c08"));
}
function drawHUD() {
  const L = LEVELS[levelIdx];
  // top bar
  panel(12, 10, 1256, 56, "rgba(12,26,40,0.85)", "#c9a227", 12);
  txt(g, "🏴‍☠️ " + L.title, 30, 38, 24, "#ffd93d", "left");
  txt(g, "🔍 " + found.length + " / " + L.spots.length, 480, 38, 24, "#ffffff", "left");
  txt(g, "❤️".repeat(lives) + "🖤".repeat(3 - lives), 640, 38, 22, "#ffffff", "left");
  const tcol = timeLeft <= 10 ? "#ff6b6b" : "#ffffff";
  txt(g, "⏱ " + Math.ceil(timeLeft), 830, 38, 26, tcol, "left");
  // buttons
  btn("hint", 960, 18, 100, 40, "🔭 Hint", { size: 18, fill: "#3fa7c9", stroke: "#1b6ca8", color: "#ffffff" });
  btn("pause", 1072, 18, 84, 40, "⏸", { size: 20, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  btn("mute", 1168, 18, 84, 40, muted ? "🔇" : "🔊", { size: 20, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
}
function drawMarks(t) {
  const spots = LEVELS[levelIdx].spots;
  for (const i of found) {
    const sp = spots[i];
    const pulse = 1 + 0.04 * Math.sin(t * 0.004);
    g.strokeStyle = "#ffd93d"; g.lineWidth = 4;
    g.beginPath(); g.arc(sp.px, sp.py, sp.pr * pulse, 0, TAU); g.stroke();
    g.globalAlpha = 0.25;
    circ(g, sp.px, sp.py, sp.pr * pulse, "#ffd93d");
    g.globalAlpha = 1;
    txt(g, "✓", sp.px, sp.py - sp.pr - 12, 22, "#ffd93d");
  }
  if (hintIdx !== null) {
    if (t < hintUntil) {
      const sp = spots[hintIdx];
      const p = 1.3 + 0.25 * Math.sin(t / 120);
      g.strokeStyle = "rgba(120,220,255,0.95)"; g.lineWidth = 4;
      g.beginPath(); g.arc(sp.px, sp.py, sp.pr * p, 0, TAU); g.stroke();
    } else hintIdx = null;
  }
}
// ---------- captain mascot (painted portrait, same style as scenes) ----------
// During play the captain's portrait medallion sits bottom-left; bubble above it.
const PLAY_CAPTAIN = { x: 85, y: H - 95, s: 105 };
function drawCaptain(x, y, s, face, t) {
  const im = CHAR_IMGS.portrait;
  g.save();
  g.translate(x, y + Math.sin(t * 0.0025) * 2.5);
  // mood glow behind the medallion
  const glow = face === "happy" ? "rgba(255,217,61,0.45)" : face === "sad" ? "rgba(90,120,200,0.45)" : face === "shock" ? "rgba(255,120,90,0.5)" : "rgba(201,162,39,0.30)";
  g.fillStyle = glow;
  g.beginPath(); g.arc(0, 0, s * 0.62, 0, TAU); g.fill();
  if (im && im.complete && im.naturalWidth) {
    g.save();
    g.beginPath(); g.arc(0, 0, s * 0.55, 0, TAU); g.clip();
    const k = (s * 1.16) / im.naturalHeight;
    const dw = im.naturalWidth * k, dh = im.naturalHeight * k;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.drawImage(im, -dw / 2, -dh / 2 - s * 0.04, dw, dh);
    g.restore();
  }
  // brass ring
  g.strokeStyle = "#c9a227"; g.lineWidth = 4;
  g.beginPath(); g.arc(0, 0, s * 0.55, 0, TAU); g.stroke();
  g.strokeStyle = "rgba(60,40,10,0.6)"; g.lineWidth = 1.5;
  g.beginPath(); g.arc(0, 0, s * 0.55 + 3, 0, TAU); g.stroke();
  // talking indicator: three bouncing dots while the bubble types
  if (bubbleFull && bubbleChars < bubbleFull.length) {
    for (let i = 0; i < 3; i++) {
      const b = Math.abs(Math.sin(t * 0.012 + i * 0.9)) * 5;
      g.fillStyle = "#ffd93d";
      g.beginPath(); g.arc(s * 0.42 + i * 9, -s * 0.5 - b, 3, 0, TAU); g.fill();
    }
  }
  g.restore();
}
function wrapText(text, maxW, size) {
  g.font = "bold " + size + "px " + FONT;
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawBubble(t) {
  if (!bubbleFull || t > bubbleHideAt) return;
  // typewriter
  bubbleChars = Math.min(bubbleFull.length, bubbleChars + 1.2);
  bubbleText = bubbleFull.slice(0, Math.floor(bubbleChars));
  const size = 18;
  const bw = 340;
  const lines = wrapText(bubbleFull, bw - 32, size);
  const bh = lines.length * (size + 6) + 22;
  // bottom-left above the parrot; clicks pass through (only buttons block)
  // keep the lowest 110px of the playfield clear so items there stay visible
  const bx = 150, by = H - 118 - bh;
  g.globalAlpha = 0.92;
  panel(bx, by, bw, bh, "rgba(245,240,230,0.96)", "#8a6a1a", 12);
  // tail toward parrot
  poly(g, [[bx + 8, by + bh - 6], [bx - 18, by + bh + 16], [bx + 34, by + bh - 2]], "rgba(245,240,230,0.96)", "#8a6a1a", 2);
  g.globalAlpha = 1;
  // draw only revealed text line by line
  let shown = bubbleText;
  for (let i = 0; i < lines.length; i++) {
    const take = Math.min(lines[i].length, shown.length);
    txt(g, lines[i].slice(0, take), bx + 16, by + 18 + i * (size + 6), size, "#2a1c08", "left");
    shown = shown.slice(lines[i].length + 1);
    if (shown.length <= 0 && take < lines[i].length) break;
  }
}

// ---------- screens ----------
function drawMenuBg(t) {
  const im = SCENE_IMAGES.menu;
  if (im && im.complete && im.naturalWidth) {
    g.drawImage(im, 0, 0, W, H);
    // gentle dark vignette for UI readability
    const vg = g.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, "rgba(6,20,34,0.25)");
    vg.addColorStop(0.5, "rgba(6,20,34,0.05)");
    vg.addColorStop(1, "rgba(6,20,34,0.35)");
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
  } else {
    skySunset(g, 330);
    sea(g, 330, 390, "#1b4a66", "#c96a5a");
  }
}
function drawMenu(t) {
  drawMenuBg(t);
  // title plaque
  panel(290, 90, 700, 170, "rgba(12,26,40,0.88)", "#c9a227", 18);
  txt(g, "PIRATE'S", 640, 140, 52, "#ffd93d");
  txt(g, "SHARP EYE", 640, 200, 64, "#ffffff");
  txt(g, "Spot the future junk in the Golden Age of Piracy!", 640, 290, 22, "#ffe9c4");
  btn("play", 480, 340, 320, 70, "▶  SET SAIL", { size: 30 });
  btn("levels", 480, 430, 320, 56, "🗺  Choose Level", { size: 22, fill: "#3fa7c9", stroke: "#1b6ca8", color: "#ffffff" });
  btn("mute", 1180, 20, 80, 44, muted ? "🔇" : "🔊", { size: 20, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  drawCaptain(180, 480, 130, "happy", t);
  // total stars
  const tot = save.stars.reduce((a, b) => a + b, 0);
  txt(g, "⭐ " + tot + " / " + (LEVELS.length * 3), 640, 520, 22, "#ffd93d");
  const junk = LEVELS.reduce((a, L) => a + L.spots.length, 0);
  txt(g, "20 scenes • " + junk + " anachronisms • one sharp captain", 640, 560, 17, "rgba(255,233,196,0.8)");
  if (assetsDone < assetsTotal) {
    const p = assetsDone / assetsTotal;
    rect(g, 440, 592, 400, 10, "rgba(10,25,40,0.7)", "#c9a227", 1, 5);
    rect(g, 442, 594, 396 * p, 6, "#ffd93d", null, 0, 3);
    txt(g, "Loading the fleet... " + Math.round(p * 100) + "%", 640, 622, 14, "rgba(255,233,196,0.75)");
  }
}
function drawLevels(t) {
  drawMenuBg(t);
  g.fillStyle = "rgba(6,20,34,0.72)"; g.fillRect(0, 0, W, H);
  txt(g, "CHOOSE YER VOYAGE", 640, 60, 40, "#ffd93d");
  btn("menu", 30, 30, 120, 46, "← Back", { size: 19, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  const cols = 5, cw = 220, ch = 128, gap = 18;
  const x0 = (W - cols * cw - (cols - 1) * gap) / 2, y0 = 110;
  for (let i = 0; i < LEVELS.length; i++) {
    const cx = x0 + (i % cols) * (cw + gap);
    const cy = y0 + Math.floor(i / cols) * (ch + gap);
    const bgIm = SCENE_IMAGES[i];
    const locked = i > save.unlocked || !bgIm || !bgIm.complete || !bgIm.naturalWidth;
    const fill = locked ? "rgba(40,50,65,0.9)" : "rgba(20,40,60,0.95)";
    rect(g, cx, cy, cw, ch, fill, locked ? "#4a5568" : "#c9a227", 3, 12);
    txt(g, String(i + 1), cx + 26, cy + 28, 26, locked ? "#6a7688" : "#ffd93d", "center");
    // mini scene thumbnail
    if (!locked) {
      g.save();
      g.beginPath(); g.roundRect(cx + 50, cy + 10, cw - 62, 62, 6); g.clip();
      const sc = renderScene(i);
      g.drawImage(sc, 0, 0, W, H, cx + 50, cy + 10, cw - 62, 62);
      g.restore();
    } else {
      txt(g, "🔒", cx + cw / 2 + 20, cy + 42, 34, "#6a7688");
    }
    const name = LEVELS[i].title;
    txt(g, name, cx + cw / 2, cy + 88, 16, locked ? "#6a7688" : "#ffffff");
    const st = save.stars[i];
    txt(g, locked ? "—" : "★".repeat(st) + "☆".repeat(3 - st), cx + cw / 2, cy + 110, 18, locked ? "#4a5568" : "#ffd93d");
    btn("lv" + i, cx, cy, cw, ch, "", { fill: "rgba(0,0,0,0)", stroke: "rgba(0,0,0,0)" });
    // invisible button: draw nothing
    buttons[buttons.length - 1].invisible = true;
  }
}
function drawTutorial(t) {
  renderScene(0);
  g.drawImage(sceneCache, 0, 0);
  g.fillStyle = "rgba(6,20,34,0.78)"; g.fillRect(0, 0, W, H);
  panel(240, 100, 800, 480, "rgba(12,26,40,0.95)", "#c9a227", 18);
  txt(g, "HOW TO PLAY", 640, 150, 38, "#ffd93d");
  drawCaptain(330, 300, 110, "think", t);
  const lines = wrapText(LINES.tutorial, 560, 21);
  lines.forEach((ln, i) => txt(g, ln, 440, 230 + i * 30, 21, "#ffffff", "left"));
  // examples
  txt(g, "✅ THESE DON'T BELONG:", 440, 360, 19, "#6bcb77", "left");
  drawItemImage(g, "smartphone", 480, 420, 56);
  drawItemImage(g, "soda", 560, 420, 52);
  drawItemImage(g, "drone", 660, 420, 60);
  txt(g, "❌ THESE ARE PROPER PIRATE GEAR:", 440, 480, 19, "#ff6b6b", "left");
  barrel(g, 480, 530, 60);
  chest(g, 590, 535, 60, false);
  cannon(g, 720, 530, 70);
  btn("tutgo", 480, 600, 320, 60, "⚓  Aye, let's go!", { size: 26 });
}
function drawPause(t) {
  g.drawImage(sceneCache, 0, 0);
  drawMarks(t);
  g.fillStyle = "rgba(6,20,34,0.7)"; g.fillRect(0, 0, W, H);
  panel(400, 200, 480, 320, "rgba(12,26,40,0.95)", "#c9a227", 18);
  txt(g, "PAUSED", 640, 255, 40, "#ffd93d");
  txt(g, "The sea waits for ye, matey.", 640, 300, 19, "#ffe9c4");
  btn("resume", 480, 340, 320, 60, "▶  Resume", { size: 24 });
  btn("retry", 480, 415, 150, 50, "↻ Retry", { size: 19, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  btn("menu", 650, 415, 150, 50, "🗺 Map", { size: 19, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
}
function drawWin(t) {
  g.drawImage(sceneCache, 0, 0);
  drawMarks(t);
  g.fillStyle = "rgba(6,20,34,0.66)"; g.fillRect(0, 0, W, H);
  panel(360, 130, 560, 460, "rgba(12,26,40,0.95)", "#c9a227", 18);
  txt(g, "YO HO HO!", 640, 185, 44, "#ffd93d");
  txt(g, LEVELS[levelIdx].title + " — cleared!", 640, 230, 21, "#ffffff");
  // stars animated
  for (let i = 0; i < 3; i++) {
    const on = i < winStars;
    const pop = on ? 1 + 0.08 * Math.sin(t * 0.005 + i) : 1;
    txt(g, on ? "★" : "☆", 540 + i * 100, 300, 64 * pop, on ? "#ffd93d" : "#4a5568");
  }
  const stats = "❤️ " + lives + " left   ⏱ " + Math.ceil(timeLeft) + "s left   🔭 " + hintsUsed + " hints";
  txt(g, stats, 640, 365, 19, "#ffe9c4");
  if (levelIdx + 1 < LEVELS.length) {
    btn("next", 460, 410, 360, 62, "⛵  Next Voyage", { size: 26 });
  } else {
    txt(g, "🏆 Ye cleared ALL 20 voyages! Legend of the seven seas!", 640, 420, 20, "#ffd93d");
    btn("next", 460, 460, 360, 56, "🗺  Back to Map", { size: 22 });
  }
  btn("retry", 460, 500, 170, 48, "↻ Replay", { size: 18, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  btn("menu", 650, 500, 170, 48, "🗺 Map", { size: 18, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  drawCaptain(180, 480, 120, "happy", t);
}
function drawLose(t) {
  g.drawImage(sceneCache, 0, 0);
  drawMarks(t);
  g.fillStyle = "rgba(6,20,34,0.7)"; g.fillRect(0, 0, W, H);
  panel(380, 150, 520, 430, "rgba(12,26,40,0.95)", "#c9a227", 18);
  txt(g, "BLAST!", 640, 205, 44, "#ff6b6b");
  txt(g, lives <= 0 ? "Too many wrong clicks, ye scallywag!" : "The tide ran out on ye!", 640, 250, 20, "#ffffff");
  txt(g, "Found " + found.length + " of " + LEVELS[levelIdx].spots.length + " oddities.", 640, 285, 19, "#ffe9c4");
  btn("rewardTime", 440, 330, 400, 60, "📺 Watch ad: +30 seconds", { size: 21, fill: "#3fa7c9", stroke: "#1b6ca8", color: "#ffffff" });
  btn("retry", 440, 410, 400, 60, "↻  Try Again", { size: 24 });
  btn("menu", 440, 490, 400, 48, "🗺  Back to Map", { size: 19, fill: "#57606f", stroke: "#2f3542", color: "#ffffff" });
  drawCaptain(180, 480, 120, "sad", t);
}

// ---------- main loop ----------
let lastT = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000);
  lastT = t;
  buttons = [];
  g.clearRect(0, 0, W, H);

  if (booting) {
    vgrad(g, 0, 0, W, H, [[0, "#0e3a5c"], [1, "#06283d"]]);
    txt(g, "🏴‍☠️", 640, 280, 80, "#ffffff");
    txt(g, "PIRATE'S SHARP EYE", 640, 380, 40, "#ffd93d");
    const dots = ".".repeat(1 + Math.floor(t / 400) % 3);
    txt(g, "Hoisting the sails" + dots, 640, 440, 22, "#ffe9c4");
    requestAnimationFrame(frame);
    return;
  }

  if (state === ST.MENU) {
    drawMenu(t);
  } else if (state === ST.LEVELS) {
    drawLevels(t);
  } else if (state === ST.TUT) {
    drawTutorial(t);
  } else {
    // PLAY / PAUSE / WIN / LOSE share scene
    let sx = 0, sy = 0;
    if (t < shakeUntil) {
      const k = (shakeUntil - t) / 320;
      sx = 14 * (Math.random() - 0.5) * k;
      sy = 10 * (Math.random() - 0.5) * k;
    }
    g.save();
    g.translate(sx, sy);
    g.drawImage(sceneCache, 0, 0);
    if (state === ST.PLAY) {
      drawSceneFx(g, LEVELS[levelIdx].scene.fx, t);
      drawChars(g, LEVELS[levelIdx].scene.chars, t);
      drawAmbient(t);
      drawMarks(t);
    }
    g.restore();

    if (state === ST.PLAY) {
      // timer
      timeLeft -= dt;
      if (timeLeft <= 10 && Math.ceil(timeLeft) !== Math.ceil(timeLeft + dt)) {
        Sfx.tick();
        if (Math.ceil(timeLeft) === 10) say(LINES.tick, "shock", 2600);
      }
      if (timeLeft <= 0) { timeLeft = 0; lose("time"); }
      // idle chatter
      if (t - lastActivity > 12000 && t - lastIdleAt > 14000) {
        lastIdleAt = t;
        say(LINES.idle[Math.floor(Math.random() * LINES.idle.length)], "think", 4500);
      }
      drawHUD();
      drawCaptain(PLAY_CAPTAIN.x, PLAY_CAPTAIN.y, PLAY_CAPTAIN.s, parrotFace, t);
      drawBubble(t);
      // toast
      if (t < toastUntil) {
        const a = Math.min(1, (toastUntil - t) / 400);
        g.globalAlpha = a;
        panel(340, 76, 600, 40, "rgba(12,26,40,0.88)", "#ffd93d", 10);
        txt(g, toastMsg, 640, 96, 19, "#ffd93d");
        g.globalAlpha = 1;
      }
    } else if (state === ST.PAUSE) {
      drawPause(t);
    } else if (state === ST.WIN) {
      drawWin(t);
      drawBubble(t);
    } else if (state === ST.LOSE) {
      drawLose(t);
      drawBubble(t);
    }
  }

  updateParts(dt);
  drawParts();

  // draw visible buttons
  for (const b of buttons) if (!b.invisible) drawButton(b);

  // face reset
  if (t > faceResetAt && parrotFace !== "normal") parrotFace = "normal";

  requestAnimationFrame(frame);
}

// ---------- boot ----------
// bake painterly item sprites, load painted scenes; loading screen until ready
buildItemSprites();
// fast boot: only the menu art gates the title screen; everything else streams
loadMenu().then(() => {
  booting = false;
  invalidateScene();
  const rest = Promise.all([loadScenes(), loadItemImages(), loadChars()]);
  // Poki SDK: async injection on any hosted https build (Poki playtest previews
  // run on poki.dev-family domains, not poki.com). Never blocks boot: 4s cap,
  // and local http testing skips it entirely.
  const hosted = location.protocol === "https:" && !/^(localhost|127\.)/.test(location.hostname);
  const pokiReady = hosted
    ? new Promise(res => {
        const s = document.createElement("script");
        s.src = "https://game-cdn.poki.com/scripts/v2/poki-sdk.js";
        s.onload = res; s.onerror = res;
        document.head.appendChild(s);
        setTimeout(res, 4000);
      }).then(() => Poki.init())
    : Promise.resolve();
  return Promise.all([rest, pokiReady]);
}).then(() => {
  Poki.loadingFinished();
});
// first interaction unlocks audio
window.addEventListener("pointerdown", function once() {
  Sfx.init(); Sfx.resume(); Sfx.unlockVoice();
  window.removeEventListener("pointerdown", once);
});
requestAnimationFrame(frame);

// expose for headless testing
window.__GAME = {
  get state() { return state; },
  get levelIdx() { return levelIdx; },
  get found() { return found.slice(); },
  get lives() { return lives; },
  get timeLeft() { return timeLeft; },
  ST, LEVELS,
  startLevel, beginPlay, clickScene, onButton,
  setTutorialDone() { tutorialDone = true; },
  forceWin() { if (state === ST.PLAY) { found = LEVELS[levelIdx].spots.map((_, i) => i); win(); } },
};
})();