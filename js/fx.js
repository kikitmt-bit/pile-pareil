// Les effets par-dessus le jeu : annonces, bulles, pluie de chaussettes, tirage au sort des équipes.
import { SOCK, INK } from "./socks.js";
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const fast = () => document.body.classList.contains("fast");

let annT;
export function announce(big, small, color) {
  const el = document.querySelector("#announce");
  el.hidden = true; el.style.setProperty("--tc", color || "#FFC93C"); el.innerHTML = "<div><small></small><strong></strong></div>";
  el.querySelector("small").textContent = small || ""; el.querySelector("strong").textContent = big;
  el.hidden = false; // le texte garde une taille qui tient sur une ligne
  const s = el.querySelector("strong"), room = innerWidth * 0.86; s.style.fontSize = ""; if (s.scrollWidth > room) s.style.fontSize = (parseFloat(getComputedStyle(s).fontSize) * room) / s.scrollWidth + "px";
  el.hidden = true; void el.offsetWidth; el.hidden = false; clearTimeout(annT); annT = setTimeout(() => (el.hidden = true), fast() ? 200 : 1700);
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

const P = new Path2D(SOCK);
export function confetti(host, colors) {
  if (calm()) return;
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.className = "confetti"; host.append(c);
  const W = (c.width = innerWidth), H = (c.height = innerHeight), K = Math.max(1, Math.min(W, H) / 520), t0 = performance.now(), col = [...colors, "#FFC93C", "#FFFEFA"];
  const L = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H * 0.9 - 40, vx: (Math.random() - 0.5) * 60 * K, vy: (150 + Math.random() * 180) * K, a: Math.random() * 6, va: (Math.random() - 0.5) * 5, c: col[i % col.length], k: i % 2, s: K * (0.45 + Math.random() * 0.45) }));
  let last = t0;
  (function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H);
    for (const p of L) {
      p.x += (p.vx + Math.sin(t / 400 + p.a) * 30) * dt; p.y += p.vy * dt; p.a += p.va * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s); g.fillStyle = p.c; g.strokeStyle = INK; g.lineWidth = 3;
      if (p.k) { g.translate(-25, -25); g.fill(P); g.stroke(P); } else g.fillRect(-7, -5, 14, 10);
      g.restore();
    }
    if (c.isConnected && t - t0 < 6500) requestAnimationFrame(frame); else c.remove();
  })(t0);
}
