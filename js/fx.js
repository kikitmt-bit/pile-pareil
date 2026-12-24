// Les effets par-dessus le jeu : annonces, bulles, pluie de chaussettes et de chips, tirage au sort des équipes.
import { SOCK, CRISP, WAVES, INK } from "./socks.js";
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const fast = () => document.body.classList.contains("fast");

let annT;
export function announce(big, small, color, heads = "") {
  const el = document.querySelector("#announce");
  el.hidden = true; el.style.setProperty("--tc", color || "#FFC93C"); el.innerHTML = `<div><span class="hd">${heads}</span><small></small><strong></strong></div>`;
  el.querySelector("small").textContent = small || ""; const s = el.querySelector("strong"); s.textContent = big;
  el.hidden = false; // le texte garde une taille qui tient sur une ligne
  const room = document.documentElement.clientWidth * 0.88; let f = parseFloat(getComputedStyle(s).fontSize); while (s.offsetWidth > room && f > 14) s.style.fontSize = (f -= 2) + "px";
  el.hidden = true; void el.offsetWidth; el.hidden = false; clearTimeout(annT); annT = setTimeout(() => (el.hidden = true), fast() ? 200 : 1800);
}

// Un petit choc sur un élément (le score qui monte)
export const bump = (el) => el && !calm() && el.animate([{ transform: "none" }, { transform: "scale(1.14) rotate(-2deg)" }, { transform: "scale(.97)" }, { transform: "none" }], { duration: 420, easing: "ease-out" });

// Les cartes du fil à linge s'envolent vers le score de l'équipe
export function flyTo(rects, target) {
  if (calm() || fast()) return; const t = target.getBoundingClientRect();
  rects.forEach((r, i) => {
    const d = document.createElement("i"); d.className = "mc fly"; d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(d);
    const x = t.left + t.width / 2 - r.left - r.width / 2, y = t.top + t.height / 2 - r.top - r.height / 2;
    const an = d.animate([{ transform: "none" }, { transform: `translate(${x * 0.3}px,${y * 0.3 + 34}px) rotate(-20deg) scale(1.25)`, offset: 0.4 }, { transform: `translate(${x}px,${y}px) rotate(200deg) scale(.3)`, opacity: 0.6 }], { duration: 620, delay: i * 90, easing: "cubic-bezier(.5,0,.7,1)", fill: "both" });
    an.onfinish = () => { d.remove(); bump(target); };
  });
}

// Un bout de confetti, déjà placé et tourné : 0 une chaussette, 1 une chips, 2 un carré de papier
const P = new Path2D(SOCK), C = new Path2D(CRISP), CW = new Path2D(WAVES);
function bit(g, k, color, line) {
  g.strokeStyle = INK; g.lineWidth = line; g.fillStyle = k === 1 ? "#FFC93C" : color;
  if (k === 2) { g.beginPath(); g.rect(-9, -6, 18, 12); g.fill(); g.stroke(); return; }
  g.translate(-25, -25); const p = k ? C : P; g.fill(p); if (k) { g.save(); g.strokeStyle = "#E8912D"; g.lineCap = "round"; g.stroke(CW); g.restore(); } g.stroke(p);
}
// Une gerbe de chaussettes et de chips qui part d'un élément
export function burst(from, colors, n = 34) {
  if (calm() || fast() || !from) return; const r = from.getBoundingClientRect(), c = document.createElement("canvas"), g = c.getContext("2d"); c.className = "confetti"; document.body.append(c);
  const W = (c.width = innerWidth), H = (c.height = innerHeight), K = Math.max(1, Math.min(W, H) / 520), t0 = performance.now();
  const L = Array.from({ length: n }, (_, i) => { const a = -Math.PI * (0.08 + 0.84 * Math.random()), v = (320 + Math.random() * 480) * K; return { x: r.left + r.width * (0.15 + 0.7 * Math.random()), y: r.top + r.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, va: (Math.random() - 0.5) * 12, c: colors[i % colors.length], k: i % 3, s: K * (0.4 + Math.random() * 0.4) }; });
  let last = t0;
  (function frame(t) {
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; g.clearRect(0, 0, W, H);
    for (const p of L) { p.vy += 1150 * K * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s); bit(g, p.k, p.c, 3.5); g.restore(); }
    if (t - t0 < 1900) requestAnimationFrame(frame); else c.remove();
  })(t0);
}

// Une bulle qui monte : la tête du joueur et sa petite phrase
export function bubble(face, text, who) {
  const el = document.createElement("div"); el.className = "say"; el.style.left = 14 + Math.random() * 60 + "%";
  el.innerHTML = `${face}<p><b></b><small></small></p>`; el.querySelector("b").textContent = text; el.querySelector("small").textContent = who;
  document.body.append(el); setTimeout(() => el.remove(), 2600);
}

let drawT = [];
export function stopDraw() { drawT.forEach(clearTimeout); drawT = []; document.querySelector("#draw").hidden = true; }
// list : [{ team, html }] dans l'ordre du tirage
export function drawTeams(list, teams, sound) {
  stopDraw();
  const el = document.querySelector("#draw"), step = fast() ? 20 : Math.min(620, 4400 / list.length), later = (f, t) => drawT.push(setTimeout(f, t));
  el.className = "";
  el.innerHTML = `<h2>Tirage au sort</h2><div class="cols n${teams.length}">${teams.map((t) => `<div class="col" style="--tc:${t.c}"><h3>${t.name}</h3></div>`).join("")}</div>`;
  el.hidden = false; sound("drum");
  list.forEach((x, i) => later(() => { const d = document.createElement("div"); d.className = "tk"; d.innerHTML = x.html; el.querySelectorAll(".col")[x.team].append(d); sound("join"); }, 600 + i * step));
  const end = 600 + list.length * step + 200;
  later(() => { el.classList.add("done"); sound("mine"); }, end);
  later(stopDraw, end + (fast() ? 200 : 2400));
}

export function confetti(host, colors) {
  if (calm()) return;
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.className = "confetti"; host.append(c);
  const W = (c.width = innerWidth), H = (c.height = innerHeight), K = Math.max(1, Math.min(W, H) / 520), t0 = performance.now(), col = [...colors, "#FFC93C", "#FFFEFA"];
  const L = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H * 0.9 - 40, vx: (Math.random() - 0.5) * 60 * K, vy: (150 + Math.random() * 180) * K, a: Math.random() * 6, va: (Math.random() - 0.5) * 5, c: col[i % col.length], k: i % 3, s: K * (0.45 + Math.random() * 0.45) }));
  let last = t0;
  (function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H);
    for (const p of L) {
      p.x += (p.vx + Math.sin(t / 400 + p.a) * 30) * dt; p.y += p.vy * dt; p.a += p.va * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s); bit(g, p.k, p.c, 3); g.restore();
    }
    if (c.isConnected && t - t0 < 6500) requestAnimationFrame(frame); else c.remove();
  })(t0);
}
