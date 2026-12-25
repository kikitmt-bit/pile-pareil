// Tous les sons sont fabriqués dans le navigateur (aucun fichier) : une petite boîte à instruments, un écho de pièce,
// les bruitages du jeu, et une musique sautillante (ukulélé, claquements de doigts, sifflet) pour la télé.
let ctx = null, out = null, wet = null, noiseBuf = null, muted = false, musicOn = true;
try { muted = localStorage.getItem("pp_muted") === "1"; musicOn = localStorage.getItem("pp_music") !== "0"; } catch {}
const VOL = 0.55;
export const isMuted = () => muted;
export const isMusic = () => musicOn;
export const isReady = () => !!ctx && ctx.state === "running";
export function setMuted(m) { muted = m; try { localStorage.setItem("pp_muted", m ? "1" : "0"); } catch {} if (out) out.gain.value = m ? 0 : VOL; }

export function build(c) { // c : le vrai contexte audio, ou un contexte de test
  ctx = c;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ctx.destination);
  out = ctx.createGain(); out.gain.value = muted ? 0 : VOL; out.connect(comp);
  const n = ctx.sampleRate, ir = ctx.createBuffer(2, n * 1.1, n);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  const conv = ctx.createConvolver(); conv.buffer = ir; wet = ctx.createGain(); wet.gain.value = 0.35; wet.connect(conv); conv.connect(out);
  noiseBuf = ctx.createBuffer(1, n * 2, n); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function unlock() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; build(new AC()); }
  if (ctx.state === "suspended") ctx.resume();
}

// ---------- instruments ---------- (at : dans combien de secondes, d : durée, v : volume)
function voice(at, d, v, attack = 0.005, echo = 0.4, dest = null) {
  const t = ctx.currentTime + at, g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  g.connect(dest || out);
  if (echo) { const s = ctx.createGain(); s.gain.value = echo; g.connect(s); s.connect(wet); }
  return { t, g, end: t + d + 0.05 };
}
function osc(o, f, f2, at, d, v, opt = {}) {
  const { t, g, end } = voice(at, d, v, opt.attack, opt.echo, opt.dest), x = ctx.createOscillator();
  x.type = o; x.frequency.setValueAtTime(f, t); if (f2 !== f) x.frequency.exponentialRampToValueAtTime(f2, t + d * (opt.glide || 1));
  let last = x;
  if (opt.lp) { const q = ctx.createBiquadFilter(); q.type = "lowpass"; q.frequency.setValueAtTime(opt.lp, t); if (opt.lp2) q.frequency.exponentialRampToValueAtTime(opt.lp2, t + d); q.Q.value = opt.q || 1; x.connect(q); last = q; }
  last.connect(g); x.start(t); x.stop(end);
}
function noise(at, d, v, type, f, f2 = f, q = 1, opt = {}) {
  const { t, g, end } = voice(at, d, v, opt.attack, opt.echo ?? 0.2, opt.dest), s = ctx.createBufferSource(), b = ctx.createBiquadFilter();
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d);
  s.connect(b); b.connect(g); s.start(t, Math.random()); s.stop(end);
}
const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // note MIDI → fréquence
const marimba = (m, at, v = 0.3, dest) => { osc("sine", N(m), N(m), at, 0.42, v, { dest }); osc("sine", N(m) * 4, N(m) * 4, at, 0.09, v * 0.35, { dest }); };
const vibes = (m, at, v = 0.1, dest) => { osc("sine", N(m), N(m), at, 1.6, v, { echo: 0.8, dest }); osc("sine", N(m) * 3.99, N(m) * 3.99, at, 0.5, v * 0.25, { dest }); };
const brass = (m, at, d = 0.2, v = 0.13, m2 = m) => { for (const k of [1, 1.005]) osc("sawtooth", N(m) * k, N(m2) * k, at, d, v, { attack: 0.02, lp: 2600, lp2: 700, q: 2 }); };
const thud = (at, v = 0.6) => osc("sine", 150, 42, at, 0.22, v, { echo: 0.3 });
const snare = (at, v = 0.2) => { noise(at, 0.09, v, "highpass", 1800); osc("triangle", 210, 150, at, 0.06, v * 0.7); };

