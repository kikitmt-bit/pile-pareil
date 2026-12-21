// Les règles du jeu, sans affichage ni réseau. Seul le téléphone de l'hôte (l'arbitre) exécute apply().
//
// À 4 joueurs et plus : 2 ou 3 équipes de 2 ou 3 joueurs jouent chacune leur tour. L'équipe suivante lit la phrase ;
// tous les joueurs de l'équipe qui joue écrivent une réponse en secret. Tous pareil : la carte est gagnée, et l'équipe
// encaisse ou tente une carte de plus (si elle rate, elle perd tout ce qu'elle a gagné pendant ce tour). Pas pareil :
// la carte est perdue et la main passe. Première équipe à 7 points.
// À 3 joueurs : un Juge lit, les deux autres répondent. Pareil : le Juge prend la carte en pénalité (les deux peuvent
// tenter d'en ajouter une, au risque de tout annuler). Le premier à 5 pénalités perd.
import { PACKS } from "./prompts.js";

export const GAME = "pile-pareil";
export const VERSION = 2;
export const MIN = 3, MAX = 9, PENALTIES = 5, TURBO_S = 15;
export const GOALS = [5, 7, 10], TIMERS = [0, 30, 60];
export const TEAMS = [
  { name: "Les Cornichons", c: "#7CC242" },
  { name: "Les Chouquettes", c: "#FF6B57" },
  { name: "Les Myrtilles", c: "#7B61FF" },
];
const VALUE = { n1: 1, n2: 2, n3: 3, piment: 2, custom: 2, turbo: 1 };

