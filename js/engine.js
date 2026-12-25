// Les règles du jeu, sans affichage ni réseau. Seul l'appareil de l'hôte (l'arbitre) exécute apply().
//
// À 4 et plus : 2 à 4 équipes jouent chacune leur tour. L'équipe suivante lit la phrase, et ceux qui jouent doivent donner
// la même réponse : à voix haute, au GO d'un « 3, 2, 1, GO », ou en l'écrivant chacun sur son téléphone. Tous pareil : la carte est
// gagnée, et l'équipe encaisse ou tente la suivante (dont on voit déjà la valeur). Raté : elle perd les cartes du tour.
// Première équipe à 7 points. À 3 : un Juge lit, et prend une pénalité quand les deux autres disent pareil ; 5 et il perd.
// À 2 : ensemble, le plus de points possible avant cinq ratés ; on choisit la valeur de chaque carte, et l'Éclair est un bonus qui rend un raté. Sans téléphone (solo) : un seul écran pour tout le monde.
import { PACKS } from "./prompts.js";

export const GAME = "pile-pareil", VERSION = 3;
export const MAX = 12, TEAM_MAX = 4, PENALTIES = 5, LIVES = 5, FLASH_S = 45;
// « 3, 2, 1, GO » : un temps bien régulier, plus rapide pour une Éclair. LEAD laisse à l'ordre le temps d'arriver sur tous les écrans.
const LEAD = 350;
export const beat = (st) => (st.card.flash ? 600 : 900);
export const GOALS = [5, 7, 10], TIMERS = [0, 30, 60];
export const TEAMS = [
  { name: "Les Rayures", c: "#FF7DB4", pat: "stripes" },
  { name: "Les Petits Pois", c: "#5CCB7A", pat: "dots" },
  { name: "Les Zigzags", c: "#A78BFA", pat: "zigzag" },
  { name: "Les Carreaux", c: "#4FC3E8", pat: "checks" },
];

// ---------- lire une phrase ---------- genre : txt (à écrire), num (chiffre), who (un joueur), pick (des boutons)
export function parse(raw) {
  let t = String(raw ?? "").replace(/^\^/, ""), k = "txt", o = null;
  if (t[0] === "#") { k = "num"; t = t.slice(1); if (/:$/.test(t)) t += " ___"; }
  else if (t[0] === "@") { k = "who"; t = t.slice(1); }
  const m = t.match(/^(.*\S)\s*\[([^\]]+)\]$/);
  if (m) { k = "pick"; t = m[1]; o = m[2].split("|").map((x) => x.trim()); }
  else if (k === "txt" && /\?$/.test(t)) {
    const two = t.replace(/\s*\?$/, "").split(" ou ");
    if (two.length === 2 && two.every((x) => x.length <= 28)) { k = "pick"; o = two.map((x) => x[0].toUpperCase() + x.slice(1)); }
  }
  return { t, k, o };
}