const uke = (m, at, v = 0.16, dest) => { osc("triangle", N(m), N(m), at, 0.34, v, { echo: 0.25, dest }); osc("sawtooth", N(m) * 2, N(m) * 2, at, 0.09, v * 0.25, { lp: 3500, lp2: 900, echo: 0, dest }); };
const clap = (at, v = 0.4, dest) => { for (const d of [0, 0.012, 0.026]) noise(at + d, 0.09, v, "bandpass", 1500, 1100, 1.4, { echo: 0.35, dest }); };
const toot = (m, at, d = 0.14, v = 0.16, dest) => { osc("sine", N(m) * 0.97, N(m), at, d, v, { attack: 0.02, glide: 0.3, dest }); osc("sine", N(m) * 2, N(m) * 2, at, d, v * 0.2, { attack: 0.03, dest }); };
const pop = (at, f = 500, v = 0.35) => osc("sine", f, f * 2.2, at, 0.07, v, { echo: 0.2 });

const bip = (at, m, d, v, dest) => { osc("sine", N(m), N(m), at, d, v, { echo: 0, dest }); osc("triangle", N(m), N(m), at, d, v * 0.4, { echo: 0, dest }); };

// Le décompte : bip, bip, bip, BIP. Les quatre sont confiés d'avance à l'horloge du son, bien plus régulière que celle de l'affichage.
let count = null;
export function countIn(left, beat) { // left() : combien de millisecondes avant GO
  hush(); if (!ctx || muted) return;
  const mine = (count = ctx.createGain()); mine.connect(out);
  const run = () => { if (count !== mine) return; const late = Math.min(0.15, ctx.outputLatency || 0); for (const k of [3, 2, 1, 0]) { const at = (left() - k * beat) / 1000 - late; if (at > -0.12) bip(Math.max(0, at), k ? 76 : 88, k ? 0.24 : 0.75, k ? 0.4 : 0.5, mine); } };
  if (ctx.state === "running") run(); else ctx.resume().then(run).catch(() => {});
}
export function hush() { if (count) { count.disconnect(); count = null; } }

// ---------- bruitages ----------
let up = 0;
const S = {
  tap: () => { osc("triangle", 620, 880, 0, 0.08, 0.6, { echo: 0 }); noise(0, 0.02, 0.2, "highpass", 3000, 3000, 1, { echo: 0 }); },
  join: () => { pop(0, 380); pop(0.09, 560); },
  send: () => { noise(0, 0.16, 0.7, "bandpass", 700, 3200, 0.9); pop(0.12, 640, 0.3); },
  drum: () => { for (let i = 0; i < 17; i++) snare(i * 0.047 + (i % 2) * 0.006, 0.05 + i * 0.011); },
  card: () => { noise(0, 0.18, 1.3, "bandpass", 700, 4200, 0.8); [67, 72].forEach((m, i) => marimba(m, 0.1 + i * 0.1, 0.26)); },
  turn: () => { [60, 64, 67].forEach((m, i) => uke(m, i * 0.05, 0.22)); [65, 69, 72].forEach((m, i) => uke(m, 0.24 + i * 0.05, 0.22)); },
  mine: () => { [67, 72, 76].forEach((m, i) => marimba(m, i * 0.09, 0.35)); vibes(79, 0.3, 0.16); },
  bip: () => bip(0, 76, 0.24, 0.4),
  go: () => bip(0, 88, 0.75, 0.5),
  show: () => { pop(0, 420, 0.5); marimba(60 + up, 0.02, 0.35); },
  flash: () => { noise(0, 0.12, 0.8, "highpass", 2500, 9000); for (let i = 0; i < 5; i++) osc("sawtooth", 1400 - i * 170, 500, i * 0.035, 0.05, 0.12); [76, 83].forEach((m, i) => vibes(m, 0.2 + i * 0.07, 0.16)); },
  good: () => { const k = Math.min(up, 5) * 2; [60, 64, 67, 72].forEach((m, i) => marimba(m + k, i * 0.07, 0.36)); brass(72 + k, 0.3, 0.34, 0.09); brass(76 + k, 0.3, 0.34, 0.07); clap(0.3, 0.4); clap(0.46, 0.4); },
  bad: () => { [[62, 0], [61, 0.2], [60, 0.4]].forEach(([m, t]) => brass(m, t, 0.18, 0.13)); brass(59, 0.6, 0.7, 0.14, 52); osc("sine", 300, 90, 1.15, 0.25, 0.3); }, // la chaussette tombe
  bank: () => { for (let i = 0; i < 6; i++) osc("square", N(84 + [0, 4, 7, 12, 16, 19][i]), N(84 + [0, 4, 7, 12, 16, 19][i]), i * 0.055, 0.14, 0.2); noise(0.02, 0.3, 0.25, "highpass", 6000, 9000); },
  joker: () => { [79, 76, 72, 76, 79, 84].forEach((m, i) => toot(m, i * 0.08, 0.12, 0.22)); },
  tick: () => { osc("square", 1250, 1000, 0, 0.07, 0.6, { echo: 0.2 }); noise(0, 0.03, 0.8, "bandpass", 2400, 2000, 3, { echo: 0.1 }); },
  tock: () => { osc("square", 830, 660, 0, 0.07, 0.6, { echo: 0.2 }); noise(0, 0.03, 0.8, "bandpass", 1500, 1200, 3, { echo: 0.1 }); },
  timeup: () => { for (let i = 0; i < 6; i++) { osc("square", 1900, 1900, i * 0.07, 0.05, 0.22); osc("square", 2500, 2500, i * 0.07 + 0.035, 0.05, 0.22); } },
  say: () => { osc("triangle", 300, 520, 0, 0.14, 0.25); osc("triangle", 420, 700, 0.13, 0.14, 0.25); },
  win: () => {
    [[60, 0], [64, 0.14], [67, 0.28], [72, 0.42], [67, 0.63], [72, 0.77]].forEach(([m, t], i, a) => { const d = i === a.length - 1 ? 1 : 0.17; brass(m, t, d, 0.12); brass(m + 4, t, d, 0.08); brass(m + 7, t, d, 0.06); });
    [0.14, 0.42, 0.77, 0.95, 1.13].forEach((t) => clap(t, 0.4)); [0, 0.28, 0.77].forEach((t) => thud(t, 0.5));
  },
  lose: () => { [60, 58, 56, 55].forEach((m, i) => brass(m, i * 0.24, i === 3 ? 0.9 : 0.22, 0.12)); },
};
export function play(n, info) {
  if (info != null) up = info;
  if (ctx && !muted && S[n]) try { S[n](); } catch (e) { console.warn("son", e); }
}
export function buzz(p) { try { navigator.vibrate && navigator.userActivation?.hasBeenActive && navigator.vibrate(p); } catch {} }
export const SOUNDS = Object.keys(S);

