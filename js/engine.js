// Les règles du jeu, sans affichage ni réseau. Seul le téléphone de l'hôte (l'arbitre) exécute apply().
import { PACKS } from "./prompts.js";

export const GAME = "pile-pareil";
export const VERSION = 1;
export const MIN = 3, MAX = 9;
export const ROUNDS = [5, 8, 10, 15], TIMERS = [0, 30, 60, 90];

// ---------- comparer deux réponses ----------
export const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/gi, "oe").replace(/æ/gi, "ae").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const STOP = new Set("le la les l un une des du de d au aux mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs en et a".split(" "));
const NUM = { 0: "zero", 1: "un", 2: "deux", 3: "trois", 4: "quatre", 5: "cinq", 6: "six", 7: "sept", 8: "huit", 9: "neuf", 10: "dix", 12: "douze", 13: "treize", 100: "cent" };
// « Les Chats ! », « un chat » et « chat » donnent la même clé : sans articles, sans accents, sans pluriel, sans espaces.
export function answerKey(s) {
  let w = norm(s).split(" ").filter(Boolean).map((x) => NUM[x] || x);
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
// Deux réponses « se rejoignent » si elles ont la même clé, ou à une petite faute près pour les mots d'au moins
// 6 lettres (deux fautes à partir de 10), en gardant la première lettre : « lapin » et « sapin » restent séparés.
export function same(x, y) {
  const a = answerKey(x), b = answerKey(y);
  if (!a || !b) return false;
  if (a === b) return true;
  const m = Math.min(a.length, b.length), tol = m >= 10 ? 2 : m >= 6 ? 1 : 0;
  return tol > 0 && a[0] === b[0] && lev(a, b) <= tol;
}
// Une bande « qu'on peut séparer » contient des réponses différentes (regroupées à la main ou à une faute près).
export const splitParts = (ans, g) => { const p = {}; for (const u of g) (p[answerKey(ans[u])] ||= []).push(u); return Object.values(p); };
// Regroupe les réponses : renvoie des listes de joueurs, les plus grosses bandes d'abord.
export function groupAnswers(ans, order) {
  const ids = order.filter((u) => ans[u]), parent = Object.fromEntries(ids.map((u) => [u, u]));
  const find = (u) => (parent[u] === u ? u : (parent[u] = find(parent[u])));
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (same(ans[ids[i]], ans[ids[j]])) parent[find(ids[j])] = find(ids[i]);
  const g = {};
  for (const u of ids) (g[find(u)] ||= []).push(u);
  return sortGroups(Object.values(g), order);
}
const sortGroups = (gs, order) => gs.sort((a, b) => b.length - a.length || order.indexOf(a[0]) - order.indexOf(b[0]));

// Points de la phrase : chaque joueur qui a au moins un jumeau rapporte 1 point. Tout le monde pareil (3 ou plus) : double.
// base = joueurs qui ont un jumeau (sert au pourcentage d'accord, sans le bonus), max = joueurs qui ont répondu.
export function points(groups) {
  const answered = groups.reduce((n, g) => n + g.length, 0), base = groups.filter((g) => g.length > 1).reduce((n, g) => n + g.length, 0);
  const all = answered >= MIN && groups.length === 1;
  return { pts: all ? base * 2 : base, base, max: answered, all };
}
// Le texte affiché pour une bande : la réponse la plus fréquente (la plus courte en cas d'égalité), et les variantes.
export function label(ans, g) {
  const c = {};
  for (const u of g) { const t = String(ans[u]).trim(); c[t] = (c[t] || 0) + 1; }
  const all = Object.keys(c).sort((a, b) => c[b] - c[a] || a.length - b.length);
  return { text: all[0], also: all.slice(1) };
}

// ---------- titres de fin ----------
export const TITLES = [
  [0, "Inconnus à l'arrêt de bus", "Vous venez de vous rencontrer, non ?"],
  [20, "Collègues de la machine à café", "Vous vous dites bonjour, c'est déjà ça."],
  [35, "Cousins du dimanche", "Un air de famille, de loin."],
  [50, "Vieux copains", "Vous avez des souvenirs en commun, ça se voit."],
  [65, "Même longueur d'onde", "Vous finissez les phrases des autres."],
  [80, "Télépathes certifiés", "Un seul cerveau pour toute la bande."],
];
export const percent = (score, max) => (max ? Math.min(100, Math.round((score / max) * 100)) : 0);
export const title = (p) => [...TITLES].reverse().find(([min]) => p >= min);

// ---------- état de la salle ----------
export function newRoom() {
  return { game: GAME, v: VERSION, seq: 0, phase: "lobby", seats: [], bots: {}, opts: { rounds: 10, timer: 0, piment: false, custom: [] }, used: [], done: {}, games: [] };
}
export function shuffle(a, rand = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const isBot = (st, u) => !!(st.bots && st.bots[u]);
export const playing = (st) => st.phase === "write" || st.phase === "reveal";
// Les joueurs de la prochaine phrase : ceux qui sont là, dans l'ordre d'arrivée, 9 au plus.
export const seated = (st, online) => (st.seats || []).filter((u) => isBot(st, u) || online(u)).slice(0, MAX);
export const startProblem = (st, online) => { const n = seated(st, online).length; return n < MIN ? `Il faut au moins ${MIN} joueurs (vous êtes ${n})` : null; };

export function cleanCustom(text) {
  const seen = new Set();
  return String(text).split(/\n+/).map((p) => p.replace(/\s+/g, " ").trim().slice(0, 80)).filter((p) => p && !seen.has(norm(p)) && seen.add(norm(p)))
    .map((p) => (/[….?!:]$/.test(p) ? p : p + "…")).slice(0, 60);
}
const cleanAnswer = (t) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 30);
// Les réponses ne sont pas lisibles à l'œil nu dans l'état partagé avant la révélation.
export const seal = (t) => [...encodeURIComponent(t)].reverse().join("");
export const unseal = (s) => { try { return decodeURIComponent([...s].reverse().join("")); } catch { return ""; } };

export function pool(opts) {
  return [...PACKS.simple, ...PACKS.drole, ...PACKS.absurde, ...(opts.piment ? PACKS.piment : [])];
}
// Une phrase pas encore vue dans cette salle ; les phrases à vous passent souvent en premier.
export function drawPrompt(st, rand = Math.random) {
  const seen = new Set(st.used.map(norm)), fresh = (l) => l.filter((p) => !seen.has(norm(p)));
  const mine = fresh(st.opts.custom || []);
  if (mine.length && rand() < 0.5) return mine[Math.floor(rand() * mine.length)];
  let all = fresh([...pool(st.opts), ...mine]);
  if (!all.length) { st.used = []; all = pool(st.opts); }
  return all[Math.floor(rand() * all.length)];
}

const clock = (st, env) => { st.deadline = st.phase === "write" && st.opts.timer ? env.now + st.opts.timer * 1000 : 0; };

function newRound(st, env) {
  st.ids = seated(st, env.online);
  st.prompt = drawPrompt(st, env.rand);
  st.used = [...st.used, st.prompt].slice(-500);
  Object.assign(st, { phase: "write", rid: Math.floor(env.rand() * 1e9).toString(36), sealed: {}, ans: null, auto: null, groups: null, sel: null });
  clock(st, env);
}
function reveal(st, env) {
  st.ans = {};
  for (const u of st.ids) if (st.sealed[u]) st.ans[u] = unseal(st.sealed[u]);
  st.sealed = {};
  st.auto = groupAnswers(st.ans, st.ids);
  st.groups = st.auto.map((g) => [...g]);
  st.phase = "reveal"; st.deadline = 0;
}
const everyone = (st, env) => st.ids.filter((u) => isBot(st, u) || env.online(u)).every((u) => st.sealed[u]);

// Applique une action d'un joueur. Renvoie true si elle est acceptée.
// env : { host, now, rand, online(uid) }
export function apply(st, env, uid, a) {
  const isHost = uid === env.host, inRound = playing(st) && (st.ids || []).includes(uid);
  switch (a.t) {
    case "hi":
      if (st.seats.includes(uid)) return false;
      st.seats.push(uid);
      return true;
    case "opts":
      if (!isHost || playing(st)) return false;
      if (ROUNDS.includes(a.rounds)) st.opts.rounds = a.rounds;
      if (TIMERS.includes(a.timer)) st.opts.timer = a.timer;
      if (typeof a.piment === "boolean") st.opts.piment = a.piment;
      if (typeof a.custom === "string") st.opts.custom = cleanCustom(a.custom);
      return true;
    case "bots": { // joueurs de test, pour essayer seul : on complète jusqu'à 3, puis un de plus à chaque fois
      if (!isHost || playing(st)) return false;
      const n = seated(st, env.online).length, add = Math.max(1, MIN - n);
      for (let i = 0; i < add && n + i < MAX; i++) {
        const free = BOT_NAMES.filter((x) => !Object.values(st.bots).includes(x)), u = "bot-" + Math.floor(env.rand() * 1e9).toString(36);
        st.bots[u] = free[0] || "Robot"; st.seats.push(u);
      }
      return true;
    }
    case "nobots":
      if (!isHost || playing(st)) return false;
      st.seats = st.seats.filter((u) => !isBot(st, u)); st.bots = {};
      return true;
    case "start":
      if (!isHost || playing(st) || startProblem(st, env.online)) return false;
      Object.assign(st, { score: 0, base: 0, max: 0, round: 0, hist: [], last: null });
      newRound(st, env);
      return true;
    case "lobby":
      if (!isHost || st.phase === "lobby") return false;
      Object.assign(st, { phase: "lobby", deadline: 0, sealed: {} });
      return true;
    case "answer": {
      const t = cleanAnswer(a.text);
      if (st.phase !== "write" || a.rid !== st.rid || !inRound || !t) return false;
      st.sealed[uid] = seal(t);
      if (everyone(st, env)) reveal(st, env);
      return true;
    }
    case "reveal": // l'hôte n'attend plus les retardataires
      if (st.phase !== "write" || a.rid !== st.rid || !isHost || !Object.keys(st.sealed).length) return false;
      reveal(st, env);
      return true;
    case "pick": { // « ces deux réponses veulent dire la même chose » : on touche l'une puis l'autre
      if (st.phase !== "reveal" || a.rid !== st.rid || !(inRound || isHost)) return false;
      const g = st.groups.findIndex((x) => x.includes(a.u));
      if (g < 0) return false;
      if (st.sel == null || !st.groups.some((x) => x.includes(st.sel))) { st.sel = a.u; return true; }
      const h = st.groups.findIndex((x) => x.includes(st.sel));
      st.sel = null;
      if (h === g) return true; // même bande touchée deux fois : on annule
      st.groups[h] = [...st.groups[h], ...st.groups[g]];
      st.groups.splice(g, 1);
      sortGroups(st.groups, st.ids);
      return true;
    }
    case "split": { // on défait un regroupement : chaque réponse différente reprend sa place
      if (st.phase !== "reveal" || a.rid !== st.rid || !(inRound || isHost)) return false;
      const g = st.groups.findIndex((x) => x.includes(a.u));
      if (g < 0) return false;
      const parts = splitParts(st.ans, st.groups[g]);
      if (parts.length < 2) return false;
      st.groups.splice(g, 1, ...parts); st.sel = null;
      sortGroups(st.groups, st.ids);
      return true;
    }
    case "next": {
      if (st.phase !== "reveal" || a.rid !== st.rid || !(inRound || isHost)) return false;
      const p = points(st.groups), best = st.groups[0];
      st.score += p.pts; st.base += p.base; st.max += p.max;
      st.hist.push({ p: st.prompt, w: best ? label(st.ans, best).text : "", n: best ? best.length : 0, pts: p.pts, all: p.all });
      st.round++;
      if (st.round >= st.opts.rounds) {
        st.games = [...(st.games || []), { score: st.score, base: st.base, max: st.max }].slice(-20);
        Object.assign(st, { phase: "end", deadline: 0, sel: null });
      } else newRound(st, env);
      return true;
    }
  }
  return false;
}

export function timeUp(st, env) {
  if (st.phase !== "write" || !st.deadline || env.now < st.deadline) return false;
  reveal(st, env);
  return true;
}

// ---------- joueurs de test ----------
export const BOT_NAMES = ["Robert le Robot", "Bip-Bip", "Gégé 3000", "Mme Michu", "Le Grille-Pain", "Ordi-Nathalie", "Bidule", "R2-Dédé", "Zigouigoui"];
const BOT_WORDS = ["chocolat", "un chat", "la mer", "maman", "dormir", "pizza", "Paris", "rien", "banane", "le chien", "fromage", "bleu"];
// Le joueur de test qui doit répondre maintenant, ou null. Il choisit parmi trois réponses, pour qu'il y ait des bandes.
export function botMove(st, env) {
  if (st.phase !== "write") return null;
  const u = st.ids.find((x) => isBot(st, x) && !st.sealed[x]);
  if (!u) return null;
  const h = [...st.prompt].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);
  return { u, a: { t: "answer", rid: st.rid, text: BOT_WORDS[(h + Math.floor(env.rand() * 3)) % BOT_WORDS.length] } };
}
