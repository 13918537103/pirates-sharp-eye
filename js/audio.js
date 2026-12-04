// audio.js — WebAudio synthesized SFX + ambient sea loop. No external files.
"use strict";
const Sfx = {
  ctx: null, master: null, muted: false, ambGain: null, ambNodes: [],
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  },
  resume() { if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  },
  tone(freq, dur, type, vol, when, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const o = this.ctx.createOscillator(), gn = this.ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gn.gain.setValueAtTime(0.0001, t0);
    gn.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gn); gn.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  noise(dur, vol, freq, when) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq || 800;
    const gn = this.ctx.createGain(); gn.gain.value = vol || 0.2;
    src.connect(f); f.connect(gn); gn.connect(this.master);
    src.start(t0);
  },
  hit() { // found item — coin + chime
    this.tone(880, 0.12, "square", 0.16);
    this.tone(1320, 0.18, "square", 0.14, 0.07);
    this.tone(1760, 0.25, "sine", 0.2, 0.13);
  },
  miss() { this.tone(220, 0.25, "sawtooth", 0.2, 0, 110); this.noise(0.15, 0.12, 400); },
  tick() { this.tone(1200, 0.05, "square", 0.12); },
  click() { this.tone(600, 0.06, "triangle", 0.18); },
  win() {
    const seq = [523, 659, 784, 1047, 784, 1047, 1319];
    seq.forEach((f, i) => this.tone(f, 0.22, "triangle", 0.22, i * 0.13));
    this.noise(0.6, 0.06, 3000, 0.9);
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.2, i * 0.18));
  },
  // ---- captain voice: real speech when available, pirate mumble otherwise ----
  voiceOK: null, voicePick: null,
  pickVoice() {
    if (this.voiceOK !== null) return;
    const ss = window.speechSynthesis;
    this.voiceOK = !!ss;
    if (!ss) return;
    const vs = ss.getVoices().filter(v => /^en/i.test(v.lang));
    const pref = ["Daniel", "Google UK English Male", "Microsoft George", "Microsoft David", "Alex", "Fred"];
    for (const p of pref) {
      const v = vs.find(v => v.name.indexOf(p) >= 0);
      if (v) { this.voicePick = v; break; }
    }
    if (!this.voicePick && vs.length) this.voicePick = vs[0];
    if (!this.voicePick) ss.onvoiceschanged = () => { this.voiceOK = null; this.pickVoice(); };
  },
  voiceUnlocked: false, _speakTimer: 0, _watchdog: 0,
  unlockVoice() {
    // speechSynthesis needs a user gesture in Chrome; prime it on first tap
    const ss = window.speechSynthesis;
    if (!ss || this.voiceUnlocked) return;
    this.voiceUnlocked = true;
    try {
      const u = new SpeechSynthesisUtterance("Arrr.");
      u.volume = 0; u.rate = 2;
      ss.speak(u);
    } catch (e) {}
    this.pickVoice();
  },
  speak(text) {
    if (this.muted) return;
    this.pickVoice();
    const ss = window.speechSynthesis;
    if (this.voiceOK && ss && this.voiceUnlocked) {
      try {
        ss.cancel();
        clearTimeout(this._speakTimer); clearTimeout(this._watchdog);
        // Chrome drops utterances queued in the same tick as cancel()
        this._speakTimer = setTimeout(() => {
          if (this.muted) return;
          const u = new SpeechSynthesisUtterance(text);
          if (this.voicePick) u.voice = this.voicePick;
          u.lang = (this.voicePick && this.voicePick.lang) || "en-US";
          u.pitch = 0.65; u.rate = 1.02; u.volume = 0.95;
          let started = false;
          u.onstart = () => { started = true; };
          u.onerror = () => { if (!started) this.mumble(text); };
          ss.speak(u);
          this._watchdog = setTimeout(() => { if (!started && !this.muted) this.mumble(text); }, 1200);
        }, 90);
        return;
      } catch (e) { /* fall through to mumble */ }
    }
    this.mumble(text);
  },
  stopVoice() {
    clearTimeout(this._speakTimer); clearTimeout(this._watchdog);
    if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  },
  mumble(text) { // synthesized gravelly syllables, one per word
    if (!this.ctx || this.muted) return;
    const n = Math.max(2, Math.min(9, text.split(/\s+/).length));
    for (let i = 0; i < n; i++) {
      const f = 95 + Math.random() * 55;
      this.tone(f, 0.09 + Math.random() * 0.06, "sawtooth", 0.07, i * 0.11, f * 0.7);
    }
  },
  hint() { this.tone(700, 0.15, "sine", 0.18, 0, 1400); this.tone(1400, 0.2, "sine", 0.15, 0.12); },
  star(i) { this.tone(900 + i * 250, 0.25, "triangle", 0.22); },
  // ---- scene ambience: sea base + per-scene layers, all synthesized ----
  setAmbient(kind) {
    if (!this.ctx) return;
    if (this.ambKind === kind && this.ambNodes.length) return;
    this.stopAmbient();
    this.ambKind = kind;
    const sea = kind === "inside" ? 0.045 : kind === "under" ? 0.07 : 0.10;
    this._sea(sea);
    if (kind === "rain") { this._hiss(2400, 0.045); this._sched("thunder", 5200); }
    else if (kind === "bubbles") this._sched("bloop", 850);
    else if (kind === "embers") { this._rumble(); this._sched("crackle", 320); }
    else if (kind === "mist") { this._hiss(600, 0.035); this._sched("creak", 8000); }
    else if (kind === "motes") this._sched("crackle", 520);
    else if (kind === "shimmer") this._sched("gull", 11000);
  },
  stopAmbient() {
    for (const n of this.ambNodes) { try { n.stop(); } catch (e) {} }
    this.ambNodes = [];
    for (const t of this.ambTimers) clearTimeout(t);
    this.ambTimers = [];
    this.ambKind = null;
  },
  ambKind: null, ambTimers: [],
  _buf(brown) {
    const len = this.ctx.sampleRate * 4;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w * 0.6;
    }
    return buf;
  },
  _loop(buf, ftype, freq, vol, lfoHz, lfoAmt) {
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq;
    const gn = this.ctx.createGain(); gn.gain.value = vol;
    src.connect(f); f.connect(gn); gn.connect(this.master);
    src.start();
    this.ambNodes.push(src);
    if (lfoHz) {
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = lfoHz;
      const lg = this.ctx.createGain(); lg.gain.value = lfoAmt;
      lfo.connect(lg); lg.connect(gn.gain);
      lfo.start(); this.ambNodes.push(lfo);
    }
    return gn;
  },
  _sea(vol) { this._loop(this._buf(true), "lowpass", 420, vol, 0.12, vol * 0.5); },
  _hiss(freq, vol) { this._loop(this._buf(false), "bandpass", freq, vol, 0.3, vol * 0.3); },
  _rumble() { this._loop(this._buf(true), "lowpass", 110, 0.07, 0.07, 0.03); },
  _sched(what, every) {
    const fire = () => {
      if (this.ambKind && !this.muted) {
        if (what === "thunder") { this.noise(1.5, 0.22, 160); this.tone(52, 1.3, "sine", 0.16, 0, 30); }
        else if (what === "bloop") this.tone(280 + Math.random() * 320, 0.13, "sine", 0.05, 0, 700);
        else if (what === "crackle") this.noise(0.03 + Math.random() * 0.04, 0.05, 2400 + Math.random() * 1600);
        else if (what === "creak") this.tone(150 + Math.random() * 70, 0.6, "sawtooth", 0.04, 0, 85);
        else if (what === "gull") { this.tone(1250, 0.16, "sawtooth", 0.035, 0, 880); this.tone(1400, 0.14, "sawtooth", 0.03, 0.22, 950); }
      }
      this.ambTimers.push(setTimeout(fire, every * (0.6 + Math.random() * 0.9)));
    };
    this.ambTimers.push(setTimeout(fire, every * (0.4 + Math.random() * 0.6)));
  },
};