// ---------- la musique ---------- 8 mesures en boucle : ukulélé, basse, claquements de doigts et un petit air sifflé
const ROOT = [48, 45, 41, 43, 48, 45, 50, 43], CH = [[60, 64, 67], [60, 64, 69], [60, 65, 69], [59, 62, 67], [60, 64, 67], [60, 64, 69], [60, 65, 69], [59, 65, 67]];
const AIR = { 2: [[84, 0], [81, 1], [79, 1.5], [81, 2.5]], 3: [[79, 0], [76, 1], [74, 1.5]], 6: [[77, 0], [81, 0.5], [84, 1], [86, 2], [84, 2.5]], 7: [[83, 0], [79, 1], [74, 2]] };
const BEAT = 60 / 112;
let bus = null, timer = null, bar = 0, nextBar = 0;
export function scoreBar(i, at, dest) {
  const b = BEAT, k = i % 8, sw = b * 0.6;
  [0, 2].forEach((x) => osc("triangle", N(ROOT[k] - 12 + (x ? 7 : 0)), N(ROOT[k] - 12 + (x ? 7 : 0)), at + x * b, 0.4, 0.42, { lp: 600, lp2: 180, echo: 0.1, dest }));
  for (const x of [0, 1, 1.6, 2.6, 3]) CH[k].forEach((m, j) => uke(m, at + x * b + j * 0.012, 0.07, dest));
  [1, 3].forEach((x) => noise(at + x * b, 0.05, 0.22, "bandpass", 2300, 1800, 3, { echo: 0.5, dest }));
  for (let x = 0; x < 4; x++) noise(at + x * b + sw, 0.03, 0.05, "highpass", 7000, 7000, 1, { echo: 0.1, dest });
  if (i % 16 > 7) (AIR[k] || []).forEach(([m, x]) => toot(m, at + x * b, 0.3, 0.06, dest));
}
export function music(want) {
  const go = want && musicOn && isReady() && !muted && !document.hidden;
  if (go && !timer) {
    bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, ctx.currentTime); bus.gain.linearRampToValueAtTime(0.42, ctx.currentTime + 2); bus.connect(out);
    nextBar = ctx.currentTime + 0.1;
    timer = setInterval(() => { while (nextBar < ctx.currentTime + 1.2) { scoreBar(bar++, Math.max(0, nextBar - ctx.currentTime), bus); nextBar += BEAT * 4; } }, 300);
  } else if (!go && timer) {
    clearInterval(timer); timer = null;
    const old = bus; old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25); setTimeout(() => old.disconnect(), 2500);
  }
}
export function setMusic(m) { musicOn = m; try { localStorage.setItem("pp_music", m ? "1" : "0"); } catch {} }
