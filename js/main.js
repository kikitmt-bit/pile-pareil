// L'application : accueil, salon, partie.
import * as E from "./engine.js";
import { head, COLORS } from "./faces.js";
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
let pending = null, lastId = 0, hostGone = 0, unsub = [], wake = null, editing = false, joker = false, endSeen = null;

const uid = () => net && net.uid;
const name = (u) => esc((members[u] && members[u].name) || (st && st.bots && st.bots[u]) || "?");
const online = (u) => !!(st && E.isBot(st, u)) || (!!members[u] && members[u].online !== false);
const isHost = () => meta && meta.host === uid();
const seat = (u) => { const i = st && st.seats ? st.seats.indexOf(u) : -1; return i < 0 ? 0 : i; };
const trio = () => st.mode === "trio";
const tname = (i) => (trio() ? name(st.tm[i].n) : E.TEAMS[st.tm[i].n].name);
const tcolor = (i) => (trio() ? COLORS[seat(st.tm[i].n) % COLORS.length] : E.TEAMS[st.tm[i].n].c);
const answering = () => st.answering.includes(uid());
const reading = () => st.readers.includes(uid());
const names = (l) => { const n = l.map(name); return n.length > 1 ? n.slice(0, -1).join(", ") + " et " + n.at(-1) : n[0] || ""; };
// « Une pizza ___ » : le trou devient un trait
const fill = (p) => esc(p).replace(/ ?(:?) ?_{3,}/g, (_, c) => (c ? "&nbsp;:&nbsp;" : "&nbsp;") + '<span class="blank"></span>');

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
      const s = E.newRoom(); s.seats = [net.uid]; s.team[net.uid] = 0; s.opts.custom = E.cleanCustom(store.get("custom") || "");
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
  if (!p || p.rid !== st.rid || p.phase !== st.phase) { editing = false; joker = false; }
  if ($("#dlg").open && p && p.phase !== st.phase && st.phase !== "end") $("#dlg").close();
  render();
  if (!p) return;
  if (st.phase === "write" && (p.phase !== "write" || p.rid !== st.rid)) { play("new"); if (answering()) { buzz(60); setTimeout(() => $("#ans-in") && $("#ans-in").focus(), 50); } }
  if (st.phase === "choose" && p.phase !== "choose" && reading()) { play("new"); buzz(60); }
  if (st.phase === "reveal" && p.phase === "write") { play("drum"); setTimeout(() => (st.ok ? (play("match"), buzz(60)) : play("solo")), 600); }
  if (st.hint && !p.hint) play("tap");
  if (st.phase === "end" && p.phase !== "end") { play("win"); setTimeout(endDialog, 400); }
  else if (E.playing(p) && E.playing(st) && p.turn !== st.turn && p.phase === "reveal" && p.ok) play("all"); // cartes encaissées
}

function render() {
  if (!code || !st || !meta) return;
  document.body.dataset.phase = st.phase;
  if (st.phase === "lobby") { show("lobby"); renderLobby(); } else { show("game"); renderGame(); }
}

const html = new Map(); // n'écrit dans la page que ce qui a changé
function put(s, h) { if (html.get(s) === h) return; html.set(s, h); $(s).innerHTML = h; }
const who = (u, mood = "done") => `<li>${head(seat(u), mood)}<span>${name(u)}${u === uid() ? " <i>(toi)</i>" : E.isBot(st, u) ? " <i>(test)</i>" : ""}</span></li>`;