// ---------- comparer deux réponses ----------
export const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const STOP = new Set("le la les l un une des du de d au aux mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs en et a".split(" "));
const NUM = Object.fromEntries("zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dixsept dixhuit dixneuf vingt".split(" ").map((w, i) => [i, w]));
Object.assign(NUM, { 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante", 70: "soixantedix", 80: "quatrevingt", 90: "quatrevingtdix", 100: "cent", 1000: "mille" });
const WORDNUM = Object.fromEntries(Object.entries(NUM).map(([n, w]) => [w, n]));
// unités qu'on oublie dans une réponse chiffrée : « 2 € », « deux euros » et « 2 » vont ensemble
const UNITS = new Set("euro euros e centime centimes fois an ans heure heures h minute minutes min mn seconde secondes jour jours semaine semaines degre degres kilo kilos kg km metre metres litre litres verre verres enfant enfants pourcent".split(" "));
// le même mot, en court et en long
const SHORT = { television: "tele", refrigerateur: "frigo", frigidaire: "frigo", cinema: "cine", restaurant: "resto", ordinateur: "ordi", photographie: "photo", appartement: "appart", football: "foot", basketball: "basket", handball: "hand", velociraptor: "raptor", motocyclette: "moto", automobile: "auto", professeur: "prof", mathematique: "math", nounours: "ourson", pates: "pate", mac: "macdo", mcdo: "macdo", mcdonald: "macdo", macdonald: "macdo", ok: "daccord" };
// « Les Chats ! », « un chat » et « chat » donnent la même clé : sans articles, sans accents, sans pluriel, sans espaces.
export function answerKey(s) {
  let w = norm(String(s ?? "").replace(/(\d)[,.](\d)/g, "$1 $2").replace(/%/g, " pourcent").replace(/(\d)([a-z€])/gi, "$1 $2")).split(" ").filter(Boolean);
  w = w.join(" ").replace(/\b(dix|soixante|quatre vingt|quatre vingts) (sept|huit|neuf|dix)\b/g, (_, a, b) => a.replace(/ /g, "") + b).replace(/\bquatre vingts?\b/g, "quatrevingt").split(" ");
  w = w.map((x) => (WORDNUM[x] ? NUM[WORDNUM[x]] : NUM[x] || x)); // 20 et « vingt » donnent la même chose
  if (w.some((x) => WORDNUM[x] || /^\d+$/.test(x))) w = w.filter((x) => !UNITS.has(x));
  const kept = w.filter((x) => !STOP.has(x));
  if (kept.length) w = kept;
  return w.map((x) => (x.length > 3 ? x.replace(/(s|x)$/, "") : x)).map((x) => SHORT[x] || x).join("");
}
// Nombre de fautes entre deux mots. Dans un mot court, une lettre remplacée compte double : « château » n'est pas « chapeau ».
function lev(a, b, sub) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : sub));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Même réponse : même clé, ou une faute de frappe à partir de 6 lettres (deux à partir de 10), en gardant la première lettre.
export function same(x, y) {
  const a = answerKey(x), b = answerKey(y);
  if (!a || !b) return false;
  if (a === b) return true;
  const m = Math.min(a.length, b.length), tol = m >= 10 ? 2 : m >= 6 ? 1 : 0;
  return tol > 0 && a[0] === b[0] && !/\d/.test(a + b) && lev(a, b, m < 8 ? 2 : 1) <= tol;
}
export const allSame = (list) => list.length > 1 && list.every((t) => same(list[0], t));

