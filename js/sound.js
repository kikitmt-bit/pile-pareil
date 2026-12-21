// Petits sons fabriqués dans le navigateur (aucun fichier).
let ctx = null, out = null, muted = false;
try { muted = localStorage.getItem("pp_muted") === "1"; } catch {}
export const isMuted = () => muted;
export function setMuted(m) { muted = m; try { localStorage.setItem("pp_muted", m ? "1" : "0"); } catch {} if (out) out.gain.value = m ? 0 : 0.4; }
export function unlock() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); out = ctx.createGain(); out.gain.value = muted ? 0 : 0.4; out.connect(ctx.destination); }
  if (ctx.state === "suspended") ctx.resume();
}
function tone(type, f, f2, at, d, peak = 0.3) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05);
}
const S = {
  tap: () => tone("triangle", 700, 900, 0, 0.06, 0.15),
  send: () => { tone("sine", 500, 900, 0, 0.12, 0.25); tone("sine", 900, 1200, 0.1, 0.12, 0.2); },
  new: () => { tone("triangle", 392, 392, 0, 0.12, 0.2); tone("triangle", 523, 523, 0.12, 0.2, 0.2); },
  drum: () => { for (let i = 0; i < 8; i++) tone("square", 120 + i * 12, 90, i * 0.06, 0.05, 0.12); },
  match: () => [523, 659, 784].forEach((f, i) => tone("triangle", f, f, i * 0.08, 0.25)),
  solo: () => tone("sine", 420, 260, 0, 0.35, 0.18),
  all: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone("square", f, f, i * 0.1, 0.2, 0.13)),
  win: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone("square", f, f, i * 0.12, 0.22, 0.12)),
};
export function play(n) { if (ctx && !muted && S[n]) S[n](); }
export function buzz(p) { try { navigator.vibrate && navigator.userActivation?.hasBeenActive && navigator.vibrate(p); } catch {} }