// ---------- salon ----------
function renderLobby() {
  $("#lobby-code").textContent = code;
  put("#qr", qrSvg(link(code), { dark: "#2B1E3F", light: "#FFFBF2", size: 124 }));
  const all = E.seated(st, online), h = isHost(), me = uid(), teams = E.lobbyTeams(st, online);
  const out = st.seats.filter(online).slice(E.MAX);
  if (all.length === 3) put("#players", `<h2>Les joueurs</h2><p class="small mode">À 3, chacun pour soi : à tour de rôle, l'un est <b>le Juge</b> et lit la phrase aux deux autres.</p><ul class="players">${all.map((u) => who(u)).join("")}</ul>`);
  else {
    const shown = [0, 1, 2].filter((i) => i < 2 || teams[2].length || all.length >= 7);
    put("#players", `<h2>Les équipes</h2><div class="teams n${shown.length}">${shown.map((i) => `<section class="team" style="--tc:${E.TEAMS[i].c}"><h3>${E.TEAMS[i].name}</h3>
      <ul class="players">${teams[i].map((u) => who(u)).join("") || `<li class="empty"><span class="ghosthead"></span><span>Personne</span></li>`}</ul>
      ${(st.team[me] ?? 0) === i && teams[i].includes(me) ? `<p class="small">Ton équipe</p>` : `<button class="btn ghost small-btn" data-seat="${i}">Rejoindre</button>`}</section>`).join("")}</div>`);
  }
  const bots = Object.keys(st.bots || {}).length;
  put("#benched", (out.length ? `<p class="small">Partie pleine (9 joueurs) : ${out.map(name).join(", ")} regarde${out.length > 1 ? "nt" : ""}.</p>` : "")
    + (h ? `<p class="small">${all.length >= 4 ? `<button class="link" data-do="mix">Mélanger les équipes</button> · ` : ""}${all.length < E.MAX ? `<button class="link" data-do="bots">+ Joueur de test</button>` : ""}${bots ? ` · <button class="link" data-do="nobots">Retirer les joueurs de test</button>` : ""}</p>` : ""));
  const o = st.opts;
  $("#opts").hidden = !h;
  if (h) {
    put("#o-goal", E.GOALS.map((v) => `<button type="button" data-goal="${v}" aria-pressed="${o.goal === v}">${v} points</button>`).join(""));
    put("#o-timer", E.TIMERS.map((v) => `<button type="button" data-timer="${v}" aria-pressed="${o.timer === v}">${v ? v + " s" : "Libre"}</button>`).join(""));
    put("#o-pack", `<label class="check"><input type="checkbox" id="o-choose" ${o.choose ? "checked" : ""}><span>L'adversaire choisit la phrase<small>Il voit les 3 phrases de la carte et choisit la plus dure pour vous</small></span></label>
      <label class="check"><input type="checkbox" id="o-piment" ${o.piment ? "checked" : ""}><span>Avec piment<small>Ajoute des phrases un peu coquines, pour jouer entre grands</small></span></label>`);
    if (document.activeElement !== $("#o-custom")) $("#o-custom").value = o.custom.join("\n");
    $("#opts-sum").textContent = `(${o.goal} points pour gagner${o.timer ? `, ${o.timer} s pour répondre` : ""}${o.choose ? ", l'adversaire choisit" : ""}${o.piment ? ", avec piment" : ""}${o.custom.length ? `, ${o.custom.length} phrases à vous` : ""})`;
  }
  const why = E.startProblem(st, online);
  put("#lobby-foot", h ? `<button class="btn" data-do="start" ${why ? "disabled" : ""}>${why ? why + (all.length >= 4 ? " : touchez « Mélanger »" : "") : "C'est parti !"}</button>`
    : `<p><b>${why ? why + "." : "Tout le monde est là ?"}</b> ${name(meta.host)} lance la partie.</p>`);
}

// ---------- partie ----------
function renderGame() {
  const over = st.phase === "end";
  put("#g-top", `<div class="scores">${st.tm.map((t, i) => `<span class="sc ${!over && i === st.turn ? "on" : ""}" style="--tc:${tcolor(i)}">${tname(i)}<b>${trio() ? `${t.pen}/${E.PENALTIES}` : `${t.pts}/${st.opts.goal}`}</b></span>`).join("")}</div><button class="link" data-do="menu">Menu</button>`);
  if (over) { put("#g-prompt", ""); put("#g-turn", ""); drawEnd(); return; }
  const turn = tname(st.turn), c = st.card;
  put("#g-turn", trio() ? `<b>Juge : ${turn}</b> · ${names(st.answering)} répondent${st.won ? ` · <span class="pot">${st.won} pénalité${st.won > 1 ? "s" : ""} en jeu</span>` : ""}`
    : `<b style="color:${tcolor(st.turn)}">Au tour ${/^Les /.test(turn) ? "des " + turn.slice(4) : "de " + turn}</b>${st.pot ? ` · <span class="pot">${st.pot} point${st.pot > 1 ? "s" : ""} en jeu</span>` : ""}`);
  if (st.phase === "choose") put("#g-prompt", `<p class="prompt small">Carte à ${c.v} point${c.v > 1 ? "s" : ""}</p>`);
  else put("#g-prompt", `<div class="prompt ${st.phase === "write" ? "" : "small"}" style="--tc:${tcolor(st.turn)}"><span class="val">${c.turbo ? `Turbo ${c.k + 1}/4` : "●".repeat(c.v) + "○".repeat(3 - c.v) + ` ${c.v} pt${c.v > 1 ? "s" : ""}`}</span><p>${fill(c.p)}</p></div><span class="time" hidden></span>`);
  if (st.phase === "choose") drawChoose();
  else if (st.phase === "write") drawWrite();
  else drawReveal();
  drawTime();
}

