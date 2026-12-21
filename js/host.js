// L'arbitre : un seul téléphone (l'hôte) applique les règles et écrit l'état. S'il disparaît, un autre prend le relais.
// Les réponses déjà données sont dans l'état (cachées), donc rien ne se perd au changement d'arbitre.
import * as E from "./engine.js";

export function makeHost(net, code, getMembers, botDelay = 2500) {
  let st = null, active = false, busy = false, last = 0, botAt = 0, botFor = "";
  const acts = {}, unsub = {};
  const online = (u) => { if (st && E.isBot(st, u)) return true; const m = getMembers()[u]; return !!m && m.online !== false; };
  const env = () => ({ host: net.uid, now: net.now(), rand: Math.random, online });
  const write = () => { st.seq++; net.writeState(code, st).catch((e) => console.error("écriture", e)); };

  function run(u) {
    const a = acts[u];
    if (!active || !st || !a || !(a.id > (st.done[u] || 0))) return;
    try { E.apply(st, env(), u, a); } catch (err) { console.error("action refusée", err); }
    st.done[u] = a.id; // accusé de réception, même si l'action est refusée
    write();
  }
  function sync() {
    if (!active) return;
    for (const u of Object.keys(getMembers())) if (!unsub[u]) unsub[u] = net.listenAct(code, u, (a) => { acts[u] = a; run(u); });
    // quelqu'un qui part pendant l'écriture : on n'attend plus que les présents
    if (st && st.phase === "write" && Object.keys(st.sealed).length && E.waitingFor(st, env()).every((u) => st.sealed[u])) { E.apply(st, env(), net.uid, { t: "reveal", rid: st.rid }); write(); }
  }
  function stop() { active = false; st = null; Object.values(unsub).forEach((f) => f()); for (const u in unsub) delete unsub[u]; }

  async function become() {
    if (active || busy) return;
    busy = true;
    try {
      const s = await net.readState(code);
      if (!s) st = E.newRoom();
      else if (s.game !== E.GAME) return;
      else st = s;
      if (st.phase === "write" && st.deadline) st.deadline = Math.max(st.deadline, net.now() + 15000);
      active = true; last = Date.now();
      write(); sync();
    } catch (e) { console.error("reprise impossible, nouvel essai", e); setTimeout(() => { busy = false; api.wanted && become(); }, 2000); }
    finally { busy = false; }
  }
  async function tick() {
    if (!active || busy) return;
    const t = Date.now(), gap = t - last; last = t;
    if (gap > 5000) { // téléphone réveillé : quelqu'un a peut-être pris le relais
      busy = true;
      try { const m = await net.getMeta(code); if (m && m.host !== net.uid) return stop(); } catch {} finally { busy = false; }
    }
    if (!active) return;
    const e = env();
    if (E.tick(st, e)) return write();
    const m = E.botMove(st, e); // joueurs de test : ils prennent le temps de réfléchir
    if (!m) { botFor = ""; return; }
    const k = `${st.rid}:${st.phase}:${m.u}`;
    if (k !== botFor) { botFor = k; botAt = t + botDelay * (0.6 + Math.random()); return; }
    if (t < botAt) return;
    botFor = "";
    if (E.apply(st, e, m.u, m.a)) write();
  }
  const api = { become, stop, sync, tick, wanted: false, get active() { return active; } };
  return api;
}