// ---------- comparer deux réponses ----------
export const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const STOP = new Set("le la les l un une des du de d au aux mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs en et a".split(" "));
const NUM = Object.fromEntries("zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dixsept dixhuit dixneuf vingt".split(" ").map((w, i) => [i, w]));
Object.assign(NUM, { 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante", 70: "soixantedix", 80: "quatrevingt", 90: "quatrevingtdix", 100: "cent", 1000: "mille" });
const WORDNUM = Object.fromEntries(Object.entries(NUM).map(([n, w]) => [w, n]));
// unités qu'on oublie dans une réponse chiffrée : « 2 € », « deux euros » et « 2 » vont ensemble
const UNITS = new Set("euro euros e centime centimes fois an ans heure heures h minute minutes min mn seconde secondes jour jours semaine semaines degre degres kilo kilos kg km metre metres litre litres verre verres enfant enfants pourcent".split(" "));
// « Les Chats ! », « un chat » et « chat » donnent la même clé : sans articles, sans accents, sans pluriel, sans espaces.
export function answerKey(s) {
  let w = norm(s.replace(/(\d)[,.](\d)/g, "$1 $2").replace(/%/g, " pourcent").replace(/(\d)([a-z€])/gi, "$1 $2")).split(" ").filter(Boolean);
  w = w.join(" ").replace(/\b(dix|soixante|quatre vingt|quatre vingts) (sept|huit|neuf|dix)\b/g, (_, a, b) => a.replace(/ /g, "") + b).replace(/\bquatre vingts?\b/g, "quatrevingt").split(" ");
  w = w.map((x) => (WORDNUM[x] ? NUM[WORDNUM[x]] : NUM[x] || x)); // 20 et « vingt » donnent la même chose
  if (w.some((x) => WORDNUM[x] || /^\d+$/.test(x))) w = w.filter((x) => !UNITS.has(x));
  const kept = w.filter((x) => !STOP.has(x));
  if (kept.length) w = kept;
  return w.map((x) => (x.length > 3 ? x.replace(/(s|x)$/, "") : x)).join("");
}
function lev(a, b) { // distance d'édition, une inversion de deux lettres compte pour une faute
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Même réponse : même clé, ou une faute de frappe pour les mots d'au moins 6 lettres (deux à partir de 10),
// en gardant la première lettre : « lapin » et « sapin » restent différents.
export function same(x, y) {
  const a = answerKey(x), b = answerKey(y);
  if (!a || !b) return false;
  if (a === b) return true;
  const m = Math.min(a.length, b.length), tol = m >= 10 ? 2 : m >= 6 ? 1 : 0;
  return tol > 0 && a[0] === b[0] && lev(a, b) <= tol;
}
export const allSame = (list) => list.length > 1 && list.every((t) => same(list[0], t));

// ---------- état de la salle ----------
export function newRoom() {
  return { game: GAME, v: VERSION, seq: 0, phase: "lobby", seats: [], bots: {}, team: {}, opts: { goal: 7, timer: 0, piment: false, choose: false, custom: [] }, used: [], done: {}, games: [] };
}
export function shuffle(a, rand = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const isBot = (st, u) => !!(st.bots && st.bots[u]);
export const playing = (st) => ["choose", "write", "reveal"].includes(st.phase);
export const seated = (st, online) => (st.seats || []).filter((u) => isBot(st, u) || online(u)).slice(0, MAX);
// Les équipes du salon : [[joueurs de l'équipe 0], [équipe 1], [équipe 2]]
export const lobbyTeams = (st, online) => { const t = [[], [], []]; for (const u of seated(st, online)) t[st.team[u] ?? 0].push(u); return t; };

export function startProblem(st, online) {
  const n = seated(st, online).length;
  if (n < MIN) return `Il faut au moins ${MIN} joueurs (vous êtes ${n})`;
  if (n === 3) return null; // le mode à 3 se fait sans équipes
  const t = lobbyTeams(st, online).filter((x) => x.length);
  if (t.length < 2) return "Il faut au moins 2 équipes";
  if (t.some((x) => x.length < 2)) return "2 joueurs au moins par équipe";
  if (t.some((x) => x.length > 3)) return "3 joueurs au plus par équipe";
  return null;
}
// Répartit les joueurs au hasard : 2 équipes jusqu'à 6 joueurs, 3 au-delà.
function mix(st, online, rand) {
  const all = shuffle(seated(st, online), rand), k = all.length > 6 ? 3 : 2;
  all.forEach((u, i) => (st.team[u] = i % k));
}
// Un nouveau venu va dans l'équipe la moins nombreuse (la 3e n'ouvre qu'à partir de 7 joueurs).
function place(st, online, u) {
  const t = lobbyTeams(st, online).map((x) => x.filter((v) => v !== u).length), k = t[2] || t[0] + t[1] >= 6 ? 3 : 2;
  let best = 0;
  for (let i = 1; i < k; i++) if (t[i] < t[best]) best = i;
  st.team[u] = best;
}

export function cleanCustom(text) {
  const seen = new Set();
  return String(text).split(/\n+/).map((p) => p.replace(/\s+/g, " ").trim().slice(0, 80)).filter((p) => p && !seen.has(norm(p)) && seen.add(norm(p)))
    .map((p) => p.replace(/_{2,}|…$/g, "___")).map((p) => (/___|\?$/.test(p) ? p : p + " : ___")).slice(0, 60);
}
const cleanAnswer = (t) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
// Les réponses ne sont pas lisibles à l'œil nu dans l'état partagé avant la révélation.
export const seal = (t) => [...encodeURIComponent(t)].reverse().join("");
export const unseal = (s) => { try { return decodeURIComponent([...s].reverse().join("")); } catch { return ""; } };

// ---------- les cartes ----------
const packs = (opts) => ({ n1: PACKS.n1, n2: PACKS.n2, n3: PACKS.n3, turbo: PACKS.turbo, ...(opts.piment ? { piment: PACKS.piment } : {}), custom: opts.custom || [] });
// Une phrase pas encore vue dans cette salle, prise dans les paquets donnés ; elle vaut 1, 2 ou 3 points selon sa difficulté.
function drawFrom(st, rand, names) {
  const P = packs(st.opts), seen = new Set(st.used.map(norm));
  let all = names.flatMap((n) => (P[n] || []).map((p) => ({ p, v: VALUE[n] })));
  if (!all.length) all = P.n1.map((p) => ({ p, v: 1 }));
  let fresh = all.filter((x) => !seen.has(norm(x.p)));
  if (!fresh.length) { st.used = st.used.filter((p) => !all.some((x) => norm(x.p) === norm(p))); fresh = all; }
  const x = fresh[Math.floor(rand() * fresh.length)];
  st.used = [...st.used, x.p].slice(-600);
  return x;
}
// Une carte : 3 phrases du même niveau (1, 2 ou 3 points) ; le hasard dit laquelle on lit.
// Parfois une carte Turbo : 4 expressions à finir d'affilée, 15 secondes chacune, 1 point.
function drawCard(st, rand) {
  const P = packs(st.opts), seen = new Set(st.used.map(norm)), r = rand();
  if (r < 0.12) {
    const list = [0, 1, 2, 3].map(() => drawFrom(st, rand, ["turbo"]).p);
    return { turbo: list, k: 0, p: list[0], v: 1 };
  }
  const mine = P.custom.filter((p) => !seen.has(norm(p))).length;
  const lv = mine >= 3 && rand() < 0.35 ? ["custom"] : r < 0.47 ? ["n1"] : r < 0.79 ? ["n2"].concat(P.piment ? ["piment"] : []) : ["n3"];
  const themes = [0, 1, 2].map(() => drawFrom(st, rand, lv));
  const pick = Math.floor(rand() * 3);
  return { themes: themes.map((x) => x.p), pick, p: themes[pick].p, v: themes[0].v };
}

// ---------- déroulement ----------
const T = (st) => st.tm.length;
// qui répond et qui lit pour ce tour
function roles(st) {
  if (st.mode === "trio") {
    st.readers = [st.tm[st.turn].m[0]];
    st.answering = st.tm.filter((_, i) => i !== st.turn).map((t) => t.m[0]);
    return;
  }
  const team = st.tm[st.turn], small = Math.min(...st.tm.map((t) => t.m.length));
  st.answering = [...team.m];
  if (team.m.length > small) { // équipe plus nombreuse : un joueur se repose, chacun son tour
    team.rest = ((team.rest ?? -1) + 1) % team.m.length;
    st.answering.splice(team.rest, 1);
  }
  st.readers = st.tm[(st.turn + 1) % T(st)].m;
}
function newTurn(st, env) {
  Object.assign(st, { pot: 0, won: 0 });
  roles(st);
  newCard(st, env);
}
function newCard(st, env) {
  Object.assign(st, { sealed: {}, ans: null, ok: null, hint: null, autoAt: 0, rid: Math.floor(env.rand() * 1e9).toString(36) });
  st.card = drawCard(st, env.rand);
  if (st.opts.choose && st.card.themes) { st.phase = "choose"; st.deadline = 0; return; } // variante : l'équipe qui lit choisit la phrase de la carte
  write(st, env);
}
function write(st, env) {
  st.phase = "write";
  st.deadline = st.card.turbo ? env.now + TURBO_S * 1000 : st.opts.timer ? env.now + st.opts.timer * 1000 : 0;
}
// on n'attend pas un joueur parti
export const waitingFor = (st, env) => st.answering.filter((u) => isBot(st, u) || env.online(u) || st.sealed[u]);
function reveal(st, env) {
  st.ans = {};
  for (const u of st.answering) if (st.sealed[u]) st.ans[u] = unseal(st.sealed[u]);
  st.sealed = {}; st.deadline = 0; st.phase = "reveal";
  const need = waitingFor(st, env);
  st.ok = need.length >= 2 && need.every((u) => st.ans[u]) && allSame(need.map((u) => st.ans[u]));
  st.log = [...(st.log || []), { p: st.card.turbo ? `Turbo ${st.card.k + 1}/4 : ${st.card.p}` : st.card.p, t: st.turn, ok: st.ok, a: st.answering.map((u) => st.ans[u] || "—") }].slice(-40);
  if (!st.ok) { st.lost = st.mode === "trio" ? st.won : st.pot; st.pot = 0; st.won = 0; return; }
  if (st.card.turbo && st.card.k < 3) { st.autoAt = env.now + 2500; return; } // phrase suivante de la carte Turbo
  st.pot += st.card.v; st.won++;
}
function passTurn(st, env) {
  st.turn = (st.turn + 1) % T(st);
  newTurn(st, env);
}
function finish(st, i) {
  Object.assign(st, { phase: "end", deadline: 0, win: i });
  st.games = [...(st.games || []), { mode: st.mode, win: st.mode === "trio" ? st.tm[i].n : st.tm[i].n }].slice(-20);
}
// L'équipe garde ce qu'elle a gagné (à 3 : le Juge prend ses pénalités).
function bank(st, env) {
  const t = st.tm[st.turn];
  if (st.mode === "trio") { t.pen += st.won; if (t.pen >= PENALTIES) return finish(st, st.turn); }
  else { t.pts += st.pot; if (t.pts >= st.opts.goal) return finish(st, st.turn); }
  passTurn(st, env);
}

// Applique une action d'un joueur. Renvoie true si elle est acceptée.  env : { host, now, rand, online(uid) }
export function apply(st, env, uid, a) {
  const isHost = uid === env.host, inGame = playing(st) && st.tm.some((t) => t.m.includes(uid));
  const answering = playing(st) && st.answering.includes(uid);
  switch (a.t) {
    case "hi":
      if (st.seats.includes(uid)) return false;
      st.seats.push(uid);
      if (!playing(st)) place(st, env.online, uid);
      return true;
    case "seat": // changer d'équipe dans le salon
      if (playing(st) || ![0, 1, 2].includes(a.team) || !st.seats.includes(uid)) return false;
      st.team[uid] = a.team;
      return true;
    case "mix":
      if (!isHost || playing(st)) return false;
      mix(st, env.online, env.rand);
      return true;
    case "opts":
      if (!isHost || playing(st)) return false;
      if (GOALS.includes(a.goal)) st.opts.goal = a.goal;
      if (TIMERS.includes(a.timer)) st.opts.timer = a.timer;
      if (typeof a.piment === "boolean") st.opts.piment = a.piment;
      if (typeof a.choose === "boolean") st.opts.choose = a.choose;
      if (typeof a.custom === "string") st.opts.custom = cleanCustom(a.custom);
      return true;
    case "bots": { // un joueur de test de plus, pour essayer seul
      if (!isHost || playing(st) || seated(st, env.online).length >= MAX) return false;
      const free = BOT_NAMES.filter((x) => !Object.values(st.bots).includes(x)), u = "bot-" + Math.floor(env.rand() * 1e9).toString(36);
      st.bots[u] = free[0] || "Robot"; st.seats.push(u); place(st, env.online, u);
      return true;
    }
    case "nobots":
      if (!isHost || playing(st)) return false;
      st.seats = st.seats.filter((u) => !isBot(st, u)); st.bots = {};
      return true;
    case "start": {
      if (!isHost || playing(st) || startProblem(st, env.online)) return false;
      const all = seated(st, env.online);
      if (all.length === 3) { st.mode = "trio"; st.tm = all.map((u) => ({ n: u, m: [u], pts: 0, pen: 0 })); }
      else { st.mode = "teams"; st.tm = lobbyTeams(st, env.online).map((m, n) => ({ n, m, pts: 0, pen: 0 })).filter((t) => t.m.length); }
      Object.assign(st, { turn: Math.floor(env.rand() * st.tm.length), log: [], win: null, lost: 0 });
      newTurn(st, env);
      return true;
    }
    case "lobby":
      if (!isHost || st.phase === "lobby") return false;
      Object.assign(st, { phase: "lobby", deadline: 0, sealed: {} });
      return true;
    case "choose":
      if (st.phase !== "choose" || a.rid !== st.rid || !(st.readers.includes(uid) || isHost) || ![0, 1, 2].includes(a.i)) return false;
      st.card.pick = a.i; st.card.p = st.card.themes[a.i];
      write(st, env);
      return true;
    case "answer": {
      const t = cleanAnswer(a.text);
      if (st.phase !== "write" || a.rid !== st.rid || !answering || !t) return false;
      st.sealed[uid] = seal(t);
      if (waitingFor(st, env).every((u) => st.sealed[u])) reveal(st, env);
      return true;
    }
    case "joker": { // on sacrifie un point déjà gagné pour annoncer la première lettre de sa réponse
      const l = String(a.letter || "").trim().toUpperCase();
      if (st.phase !== "write" || a.rid !== st.rid || !answering || st.mode !== "teams" || st.hint || st.card.turbo || st.tm[st.turn].pts < 1 || !/^[\p{L}\p{N}]$/u.test(l)) return false;
      st.tm[st.turn].pts--; st.hint = { u: uid, l };
      return true;
    }
    case "reveal": // l'hôte n'attend plus les retardataires
      if (st.phase !== "write" || a.rid !== st.rid || !isHost || !Object.keys(st.sealed).length) return false;
      reveal(st, env);
      return true;
    case "bank":
      if (st.phase !== "reveal" || a.rid !== st.rid || !st.ok || st.autoAt || !(answering || isHost)) return false;
      bank(st, env);
      return true;
    case "more": // tenter une carte de plus
      if (st.phase !== "reveal" || a.rid !== st.rid || !st.ok || st.autoAt || !(answering || isHost)) return false;
      newCard(st, env);
      return true;
    case "next": // carte ratée : la main passe
      if (st.phase !== "reveal" || a.rid !== st.rid || st.ok || !(inGame || isHost)) return false;
      passTurn(st, env);
      return true;
  }
  return false;
}

// Ce que l'arbitre fait tout seul avec le temps : fin du chrono, phrase suivante d'une carte Turbo.
export function tick(st, env) {
  if (st.phase === "write" && st.deadline && env.now >= st.deadline) { reveal(st, env); return true; }
  if (st.phase === "reveal" && st.autoAt && env.now >= st.autoAt) {
    st.card.k++; st.card.p = st.card.turbo[st.card.k];
    Object.assign(st, { sealed: {}, ans: null, ok: null, autoAt: 0, rid: Math.floor(env.rand() * 1e9).toString(36) });
    write(st, env);
    return true;
  }
  return false;
}

// ---------- joueurs de test ----------
export const BOT_NAMES = ["Robert le Robot", "Bip-Bip", "Gégé 3000", "Mme Michu", "Le Grille-Pain", "Ordi-Nathalie", "Bidule", "R2-Dédé", "Zigouigoui"];
const BOT_WORDS = ["chocolat", "un chat", "la mer", "maman", "pizza", "Paris"];
const human = (st, env, list) => list.some((u) => !isBot(st, u) && env.online(u));
// Le coup qu'un joueur de test doit jouer maintenant, ou null.
export function botMove(st, env) {
  if (st.phase === "choose") { const u = st.readers.find((x) => isBot(st, x)); return u && !human(st, env, st.readers) ? { u, a: { t: "choose", rid: st.rid, i: Math.floor(env.rand() * 3) } } : null; }
  if (st.phase === "write") {
    const u = st.answering.find((x) => isBot(st, x) && !st.sealed[x]);
    if (!u) return null;
    const h = [...st.card.p].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);
    return { u, a: { t: "answer", rid: st.rid, text: BOT_WORDS[(h + (env.rand() < 0.6 ? 0 : 1)) % BOT_WORDS.length] } };
  }
  if (st.phase === "reveal" && st.ok && !st.autoAt && !human(st, env, st.answering)) {
    const u = st.answering.find((x) => isBot(st, x));
    return u ? { u, a: { t: st.pot >= 2 || env.rand() < 0.5 ? "bank" : "more", rid: st.rid } } : null;
  }
  return null;
}
