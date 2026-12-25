// L'application : accueil, salon, partie.
import * as E from "./engine.js";
import { puppet, solo as lone, sock, sym, back, icon, logo, COLORS } from "./socks.js";
import { qrSvg } from "./qr.js";
import { makeHost, bossOf, isTv, TV } from "./host.js";
import { play, countIn, hush, buzz, unlock, isMuted, setMuted, isMusic, setMusic, music, isReady } from "./sound.js";
import { announce, bubble, burst, bump, drawTeams, stopDraw, confetti, flyTo } from "./fx.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const params = new URLSearchParams(location.search);
const SOLO = params.has("solo"), TELE = SOLO || params.has("tele"), FAST = params.has("rapide"); // TELE : écran commun ; SOLO : écran commun, sans téléphone ni réseau
const LOCAL = params.get("local") || (SOLO ? "solo" : null);
const PRE = LOCAL ? `pp_${LOCAL}_` : "pp_", ROOM = TELE ? "teleroom" : "room";
const store = { get(k) { try { return localStorage.getItem(PRE + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(PRE + k) : localStorage.setItem(PRE + k, v); } catch {} } };

let net = null, host = null, ready = null;
let code = null, meta = null, members = {}, st = null;
let pending = null, lastId = 0, hostGone = 0, unsub = [], wake = null, endSeen = null;
let mine = { rid: null, list: [] }, editing = false, joker = false; // ce que j'ai écrit sur cette carte
let rv = { rid: null, n: 0, done: true }, rvT = []; // la révélation, réponse par réponse

const uid = () => net && net.uid;
const plain = (u) => (isTv(members[u]) ? "La télé" : (members[u] && members[u].name) || (st && st.bots && st.bots[u]) || "?");
const name = (u) => esc(plain(u));
const online = (u) => !!(st && E.isBot(st, u)) || (!!members[u] && !isTv(members[u]) && members[u].online !== false);
const alive = (u) => !!members[u] && members[u].online !== false;
const people = () => Object.keys(members).filter(online);
const hasTv = () => Object.values(members).some((m) => isTv(m) && m.online !== false);
const boss = () => meta && bossOf(members, meta.host);
const isBoss = () => TELE || boss() === uid();
const isHost = () => meta && meta.host === uid();
const nobody = (l) => !l.some((u) => !E.isBot(st, u) && online(u));
const trio = () => st.mode === "trio", duo = () => st.mode === "duo";
const answering = () => st.answering.includes(uid());
const mayPlay = () => answering() || TELE || (isBoss() && nobody(st.answering)); // les mêmes droits que dans engine.js
const mayBet = () => mayPlay() || (st.mode === "teams" && st.tm[st.turn].m.includes(uid()));
const mayJudge = () => TELE || (duo() ? st.answering : st.readers).includes(uid()) || (isBoss() && nobody(st.readers));
const T = (i) => E.TEAMS[st.tm[i].n];
const tname = (i) => (trio() ? name(st.tm[i].n) : duo() ? "vous deux" : T(i).name);
const tcolor = (i) => (trio() ? COLORS[seat(st.tm[i].n) % COLORS.length] : duo() ? "#FFC93C" : T(i).c);
const des = (i) => (trio() ? "de " : "des ") + tname(i).replace(/^Les /, "");
const seat = (u) => Math.max(0, st.seats.indexOf(u));
const s = (n) => (n > 1 ? "s" : "");
const pts = (n) => `${n} point${s(n)}`;
const worth = (c) => (c.flash ? "Éclair" : trio() ? ["Facile", "Moyenne", "Corsée"][c.v - 1] : pts(c.v)); // à 3, une carte vaut toujours une pénalité : on annonce sa difficulté
const names = (l) => { const n = l.map(name); return n.length > 1 ? n.slice(0, -1).join(", ") + " et " + n.at(-1) : n[0] || ""; };
const sfx = (n, x) => { if (TELE || !hasTv()) play(n, x); }; // avec une télé, c'est elle qui fait les bruits
const fill = (p) => esc(p).replace(/ ?(:?) ?_{3,}/g, (_, c) => (c ? "&nbsp;:&nbsp;" : " ") + '<span class="blank"></span>');

// La marionnette d'un joueur : le motif de son équipe, et un chapeau à lui
function teamOf(u) { if (st.phase !== "lobby" && st.tm) { if (st.mode !== "teams") return -1; const t = st.tm.find((x) => x.m.includes(u)); return t ? t.n : -1; } return E.seated(st, online).length < 4 ? -1 : st.team[u] ?? -1; }
function face(u, mood) { const t = teamOf(u), i = seat(u); return t < 0 ? lone(i, mood) : puppet({ ...E.TEAMS[t], hat: i, mood }); }
const crew = (i, mood) => (st.tm[i].m.length ? st.tm[i].m.map((u) => face(u, mood)) : [0, 1].map((k) => (duo() ? lone(k * 2, mood) : puppet({ ...T(i), hat: i * 3 + k, mood })))).join("");

// ---------- connexion ----------
function connect() { return (ready ??= import(LOCAL ? "./localnet.js" : "./net.js").then(async (m) => { await m.init(); net = m; }).catch((e) => { ready = null; throw e; })); }
function say(t) { $("#home-msg").textContent = t; }
let toastT;
function toast(t) { $("#toast").textContent = t; $("#toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => ($("#toast").hidden = true), 3000); }
const SKY = "#9ADCF7", tint = (c) => ($("meta[name=theme-color]").content = c); // la barre du téléphone suit la couleur du jeu
function show(id) { document.body.dataset.screen = id; if (id !== "game") tint(SKY); for (const x of ["home", "lobby", "game"]) $("#" + x).hidden = x !== id; if (id !== "game") { document.body.style.removeProperty("--turn"); document.body.dataset.pat = "sky"; document.body.dataset.v = ""; } }

async function enter(create) {
  const n = TELE ? TV : $("#in-name").value.trim();
  if (!n || (!TELE && n === TV)) { say("Écris d'abord ton prénom."); $("#in-name").focus(); return; }
  if (!TELE) store.set("name", n);
  let c = $("#in-code").value.trim().toUpperCase();
  if (!create && !/^[A-Z]{4}$/.test(c)) { say(c ? "Le code fait 4 lettres." : "Tape le code de la partie, ou crée la tienne."); $("#in-code").focus(); return; }
  say(create ? "Création de la partie…" : "Connexion…");
  $("#btn-create").disabled = $("#btn-join").disabled = true;
  try {
    await connect();
    if (create) {
      const abc = "ABCDEFGHJKLMNPRSTUVWXYZ";
      do c = Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join(""); while (await net.getMeta(c));
      await net.createRoom(c);
      await net.joinRoom(c, { name: n, joined: Date.now() });
      const r = E.newRoom(); r.opts.custom = E.cleanCustom(store.get("custom") || ""); if (!TELE) { r.seats = [net.uid]; r.team[net.uid] = 0; }
      await net.writeState(c, r);
    } else {
      if (!(await net.getMeta(c))) { say(`Aucune partie avec le code ${c}.`); store.set(ROOM, null); return; }
      await net.joinRoom(c, { name: n, joined: Date.now() });
      const r = await net.readState(c);
      if (r && r.game !== E.GAME) { net.leave(c); say("Ce code est celui d'un autre jeu."); store.set(ROOM, null); return; }
    }
    say("");
    open(c);
  } catch (e) { console.error(e); say("Connexion impossible. Vérifie ton réseau et réessaie."); }
  finally { $("#btn-create").disabled = $("#btn-join").disabled = false; }
}

const query = (o) => Object.entries(o).filter(([, v]) => v).map(([k, v]) => (v === true ? k : `${k}=${encodeURIComponent(v)}`)).join("&");
const base = () => location.origin + location.pathname;
const link = (c, o = {}) => `${base()}?${query({ ...o, r: c })}`;
const here = () => ({ local: params.get("local"), solo: SOLO, tele: TELE && !SOLO, rapide: FAST });
function open(c) {
  code = c; st = null;
  store.set(ROOM, c);
  history.replaceState(null, "", link(c, here()));
  host = makeHost(net, c, () => members, FAST ? 100 : 1800);
  unsub = [
    net.listenMeta(c, (m) => { meta = m; host.wanted = isHost(); if (host.wanted) host.become(); else host.stop(); render(); }),
    net.listenMembers(c, (m) => { members = m || {}; host.sync(); render(); }),
    net.listenState(c, (x) => { if (x && x.game === E.GAME && x.v === E.VERSION) { const p = st; st = x; onState(p); } }),
  ];
  keepAwake();
}
async function quit() {
  if (!(await ask("Quitter la partie ?", SOLO ? "Les scores seront perdus." : "Tu pourras revenir avec le code.", "Quitter"))) return;
  unsub.forEach((f) => f && f()); host.stop(); store.set(ROOM, null);
  try { await Promise.race([net.leave(code), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  const q = query({ ...here(), solo: false }); location.href = location.pathname + (q ? "?" + q : "");
}

function act(t, data = {}) {
  lastId = Math.max(Date.now(), lastId + 1, ((st && st.done[uid()]) || 0) + 1);
  pending = { id: lastId, at: Date.now(), t };
  net.sendAct(code, { id: lastId, t, ...data }).catch((e) => { console.error(e); toast("Action non envoyée, réessaie."); });
}
const move = (t, data = {}) => act(t, { rid: st.rid, ...data });

async function keepAwake() {
  if (!code || wake || !navigator.wakeLock || document.hidden) return;
  try { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => (wake = null)); } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (!code) return;
  if (!LOCAL) net.setOnline(code, !document.hidden).catch(() => {});
  if (!document.hidden) keepAwake();
});

let offSince = 0;
// Si l'hôte est parti (ou ne répond plus), un autre appareil prend le relais.
setInterval(() => {
  if (!code || !meta || !st) return;
  host.tick(); drawTime();
  music(TELE && (st.phase === "lobby" || (E.playing(st) && !(st.voice && st.phase === "play")))); // on coupe la musique quand il faut s'entendre
  offSince = net.connected ? 0 : offSince || Date.now();
  $("#offline").hidden = !offSince || Date.now() - offSince < 2500;
  if (isHost() || !net.connected || document.hidden) { hostGone = 0; return; }
  const stuck = pending && Date.now() - pending.at > 6000;
  if (alive(meta.host)) hostGone = 0; else hostGone ||= Date.now();
  const first = Object.keys(members).filter(alive).sort()[0] === uid();
  if (stuck || (hostGone && first && Date.now() - hostGone > 4000)) { hostGone = 0; if (pending) pending.at = Date.now(); net.setHost(code).catch((e) => console.error("relais", e)); }
}, 400);

// ---------- réactions aux changements ----------
function onState(p) {
  if (pending && st.done[uid()] >= pending.id) pending = null;
  if (!TELE && !st.seats.includes(uid()) && !pending) act("hi"); // se présenter à l'arbitre
  const on = E.playing(st), newCard = on && (!p || p.rid !== st.rid), newGame = on && p && p.gid !== st.gid;
  if (newCard || st.phase === "lobby") { editing = false; joker = false; if (mine.rid !== st.rid) mine = { rid: st.rid, list: (st.sealed && st.sealed[uid()] || []).map(E.unseal) }; }
  if (p && p.phase !== st.phase) { joker = false; if ($("#dlg").open && st.phase !== "end") $("#dlg").close(); }
  if (st.phase === "reveal" && (!p || p.rid !== st.rid || p.phase !== "reveal")) startReveal(p);
  else if (st.phase === "reveal" && p.ok !== st.ok) { rv = { rid: st.rid, n: 9, done: true }; sfx(st.ok ? "good" : "bad", st.won.length); }
  const from = [...document.querySelectorAll("#g-turn .mc")].map((x) => x.getBoundingClientRect());
  render();
  countdown();
  if (st.phase === "end" && endSeen !== st.gid) finale(!!p);
  if (!p) return;
  if (E.playing(p) && p.phase === "reveal" && p.ok && p.gid === st.gid && !duo()) { const was = trio() ? p.tm[p.turn].pen : p.tm[p.turn].pts, now = trio() ? st.tm[p.turn].pen : st.tm[p.turn].pts; if (now > was && from.length) { const c = document.querySelectorAll("#g-top .sc")[p.turn]; if (c) flyTo(from, c); } } // les cartes du fil filent vers le score
  if (newGame) { sfx("mine"); announce(duo() ? "C'est parti !" : trio() ? `${plain(st.tm[st.turn].n)} est le Juge` : `${T(st.turn).name} commencent`, duo() ? `${E.LIVES} ratés et c'est fini` : trio() ? "Les deux autres répondent" : `Premiers à ${pts(st.opts.goal)}`, tcolor(st.turn), heads(st.turn)); }
  else if (newCard) {
    const swap = !duo() && p.turn !== st.turn, bank = swap && p.phase === "reveal" && p.ok, fl = st.card.flash;
    sfx(bank ? "bank" : fl ? "flash" : swap ? "turn" : "card");
    if (fl) announce("Carte Éclair !", duo() ? "Un bonus : rien à perdre" : st.voice ? "Répondez du tac au tac" : "4 phrases, à toute vitesse", "#FFD23F");
    else if (swap) announce(answering() && !TELE ? "À toi de jouer !" : trio() ? `${plain(st.tm[st.turn].n)} est le Juge` : `Au tour ${des(st.turn).replace(/&#\d+;/g, "")}`, bank && !trio() ? `${T(p.turn).name} encaissent ${pts(E.sum(st.tm[p.turn].cards) - E.sum(p.tm[p.turn].cards))}` : "", tcolor(st.turn), heads(st.turn));
  }
  if (newCard && answering()) buzz(60);
  if (newCard && st.phase === "play" && answering() && !st.voice && innerWidth > 0) setTimeout(() => { const i = $("#ans-in"); if (i) i.focus(); }, FAST ? 50 : 900);
  if (on && p.rid === st.rid && st.phase === "play") {
    if (st.voice && st.card.flash && st.k !== p.k) sfx("show", st.k);
    if (Object.keys(st.sealed).length > Object.keys(p.sealed || {}).length) sfx("send");
    if (st.hint && !p.hint) { sfx("joker"); announce(st.hint.l ? `« ${st.hint.l} »` : "Joker !", `${plain(st.hint.u)} ${st.hint.l ? "commence par" : "annonce sa première lettre"}`, tcolor(st.turn)); }
  }
  if (st.say && st.say.id !== (p.say && p.say.id)) { bubble(face(st.say.u, "happy"), (st.say.a ? TALK : HECKLE)[st.say.e], plain(st.say.u)); sfx("say"); }
  if (st.phase === "lobby") {
    if (st.draw && st.draw !== p.draw) { if (TELE || !hasTv()) drawTeams(st.order.map((u) => ({ team: st.team[u], html: who(u) })), E.TEAMS.slice(0, E.wanted(st.order.length)), sfx); }
    else if (E.seated(st, online).length > E.seated(p, online).length) sfx("join");
  } else stopDraw();
}
const TALK = ["Facile !", "Vide ta tête", "Fais simple", "Comme d'habitude"], HECKLE = ["Trop dur !", "Allez allez !", "Hou hou…", "Bravo !"];

// La révélation : roulement de tambour, puis les réponses une par une, puis le verdict.
function startReveal(p) {
  rvT.forEach(clearTimeout); rvT = [];
  const total = st.voice ? 0 : st.card.flash ? Math.min(st.good + 1, 4) : st.answering.length, id = st.rid;
  const end = () => { rv = { rid: id, n: 9, done: true }; sfx(st.ok ? "good" : "bad", st.won.length); buzz(st.ok ? [40, 40, 90] : 200); if (st.ok) setTimeout(() => burst($(".verdict"), [tcolor(st.turn), "#FFD23F", "#FFFEFA"]), 120); };
  if (!p || document.hidden) { rv = { rid: id, n: 9, done: true }; return; }
  if (!total || FAST) return end();
  rv = { rid: id, n: 0, done: false }; sfx("drum");
  const step = st.card.flash ? 950 : 850;
  for (let i = 1; i <= total; i++) rvT.push(setTimeout(() => { if (st.rid === id && st.phase === "reveal") { rv.n = i; sfx("show", i * 2); render(); } }, 500 + (i - 1) * step));
  rvT.push(setTimeout(() => { if (st.rid === id && st.phase === "reveal") { end(); render(); } }, 500 + total * step - 150));
}

// « 3, 2, 1, GO » : en même temps sur tous les écrans, grâce à l'heure commune
let cT = null, cN = null, cGo = 0, gone = 0, judgeAt = 0; // gone : le GO déjà passé à l'écran ; judgeAt : le second coup d'un double appui sur « Chips » ne lance pas la phrase suivante
function countdown() {
  const el = $("#count"), go = st && st.phase === "play" && st.voice ? st.go : 0, left = go - net.now();
  clearTimeout(cT); cT = null;
  if (go && left <= 0 && gone !== go) { gone = go; render(); } // les boutons du verdict arrivent, même si l'écran dormait au moment du GO
  if (!go || left < -900) { if (cGo && !go) hush(); el.hidden = true; cN = null; cGo = go; return; }
  const b = E.beat(st), n = Math.max(0, Math.ceil(left / b)); // 3, 2, 1, puis 0 pour GO
  if (cGo !== go) { cGo = go; if (TELE || !hasTv()) countIn(() => go - net.now(), b); }
  if (n !== cN && n < 4) {
    cN = n; el.style.setProperty("--tc", tcolor(st.turn)); el.style.setProperty("--b", `${n ? b : 900}ms`); el.className = `n${n}`;
    el.innerHTML = `<i></i><b>${n || "GO !"}</b>${n ? `<small>Répondez à GO, tous ensemble</small>` : ""}`; el.hidden = false;
    if (n) buzz(30); else buzz(200);
  }
  cT = setTimeout(countdown, Math.max(4, Math.min(60, n ? left - (n - 1) * b : 60)));
}

function render() {
  if (!code || !st || !meta) return;
  if (st.phase === "lobby") { show("lobby"); renderLobby(); } else { show("game"); renderGame(); }
}

const html = new Map(); // n'écrit dans la page que ce qui a changé (chaque dessin a un numéro à lui : il ne compte pas)
const same = (h) => h.replace(/(id="|url\(#)([a-z])\d+/g, "$1$2");
const fr = (h) => h.replace(/(«) | (?=[!?:»])(?![^<>]*>)/g, (_, g) => (g || "") + "\u00a0"); // pas de « ! » tout seul à la ligne
function put(q, h) { const k = same(h); if (html.get(q) === k) return; html.set(q, k); $(q).innerHTML = fr(h); }
const who = (u, mood = "happy") => `<span class="p ${online(u) ? "" : "off"}">${face(u, mood)}<span>${name(u)}${u === uid() ? " (toi)" : E.isBot(st, u) ? " <i>(robot)</i>" : online(u) ? "" : " <i>(absent)</i>"}</span></span>`;
const seg = (list, cur, key) => list.map(([v, l]) => `<button type="button" data-${key}="${v}" aria-pressed="${cur === v}">${l}</button>`).join("");

// ---------- salon ----------
const tvAddress = () => `${location.host}${location.pathname.replace(/index\.html$/, "")}tv`;
function renderLobby() {
  $("#lobby-code").textContent = code;
  if (!SOLO) put("#qr", qrSvg(link(code), { dark: "#22203A", light: "#FFFEFA", size: 124 }));
  const all = E.seated(st, online), h = isBoss(), me = uid(), teams = E.lobbyTeams(st, online), o = st.opts, bots = Object.keys(st.bots || {}).length, voice = o.voice && !bots;
  const out = st.seats.filter(online).slice(E.MAX);
  put("#tvlink", TELE ? "" : hasTv() ? `<b class="pill on">${icon("tv")}Télé connectée</b>` : `<button class="pill" data-do="tvhelp">${icon("tv")}Télé ou tablette (facultatif)</button>`);

  $("#how").hidden = SOLO || (!h && !all.length);
  put("#o-voice", h ? seg([[true, "À voix haute"], [false, "En écrivant"]], o.voice, "voice") : "");
  put("#how-txt", `${h ? "" : `<b>${voice ? "À voix haute." : "En écrivant."}</b> `}${o.voice && bots ? "Les robots ne savent pas parler : cette partie se fera en écrivant." : voice ? `« 3, 2, 1, GO », et ${all.length === 2 ? "vous répondez" : all.length === 3 ? "les deux qui jouent répondent" : "toute l'équipe répond"} en même temps. Il faut être dans la même pièce.` : "Chacun écrit en secret sur son téléphone. Marche aussi à distance."}`);

  if (SOLO) put("#players", `<h2>Vous êtes combien ?</h2><p>Un seul écran, posé au milieu. À partir de 4, faites des équipes de 2 ou 3.</p>
    <div class="solo-pick"><button data-solo="1"><span>${lone(0, "happy")}${lone(2, "happy")}</span><b>2 ou 3</b><small>tous ensemble</small></button>${[[2, "4 à 6"], [3, "6 à 9"], [4, "8 à 12"]].map(([n, l]) => `<button data-solo="${n}"><span>${E.TEAMS.slice(0, n).map((t, i) => puppet({ ...t, hat: i * 3, mood: "happy" })).join("")}</span><b>${l}</b><small>${n} équipes</small></button>`).join("")}</div>`);
  else if (all.length < 4) {
    const txt = all.length === 3 ? `<b>À 3, chacun pour soi.</b> Chacun son tour est le Juge. Si les deux autres disent pareil, il prend une pénalité. À ${E.PENALTIES}, il a perdu.` : all.length === 2 ? `<b>À 2, vous jouez ensemble :</b> le plus de points possible avant ${E.LIVES} ratés. Vous choisissez la difficulté de chaque carte.` : TELE ? "On attend les joueurs…" : "Invite les autres : il faut être au moins 2, et c'est meilleur à partir de 4.";
    put("#players", `<div class="crowd">${all.map((u) => who(u)).join("")}</div><p class="mode">${txt}</p>`);
  } else {
    const k = Math.max(E.wanted(all.length), ...teams.map((t, i) => (t.length ? i + 1 : 0)));
    put("#players", `<div class="teams n${k}">${teams.slice(0, k).map((l, i) => `<section class="team" style="--tc:${E.TEAMS[i].c}"><h2>${E.TEAMS[i].name}</h2><div class="who">${l.map((u) => who(u)).join("") || "<i>Personne</i>"}</div>
      ${TELE ? "" : l.includes(me) ? `<p class="yours">Ton équipe</p>` : `<button class="btn ghost small-btn" data-seat="${i}">Rejoindre</button>`}</section>`).join("")}</div>`);
  }
  put("#benched", (out.length ? `<p>Partie pleine (${E.MAX} joueurs) : ${names(out)} regarde${out.length > 1 ? "nt" : ""}.</p>` : "")
    + (h && !TELE && (bots || all.length < 2) ? `<p class="botline">${all.length < E.MAX ? `<button class="pill" data-do="bots">${bots ? "Encore un robot" : "Essayer avec un robot"}</button>` : ""}${bots ? `<button class="pill" data-do="nobots">Retirer les robots</button>` : ""}</p>` : ""));
  $("#opts").hidden = !h || (TELE && !SOLO); $("#f-timer").hidden = SOLO || voice; const few = !SOLO && all.length < 4; $("#f-goal").hidden = few;
  if (h) {
    put("#o-goal", seg(E.GOALS.map((v) => [v, pts(v)]), o.goal, "goal"));
    put("#o-timer", seg(E.TIMERS.map((v) => [v, v ? v + " s" : "Libre"]), o.timer, "timer"));
    const box = (k, l, t) => `<label class="check"><input type="checkbox" data-opt="${k}" ${o[k] ? "checked" : ""}><span>${l}<small>${t}</small></span></label>`;
    put("#o-pack", box("kids", "Avec des enfants", "Sans les questions de culture pour les grands") + (!SOLO && all.length === 2 ? "" : box("choose", few ? "Le Juge choisit la phrase" : "Les adversaires choisissent la phrase", few ? "Il voit les 3 de la carte, et prend la pire" : "Ils voient les 3 de la carte, et prennent la pire")) + box("piment", "Avec piment", "Des phrases coquines en plus, pour jouer entre grands"));
    if (document.activeElement !== $("#o-custom")) $("#o-custom").value = o.custom.join("\n");
    $("#opts-sum").textContent = [!few && pts(o.goal), !voice && o.timer && o.timer + " s", o.kids && "enfants", o.choose && (SOLO || all.length !== 2) && "phrase au choix", o.piment && "piment", o.custom.length && `${o.custom.length} phrase${o.custom.length > 1 ? "s" : ""} à vous`].filter(Boolean).join(", ");
  }
  const why = E.startProblem(st, online);
  put("#lobby-foot", SOLO ? "" : h ? `${all.length >= 4 ? `<button class="btn ghost" data-do="mix">Tirer au sort</button>` : ""}<button class="btn grow" data-do="start" ${why ? "disabled" : ""}>${why || "Lancer la partie"}</button>`
    : `<p><b>${why ? why + "." : "Tout le monde est là ?"}</b> ${name(boss())} lance la partie.</p>`);
}

// ---------- partie ----------
const card1 = (v) => sock({ 1: "#FFD23F", 2: "#FF9F43", 3: "#F4553F" }[v]);
const heads = (i) => (trio() ? face(st.tm[i].n, "wow") : crew(i, "happy"));
const PAT = () => (duo() ? "sky" : trio() ? "dots" : T(st.turn).pat);
// Le fil à linge : les cartes gagnées pendant ce tour y pendent, tant qu'on ne les a pas encaissées.
function line() {
  const shown = st.phase === "reveal" && rv.done, now = st.card.flash ? 1 : st.card.v, lost = shown && !st.ok;
  const l = [...st.won.map((v) => v), ...(shown && st.ok ? [now] : [])], n = trio() ? l.length : E.sum(l), who = trio() ? `${tname(st.turn)} juge` : `Au tour ${des(st.turn)}`;
  if (duo()) return "";
  return `<div class="fil ${lost ? "lost" : ""}"><svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q50 13 100 1" fill="none" stroke="#22203A" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${l.slice(-5).map((v, i, x) => `<i class="mc v${v} ${shown && st.ok && i === x.length - 1 ? "new" : ""}" style="--k:${i}">${trio() ? "" : v}</i>`).join("")}<b class="tag ${l.length ? "pot" : ""}">${l.length ? (lost ? "Tout tombe !" : trio() ? `${n} pénalité${s(n)} en jeu` : `${pts(n)} en jeu`) : who}</b></div>`;
}
function renderGame() {
  const over = st.phase === "end";
  document.body.style.setProperty("--turn", over ? "#9ADCF7" : tcolor(st.turn));
  document.body.dataset.phase = st.phase; document.body.dataset.pat = over ? "sky" : PAT();
  const goal = st.opts.goal, row = (t, i) => {
    const on = !over && i === st.turn && !duo(), score = trio() ? t.pen : t.pts, max = trio() ? E.PENALTIES : goal;
    const line = duo() ? `<span class="lives" aria-label="${st.lives} ratés possibles">${Array.from({ length: E.LIVES }, (_, k) => sock(k < st.lives ? "#FF6B5E" : "rgba(34,32,58,.14)", "", k < st.lives ? "" : "gone")).join("")}</span>` : `<span class="line" aria-hidden="true">${Array.from({ length: max }, (_, k) => `<i class="${k < score ? "in" : ""}"></i>`).join("")}</span>`;
    return `<div class="sc ${on ? "on" : ""}" style="--tc:${tcolor(i)}"><span class="crew">${trio() ? face(t.n, on ? "wait" : "happy") : crew(i, "happy")}</span><span class="nm">${duo() ? "Votre score" : trio() ? tname(i) : `<i>Les </i>${T(i).name.slice(4)}`}</span><b>${score}${duo() ? "" : `<small>/${max}</small>`}</b>${line}</div>`;
  };
  put("#g-top", `<div class="scores n${st.tm.length}">${st.tm.map(row).join("")}</div><nav>${TELE ? `${SOLO ? "" : `<span class="joincode">Pour rejoindre : <b>${esc(code)}</b></span>`}<button class="ico wide" data-do="full" aria-label="Plein écran">${icon("full")}</button>` : ""}<button class="ico" data-do="menu" aria-label="Menu">${icon("menu")}</button></nav>`);
  const v = (document.body.dataset.v = st.phase === "reveal" && rv.done ? (st.ok ? "ok" : "ko") : "");
  tint(over ? SKY : v === "ko" ? "#A9B6D8" : tcolor(st.turn));
  if (over) { put("#g-turn", ""); put("#g-card", ""); put("#g-next", ""); drawEnd(); return; }
  put("#g-turn", line());
  drawCard();
  if (st.phase === "choose") drawChoose(); else if (st.phase === "play") drawPlay(); else drawReveal();
  drawTime();
}

// Les réponses à une phrase Éclair : si tout le monde a dit pareil, une seule fois suffit
const tell = (i, ok) => { const l = st.answering.map((u) => st.ans[u][i] || "rien"); return (ok ? l.filter((x, k) => l.findIndex((y) => E.answerKey(y) === E.answerKey(x)) === k) : l).map(esc).join(" / "); };
const size = (t) => (t.length < 26 ? "l1" : t.length < 48 ? "l2" : "l3");
const myK = () => (st.card.flash ? Math.min(mine.list.length, 3) : 0);
function drawCard() {
  const c = st.card, v = c.flash ? "f" : c.v, rev = st.phase === "reveal"; let b;
  if (st.phase === "choose") b = mayJudge() && (!TELE || SOLO || nobody(st.readers)) ? c.list.map((p, i) => `<button class="band" data-choose="${i}">${sym(i)}<span>${fill(E.parse(p).t)}</span></button>`).join("") : null;
  else if (c.flash) {
    const wait = !rev && !st.voice && (!answering() || mine.list.length >= 4), cur = rev ? -1 : st.voice ? st.k : myK();
    if (wait) b = null;
    else b = c.list.map((p, i) => {
      const seen = rev ? (rv.done ? i <= st.good : i < rv.n) : i <= cur, ok = rev ? i < st.good : i < cur, bad = rev && rv.done && i === st.good;
      return `<div class="band ${i === cur ? "cur" : ""} ${seen ? "" : "hid"} ${bad ? "ko" : ""}"><em>${ok && seen ? "✓" : bad ? "✗" : i + 1}</em>${seen ? `<span>${fill(E.parse(p).t)}</span>` : ""}${rev && seen && !st.voice ? `<small>${tell(i, ok)}</small>` : ""}</div>`;
    }).join("");
  } else {
    const t = E.phrase(st).t;
    b = `<div class="band cur ${size(t)}"><span>${fill(t)}</span></div>`;
  }
  put("#g-card", b ? `<div class="front v${v} ${rev ? "rev" : ""}" data-rid="${st.rid}"><span class="val">${c.flash ? `Éclair · ${trio() ? "4 phrases" : duo() ? "bonus" : "1 point"}` : `${Array.from({ length: c.v }, () => sock("#FFFEFA")).join("")}${worth(c)}`}</span>${b}</div><span class="time" hidden></span>` : `<div class="hiddencard" data-rid="${st.rid}">${back(c)}<p>${c.flash ? "Quatre phrases à finir à toute vitesse" : trio() ? `Une carte ${worth(c).toLowerCase()}` : `Carte à ${pts(c.v)}`}</p></div><span class="time" hidden></span>`);
  put("#g-next", duo() && !st.next.flash ? "" : `${back(st.next)}<p>La suivante<b>${worth(st.next)}</b></p>`); // à deux, on la choisit
}

function drawChoose() {
  put("#g-main", `<p class="hint">${mayJudge() && (!TELE || SOLO) ? `<b>Choisissez</b> la phrase à lire ${trio() ? `à ${names(st.answering)}` : `aux ${tname(st.turn).replace(/^Les /, "")}`}, la plus dure de préférence.` : `${trio() ? tname(st.turn) : names(st.readers)} choisi${trio() || st.readers.length === 1 ? "t" : "ssent"} la phrase…`}</p>`);
  drawBar("choose", "");
}

const talk = () => (TELE || st.voice || !st.tm.some((t) => t.m.includes(uid())) ? "" : `<div class="talk">${(answering() ? TALK : HECKLE).map((t, i) => `<button data-say="${i}">${t}</button>`).join("")}</div>`);
function drawPlay() {
  const me = uid(), c = st.card, need = E.need(st), q = c.flash && !st.voice ? E.phrase(st, myK()) : E.phrase(st);
  const them = trio() ? names(st.answering) : duo() ? "Vous deux" : tname(st.turn), mate = st.answering.filter((u) => u !== me), other = mate.length === 1 ? `<b>${name(mate[0])}</b> va` : "les autres vont"; // à deux, on nomme l'autre
  const hint = st.hint ? `<p class="joker">Joker ! ${name(st.hint.u)} ${st.hint.l ? `commence par <b>« ${esc(st.hint.l)} »</b>` : "peut dire la première lettre de son mot"}</p>` : "";
  const rest = st.mode === "teams" && !answering() && st.tm[st.turn].m.includes(me);
  const cj = E.canJoker(st) && mayPlay(), jk = cj ? `<button class="link" data-do="joker">Joker : dire ma 1re lettre (coûte 1 carte)</button>` : "";
  let k = null, h, info;
  if (st.voice) {
    const spoke = st.go && net.now() >= st.go, asks = answering() && !st.readers.includes(me);
    info = c.flash && !spoke ? (st.go ? "" : mayJudge() && !asks ? "<b>Lisez la phrase</b>, puis lancez vite le décompte." : "<b>Du tac au tac !</b> Une réponse à chaque GO.")
      : !st.go ? (st.solo ? (duo() ? "Lisez la phrase dans votre tête, sans rien dire." : `<b>${tname((st.turn + 1) % st.tm.length)} lisent</b> la phrase à voix haute.`) : st.readers.includes(me) ? `<b>Lis la phrase à voix haute</b> ${trio() ? `à ${them}` : `aux ${them.replace(/^Les /, "")}`}.` : answering() ? `Pense à la réponse que ${other} dire. <b>Chut !</b>` : rest ? "Tu te reposes sur cette carte : ton équipe a un joueur de plus." : `${names(st.readers) || "L'autre équipe"} li${st.readers.length > 1 ? "sent" : "t"} la phrase.`)
      : spoke ? (mayJudge() && !asks ? "Ont-ils tous dit <b>exactement</b> la même chose ?" : "Pareil ? Criez <b>« Chips ! »</b>") : "";
    if (spoke && mayJudge()) h = `<button class="btn yes grow" data-judge="1">${c.flash && st.k < 3 ? "Chips, suivante" : "Chips !"}</button><button class="btn no grow" data-judge="0">Raté</button>`;
    else if (!st.go && (mayPlay() || mayJudge())) h = `<button class="btn grow big" data-do="go">3, 2, 1, GO !</button>${jk}`;
    else h = `<span class="grow">${st.go && !spoke ? "Répondez à GO…" : `${duo() ? "" : "L'équipe qui lit donne le verdict."}`}</span>`;
    k = "v" + h;
  } else {
    const sent = (u) => (u === me ? Math.max(mine.list.length, (st.sealed[u] || []).length) : (st.sealed[u] || []).length), mineOk = answering() && sent(me) >= need && !editing;
    info = answering() ? (mineOk ? "" : c.flash ? "Vite, la première chose qui vient !" : q.k === "pick" || q.k === "who" ? `Touche la réponse que ${other} choisir.` : `Écris la réponse que ${other} donner.`) : rest ? "Tu te reposes sur cette carte : ton équipe a un joueur de plus." : TELE ? `<b>${them}</b>, répondez sur vos téléphones.` : st.readers.includes(me) && !hasTv() ? `<b>Lis la phrase à voix haute</b> si vous êtes ensemble.` : `${them} réfléchissent…`;
    if (!answering()) h = talk() || `<span class="grow">Chut, ça réfléchit…</span>`;
    else if (joker) { k = "joker" + st.rid; h = `<form id="joker-form" novalidate><label for="joker-in" class="grow">Ta réponse commence par :</label><input id="joker-in" maxlength="1" autocomplete="off" autocapitalize="characters" class="code"><button class="btn">Annoncer</button></form>`; }
    else if (mineOk) { const left = E.waitingFor(st, { online }).filter((u) => sent(u) < need).length; h = `<span class="grow">${c.flash ? "Tes 4 réponses sont parties." : `Ta réponse : <b>« ${esc(mine.list[0] || "…")} »</b>`}</span>${c.flash || !left ? "" : `<button class="btn ghost small-btn" data-do="edit">Changer</button>`}${talk()}`; }
    else if (q.k === "pick" || q.k === "who") { const o = q.k === "pick" ? q.o : [...new Set(st.tm.flatMap((t) => t.m).concat(st.seats.filter(online)))].map(plain); k = "pick" + st.rid + o.length; h = `<div class="opts n${o.length === 4 ? 2 : Math.min(o.length, 3)}">${o.map((x) => `<button class="btn ghost" data-ans="${esc(x)}">${esc(x)}</button>`).join("")}</div>`; }
    else { k = `form${st.rid}:${myK()}:${cj}`; h = `<form id="ans-form" novalidate><input id="ans-in" aria-label="Ta réponse" placeholder="${q.k === "num" ? "Un nombre" : "Ta réponse"}" maxlength="30" autocomplete="off" autocorrect="off" ${q.k === "num" ? 'inputmode="decimal"' : ""} enterkeyhint="${c.flash && myK() < 3 ? "next" : "send"}" value="${esc(editing ? mine.list[0] || "" : "")}"><button class="btn">${c.flash && myK() < 3 ? "Suivante" : "Envoyer"}</button></form>${jk}`; }
    if (isBoss() && !TELE && Object.keys(st.sealed).length && (!answering() || mineOk) && st.answering.some((u) => online(u) && sent(u) < need)) h += `<button class="link" data-do="reveal">Révéler sans attendre</button>`;
    put("#g-main", `${hint}<ul class="thinkers n${st.answering.length}">${st.answering.map((u) => { const n = sent(u), ok = n >= need; return `<li class="${ok ? "ok" : ""} ${online(u) ? "" : "off"}"><em>${ok ? "✓" : c.flash ? `${n}/4` : "…"}</em>${face(u, ok ? "done" : "wait")}<span>${name(u)}</span></li>`; }).join("")}</ul>${info ? `<p class="hint">${info}</p>` : ""}`);
  }
  if (st.voice) put("#g-main", `${hint}<ul class="thinkers n${st.answering.length}">${st.answering.length ? st.answering.map((u) => `<li class="${online(u) ? "" : "off"}">${face(u, spokeMood())}<span>${name(u)}</span></li>`).join("") : `<li class="team-heads">${crew(st.turn, spokeMood())}</li>`}</ul>${info ? `<p class="hint">${info}</p>` : ""}`);
  drawBar(k ?? h, h);
}
const spokeMood = () => (st.go && net.now() >= st.go ? "happy" : st.go ? "wait" : "done");

function drawReveal() {
  const c = st.card, done = rv.done, n = E.stake(st), lost = E.stake({ ...st, ok: false });
  const v = !done ? `<div class="verdict wait"><b>Alors…</b></div>` : st.ok ? `<div class="verdict ok">${logo()}${duo() ? `<span>${c.flash && st.lives < E.LIVES ? "1 point, et un raté effacé" : `${pts(c.v)} de plus`}</span>` : ""}</div>`
    : `<div class="verdict ko"><b>Dépareillés !</b><span>${duo() ? (c.flash ? "C'était un bonus : rien de perdu" : st.lives > 1 ? `Encore ${st.lives - 1} raté${s(st.lives - 1)} possible${s(st.lives - 1)}` : "C'était le dernier raté") : lost ? (trio() ? `${tname(st.turn)} échappe à ${lost} pénalité${s(lost)}` : `${pts(lost)} de perdu${s(lost)}`) : "La carte est perdue"}</span></div>`;
  const mood = !done ? "wait" : st.ok ? "happy" : "alone";
  const row = (l) => `<ul class="thinkers n${st.answering.length}">${l}</ul>`, one = (u) => `<li>${face(u, mood)}<span>${name(u)}</span></li>`;
  const list = st.voice ? row(st.answering.length ? st.answering.map(one).join("") : `<li class="team-heads">${crew(st.turn, mood)}</li>`)
    : c.flash ? row(st.answering.map(one).join(""))
    : `<ul class="answers n${st.answering.length}">${st.answering.map((u, i) => { const see = i < rv.n; return `<li class="${see ? "see" : ""}">${face(u, see ? mood : "done")}<div class="say-it"><span class="who">${name(u)}</span><span class="ans ${see && !st.ans[u][0] ? "none" : ""}">${see ? esc(st.ans[u][0] || "pas de réponse") : "<i></i><i></i><i></i>"}</span></div></li>`; }).join("")}</ul>`;
  put("#g-main", v + list);
  if (!done) return drawBar("…", "");
  let h; const judge = mayJudge() && !duo();
  const near = !st.ok && !st.voice && judge && !TELE && st.who.every((u) => st.ans[u][st.good]) ? `<button class="link" data-do="fix">C'est presque pareil : on leur accorde</button>` : st.voice && judge ? `<button class="link" data-do="fix">Erreur de bouton : ${st.ok ? "c'était raté" : "c'était pareil"}</button>` : "";
  const goes = duo() && (st.ok || c.flash || st.lives > 1); // à deux, on choisit la suite : 1, 2 ou 3 points, sauf si une Éclair tombe
  if (goes) h = st.next.flash ? `<button class="btn dare bonus grow" data-do="${st.ok ? "more" : "next"}">${back(st.next)}<span><b>Carte Éclair</b>un bonus : rien à perdre</span></button>`
    : `<p class="risk">Et la prochaine carte ?</p><div class="bet three">${[1, 2, 3].map((v) => `<button class="btn dare" data-worth="${v}">${back({ v, sym: v - 1 })}<b>${pts(v)}</b></button>`).join("")}</div>`;
  else if (!st.ok) h = `<button class="btn grow" data-do="next">${duo() ? "Voir le score" : trio() ? "Juge suivant" : "Équipe suivante"}</button>${near}`;
  else if (mayBet()) {
    h = `<div class="bet"><button class="btn bankit" data-do="bank"><b>${trio() ? "On s'arrête" : "Encaisser"}</b><span>${trio() ? `${n} pénalité${s(n)}` : pts(n)}</span></button><button class="btn dare" data-do="more">${back(st.next)}<span><b>Tenter</b>${st.next.flash ? "une Éclair" : trio() ? `une ${worth(st.next).toLowerCase()}` : pts(st.next.v)}</span></button></div><small class="risk">${trio() ? "Raté ? Le Juge s'en sort sans rien." : `Raté ? Vous perdez ${n > 1 ? `les ${n} points` : "le point"}.`}</small>${near}`;
  } else h = `<span class="grow">${trio() ? names(st.answering) : tname(st.turn)} hésitent : encaisser, ou tenter la suivante ?</span>${near}`;
  drawBar(h, h);
}

function drawEnd() {
  const sc = st.tm[0].pts, best = endBest;
  const prize = E.awards(st).map((a) => a.id === "twins" ? `<li><span class="two">${a.u.map((u) => face(u, "happy")).join("")}</span><span><b>Les inséparables</b><br>${names(a.u)}, ${a.g} réponses pareilles sur ${a.n}</span></li>`
    : `<li><span class="two">${a.id === "serie" ? back({ v: Math.min(3, a.n), sym: 0 }) : card1(3)}</span><span><b>${a.id === "serie" ? "La plus belle série" : "Le raté le plus cher"}</b><br>${trio() ? (a.id === "serie" ? `Contre ${tname(a.t)}` : `${tname(a.t)} l'a échappé belle`) : duo() ? (SOLO ? "Sans faute" : "Vous deux") : tname(a.t)}, ${a.id === "serie" ? `${a.n} cartes d'affilée` : `${trio() ? `${a.n} pénalité${s(a.n)}` : pts(a.n)} envolé${trio() ? "e" : ""}${s(a.n)}`}</span></li>`).join("");
  const wins = st.mode === "teams" && st.games.length > 1 ? st.tm.map((t) => [t.n, st.games.filter((g) => g.mode === "teams" && g.win === t.n).length]) : [];
  const sub = trio() ? `${tname(st.win)} a reçu ${st.tm[st.win].pen} pénalités.` : duo() ? `${RATE.find(([n]) => sc >= n)[1]}${best ? (sc > best ? ` Nouveau record, l'ancien était de ${best}.` : ` Votre record : ${best}.`) : ""}` : st.tm.map((t, i) => `${tname(i)} ${t.pts}`).join(" · ");
  put("#g-main", `<div class="final"><div class="podium"><div class="lineup">${winners()}</div></div><h2>${endTitle()}</h2><p>${sub}</p></div>
  ${prize ? `<ul class="prizes">${prize}</ul>` : ""}${wins.length ? `<div class="tally">${wins.map(([n, w]) => `<span style="--tc:${E.TEAMS[n].c}">${sock(E.TEAMS[n].c, E.TEAMS[n].pat)}${w}</span>`).join("")}<small>parties gagnées</small></div>` : ""}${(st.log || []).length ? `<details class="played"><summary>Revoir les cartes jouées</summary>${pearls()}</details>` : ""}`);
  const h = isBoss() ? `<button class="btn ghost" data-do="lobby">${st.mode === "teams" ? "Équipes" : SOLO ? "Retour" : "Salon"}</button><button class="btn grow" data-do="again">Rejouer</button>` : `<span class="grow">${name(boss())} peut relancer une partie.</span>`;
  drawBar(h, h);
}
let endBest = 0;
function finale(live) {
  endSeen = st.gid; const sc = st.tm[0].pts;
  if (duo()) { endBest = +store.get("duo") || 0; if (sc > endBest) store.set("duo", sc); drawEnd(); }
  if (!live) return;
  scrollTo(0, 0); sfx(duo() && sc < 4 ? "lose" : "win"); buzz([60, 60, 60, 60, 200]);
  confetti(document.body, trio() || duo() ? COLORS.slice(0, 4) : [tcolor(st.win), "#FFFEFA"]);
}

let barKey = "";
function drawBar(k, h) { if (k !== barKey) { barKey = k; $("#g-bar").innerHTML = fr(h); } }

let lastSec = null;
function drawTime() {
  const el = $("#g-card .time"); if (!el) return;
  const x = st && st.phase === "play" && st.deadline ? Math.max(0, Math.ceil((st.deadline - net.now()) / 1000)) : null;
  el.hidden = x == null; if (x == null) { lastSec = null; return; }
  el.textContent = x; el.classList.toggle("low", x <= 10);
  if (x !== lastSec && lastSec != null && x <= 10) sfx(x === 0 ? "timeup" : x % 2 ? "tick" : "tock");
  lastSec = x;
}

// ---------- fenêtres ----------
let asked = null;
function ask(title, text, yes) { // une question du jeu, à la place des fenêtres grises du navigateur
  $("#ask").innerHTML = `<h2>${title}</h2><p>${text}</p><div class="row two-btn"><button class="btn ghost" data-do="no">Annuler</button><button class="btn grow" data-do="yes">${yes}</button></div>`;
  $("#ask").showModal(); return new Promise((r) => (asked = r));
}
const reply = (v) => { const f = asked; asked = null; if ($("#ask").open) $("#ask").close(); f && f(v); };
$("#ask").addEventListener("close", () => reply(false));
function dialog(h) { $("#dlg-in").innerHTML = fr(h); if (!$("#dlg").open) $("#dlg").showModal(); $("#dlg").scrollTop = 0; }
// Les règles, une image à la fois. Elles racontent la partie qu'on va jouer : en équipes, à 3 ou à 2.
let page = 0;
function rules(k = 0) {
  const P = (i, mood) => puppet({ ...E.TEAMS[i >> 1], hat: i, mood }), say = (t) => `<b class="bub">${t}</b>`, goal = st && st.opts ? st.opts.goal : 7;
  const n = st && !SOLO ? E.seated(st, online).length : 0, M = st && st.phase !== "lobby" ? st.mode : n === 2 ? "duo" : n === 3 ? "trio" : "teams", mixed = !st || (SOLO && st.phase === "lobby"); // mixed : on ne sait pas encore combien ils seront
  const fil = `<div class="fil"><svg viewBox="0 0 100 12" preserveAspectRatio="none"><path d="M0 1Q50 13 100 1" fill="none" stroke="#22203A" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><i class="mc v1">${M === "trio" ? "" : 1}</i><i class="mc v2">${M === "trio" ? "" : 2}</i><b class="tag pot">${M === "trio" ? "2 pénalités" : "3 points"} en jeu</b></div>`;
  const cards = (flash) => `<div class="demo"><div class="cards">${back({ v: 1, sym: 0 })}${back({ v: 2, sym: 1 })}${back({ v: 3, sym: 2 })}${flash ? back({ v: 1, flash: true, sym: 0 }) : ""}</div></div>`;
  const quiet = `Vous réfléchissez en silence. Puis l'écran compte, et à <b>GO</b> vous répondez <b>en même temps</b>.`, write = `<br><small>Ou chacun écrit en secret sur son téléphone&nbsp;: c'est au choix, au salon.</small>`;
  const pages = [["Chips !", `<div class="demo"><div class="front v1 mini"><div class="band cur"><span>Un truc qui colle&nbsp;: <span class="blank"></span></span></div></div><div class="duo"><div>${say("la glu")}${P(0, "happy")}</div><div>${say("la glu")}${P(1, "happy")}</div></div></div>`,
    `Une phrase à finir. ${M === "duo" ? "Vous devez donner tous les deux" : M === "trio" ? "Deux joueurs doivent donner" : "Toute ton équipe doit donner"} <b>la même réponse</b>, sans se concerter. Ne cherche pas la meilleure&nbsp;: cherche celle de${M === "teams" ? "s autres" : " l'autre"}.`],
    ...(M === "duo" ? [
      ["3, 2, 1, GO !", `<div class="demo"><div class="duo"><div>${P(0, "done")}</div><div>${P(1, "done")}</div></div></div>`, `Lisez la phrase dans votre tête. ${quiet}${write}`],
      ["Quelle carte ensuite ?", cards(), `Avant chaque carte, vous choisissez&nbsp;: <b>1, 2 ou 3 points</b>. Plus elle rapporte, plus c'est dur de tomber d'accord.`],
      [`${E.LIVES} ratés, et c'est fini`, `<div class="demo"><div class="cards">${back({ v: 1, flash: true, sym: 0 })}</div></div>`, `Faites le plus de points possible avant ${E.LIVES} ratés.<br><b>Éclair</b>&nbsp;: quatre phrases d'affilée, à toute vitesse. C'est un bonus&nbsp;: réussie, elle efface un raté&nbsp;; ratée, vous ne perdez rien.`],
    ] : M === "trio" ? [
      ["Le Juge", `<div class="demo"><div class="duo"><div>${say("Un fruit…")}${P(2, "happy")}</div><div>${P(0, "done")}</div><div>${P(1, "done")}</div></div></div>`, `Chacun son tour est le <b>Juge</b>&nbsp;: il lit la phrase aux deux autres. ${quiet.replace("Vous réfléchissez", "Ils réfléchissent").replace("vous répondez", "ils répondent")}${write}`],
      ["S'arrêter ou tenter ?", `<div class="demo">${fil}<div class="bet"><span class="btn bankit"><b>On s'arrête</b></span><span class="btn dare"><b>Tenter</b></span></div></div>`, `<b>Chips&nbsp;?</b> Une pénalité pend au fil, pour le Juge. Les deux autres s'arrêtent là, ou tentent une carte de plus.<br><b>Raté&nbsp;?</b> Tout tombe, le Juge s'en sort sans rien, et c'est au suivant.`],
      [`${E.PENALTIES} pénalités, et c'est perdu`, cards(true), `Le premier qui a <b>${E.PENALTIES} pénalités</b> a perdu, les deux autres gagnent. Les cartes sont faciles, moyennes ou corsées.<br><b>Éclair</b>&nbsp;: quatre phrases d'affilée, à toute vitesse, sans une seule faute.`],
    ] : [
      ["3, 2, 1, GO !", `<div class="demo"><div class="duo"><div>${say("Un fruit…")}${P(2, "happy")}</div><div>${P(0, "done")}</div><div>${P(1, "done")}</div></div></div>`, `L'équipe suivante <b>lit la phrase</b> à voix haute. ${quiet}${SOLO ? "" : write}`],
      ["Encaisser ou tenter ?", `<div class="demo">${fil}<div class="bet"><span class="btn bankit"><b>Encaisser</b></span><span class="btn dare"><b>Tenter</b></span></div></div>`, `<b>Chips&nbsp;?</b> La carte pend au fil à linge. Encaissez les points, ou tentez la carte suivante.<br><b>Raté&nbsp;?</b> Tout ce qui pend au fil tombe, et c'est à l'équipe suivante.`],
      [`Premiers à ${goal} points`, cards(true), `Une carte vaut <b>1, 2 ou 3 points</b>&nbsp;: plus c'est dur de tomber d'accord, plus ça rapporte.<br><b>Éclair</b>&nbsp;: quatre phrases d'affilée, à toute vitesse, sans une seule faute.`],
    ])];
  page = Math.max(0, Math.min(pages.length - 1, k)); const [t, d, x] = pages[page], last = page === pages.length - 1, teams = M === "teams";
  dialog(`<div class="pg">${d}<h2>${t}</h2><p>${x}</p></div>
  ${last ? `<details class="more"><summary>Les petits détails</summary><div class="stack">
  ${teams ? `<p><b>Le joker&nbsp;:</b> rendez une carte déjà encaissée, et l'un de vous dit la première lettre de son mot. Interdit sur les choix et les chiffres.</p>` : ""}
  <p><b>La parlote&nbsp;:</b> « Facile ! » ou « Vide ta tête », c'est permis. Un indice, non.</p>
  ${teams && !SOLO ? `<p><b>Équipes inégales&nbsp;:</b> dans la plus nombreuse, un joueur se repose à chaque carte.</p>` : ""}
  ${mixed && !SOLO ? `<p><b>À 3&nbsp;:</b> le Juge lit la phrase aux deux autres. S'ils disent pareil, il prend une pénalité. À ${E.PENALTIES}, il a perdu.</p>` : ""}
  ${mixed ? `<p><b>À 2${SOLO ? " ou 3" : ""}&nbsp;:</b> vous jouez ensemble, le plus de points possible avant ${E.LIVES} ratés. Vous choisissez la valeur de chaque carte.</p>` : ""}
  ${SOLO ? "" : `<p><b>En écrivant&nbsp;:</b> les majuscules, les accents, « le » ou « un », le pluriel et les petites fautes ne comptent pas.</p>`}</div></details>` : ""}
  <div class="pied"><div class="dots" aria-label="Page ${page + 1} sur ${pages.length}">${pages.map((_, i) => `<i class="${i === page ? "on" : ""}"></i>`).join("")}</div>
  <div class="row two-btn">${page ? `<button class="btn ghost" data-page="${page - 1}">Retour</button>` : `<button class="btn ghost" data-do="close">Fermer</button>`}${last ? `<button class="btn grow" data-do="close">C'est compris</button>` : `<button class="btn grow" data-page="${page + 1}">Suivant</button>`}</div></div>`);
}
function menu() {
  const teams = st.mode === "teams" && !st.solo ? st.tm.map((t, i) => `<p><b>${tname(i)} :</b> ${t.m.map((u) => name(u) + (online(u) ? "" : " (absent)")).join(", ")}</p>`).join("") : "";
  dialog(`<h2>${SOLO ? "Pause" : `Partie ${esc(code)}`}</h2>${teams}
  <button class="btn" data-do="close">Reprendre</button>${TELE ? "" : `<button class="btn ghost" data-do="share">Inviter des amis</button>`}<button class="btn ghost" data-do="rules">Comment on joue ?</button>
  <button class="btn ghost" data-do="mute">${isMuted() ? "Remettre le son" : "Couper le son"}</button>${TELE ? `<button class="btn ghost" data-do="music">${isMusic() ? "Couper la musique" : "Remettre la musique"}</button>` : `${hasTv() ? "" : `<button class="btn ghost" data-do="tvhelp">Ajouter une télé ou une tablette</button>`}`}
  ${isBoss() && st.phase !== "lobby" ? `<button class="btn ghost" data-do="lobby">${SOLO ? "Arrêter cette partie" : "Arrêter et revenir au salon"}</button>` : ""}<button class="btn ghost" data-do="quit">Quitter la partie</button>${(st.log || []).length ? `<details class="played"><summary>Les cartes déjà jouées</summary>${pearls()}</details>` : ""}`);
}
const TVGAIN = "<b>C'est facultatif : le jeu est le même sans.</b> Avec, tout le monde voit les cartes et les scores en grand, et c'est elle qui fait les sons et la musique.";
function tvhome() { // à l'accueil : à quoi sert la télé, avant de changer cet appareil en grand écran
  dialog(`<h2>Une télé ou une tablette ?</h2><p>${TVGAIN}</p><p>Crée d'abord la partie sur ton téléphone. Puis, sur la télé, ouvre <b class="addr">${esc(tvAddress())}</b> et tape le code de la partie.</p>
  <button class="btn" data-do="close">Compris</button><a class="btn ghost" href="${esc(lq({ tele: true }))}">Cet appareil sera le grand écran</a>`);
}
function tvhelp() {
  dialog(`<h2>Sur grand écran</h2><p>${TVGAIN}</p>
  <ol><li>Sur la télé ou la tablette, ouvre le navigateur à l'adresse<br><b class="addr">${esc(tvAddress())}</b></li><li>Tape le code <b>${esc(code)}</b>.</li></ol>
  <button class="btn" data-do="close">Compris</button><button class="btn ghost" data-do="betv">Cet appareil sera le grand écran</button>`);
}
const pearls = () => ((st.log || []).length ? `<ul class="hist">${[...st.log].reverse().map((l) => `<li class="${l.ok ? "ok" : "ko"}"><em>${l.ok ? "✓" : "✗"}</em><span>${l.p.map((p, k) => (l.p.length > 1 && l.a && k > l.good ? "" : `${fill(E.parse(p).t)}${l.a ? ` <b>${l.a.map((a) => esc(a[k] || "rien")).join(" / ")}</b>` : ""}`)).filter(Boolean).join("<br>")}</span></li>`).join("")}</ul>` : "");
const winners = () => (trio() ? st.tm.map((t, i) => (i === st.win ? "" : face(t.n, "wow"))).join("") + face(st.tm[st.win].n, "alone") : crew(st.win, "wow"));
const endTitle = () => (trio() ? `${names(st.tm.filter((_, i) => i !== st.win).map((t) => t.n))} gagnent !` : duo() ? pts(st.tm[0].pts) : `${tname(st.win)} gagnent !`);
const RATE = [[25, "Vous partagez le même cerveau."], [16, "Impressionnant. On dirait des jumeaux."], [9, "Belle paire !"], [4, "Pas mal, il y a de l'entente."], [0, "Vous venez de vous rencontrer ?"]];
async function share() {
  const url = link(code);
  try {
    if (navigator.share && matchMedia("(pointer:coarse)").matches) await navigator.share({ title: "Chips", text: `Viens jouer à Chips ! Code : ${code}`, url });
    else { await navigator.clipboard.writeText(url); toast("Lien copié. Envoie-le à tes amis."); }
  } catch (e) { if (e.name !== "AbortError") dialog(`<h2>Le lien de la partie</h2><input class="copy" readonly value="${esc(url)}" aria-label="Lien de la partie"><button class="btn" data-do="close">Fermer</button>`); }
}

// ---------- clics ----------
function answer(t) {
  t = t.trim(); if (!t || !st || st.phase !== "play") return;
  if (editing || !st.card.flash) mine.list = [t]; else if (mine.list.length < 4) mine.list = [...mine.list, t];
  editing = false; barKey = ""; play("tap"); move("answer", { list: mine.list }); renderGame();
  const i = $("#ans-in"); if (i) i.focus(); else if (document.activeElement) document.activeElement.blur();
}
function full() { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {}); }
const DO = {
  rules: () => rules(0), menu, tvhelp, tvhome, share, quit, full,
  close: () => $("#dlg").close(),
  mute: () => { setMuted(!isMuted()); menu(); },
  music: () => { setMusic(!isMusic()); menu(); },
  betv: async () => { store.set(ROOM, null); try { await Promise.race([net.leave(code), new Promise((r) => setTimeout(r, 1500))]); } catch {} location.href = link(code, { local: LOCAL && "tele", tele: true }); },
  mix: () => act("mix"), bots: () => act("bots"), nobots: () => act("nobots"),
  start: () => act("start"),
  again: () => { $("#dlg").close(); if (SOLO) act("start", { solo: st.tm.length }); else if (E.startProblem(st, online)) act("lobby"); else act("start"); },
  yes: () => reply(true), no: () => reply(false),
  lobby: async () => { if (st.phase === "end" || (await ask("Arrêter la partie ?", SOLO ? "Les scores seront perdus." : "Tout le monde revient au salon.", "Arrêter"))) { if ($("#dlg").open) $("#dlg").close(); act("lobby"); } },
  edit: () => { editing = true; barKey = ""; renderGame(); const i = $("#ans-in"); if (i) i.focus(); },
  joker: async () => { if (st.voice) { if (await ask("Jouer un joker ?", "Vous rendez votre plus petite carte gagnée, et l'un de vous dit la première lettre de son mot.", "Jouer le joker")) move("joker"); } else { joker = true; barKey = ""; renderGame(); $("#joker-in").focus(); } },
  reveal: () => move("reveal"), go: () => { if (!st.k || Date.now() - judgeAt > 350) move("go"); }, fix: () => move("fix"), bank: () => move("bank"), more: () => move("more"), next: () => move("next"),
};
let sayAt = 0;
document.addEventListener("click", (e) => {
  unlock(); $("#wake").hidden = true;
  if (e.target === $("#dlg")) return $("#dlg").close();
  if (e.target.closest("#draw")) return stopDraw(); // on peut passer l'animation
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.do) DO[d.do]();
  else if (d.page) { play("tap"); rules(+d.page); }
  else if (d.seat) { play("tap"); act("seat", { team: +d.seat }); }
  else if (d.solo) act("start", { solo: +d.solo });
  else if (d.choose) { play("tap"); move("choose", { i: +d.choose }); }
  else if (d.worth) { play("tap"); move(st.ok ? "more" : "next", { v: +d.worth }); }
  else if (d.judge) { if (!pending) { judgeAt = Date.now(); move("judge", { ok: d.judge === "1", k: st.k }); } }
  else if (d.ans) answer(d.ans);
  else if (d.say) { if (!pending && Date.now() - sayAt > 1200) { sayAt = Date.now(); act("say", { e: +d.say }); } }
  else if (d.voice) act("opts", { voice: d.voice === "true" });
  else if (d.goal) act("opts", { goal: +d.goal });
  else if (d.timer) act("opts", { timer: +d.timer });
});
// Télécommande : les flèches passent d'un bouton à l'autre.
document.addEventListener("keydown", (e) => {
  const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!TELE || !dir || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const all = [...($("#dlg").open ? $("#dlg") : document).querySelectorAll("button,summary,a[href]")].filter((x) => x.offsetParent && !x.disabled), i = all.indexOf(document.activeElement);
  const to = i < 0 ? $("#g-bar button") || all[0] : all[(i + dir + all.length) % all.length]; if (to) { e.preventDefault(); to.focus(); }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.opt) act("opts", { [e.target.dataset.opt]: e.target.checked });
  if (e.target.id === "o-custom") { store.set("custom", e.target.value); act("opts", { custom: e.target.value }); }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "home-form") enter(false);
  if (e.target.id === "ans-form") answer($("#ans-in").value);
  if (e.target.id === "joker-form") { const l = $("#joker-in").value.trim(); if (l) { joker = false; barKey = ""; move("joker", { letter: l }); renderGame(); } }
});
$("#btn-create").onclick = () => enter(true);

// iPhone : le clavier recouvre la page sans la rétrécir. On serre le jeu dans la partie encore visible, pour garder la phrase sous les yeux.
const vv = window.visualViewport;
function squeeze() {
  const kb = !TELE && document.body.dataset.screen === "game" && document.activeElement.tagName === "INPUT" && vv.scale < 1.05 && vv.height < document.documentElement.clientHeight - 120;
  document.body.classList.toggle("kb", kb);
  if (kb) { document.body.style.setProperty("--vh", vv.height + "px"); document.body.style.setProperty("--vt", vv.offsetTop + "px"); }
}
if (vv) for (const e of ["resize", "scroll"]) vv.addEventListener(e, squeeze);

// ---------- démarrage ----------
const T0 = E.TEAMS;
const home = (i, hat, mood = "happy") => puppet({ ...T0[i], hat, mood });
$("#home h1").innerHTML = logo(); $("#home-duo").innerHTML = home(0, 0) + home(0, 1); // deux qui disent la même chose : tout le jeu est là
$("#home-line").innerHTML = [0, 0, 1, 1, 2, 3, 3].map((i, k) => sock(T0[i].c, T0[i].pat, "k" + k)).join("");
$("#btn-solo").innerHTML = icon("one") + "1 téléphone pour tous"; $("#btn-tele").innerHTML = icon("tv") + "Télé (facultatif)"; $("#home-help").innerHTML = icon("help") + "Règles"; $("#home-games").innerHTML = icon("games") + "Nos jeux";
for (const [q, n] of [["#lobby [data-do=quit]", "back"], ["#lobby [data-do=rules]", "help"], ["#lobby [data-do=share]", "share"]]) $(q).insertAdjacentHTML("afterbegin", icon(n));
$("#home-heads").innerHTML = home(1, 3) + home(1, 7) + home(2, 4, "alone") + home(3, 10) + home(3, 5);
$("#in-name").value = store.get("name") || "";
const invite = (params.get("r") || "").toUpperCase().slice(0, 4), valid = /^[A-Z]{4}$/.test(invite);
$("#in-code").value = invite || store.get(ROOM) || "";
document.body.classList.toggle("tv", TELE); document.body.classList.toggle("solo", SOLO); document.body.classList.toggle("fast", FAST);
const lq = (o) => "?" + query({ local: LOCAL && !SOLO ? "tele" : null, ...o });
$("#btn-solo").href = "?solo";
if (TELE && !SOLO) { $("#btn-tele").hidden = true; $("#btn-create").textContent = "Nouvelle partie sur cet écran"; $("#btn-join").textContent = "Afficher"; $("#home .lead").textContent = "Les cartes s'affichent ici, et chacun a son téléphone."; $("#btn-solo").innerHTML = icon("one") + "Jouer sans téléphone"; }
else if (valid) { document.body.classList.add("invited"); $("#home .lead").innerHTML = `On t'attend dans la partie <b>${invite}</b>.`; $("#btn-join").textContent = "Entrer dans la partie"; }
if (SOLO) { // pas de code ni de prénom : on arrive directement au choix des équipes
  $("#home").hidden = true;
  connect().then(async () => { if (valid && (await net.getMeta(invite))) return enter(false); net.wipe(); enter(true); }).catch((e) => console.error(e));
} else if (valid && (TELE || store.get("name"))) { enter(false); if (TELE) setTimeout(() => { $("#wake").hidden = isReady(); }, 1500); }
else connect().catch(() => {});
if ("serviceWorker" in navigator && !params.get("local") && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