function drawChoose() {
  const c = st.card, turn = tname(st.turn);
  if (reading()) {
    put("#g-main", `<p class="hint">Choisissez la phrase que ${trio() ? names(st.answering) : turn} devront compléter :</p><div class="choices">${c.themes.map((t, i) => `<button class="choice" data-choose="${i}">${fill(t)}</button>`).join("")}</div>`);
  } else put("#g-main", `<p class="hint">${trio() ? `${turn} (le Juge)` : `${tname((st.turn + 1) % st.tm.length)}`} choisi${trio() ? "t" : "ssent"} votre phrase…</p>`);
  drawBar("choose", "");
}

function drawWrite() {
  const me = uid(), sent = !!st.sealed[me], c = st.card, turn = tname(st.turn);
  const hint = st.hint ? `<p class="joker">Joker ! ${name(st.hint.u)} annonce que sa réponse commence par <b>« ${esc(st.hint.l)} »</b></p>` : "";
  const rest = !trio() && !st.answering.includes(me) && st.tm[st.turn].m.includes(me);
  put("#g-main", `${hint}<ul class="thinkers">${st.answering.map((u) => `<li class="${st.sealed[u] ? "ok" : ""} ${online(u) ? "" : "off"}"><span class="bub">${st.sealed[u] ? "✓" : "…"}</span>${head(seat(u), st.sealed[u] ? "done" : "wait")}<span>${name(u)}</span></li>`).join("")}</ul>
    <p class="hint">${answering() ? (c.turbo ? "Vite ! 15 secondes, et la même réponse que ton équipe." : "Écris la réponse que les autres vont donner. <b>On ne parle pas !</b>")
      : reading() ? `<b>Lisez la phrase à voix haute</b> à ${trio() ? names(st.answering) : turn}.` : rest ? "Tu te reposes pour cette carte : ton équipe a un joueur de plus. Chut !" : `${turn} réfléchissent…`}</p>`);
  let h, k;
  if (!answering()) h = `<span class="grow">${reading() ? "Ils écrivent…" : "Chut, ils réfléchissent…"}</span>`;
  else if (joker) {
    k = "joker" + st.rid;
    h = `<form id="joker-form" novalidate><label for="joker-in" class="grow">Ta réponse commence par :</label><input id="joker-in" maxlength="1" autocomplete="off" autocapitalize="characters" class="code"><button class="btn">Annoncer</button></form>`;
  } else if (!sent || editing) {
    k = "form" + st.rid; // ne pas redessiner pendant que le joueur écrit
    const canJoker = !trio() && !c.turbo && !st.hint && st.tm[st.turn].pts >= 1;
    h = `<form id="ans-form" novalidate><input id="ans-in" aria-label="Ta réponse" placeholder="Ta réponse" maxlength="30" autocomplete="off" enterkeyhint="send" value="${esc(sent ? store.get("ans-" + st.rid) || "" : "")}"><button class="btn">Envoyer</button></form>`
      + (canJoker ? `<button class="link" data-do="joker">Joker : annoncer ma première lettre (coûte 1 point)</button>` : "");
  } else {
    const missing = st.answering.filter((u) => !st.sealed[u]).length;
    h = `<span class="grow">Ta réponse : <b>« ${esc(store.get("ans-" + st.rid) || "…")} »</b><br><small>${missing ? `On attend encore ${missing} joueur${missing > 1 ? "s" : ""}.` : ""}</small></span><button class="btn ghost" data-do="edit">Changer</button>`;
  }
  if (isHost() && Object.keys(st.sealed).length && st.answering.some((u) => !st.sealed[u]) && (!answering() || (sent && !editing))) h += `<button class="link" data-do="reveal">Révéler sans attendre</button>`;
  drawBar(k ?? h, h);
}

