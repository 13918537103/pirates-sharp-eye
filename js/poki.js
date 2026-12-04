// poki.js — Poki SDK bridge (safe no-op when SDK absent, e.g. local testing)
"use strict";
const Poki = {
  get sdk() { return (typeof window !== "undefined" && window.PokiSDK) ? window.PokiSDK : null; },
  init() {
    const s = this.sdk;
    if (!s) return Promise.resolve();
    return s.init().catch(() => {});
  },
  loadingFinished() { try { const s = this.sdk; if (s && s.gameLoadingFinished) s.gameLoadingFinished(); } catch (e) {} },
  gameplayStart() { try { const s = this.sdk; if (s && s.gameplayStart) s.gameplayStart(); } catch (e) {} },
  gameplayStop() { try { const s = this.sdk; if (s && s.gameplayStop) s.gameplayStop(); } catch (e) {} },
  commercialBreak() {
    const s = this.sdk;
    if (!s || !s.commercialBreak) return Promise.resolve();
    return s.commercialBreak().then(() => {}).catch(() => {});
  },
  rewardedBreak() {
    const s = this.sdk;
    if (!s || !s.rewardedBreak) return Promise.resolve(true);
    return s.rewardedBreak().then(ok => !!ok).catch(() => false);
  },
};