// ---------- état de la salle ----------
export function newRoom() {
  return { game: GAME, v: VERSION, seq: 0, phase: "lobby", seats: [], bots: {}, team: {}, opts: { goal: 7, timer: 0, voice: true, kids: false, piment: false, choose: false, custom: [] }, used: "", done: {}, games: [] };
}
export function shuffle(a, rand = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const isBot = (st, u) => !!(st.bots && st.bots[u]);
export const playing = (st) => ["choose", "play", "reveal"].includes(st.phase);
export const seated = (st, online) => (st.seats || []).filter((u) => isBot(st, u) || online(u)).slice(0, MAX);
export const lobbyTeams = (st, online) => { const t = TEAMS.map(() => []); for (const u of seated(st, online)) t[st.team[u] ?? 0].push(u); return t; };
export const wanted = (n) => (n >= 10 ? 4 : n >= 7 ? 3 : 2); // combien d'équipes pour n joueurs

export function startProblem(st, online) {
  const n = seated(st, online).length;
  if (n < 2) return "Il faut au moins 2 joueurs";
  if (n < 4) return null; // à 2 et à 3, pas d'équipes
  const t = lobbyTeams(st, online).filter((x) => x.length);
  if (t.length < 2) return "Il faut au moins 2 équipes";
  if (t.some((x) => x.length < 2)) return "Il faut 2 joueurs au moins par équipe";
  if (t.some((x) => x.length > TEAM_MAX)) return `${TEAM_MAX} joueurs au plus par équipe`;
  return null;
}
// Un nouveau venu va dans l'équipe la moins nombreuse. S'il se retrouve seul (une équipe de plus vient de se créer), un joueur le rejoint.
function place(st, online, u) {
  const l = lobbyTeams(st, online).map((x) => x.filter((v) => v !== u)), t = l.map((x) => x.length), n = t.reduce((a, b) => a + b, 0) + 1;
  const k = Math.max(wanted(n), ...t.map((x, i) => (x ? i + 1 : 0)));
  let best = 0;
  for (let i = 1; i < k; i++) if (t[i] < t[best]) best = i;
  st.team[u] = best;
  const big = t.indexOf(Math.max(...t));
  if (!t[best] && n > 4 && t[big] > 2) st.team[l[big].at(-1)] = best;
}

export function cleanCustom(text) {
  const seen = new Set();
  return String(text).split(/\n+/).map((p) => p.replace(/\s+/g, " ").trim().slice(0, 80)).filter((p) => p && !seen.has(norm(p)) && seen.add(norm(p)))
    .map((p) => p.replace(/_{2,}|…$/g, "___")).map((p) => (/___|\?$|\]$|^#/.test(p) ? p : p.replace(/\s*:$/, "") + " : ___")).slice(0, 60);
}
const cleanAnswer = (t) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
// Les réponses ne sont pas lisibles à l'œil nu dans l'état partagé avant la révélation.
export const seal = (t) => [...encodeURIComponent(t)].reverse().join("");
export const unseal = (s) => { try { return decodeURIComponent([...s].reverse().join("")); } catch { return ""; } };

// ---------- les cartes ----------
// Les phrases déjà vues sont gardées en tout petit (3 signes chacune) pour ne pas alourdir le réseau.
export const mark = (p) => { let h = 7; for (const c of norm(p)) h = (h * 31 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, "0"); };
const seen = (st, p) => { const m = mark(p); for (let i = 0; i < st.used.length; i += 3) if (st.used.startsWith(m, i)) return true; return false; };
function pack(st, name) {
  const o = st.opts;
  if (name === "custom") return o.custom || [];
  let l = PACKS[name];
  if (name === "n1") l = [...l, ...PACKS.debat];
  if (name === "n2" && o.piment && !o.kids) l = [...l, ...PACKS.piment, ...PACKS.piment]; // deux fois : pour qu'on en voie
  if (o.kids) l = l.filter((p) => p[0] !== "^");
  if (st.mode === "duo") l = l.filter((p) => !["who", "pick"].includes(parse(p).k)); // à deux, un choix entre deux réponses se joue à pile ou face
  return l;
}
function drawFrom(st, rand, name, avoid = []) {
  const all = pack(st, name).filter((p) => !avoid.includes(p));
  let fresh = all.filter((p) => !seen(st, p));
  if (!fresh.length) { const gone = new Set(all.map(mark)); st.used = (st.used.match(/.../g) || []).filter((m) => !gone.has(m)).join(""); fresh = all; }
  return fresh[Math.floor(rand() * fresh.length)];
}
const see = (st, p) => { if (!seen(st, p)) st.used = (st.used + mark(p)).slice(-2400); };
// Une carte est tirée un coup d'avance : on voit donc le dos de la suivante (sa valeur) avant de décider de tenter.
function drawCard(st, rand, want) {
  const r = rand(), v = want || (r < 0.36 ? 1 : r < 0.66 ? 2 : r < 0.84 ? 3 : 0), sym = Math.floor(rand() * 3), list = [];
  if (!v) { while (list.length < 4) { const p = drawFrom(st, rand, "flash", list); list.push(p); see(st, p); } return { v: 1, flash: true, sym, list }; }
  const mine = (st.opts.custom || []).filter((p) => !seen(st, p)).length, three = st.opts.choose && st.mode !== "duo"; // à deux, personne en face pour choisir la pire
  for (let i = 0; i < (three ? 3 : 1); i++) list.push(v === 2 && mine > i && rand() < 0.5 ? drawFrom(st, rand, "custom", list) : drawFrom(st, rand, "n" + v, list));
  if (!three) see(st, list[0]);
  return { v, sym, list, pick: 0 };
}
export const need = (st) => (st.card.flash ? 4 : 1);
export const phrase = (st, k = st.k || 0) => parse(st.card.flash ? st.card.list[k] : st.card.list[st.card.pick]);

// ---------- déroulement ----------
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const isBoss = (st, env, u) => env.boss(u);
// ce qui est en jeu ce tour-ci : des points, ou des pénalités à 3
export const stake = (st) => { const w = [...st.won, ...(st.phase === "reveal" && st.ok ? [st.card.v] : [])]; return st.mode === "trio" ? w.length : sum(w); };
export const canJoker = (st) => st.phase === "play" && st.mode === "teams" && !st.hint && !st.go && !st.card.flash && phrase(st).k === "txt" && st.tm[st.turn].cards.length > 0;

function roles(st) {
  if (st.mode === "duo") { st.readers = []; st.answering = [...st.tm[0].m]; return; }
  if (st.solo) { st.readers = []; st.answering = []; return; }
  if (st.mode === "trio") { st.readers = [...st.tm[st.turn].m]; st.answering = st.tm.filter((_, i) => i !== st.turn).map((t) => t.m[0]); return; }
  const team = st.tm[st.turn], n = Math.min(3, ...st.tm.map((t) => t.m.length)); // équipes inégales : autant de réponses partout, chacun se repose à son tour
  team.from = ((team.from ?? -1) + 1) % team.m.length;
  st.answering = team.m.length > n ? team.m.map((_, i) => team.m[(team.from + i) % team.m.length]).slice(0, n) : [...team.m];
  st.readers = [...st.tm[(st.turn + 1) % st.tm.length].m];
}
function newTurn(st, env) { st.won = []; newCard(st, env); }
function newCard(st, env) {
  roles(st);
  Object.assign(st, { sealed: {}, ans: null, ok: null, good: 0, grant: [], hint: null, go: 0, k: 0, deadline: 0, rid: Math.floor(env.rand() * 1e9).toString(36) });
  st.card = st.next || drawCard(st, env.rand, 1);
  st.next = drawCard(st, env.rand);
  if (st.card.list.length === 3) { st.phase = "choose"; return; }
  play(st, env);
}
function play(st, env) {
  st.phase = "play";
  st.deadline = st.voice ? 0 : st.card.flash ? env.now + FLASH_S * 1000 : st.opts.timer ? env.now + st.opts.timer * 1000 : 0;
}
const here = (st, env, u) => isBot(st, u) || env.online(u);
const filled = (st, u) => (st.sealed[u] || []).length >= need(st);
export const waitingFor = (st, env) => st.answering.filter((u) => here(st, env, u) || filled(st, u)); // on n'attend pas un absent

function verdict(st, ok) {
  st.ok = ok; st.phase = "reveal"; st.deadline = 0;
  st.log = [...(st.log || []), { p: st.card.flash ? st.card.list : [st.card.list[st.card.pick]], v: st.card.v, t: st.turn, ok, good: st.good, u: st.answering, a: st.voice ? null : st.answering.map((u) => st.ans[u]) }].slice(-40);
}
function matches(st) { // combien de phrases de suite sont pareilles
  let g = 0;
  while (g < need(st) && (st.grant.includes(g) || allSame(st.who.map((u) => st.ans[u][g] || "")))) g++;
  return g;
}
function reveal(st, env) {
  const w = waitingFor(st, env);
  st.ans = Object.fromEntries(st.answering.map((u) => [u, (st.sealed[u] || []).map(unseal)]));
  st.who = w.length > 1 ? w : st.answering; st.sealed = {}; st.good = matches(st);
  verdict(st, st.good === need(st));
}
// À deux, pas d'adversaire à narguer : on choisit la valeur de la carte suivante (sauf quand c'est une Éclair, un bonus tombé du ciel).
function pickNext(st, env, v) {
  if (![1, 2, 3].includes(v) || st.next.flash || st.next.v === v) return;
  if (st.used.endsWith(mark(st.next.list[0]))) st.used = st.used.slice(0, -3); // la phrase écartée n'a pas été vue
  st.next = drawCard(st, env.rand, v);
}
function passTurn(st, env) { st.turn = (st.turn + 1) % st.tm.length; newTurn(st, env); }
function finish(st, i) {
  Object.assign(st, { phase: "end", deadline: 0, win: i });
  st.games = [...(st.games || []), { mode: st.mode, win: st.tm[i].n }].slice(-20);
}

// Applique une action. Renvoie true si elle est acceptée.  env : { boss(uid), tv(uid), now, rand, online(uid) }
export function apply(st, env, uid, a) {
  const boss = env.boss(uid), tv = env.tv(uid), on = playing(st), nobody = (l) => !l.some((u) => !isBot(st, u) && env.online(u));
  const mayPlay = on && (st.answering.includes(uid) || tv || (boss && nobody(st.answering))); // l'équipe qui joue
  const mayBet = mayPlay || (on && st.mode === "teams" && st.tm[st.turn].m.includes(uid)); // encaisser ou tenter : toute l'équipe, même celui qui se repose
  const mayJudge = on && (tv || (st.mode === "duo" ? st.answering : st.readers).includes(uid) || (boss && nobody(st.readers))); // celle qui lit
  const now = a.rid === st.rid;
  switch (a.t) {
    case "hi":
      if (tv || st.seats.includes(uid)) return false;
      st.seats.push(uid);
      place(st, env.online, uid);
      return true;
    case "seat":
      if (on || !TEAMS[a.team] || !st.seats.includes(uid)) return false;
      st.team[uid] = a.team;
      return true;
    case "mix": { // le tirage au sort des équipes
      const all = shuffle(seated(st, env.online), env.rand), k = wanted(all.length), off = Math.floor(env.rand() * k);
      if (!boss || on || all.length < 4) return false;
      all.forEach((u, i) => (st.team[u] = (i + off) % k));
      st.order = all; st.draw = a.id || 1;
      return true;
    }
    case "opts":
      if (!boss || on) return false;
      if (GOALS.includes(a.goal)) st.opts.goal = a.goal;
      if (TIMERS.includes(a.timer)) st.opts.timer = a.timer;
      for (const k of ["voice", "kids", "piment", "choose"]) if (typeof a[k] === "boolean") st.opts[k] = a[k];
      if (a.kids) st.opts.piment = false; if (a.piment) st.opts.kids = false;
      if (typeof a.custom === "string") st.opts.custom = cleanCustom(a.custom);
      return true;
    case "bots": {
      if (!boss || on || seated(st, env.online).length >= MAX) return false;
      const free = BOT_NAMES.filter((x) => !Object.values(st.bots).includes(x)), u = "bot-" + Math.floor(env.rand() * 1e9).toString(36);
      st.bots[u] = free[0] || "Robot"; st.seats.push(u); place(st, env.online, u);
      return true;
    }
    case "nobots":
      if (!boss || on) return false;
      st.seats = st.seats.filter((u) => !isBot(st, u)); st.bots = {};
      return true;
    case "start": {
      const solo = tv && a.solo >= 1 && a.solo <= TEAMS.length ? Math.floor(a.solo) : 0; // sans téléphone : juste un nombre d'équipes
      if (!boss || on || (!solo && startProblem(st, env.online))) return false;
      const all = seated(st, env.online), T = (n, m) => ({ n, m, pts: 0, pen: 0, cards: [], best: 0 });
      st.solo = !!solo; st.duo = solo === 1;
      if (solo) { st.mode = solo === 1 ? "duo" : "teams"; st.tm = Array.from({ length: solo }, (_, i) => T(i, [])); }
      else if (all.length === 2) { st.mode = "duo"; st.tm = [T(0, all)]; }
      else if (all.length === 3) { st.mode = "trio"; st.tm = shuffle(all, env.rand).map((u) => T(u, [u])); }
      else { st.mode = "teams"; st.tm = lobbyTeams(st, env.online).map((m, n) => T(n, m)).filter((t) => t.m.length); }
      st.voice = !!solo || (st.opts.voice && !all.some((u) => isBot(st, u))); // un robot ne sait pas parler
      Object.assign(st, { gid: Math.floor(env.rand() * 1e9).toString(36), turn: Math.floor(env.rand() * st.tm.length), log: [], win: null, lives: LIVES, miss: null, next: null, say: null });
      newTurn(st, env);
      return true;
    }
    case "lobby":
      if (!boss || st.phase === "lobby") return false;
      Object.assign(st, { phase: "lobby", deadline: 0, sealed: {} });
      return true;
    case "choose":
      if (st.phase !== "choose" || !now || !mayJudge || ![0, 1, 2].includes(a.i)) return false;
      st.card.pick = a.i; see(st, st.card.list[a.i]);
      play(st, env);
      return true;
    case "answer": { // à l'écrit ; pour une carte Éclair, on renvoie à chaque fois toutes ses réponses, dans l'ordre (rien ne se perd en route)
      const l = (Array.isArray(a.list) ? a.list : []).slice(0, 4).map(cleanAnswer);
      if (st.phase !== "play" || st.voice || !now || !st.answering.includes(uid) || !l.length || l.some((t) => !t) || l.length > need(st)) return false;
      if (l.length < (st.sealed[uid] || []).length) return false;
      st.sealed[uid] = l.map(seal);
      if (waitingFor(st, env).every((u) => filled(st, u))) reveal(st, env);
      return true;
    }
    case "go": // à voix haute : « 3, 2, 1, GO » sur tous les écrans, pour chaque phrase, même d'une Éclair
      if (st.phase !== "play" || !st.voice || !now || st.go || !(mayPlay || mayJudge)) return false;
      st.go = env.now + LEAD + 3 * beat(st);
      return true;
    case "judge": // à voix haute : l'équipe qui lit dit si c'était pareil
      if (st.phase !== "play" || !st.voice || !now || !mayJudge || !st.go || (st.card.flash && a.k !== st.k)) return false;
      if (a.ok) { st.good++; if (st.card.flash && st.k < 3) { st.k++; st.go = 0; return true; } }
      verdict(st, !!a.ok);
      return true;
    case "fix": { // on corrige : l'équipe qui lit accorde une réponse presque pareille, ou s'est trompée de bouton
      if (st.phase !== "reveal" || !now || !mayJudge) return false;
      const l = st.log[st.log.length - 1];
      if (st.voice) { st.ok = !st.ok; st.good = st.ok ? need(st) : 0; }
      else { if (st.ok || !st.who.every((u) => st.ans[u][st.good])) return false; st.grant.push(st.good); st.good = matches(st); st.ok = st.good === need(st); }
      l.ok = st.ok; l.good = st.good;
      return true;
    }
    case "joker": { // une carte déjà encaissée contre la première lettre de sa réponse ; interdit sur les choix et les chiffres
      const l = String(a.letter || "").trim().toUpperCase(), t = st.tm && st.tm[st.turn];
      if (!now || !mayPlay || !canJoker(st) || (!st.voice && !/^\p{L}$/u.test(l))) return false;
      t.cards.sort((x, y) => x - y); t.cards.shift(); t.pts = sum(t.cards);
      st.hint = { u: uid, l: st.voice ? "" : l };
      return true;
    }
    case "reveal": // on n'attend plus les retardataires
      if (st.phase !== "play" || st.voice || !now || !boss || !Object.keys(st.sealed).length) return false;
      reveal(st, env);
      return true;
    case "bank": {
      if (st.phase !== "reveal" || !now || !st.ok || st.mode === "duo" || !mayBet) return false;
      const t = st.tm[st.turn]; st.won.push(st.card.v); t.best = Math.max(t.best, st.won.length);
      if (st.mode === "trio") { t.pen += st.won.length; if (t.pen >= PENALTIES) return finish(st, st.turn), true; }
      else { t.cards.push(...st.won); t.pts = sum(t.cards); if (t.pts >= st.opts.goal) return finish(st, st.turn), true; }
      passTurn(st, env);
      return true;
    }
    case "more": // tenter la carte suivante
      if (st.phase !== "reveal" || !now || !st.ok || !mayBet) return false;
      if (st.mode === "duo") { const t = st.tm[0]; t.cards.push(st.card.v); t.pts = sum(t.cards); st.won.push(st.card.v); t.best = Math.max(t.best, st.won.length); if (st.card.flash) st.lives = Math.min(LIVES, st.lives + 1); pickNext(st, env, a.v); }
      else st.won.push(st.card.v);
      newCard(st, env);
      return true;
    case "next": // carte ratée
      if (st.phase !== "reveal" || !now || st.ok || !(mayPlay || mayJudge || boss)) return false;
      if (st.mode === "duo") { if (!st.card.flash) st.lives--; st.won = []; if (st.lives <= 0) return finish(st, 0), true; pickNext(st, env, a.v); newCard(st, env); return true; }
      if (st.won.length && stake(st) > (st.miss ? st.miss.n : 0)) st.miss = { t: st.turn, n: stake(st) };
      passTurn(st, env);
      return true;
    case "say": // la parlote : une petite bulle au-dessus de sa tête
      if (!on || ![0, 1, 2, 3].includes(a.e) || !st.tm.some((t) => t.m.includes(uid))) return false;
      st.say = { id: a.id || env.now, u: uid, e: a.e, a: st.answering.includes(uid) };
      return true;
  }
  return false;
}

// Ce que l'arbitre fait tout seul : la fin du chrono.
export function tick(st, env) {
  if (st.phase === "play" && st.deadline && env.now >= st.deadline + 700) { reveal(st, env); return true; }
  return false;
}

// Le palmarès de fin : les deux joueurs les plus d'accord, la plus belle série, le raté le plus cher.
export function awards(st) {
  const out = [], pair = {};
  for (const l of st.log || []) if (l.a) for (let i = 0; i < l.u.length; i++) for (let j = i + 1; j < l.u.length; j++) {
    const p = (pair[[l.u[i], l.u[j]].sort().join("|")] ??= [0, 0]);
    l.p.forEach((_, k) => { if (l.a[i][k] && l.a[j][k]) { p[1]++; if (same(l.a[i][k], l.a[j][k])) p[0]++; } });
  }
  const best = Object.entries(pair).filter(([, [g, n]]) => n >= 3 && g >= 2).sort((x, y) => y[1][0] / y[1][1] - x[1][0] / x[1][1] || y[1][0] - x[1][0])[0];
  if (best && Object.keys(pair).length > 1) out.push({ id: "twins", u: best[0].split("|"), g: best[1][0], n: best[1][1] });
  const s = st.tm.map((t, i) => [t.best, i]).sort((x, y) => y[0] - x[0])[0];
  if (s[0] >= 2) out.push({ id: "serie", t: s[1], n: s[0] });
  if (st.miss) out.push({ id: "miss", t: st.miss.t, n: st.miss.n });
  return out;
}

// ---------- robots ----------
export const BOT_NAMES = ["Robert le Robot", "Bip-Bip", "Gégé 3000", "Mme Michu", "Le Grille-Pain", "Ordi-Nathalie", "Bidule", "R2-Dédé", "Zigouigoui", "Turbo Mémé", "Puce"];
const BOT_WORDS = ["chocolat", "un chat", "la mer", "maman", "pizza", "Paris"];
const human = (st, env, list) => list.some((u) => !isBot(st, u) && env.online(u));
// Le coup qu'un robot doit jouer maintenant, ou null. Il copie souvent son coéquipier, pour que la partie avance.
export function botMove(st, env) {
  if (st.phase === "choose") { const u = st.readers.find((x) => isBot(st, x)); return u && !human(st, env, st.readers) ? { u, a: { t: "choose", rid: st.rid, i: Math.floor(env.rand() * 3) } } : null; }
  if (st.phase === "play" && !st.voice) {
    const done = (u) => (st.sealed[u] || []).length;
    const u = st.answering.find((x) => isBot(st, x) && !filled(st, x)); if (!u) return null;
    const k = done(u), other = st.answering.find((x) => x !== u && done(x) > k);
    if (!other && human(st, env, st.answering)) return null; // il laisse l'humain répondre d'abord
    const q = phrase(st, k), pool = q.k === "pick" ? q.o : q.k === "num" ? ["3", "5", "10"] : q.k === "who" ? BOT_NAMES : BOT_WORDS;
    const lucky = parseInt(st.rid, 36) % 10 < 7;
    return { u, a: { t: "answer", rid: st.rid, k, list: [...(st.sealed[u] || []).map(unseal), other && lucky ? unseal(st.sealed[other][k]) : pool[Math.floor(env.rand() * pool.length)]] } };
  }
  if (st.phase === "reveal" && !human(st, env, st.answering)) {
    const u = st.answering.find((x) => isBot(st, x)); if (!u) return null;
    if (!st.ok) return human(st, env, st.tm.flatMap((t) => t.m)) ? null : { u, a: { t: "next", rid: st.rid } };
    return { u, a: { t: st.mode !== "duo" && (stake(st) >= 3 || env.rand() < 0.5) ? "bank" : "more", rid: st.rid } };
  }
  return null;
}