function drawReveal() {
  const turn = tname(st.turn), c = st.card, mood = st.ok ? "happy" : "alone";
  const v = !st.ok ? `<p class="verdict ko">Raté !<small>${st.lost ? (trio() ? `Le Juge échappe à ${st.lost} pénalité${st.lost > 1 ? "s" : ""}.` : `${st.lost} point${st.lost > 1 ? "s" : ""} perdu${st.lost > 1 ? "s" : ""} pour ce tour.`) : "La carte est perdue."}</small></p>`
    : st.autoAt ? `<p class="verdict ok">Pareil !<small>Phrase suivante de la carte Turbo…</small></p>`
    : `<p class="verdict ok">Pile pareil !<small>${trio() ? `${st.won} pénalité${st.won > 1 ? "s" : ""} pour ${turn} s'il s'arrête là.` : `${st.pot} point${st.pot > 1 ? "s" : ""} en jeu pour ${turn}.`}</small></p>`;
  put("#g-main", `${v}<ul class="answers">${st.answering.map((u) => `<li>${head(seat(u), mood)}<span class="who">${name(u)}</span><span class="ans ${st.ans[u] ? "" : "none"}">${st.ans[u] ? esc(st.ans[u]) : "pas de réponse"}</span></li>`).join("")}</ul>`);
  let h;
  if (!st.ok) h = `<span class="grow">La main passe.</span><button class="btn" data-do="next">Continuer</button>`;
  else if (st.autoAt) h = `<span class="grow">Prépare-toi…</span>`;
  else if (answering() || (isHost() && !st.answering.some((u) => !E.isBot(st, u) && online(u)))) {
    const n = trio() ? st.won : st.pot;
    h = trio() ? `<button class="btn ghost grow" data-do="bank">On s'arrête (${n} pénalité${n > 1 ? "s" : ""} au Juge)</button><button class="btn grow" data-do="more">Encore une !</button>`
      : `<button class="btn ghost grow" data-do="bank">Encaisser ${n} point${n > 1 ? "s" : ""}</button><button class="btn grow" data-do="more">Tenter une carte de plus</button>`;
    h += `<small class="risk">Si vous tentez et ratez, ${trio() ? "le Juge n'a aucune pénalité" : "vous perdez tout ce tour"}.</small>`;
  } else h = `<span class="grow">${trio() ? names(st.answering) : turn} décide${trio() || /^Les /.test(turn) ? "nt" : ""} : encaisser ou tenter une carte de plus ?</span>`;
  drawBar(h, h);
}

function drawEnd() {
  const w = st.win;
  if (trio()) {
    const losers = st.tm[w].n, winners = st.tm.filter((_, i) => i !== w).map((t) => t.n);
    put("#g-main", `<div class="final"><div class="lineup">${winners.map((u) => head(seat(u), "wow")).join("")}${head(seat(losers), "alone")}</div><h2>${names(winners)} gagnent !</h2><p>${name(losers)} a reçu ${E.PENALTIES} pénalités.</p></div>${log()}`);
  } else put("#g-main", `<div class="final"><div class="lineup">${st.tm[w].m.map((u) => head(seat(u), "wow")).join("")}</div><h2 style="color:${tcolor(w)}">${tname(w)} gagnent !</h2><p>${st.tm.map((t, i) => `${tname(i)} : ${t.pts} point${t.pts > 1 ? "s" : ""}`).join(" · ")}</p></div>${log()}`);
  const h = isHost() ? `<button class="btn ghost" data-do="lobby">Salon</button><button class="btn grow" data-do="start">Rejouer</button>` : `<span class="grow">${name(meta.host)} peut relancer une partie.</span>`;
  drawBar(h, h);
}
const log = () => (st.log && st.log.length ? `<h3>Les cartes</h3><ol class="hist">${st.log.map((x) => `<li><span>${fill(x.p)}</span><b>${x.a.map(esc).join(" / ")}</b><em class="${x.ok ? "" : "ko"}">${x.ok ? "pareil" : "raté"}</em></li>`).join("")}</ol>` : "");

let barKey = "";
function drawBar(k, h) { if (k !== barKey) { barKey = k; $("#g-bar").innerHTML = h; } }

function drawTime() {
  const el = $("#g-prompt .time"); if (!el) return;
  const s = st && st.phase === "write" && st.deadline ? Math.max(0, Math.ceil((st.deadline - net.now()) / 1000)) : null;
  el.hidden = s == null; if (s == null) return;
  el.textContent = s + " s";
  el.classList.toggle("low", s <= 5);
}

