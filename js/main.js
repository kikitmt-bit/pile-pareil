// L'application : accueil, salon, partie.
import * as E from "./engine.js";
import { head } from "./faces.js";
import { qrSvg } from "./qr.js";
import { makeHost } from "./host.js";
import { play, buzz, unlock, isMuted, setMuted } from "./sound.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const params = new URLSearchParams(location.search), LOCAL = params.get("local");
const PRE = LOCAL ? `pp_${LOCAL}_` : "pp_";
const store = { get(k) { try { return localStorage.getItem(PRE + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(PRE + k) : localStorage.setItem(PRE + k, v); } catch {} } };

let net = null, host = null, ready = null;
let code = null, meta = null, members = {}, st = null;
let pending = null, lastId = 0, hostGone = 0, unsub = [], wake = null, editing = false, endSeen = null;

const uid = () => net && net.uid;
const name = (u) => esc((members[u] && members[u].name) || (st && st.bots && st.bots[u]) || "?");
const online = (u) => !!(st && E.isBot(st, u)) || (!!members[u] && members[u].online !== false);
const isHost = () => meta && meta.host === uid();
const seat = (u) => { const i = st && st.seats ? st.seats.indexOf(u) : -1; return i < 0 ? 0 : i; };
const inRound = () => st && E.playing(st) && st.ids.includes(uid());

// ---------- connexion ----------
function connect() {
  return (ready ??= import(LOCAL ? "./localnet.js" : "./net.js").then(async (m) => { await m.init(); net = m; }).catch((e) => { ready = null; throw e; }));
}
function say(t) { $("#home-msg").textContent = t; }
let toastT;
function toast(t) { $("#toast").textContent = t; $("#toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => ($("#toast").hidden = true), 3000); }
function show(id) { for (const s of ["home", "lobby", "game"]) $("#" + s).hidden = s !== id; }

async function enter(create) {
  const n = $("#in-name").value.trim();
  if (!n) { say("Écris d'abord ton prénom."); $("#in-name").focus(); return; }
  store.set("name", n);
  let c = $("#in-code").value.trim().toUpperCase();
  if (!create && !/^[A-Z]{4}$/.test(c)) { say("Le code fait 4 lettres."); $("#in-code").focus(); return; }
  say(create ? "Création de la partie…" : "Connexion…");
  $("#btn-create").disabled = $("#btn-join").disabled = true;
  try {
    await connect();
    if (create) {
      const abc = "ABCDEFGHJKLMNPRSTUVWXYZ";
      do c = Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join(""); while (await net.getMeta(c));
      await net.createRoom(c);
      await net.joinRoom(c, { name: n, joined: Date.now() });
      const s = E.newRoom(); s.seats = [net.uid]; s.opts.custom = E.cleanCustom(store.get("custom") || "");
      await net.writeState(c, s);
    } else {
      if (!(await net.getMeta(c))) { say(`Aucune partie avec le code ${c}.`); store.set("room", null); return; }
      await net.joinRoom(c, { name: n, joined: Date.now() });
      const s = await net.readState(c);
      if (s && s.game !== E.GAME) { net.leave(c); say("Ce code est celui d'un autre jeu."); store.set("room", null); return; }
    }
    say("");
    open(c);
  } catch (e) { console.error(e); say("Connexion impossible. Vérifie ton réseau et réessaie."); }
  finally { $("#btn-create").disabled = $("#btn-join").disabled = false; }
}

function open(c) {
  code = c; st = null;
  store.set("room", c);
  history.replaceState(null, "", link(c, LOCAL));
  host = makeHost(net, c, () => members, params.has("rapide") ? 150 : 2500);
  unsub = [
    net.listenMeta(c, (m) => { meta = m; host.wanted = isHost(); if (host.wanted) host.become(); else host.stop(); render(); }),
    net.listenMembers(c, (m) => { members = m || {}; host.sync(); render(); }),
    net.listenState(c, (s) => { if (s && s.game === E.GAME) { const p = st; st = s; onState(p); } }),
  ];
  keepAwake();
}
function link(c, local) { return `${location.origin}${location.pathname}?${local ? `local=${encodeURIComponent(local)}&` : ""}r=${c}`; }
async function quit() {
  if (!confirm("Quitter la partie ? Tu pourras revenir avec le code.")) return;
  unsub.forEach((f) => f && f()); host.stop(); store.set("room", null);
  try { await Promise.race([net.leave(code), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  location.href = location.pathname + (LOCAL ? `?local=${encodeURIComponent(LOCAL)}` : "");
}

function act(t, data = {}) {
  lastId = Math.max(Date.now(), lastId + 1, ((st && st.done[uid()]) || 0) + 1);
  pending = { id: lastId, at: Date.now(), t };
  net.sendAct(code, { id: lastId, t, ...data }).catch((e) => { console.error(e); toast("Action non envoyée, réessaie."); });
}

async function keepAwake() {
  if (!code || wake || !navigator.wakeLock || document.hidden) return;
  try { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => (wake = null)); } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (!code) return;
  if (!LOCAL) net.setOnline(code, !document.hidden).catch(() => {});
  if (!document.hidden) keepAwake();
});

// Si l'hôte est parti (ou ne répond plus), un autre téléphone prend le relais.
setInterval(() => {
  if (!code || !meta || !st) return;
  host.tick();
  drawTime();
  if (isHost() || !net.connected || document.hidden) { hostGone = 0; return; }
  const stuck = pending && Date.now() - pending.at > 6000;
  if (online(meta.host)) hostGone = 0; else hostGone ||= Date.now();
  const first = Object.keys(members).filter(online).sort()[0] === uid();
  if (stuck || (hostGone && first && Date.now() - hostGone > 4000)) { hostGone = 0; if (pending) pending.at = Date.now(); net.setHost(code).catch((e) => console.error("relais", e)); }
}, 500);

// ---------- réactions aux changements ----------
function onState(p) {
  if (pending && st.done[uid()] >= pending.id) pending = null;
  if (!st.seats.includes(uid()) && !pending) act("hi"); // se présenter à l'arbitre (une seule fois)
  const newRound = !p || p.rid !== st.rid || p.phase !== st.phase;
  if (newRound) editing = false;
  if ($("#dlg").open && p && p.phase !== st.phase && st.phase !== "end") $("#dlg").close();
  render();
  if (!p) return;
  if (st.phase === "write" && (p.phase !== "write" || p.rid !== st.rid)) { play("new"); buzz(60); setTimeout(() => $("#ans-in") && $("#ans-in").focus(), 50); }
  if (st.phase === "reveal" && p.phase === "write") revealFx();
  if (st.phase === "reveal" && p.phase === "reveal" && p.groups.length !== st.groups.length) play(st.groups.length < p.groups.length ? "match" : "tap");
  if (st.phase === "end" && p.phase !== "end") { play("win"); setTimeout(endDialog, 400); }
}
function revealFx() {
  const pt = E.points(st.groups), mine = st.groups.find((g) => g.includes(uid()));
  play("drum");
  setTimeout(() => { if (pt.all) { play("all"); buzz([80, 40, 80, 40, 200]); } else if (mine && mine.length > 1) { play("match"); buzz(60); } else play("solo"); }, 300 + 350 * st.groups.length);
}

function render() {
  if (!code || !st || !meta) return;
  document.body.dataset.phase = st.phase;
  if (st.phase === "lobby") { show("lobby"); renderLobby(); } else { show("game"); renderGame(); }
}

const html = new Map(); // n'écrit dans la page que ce qui a changé
function put(s, h) { if (html.get(s) === h) return; html.set(s, h); $(s).innerHTML = h; }

// ---------- salon ----------
function renderLobby() {
  $("#lobby-code").textContent = code;
  put("#qr", qrSvg(link(code), { dark: "#2B1E3F", light: "#FFFBF2", size: 124 }));
  const here = st.seats.filter(online), out = here.slice(E.MAX), h = isHost();
  put("#players", here.slice(0, E.MAX).map((u) => `<li>${head(seat(u), "done")}<span>${name(u)}${u === uid() ? " <i>(toi)</i>" : E.isBot(st, u) ? " <i>(test)</i>" : ""}</span></li>`).join("")
    + (here.length < E.MIN ? Array.from({ length: E.MIN - here.length }, () => `<li class="empty"><span class="ghosthead"></span><span>En attente…</span></li>`).join("") : ""));
  const bots = Object.keys(st.bots || {}).length;
  put("#benched", (out.length ? `<p class="small">Partie pleine (9 joueurs) : ${out.map(name).join(", ")} regarde${out.length > 1 ? "nt" : ""}.</p>` : "")
    + (h ? `<p class="small">${here.length < E.MAX ? `<button class="link" data-do="bots">+ Ajouter un joueur de test</button>` : ""}${bots ? ` · <button class="link" data-do="nobots">Retirer les joueurs de test</button>` : here.length < E.MIN ? " pour essayer le jeu seul" : ""}</p>` : ""));
  const o = st.opts;
  $("#opts").hidden = !h;
  if (h) {
    put("#o-rounds", E.ROUNDS.map((v) => `<button type="button" data-rounds="${v}" aria-pressed="${o.rounds === v}">${v}</button>`).join(""));
    put("#o-timer", E.TIMERS.map((v) => `<button type="button" data-timer="${v}" aria-pressed="${o.timer === v}">${v ? v + " s" : "Libre"}</button>`).join(""));
    put("#o-pack", `<label class="check"><input type="checkbox" id="o-piment" ${o.piment ? "checked" : ""}><span>Avec piment<small>Ajoute des phrases un peu coquines, pour jouer entre grands</small></span></label>`);
    if (document.activeElement !== $("#o-custom")) $("#o-custom").value = o.custom.join("\n");
    $("#opts-sum").textContent = `(${o.rounds} phrases${o.timer ? `, ${o.timer} s pour répondre` : ""}${o.piment ? ", avec piment" : ""}${o.custom.length ? `, ${o.custom.length} phrases à vous` : ""})`;
  }
  const why = E.startProblem(st, online), last = (st.games || []).at(-1);
  put("#lobby-foot", (last ? `<p class="small">Dernière partie : ${E.percent(last.base, last.max)} % d'accord · record de la bande : ${Math.max(...st.games.map((g) => E.percent(g.base, g.max)))} %</p>` : "")
    + (h ? `<button class="btn" data-do="start" ${why ? "disabled" : ""}>${why || "C'est parti !"}</button>`
      : `<p><b>${why ? why + "." : "Tout le monde est là ?"}</b> ${name(meta.host)} lance la partie.</p>`));
}

// ---------- partie ----------
function renderGame() {
  const last = st.phase === "end";
  put("#g-top", `<span class="round">${last ? "Partie finie" : `Phrase <b>${st.round + 1}</b>/${st.opts.rounds}`}</span><span class="pts"><b>${+st.score}</b> pts</span><button class="link" data-do="menu">Menu</button>`);
  put("#g-prompt", `<p class="prompt ${st.phase === "write" ? "" : "small"}">${esc(st.prompt)}</p><span class="time" hidden></span>`);
  if (st.phase === "write") drawWrite();
  else if (st.phase === "reveal") drawReveal();
  else drawEnd();
  drawTime();
}

function drawWrite() {
  const me = uid(), sent = !!st.sealed[me];
  put("#g-main", `<ul class="thinkers">${st.ids.map((u) => `<li class="${st.sealed[u] ? "ok" : ""} ${online(u) ? "" : "off"}"><span class="bub">${st.sealed[u] ? "✓" : "…"}</span>${head(seat(u), st.sealed[u] ? "done" : "wait")}<span>${name(u)}</span></li>`).join("")}</ul>
    <p class="hint">${inRound() ? "Chacun écrit sa réponse en secret. <b>On ne parle pas !</b>" : "Tu joues dès la prochaine phrase. En attendant, chut !"}</p>`);
  let h, k;
  if (!inRound()) h = `<span class="grow">Les autres réfléchissent…</span>`;
  else if (!sent || editing) {
    k = "form" + st.rid; // ne pas redessiner pendant que le joueur écrit
    h = `<form id="ans-form" novalidate><input id="ans-in" aria-label="Ta réponse" placeholder="Ta réponse" maxlength="30" autocomplete="off" enterkeyhint="send" value="${esc(sent ? store.get("ans-" + st.rid) || "" : "")}"><button class="btn">Envoyer</button></form>`;
  } else {
    const missing = st.ids.filter((u) => !st.sealed[u]).length;
    h = `<span class="grow">Ta réponse : <b>« ${esc(store.get("ans-" + st.rid) || "…")} »</b><br><small>${missing ? `On attend encore ${missing} joueur${missing > 1 ? "s" : ""}.` : ""}</small></span><button class="btn ghost" data-do="edit">Changer</button>`;
  }
  if (isHost() && Object.keys(st.sealed).length && st.ids.some((u) => !st.sealed[u]) && (!inRound() || (sent && !editing))) h += `<button class="link" data-do="reveal">Révéler sans attendre</button>`;
  drawBar(k ?? h, h);
}

function drawReveal() {
  const pt = E.points(st.groups), n = st.groups.length, me = uid(), can = inRound() || isHost();
  const noAns = st.ids.filter((u) => !st.ans[u]);
  const g = st.groups.map((ids, i) => {
    const { text, also } = E.label(st.ans, ids), many = ids.length > 1, merged = E.splitParts(st.ans, ids).length > 1;
    const mood = pt.all ? "wow" : many ? "happy" : "alone", sel = ids.includes(st.sel);
    return `<li class="grp ${many ? "many" : "solo"} ${sel ? "sel" : ""}" style="--d:${(n - 1 - i) * 0.35}s">
      <button class="bubble" data-pick="${esc(ids[0])}" ${can ? "" : "disabled"} aria-label="${esc(text)}, ${ids.length} joueur${many ? "s" : ""}">
        <span class="ans">${esc(text)}</span>${also.length ? `<span class="also">aussi : ${also.map(esc).join(", ")}</span>` : ""}</button>
      <div class="who">${ids.map((u) => `<span class="pp">${head(seat(u), mood)}<span>${name(u)}</span></span>`).join("")}</div>
      <div class="gain">${pt.all ? "" : many ? `+${ids.length}` : "tout seul"}${merged && can ? `<button class="link" data-split="${esc(ids[0])}">séparer</button>` : ""}</div></li>`;
  }).join("");
  const selName = st.sel && E.label(st.ans, st.groups.find((x) => x.includes(st.sel)) || [st.sel]).text;
  put("#g-main", `${pt.all ? `<p class="banner">PILE PAREIL !<small>Tout le monde a dit pareil : points doublés</small></p>` : ""}<ul class="groups">${g}</ul>
    ${noAns.length ? `<p class="small">Pas de réponse : ${noAns.map(name).join(", ")}</p>` : ""}
    <p class="hint">${st.sel ? `« ${esc(selName)} » est choisie : touche la réponse qui veut dire la même chose (ou la même pour annuler).` : can && n > 1 ? "Deux réponses veulent dire la même chose ? Touchez l'une, puis l'autre, pour les réunir." : ""}</p>`);
  const end = st.round + 1 >= st.opts.rounds;
  const h = `<span class="grow gain-total">+${pt.pts} point${pt.pts > 1 ? "s" : ""}<small>${!pt.max ? "Personne n'a répondu" : pt.all ? "Tout le monde pareil : points doublés" : `${pt.base} joueur${pt.base > 1 ? "s" : ""} sur ${pt.max} avec un jumeau`}</small></span>` + (can ? `<button class="btn" data-do="next">${end ? "Voir le résultat" : "Phrase suivante"}</button>` : "");
  drawBar(h, h);
}

function drawEnd() {
  const p = E.percent(st.base, st.max), [, t, sub] = E.title(p);
  put("#g-main", `<div class="final"><p class="pct">${p} %</p><h2>${esc(t)}</h2><p>${esc(sub)}</p><p class="small">${+st.score} points en ${st.hist.length} phrases · ${p} % des réponses avaient un jumeau</p></div>${hist()}`);
  const h = isHost() ? `<button class="btn ghost" data-do="lobby">Salon</button><button class="btn grow" data-do="start">Rejouer</button>` : `<span class="grow">${name(meta.host)} peut relancer une partie.</span>`;
  drawBar(h, h);
}
const hist = () => (st.hist && st.hist.length ? `<h3>Les phrases</h3><ol class="hist">${st.hist.map((x) => `<li><span>${esc(x.p)}</span><b>${x.n > 1 ? `${esc(x.w)} ×${x.n}` : "chacun son idée"}</b><em>+${x.pts}${x.all ? " ★" : ""}</em></li>`).join("")}</ol>` : "");

let barKey = "";
function drawBar(k, h) { if (k !== barKey) { barKey = k; $("#g-bar").innerHTML = h; } }

function drawTime() {
  const el = $("#g-prompt .time"); if (!el) return;
  const s = st && st.phase === "write" && st.deadline ? Math.max(0, Math.ceil((st.deadline - net.now()) / 1000)) : null;
  el.hidden = s == null; if (s == null) return;
  el.textContent = s + " s";
  el.classList.toggle("low", s <= 10);
}

// ---------- fenêtres ----------
function dialog(h) { $("#dlg-in").innerHTML = h; if (!$("#dlg").open) $("#dlg").showModal(); $("#dlg").scrollTop = 0; }
function rules() {
  dialog(`<h2>Comment on joue ?</h2><div class="lineup">${[0, 1, 2].map((i) => head(i, "happy")).join("")}${head(3, "alone")}</div>
  <p>Tout le monde joue <b>ensemble</b>, de 3 à 9 joueurs. Le but : <b>penser pareil</b>.</p>
  <ol><li>Une phrase à compléter s'affiche : « Un fruit jaune… »</li>
  <li>Chacun écrit <b>une seule réponse</b> sur son téléphone, en secret. <b>Interdit de parler</b> ou de faire des signes !</li>
  <li>Quand tout le monde a répondu, les réponses s'affichent, regroupées quand elles se rejoignent.</li>
  <li>Chaque joueur qui a au moins un jumeau rapporte <b>1 point</b> à l'équipe. Si <b>tout le monde</b> a dit pareil : <b>points doublés</b> !</li></ol>
  <p>Le jeu regroupe tout seul « Banane », « une banane » et « bananes ». Pour le reste (« vélo » et « bicyclette »…), c'est à vous de juger : touchez une réponse puis l'autre pour les réunir.</p>
  <p>À la fin, votre pourcentage d'accord vous donne un titre, de « Inconnus à l'arrêt de bus » à « Télépathes certifiés ».</p>
  <button class="btn" data-do="close">Compris</button>`);
}
function menu() {
  dialog(`<h2>Partie ${esc(code)}</h2><p>${st.ids ? st.ids.map((u) => name(u) + (online(u) ? "" : " (absent)")).join(", ") : ""}</p>${hist()}
  <button class="btn" data-do="close">Reprendre</button><button class="btn ghost" data-do="share">Inviter des amis</button><button class="btn ghost" data-do="rules">Règles</button>
  <button class="btn ghost" data-do="mute">${isMuted() ? "Remettre le son" : "Couper le son"}</button>
  ${isHost() && st.phase !== "lobby" ? `<button class="btn ghost" data-do="lobby">Arrêter et revenir au salon</button>` : ""}<button class="btn ghost" data-do="quit">Quitter</button>`);
}
function endDialog() {
  if (st.phase !== "end" || endSeen === st.games.length) return;
  endSeen = st.games.length;
  const p = E.percent(st.base, st.max), [, t] = E.title(p), best = Math.max(...st.games.map((g) => E.percent(g.base, g.max)));
  dialog(`<div class="lineup">${st.ids.slice(0, 5).map((u) => head(seat(u), p >= 50 ? "wow" : "happy")).join("")}</div>
  <p class="pct">${p} %</p><h2>${esc(t)}</h2>
  <p>${st.games.length > 1 ? (p >= best ? "Nouveau record pour la bande !" : `Votre record : ${best} %.`) : "Rejouez pour battre ce score !"}</p>
  <button class="btn" data-do="close">Voir les phrases</button>`);
}
async function share() {
  const url = link(code);
  try {
    if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: "Pile Pareil", text: `Viens jouer à Pile Pareil ! Code : ${code}`, url });
    else { await navigator.clipboard.writeText(url); toast("Lien copié. Envoie-le à tes amis."); }
  } catch (e) { if (e.name !== "AbortError") prompt("Copie ce lien :", url); }
}

// ---------- clics ----------
const DO = {
  rules, menu, share, quit,
  close: () => $("#dlg").close(),
  mute: () => { setMuted(!isMuted()); menu(); },
  bots: () => act("bots"),
  nobots: () => act("nobots"),
  start: () => act("start"),
  lobby: () => { if (st.phase === "end" || confirm("Arrêter la partie pour tout le monde ?")) { $("#dlg").close(); act("lobby"); } },
  edit: () => { editing = true; barKey = ""; renderGame(); $("#ans-in").focus(); },
  reveal: () => act("reveal", { rid: st.rid }),
  next: () => act("next", { rid: st.rid }),
};
document.addEventListener("click", (e) => {
  unlock();
  if (e.target === $("#dlg")) return $("#dlg").close();
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.do) DO[d.do]();
  else if (d.pick) { play("tap"); act("pick", { rid: st.rid, u: d.pick }); }
  else if (d.split) act("split", { rid: st.rid, u: d.split });
  else if (d.rounds) act("opts", { rounds: +d.rounds });
  else if (d.timer) act("opts", { timer: +d.timer });
});
document.addEventListener("change", (e) => {
  if (e.target.id === "o-piment") act("opts", { piment: e.target.checked });
  if (e.target.id === "o-custom") { store.set("custom", e.target.value); act("opts", { custom: e.target.value }); }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "home-form") enter(false);
  if (e.target.id === "ans-form") {
    const t = $("#ans-in").value.trim();
    if (!t) { $("#ans-in").focus(); return; }
    store.set("ans-" + st.rid, t); editing = false; barKey = "";
    $("#ans-in").blur(); play("send"); act("answer", { rid: st.rid, text: t }); renderGame();
  }
});
$("#btn-create").onclick = () => enter(true);

// ---------- démarrage ----------
$("#home-heads").innerHTML = [0, 1, 2, 3, 4].map((i) => head(i, i === 2 ? "wow" : "happy")).join("");
$("#in-name").value = store.get("name") || "";
const room = (params.get("r") || store.get("room") || "").toUpperCase().slice(0, 4);
$("#in-code").value = room;
if (params.get("r") && store.get("name") && store.get("room") === room) enter(false); // page rechargée en pleine partie
else connect().catch(() => {});
if ("serviceWorker" in navigator && !LOCAL && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