// ---------- fenêtres ----------
function dialog(h) { $("#dlg-in").innerHTML = h; if (!$("#dlg").open) $("#dlg").showModal(); $("#dlg").scrollTop = 0; }
function rules() {
  dialog(`<h2>Comment on joue ?</h2><div class="lineup">${[0, 1, 2].map((i) => head(i, "happy")).join("")}</div>
  <p><b>Le but :</b> donner <b>exactement la même réponse</b> que tes coéquipiers, sans vous parler.</p>
  <ol><li>On forme 2 ou 3 équipes de 2 ou 3 joueurs. Elles jouent chacune leur tour.</li>
  <li>L'équipe suivante <b>lit la phrase</b> à voix haute : « Rouge comme une ___ », « Chien ou chat ? »…</li>
  <li>Chaque joueur de l'équipe qui joue écrit sa réponse <b>en secret</b> sur son téléphone. Puis tout s'affiche d'un coup.</li>
  <li><b>Tout le monde pareil :</b> la carte est gagnée (1, 2 ou 3 points selon sa difficulté). Vous pouvez <b>encaisser</b>, ou <b>tenter une carte de plus</b>… mais si vous ratez, vous perdez tout ce tour.</li>
  <li><b>Pas pareil :</b> la carte est perdue, la main passe.</li></ol>
  <p><b>Première équipe à ${st ? st.opts.goal : 7} points</b> : elle gagne.</p>
  <p><b>Carte Turbo :</b> 4 expressions d'affilée, 15 secondes chacune. Il faut les 4 pareilles pour gagner 1 point.</p>
  <p><b>Joker :</b> sacrifiez 1 point déjà gagné, et un joueur annonce la première lettre de sa réponse.</p>
  <p><b>À 3 joueurs :</b> chacun pour soi. Le Juge lit la phrase aux deux autres. S'ils disent pareil, le Juge prend une pénalité (ils peuvent tenter d'en ajouter une autre, au risque de tout annuler). Le premier à ${E.PENALTIES} pénalités perd.</p>
  <p>Le jeu ne tient pas compte des majuscules, des accents, de « le / un / les », du pluriel et des petites fautes de frappe.</p>
  <button class="btn" data-do="close">Compris</button>`);
}
function menu() {
  const teams = E.playing(st) || st.phase === "end" ? st.tm.map((t, i) => `<p><b>${tname(i)} :</b> ${t.m.map((u) => name(u) + (online(u) ? "" : " (absent)")).join(", ")}</p>`).join("") : "";
  dialog(`<h2>Partie ${esc(code)}</h2>${trio() ? "" : teams}${log()}
  <button class="btn" data-do="close">Reprendre</button><button class="btn ghost" data-do="share">Inviter des amis</button><button class="btn ghost" data-do="rules">Règles</button>
  <button class="btn ghost" data-do="mute">${isMuted() ? "Remettre le son" : "Couper le son"}</button>
  ${isHost() && st.phase !== "lobby" ? `<button class="btn ghost" data-do="lobby">Arrêter et revenir au salon</button>` : ""}<button class="btn ghost" data-do="quit">Quitter</button>`);
}
function endDialog() {
  if (st.phase !== "end" || endSeen === st.games.length) return;
  endSeen = st.games.length;
  const w = st.win, mine = trio() ? w !== st.tm.findIndex((t) => t.m.includes(uid())) : st.tm[w].m.includes(uid());
  dialog(`<div class="lineup">${(trio() ? st.tm.filter((_, i) => i !== w) : [st.tm[w]]).flatMap((t) => t.m).map((u) => head(seat(u), "wow")).join("")}</div>
  <h2>${trio() ? `${names(st.tm.filter((_, i) => i !== w).map((t) => t.n))} gagnent !` : `${tname(w)} gagnent !`}</h2>
  <p>${mine ? "Bravo, vous pensez pareil !" : "Ce sera pour la revanche."}</p>
  <button class="btn" data-do="close">Voir les cartes</button>`);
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
  mix: () => act("mix"),
  bots: () => act("bots"),
  nobots: () => act("nobots"),
  start: () => act("start"),
  lobby: () => { if (st.phase === "end" || confirm("Arrêter la partie pour tout le monde ?")) { $("#dlg").close(); act("lobby"); } },
  edit: () => { editing = true; barKey = ""; renderGame(); $("#ans-in").focus(); },
  joker: () => { joker = true; barKey = ""; renderGame(); $("#joker-in").focus(); },
  reveal: () => act("reveal", { rid: st.rid }),
  bank: () => act("bank", { rid: st.rid }),
  more: () => act("more", { rid: st.rid }),
  next: () => act("next", { rid: st.rid }),
};
document.addEventListener("click", (e) => {
  unlock();
  if (e.target === $("#dlg")) return $("#dlg").close();
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.do) DO[d.do]();
  else if (d.seat) { play("tap"); act("seat", { team: +d.seat }); }
  else if (d.choose) { play("tap"); act("choose", { rid: st.rid, i: +d.choose }); }
  else if (d.goal) act("opts", { goal: +d.goal });
  else if (d.timer) act("opts", { timer: +d.timer });
});
document.addEventListener("change", (e) => {
  if (e.target.id === "o-piment") act("opts", { piment: e.target.checked });
  if (e.target.id === "o-choose") act("opts", { choose: e.target.checked });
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
  if (e.target.id === "joker-form") {
    const l = $("#joker-in").value.trim();
    if (!l) { $("#joker-in").focus(); return; }
    joker = false; barKey = ""; act("joker", { rid: st.rid, letter: l }); renderGame();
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
