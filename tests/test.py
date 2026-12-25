"""Teste tout dans Chrome, sans toucher à Firebase. Captures dans tests/captures/.
Usage : python tests/test.py             (toutes les parties, trois à la fois)
        python tests/test.py voix tele   (seulement celles-là : moteur, ecrit, voix, reprise, tele, solo, ensemble, trio, duo, duovoix, bots)"""
import functools, http.server, os, re, subprocess, sys, threading, time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tests" / "captures"; OUT.mkdir(exist_ok=True)
PARTS = ["tele", "solo", "ecrit", "voix", "reprise", "duo", "duovoix", "ensemble", "moteur", "trio", "bots"]  # les plus longues d'abord

if len(sys.argv) != 2:  # chaque partie dans son propre processus, trois à la fois (au-delà, 8 Go de mémoire ne suivent plus)
    from concurrent.futures import ThreadPoolExecutor
    def one(n): r = subprocess.run([sys.executable, __file__, n], capture_output=True, encoding="utf-8", errors="replace"); return n, r.stdout + r.stderr, r.returncode
    t0 = time.time(); todo = sorted(sys.argv[1:] or PARTS, key=PARTS.index)
    with ThreadPoolExecutor(int(os.environ.get("ENSEMBLE", 3))) as pool: res = list(pool.map(one, todo))
    for n, txt, rc in res: print(f"[{'ok' if rc == 0 else 'ÉCHEC'}] {n}\n   " + "\n   ".join(txt.strip().splitlines()[-14:]))
    print(f"{sum(rc == 0 for *_, rc in res)} parties sur {len(res)} réussies en {time.time() - t0:.0f} s"); sys.exit(any(rc for *_, rc in res))

from playwright.sync_api import sync_playwright
PART, T0 = sys.argv[1], time.time()

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass
class Srv(http.server.ThreadingHTTPServer):
    request_queue_size = 256
    def handle_error(self, *a): pass  # une page fermée en plein chargement
srv = Srv(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
errors = []

def crash(k, e, tb):  # une panne courte à lire : la ligne du test, le message, les erreurs des pages
    while tb.tb_next and "test.py" in tb.tb_next.tb_frame.f_code.co_filename: tb = tb.tb_next
    print(f"ligne {tb.tb_lineno} : {str(e)[:600]}\nerreurs des pages : {errors}")
sys.excepthook = crash

ENGINE = r"""async () => {
  const E = await import('./js/engine.js'), { PACKS } = await import('./js/prompts.js'), bad = [], ok = (c, m) => { if (!c) bad.push(m); };
  const yes = [['Banane','une banane'],['bananes','Banane !'],['Chocolat','chocolta'],['7','sept'],["L'eau",'eau'],['pomme de terre','Pommes de terre'],['Tour Eiffel','la tour eifel'],['Père Noël','pere noel'],['les chats','Chat'],
    ['2 €','deux euros'],['20h','20 heures'],['vingt','20'],['1,20 €','1.20'],['dix-sept','17'],['Chien !','chien'],['la télévision','télé'],['frigo','le réfrigérateur'],['cinéma','ciné'],['parapluie','paraplui'],['Mamie','mamie '],['pop-corn','popcorn'],['Des pâtes','pâtes']];
  const no = [['vélo','bicyclette'],['chat','chien'],['mer','mère'],['rien','bien'],['lapin','sapin'],['poule','poulpe'],['2','3'],['15','16'],['château','chapeau'],['camion','avion'],['1 euro','1 an et 1 euro de plus'],['oui','non'],['',''],['cheval','cheveu']];
  for (const [a, b] of yes) ok(E.same(a, b), `devrait aller ensemble : ${a} / ${b}`);
  for (const [a, b] of no) ok(!E.same(a, b), `ne devrait pas aller ensemble : ${a} / ${b}`);
  // les phrases : pas de doublon, un trou ou une question, des boutons courts, rien du jeu d'origine
  const all = Object.values(PACKS).flat(), txt = all.map((p) => E.norm(E.parse(p).t)), kinds = {};
  ok(new Set(txt).size === all.length, 'en double : ' + all.filter((p, i) => txt.indexOf(txt[i]) !== i).join(' | '));
  for (const [n, l] of Object.entries(PACKS)) for (const p of l) { const q = E.parse(p); kinds[n + ':' + q.k] = (kinds[n + ':' + q.k] || 0) + 1;
    ok(p.length < 90 && (/___/.test(q.t) || /\?$/.test(q.t)), 'sans trou : ' + p); ok(n !== 'flash' || (q.k === 'txt' && /___/.test(q.t)), 'éclair : ' + p); ok(q.k !== 'pick' || (q.o.length === 2 && q.o.every((o) => o && o.length <= 28)), 'choix : ' + p); }
  ok(!all.some((p) => E.parse(p).k === 'pick'), 'question fermée : ' + all.filter((p) => E.parse(p).k === 'pick').join(' | '));
  ok(!txt.some((p) => /mouton|brebis|agneau|troupeau|berger/.test(p)), 'pas de moutons');
  ok(new Set(all.map(E.mark)).size > all.length * 0.98, 'marques en double');
  const stat = { parties: 0, voix: 0, éclair: 0, joker: 0, accordé: 0, tentées: 0, v1: 0, v2: 0, v3: 0 }, R = Math.random;
  for (let n = 0; n < 700; n++) {
    const N = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12][n % 11], solo = n % 9 === 0 ? 1 + (n % 4) : 0, ids = 'abcdefghijkl'.slice(0, N).split(''), on = new Set(ids);
    const st = E.newRoom(); let boss = 'a'; const env = { boss: (u) => u === boss || u === 'tv', tv: (u) => u === 'tv', now: 1000, rand: R, online: (u) => on.has(u) }, go = (u, a) => E.apply(st, env, u, a), mv = (u, a) => go(u, { rid: st.rid, ...a });
    ids.forEach((u) => go(u, { t: 'hi' })); go('tv', { t: 'hi' }); ok(!st.seats.includes('tv'), 'la télé est assise');
    ok(!go('b', { t: 'opts', goal: 5 }), 'réglage par un autre'); go('a', { t: 'opts', voice: n % 2 === 0, choose: n % 5 === 0, kids: n % 7 === 0, goal: [5, 7, 10][n % 3] });
    if (N > 3 && n % 3 === 0) { ok(go('a', { t: 'mix', id: 5 }) && st.draw === 5, 'tirage'); const s = E.lobbyTeams(st, env.online).map((t) => t.length).filter(Boolean); ok(s.length === E.wanted(N) && Math.max(...s) - Math.min(...s) < 2, 'tirage déséquilibré ' + s); }
    ok(!E.startProblem(st, env.online), `équipes de départ à ${N} : ` + E.startProblem(st, env.online));
    ok(!go('b', { t: 'start' }), 'lancée par un autre'); ok(go('a', { t: 'start' }), 'lancement'); if (solo) { go('a', { t: 'lobby' }); ok(go('tv', { t: 'start', solo }), 'sans téléphone'); }
    if (!st.answering) { bad.push(`pas lancée à ${N}`); continue; }
    ok(st.mode === (solo ? (solo === 1 ? 'duo' : 'teams') : N === 2 ? 'duo' : N === 3 ? 'trio' : 'teams'), 'mode'); ok(st.voice === (!!solo || n % 2 === 0), 'voix'); stat.parties++; if (st.voice) stat.voix++;
    boss = 'arbitre'; let k = 0; const P = () => (solo ? 'tv' : st.answering[0]), J = () => (solo ? 'tv' : st.readers[0] || st.answering[0]); // plus aucun joueur n'a les droits du chef
    while (st.phase !== 'end' && k++ < 4000) {
      ok(st.next && st.card !== st.next, 'carte suivante visible'); ok(!st.answering.some((u) => st.readers.includes(u)), 'lecteur qui répond');
      if (st.mode === 'teams' && !solo) ok(st.answering.length === Math.min(3, ...st.tm.map((t) => t.m.length)), 'autant de réponses par équipe');
      if (st.phase === 'choose') { if (st.mode !== 'duo') ok(solo || !mv(P(), { t: 'choose', i: 0 }), 'mauvais choix'); ok(mv(J(), { t: 'choose', i: 2 }), 'choix'); continue; }
      const good = R() < 0.68;
      if (st.phase === 'play') {
        if (st.card.flash) stat.éclair++; else stat['v' + st.card.v]++;
        if (E.canJoker(st) && R() < 0.3) { const t = st.tm[st.turn], c = [...t.cards], q = E.phrase(st).k; ok(q === 'txt', 'joker sur un choix'); ok(mv(P(), { t: 'joker', letter: 'c' }), 'joker'); ok(t.cards.length === c.length - 1 && t.pts === E.sum(c) - Math.min(...c), 'joker payé'); ok(!mv(P(), { t: 'joker', letter: 'c' }), 'deux jokers'); stat.joker++; }
        if (st.voice) {
          if (st.card.flash) { const r = st.rid; for (let i = 0; i < 4 && st.phase === 'play'; i++) { if (i === 1) ok(!mv(J(), { t: 'judge', ok: true, k: 0 }), 'phrase jugée deux fois'); ok(!mv(J(), { t: 'judge', ok: true, k: st.k }), 'éclair jugé avant GO'); ok(mv(P(), { t: 'go' }) && st.go === env.now + 350 + 1800, 'décompte rapide d\'un éclair'); ok(!mv(P(), { t: 'go' }), 'deux décomptes'); ok(mv(J(), { t: 'judge', ok: good || i < 2, k: st.k }), 'juger un éclair'); } ok(st.ok === good, 'verdict éclair'); }
          else { ok(!mv(J(), { t: 'judge', ok: true }), 'jugé avant GO'); ok(mv(P(), { t: 'go' }), '3 2 1'); ok(st.go === env.now + 350 + 2700, 'heure du départ'); if (!solo && st.mode !== 'duo') ok(!mv(P(), { t: 'judge', ok: true }), "l'équipe se juge"); ok(mv(J(), { t: 'judge', ok: good }), 'jugé'); }
        } else {
          if (st.readers[0]) ok(!mv(st.readers[0], { t: 'answer', list: ['x'] }), 'le lecteur répond');
          const w = E.need(st); if (w > 1) { mv(st.answering[0], { t: 'answer', list: ['chat'] }); ok(st.phase === 'play', 'éclair trop court'); }
          st.answering.forEach((u, i) => ok(mv(u, { t: 'answer', list: Array.from({ length: w }, (_, j) => (good || j < w - 1 ? ['chat', 'Chats', 'un chat'][i % 3] : ['chat', 'chien', 'lapin'][i % 3])) }), 'réponse'));
        }
        ok(st.phase === 'reveal' && st.ok === good, 'verdict ' + st.ok + good); continue;
      }
      if (st.mode === 'duo') { // à 2 : on choisit la valeur de la suivante, l'Éclair est un bonus, jamais de choix fermé ni de « Qui ici »
        const p = st.tm[0].pts, l = st.lives, v = st.card.v, fl = st.card.flash, want = 1 + Math.floor(R() * 3), was = st.next, used = st.used.length;
        ok(!['who', 'pick'].includes(E.phrase(st, 0).k), 'question fermée à 2 : ' + st.card.list[0]); ok(st.card.list.length !== 3, 'trois phrases à 2');
        if (st.ok) { ok(!mv(P(), { t: 'bank' }), 'encaisser à 2'); mv(P(), { t: 'more', v: want }); ok(st.tm[0].pts === p + v, 'points à 2'); ok(st.lives === (fl ? Math.min(E.LIVES, l + 1) : l), 'raté rendu par une Éclair'); } else { mv(P(), { t: 'next', v: want }); ok(st.lives === (fl ? l : l - 1), 'vie perdue'); }
        if (st.phase !== 'end') ok(was.flash ? st.card === was : st.card.v === want && !st.card.flash, 'valeur choisie à 2'); continue; }
      const t = st.tm[st.turn], turn = st.turn;
      if (!st.ok && R() < 0.15) { const s = E.stake({ ...st, ok: true }); ok(mv(J(), { t: 'fix' }) && st.ok && E.stake(st) === s, 'réponse accordée'); stat.accordé++; continue; }
      if (!st.ok) { const p = t.pts, q = t.pen; ok(!mv(P(), { t: 'bank' }), 'encaisser un raté'); ok(mv(J(), { t: 'next' }), 'suivant'); ok(t.pts === p && t.pen === q && st.turn !== turn && !st.won.length, 'raté : rien gagné'); continue; }
      const s = E.stake(st), b = st.mode === 'trio' ? t.pen : t.pts, nx = st.next; if (!solo) ok(!mv(J(), { t: 'bank' }), "l'adversaire encaisse");
      if (R() < 0.55) { ok(mv(P(), { t: 'bank' }), 'encaisser'); ok((st.mode === 'trio' ? t.pen : t.pts) === b + s, 'encaissé'); } else { stat.tentées++; ok(mv(P(), { t: 'more' }), 'tenter'); ok(st.card === nx && st.turn === turn, 'la carte annoncée est bien celle qui sort'); }
    }
    ok(st.phase === 'end', 'partie sans fin'); if (st.mode === 'teams') ok(st.tm[st.win].pts >= st.opts.goal, 'gagnant'); if (st.mode === 'trio') ok(st.tm[st.win].pen >= 5, 'perdant à 3');
    ok(Array.isArray(E.awards(st)), 'palmarès'); ok(JSON.stringify(st).length < 24000, 'état trop lourd : ' + JSON.stringify(st).length);
  }
  { // version enfants, absents, chrono, robots
    const mk = (n, o) => { const st = E.newRoom(), on = new Set('abcdef'.slice(0, n)), env = { boss: (u) => u === 'a', tv: () => false, now: 0, rand: R, online: (u) => on.has(u) }; [...on].forEach((u) => E.apply(st, env, u, { t: 'hi' })); E.apply(st, env, 'a', { t: 'opts', voice: false, ...o }); E.apply(st, env, 'a', { t: 'start' }); return { st, env, on }; };
    let vu = ''; for (let i = 0; i < 60; i++) { const { st } = mk(4, { kids: true }); vu += [...st.card.list, ...st.next.list].join(''); } ok(!vu.includes('^'), 'référence de grands en version enfants');
    let x = mk(4, {}); while (x.st.card.flash) x = mk(4, {}); const { st, env, on } = x; on.delete(st.answering[1]); E.apply(st, env, st.answering[0], { t: 'answer', rid: st.rid, list: ['x'] }); ok(st.phase === 'reveal' && !st.ok, 'un absent bloque la partie');
    const y = mk(4, { timer: 30 }); y.env.now = 60000; ok(E.tick(y.st, y.env) && y.st.phase === 'reveal' && !y.st.ok, 'fin du chrono');
    // toutes les phrases d'un niveau passent avant qu'une seule revienne
    const z = mk(4, {}), seen = new Set(); let again = 0; for (let i = 0; i < 260; i++) { const c = z.st.card; if (!c.flash) { if (seen.has(c.list[0])) again++; seen.add(c.list[0]); } z.st.phase = 'reveal'; z.st.ok = true; z.st.won = []; E.apply(z.st, z.env, z.st.answering[0], { t: 'more', rid: z.st.rid }); } ok(again < 6, 'phrases qui reviennent : ' + again);
  }
  // les sons : tous audibles, aucun saturé
  const A = await import('./js/sound.js'), son = {}, real = Math.random;
  const peak = async (sec, f) => { const c = new OfflineAudioContext(1, 44100 * sec, 44100); A.build(c); f(); const d = (await c.startRendering()).getChannelData(0); let m = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > m) m = Math.abs(d[i]); return +m.toFixed(2); };
  for (const n of A.SOUNDS) { const m = (son[n] = await peak(3, () => A.play(n, 2))); ok(m > 0.04 && m < 0.98, `son ${n} : ${m}`); }
  son.musique = await peak(9, () => { for (let i = 0; i < 4; i++) A.scoreBar(8 + i, i * 2.14); }); ok(son.musique > 0.05 && son.musique < 0.98, 'musique ' + son.musique);
  return { bad: [...new Set(bad)].slice(0, 12), phrases: Object.fromEntries(Object.entries(PACKS).map(([k, v]) => [k, v.length])), kinds, stat, son, choix: all.map(E.parse).filter((q) => q.k === 'pick' && !/\[/.test(q.t)).map((q) => q.o.join('/')).join(' ; ') };
}"""

# On choisit les cartes qui sortent : [hasard de la carte, symbole, phrases…]. Une carte est toujours tirée un coup d'avance.
# Au lancement : partie, équipe, numéro, carte, suivante. Ensuite : numéro, suivante.
TXT1, TXT2, PICK1, WHO2, NUM3 = [0.1, 0, 0.7], [0.5, 0.4, 0.6], [0.5, 0.4, 0.1, 0], [0.5, 0.7, 0.05], [0.7, 0, 0.1]
FLASH = [0.95, 0.7, 0.2, 0.3, 0.4, 0.5]
RIG = "l => { window.__q = l; window.__rand = () => (window.__q.length ? window.__q.shift() : Math.random()); }"
CARD = "[document.querySelector('#g-card [data-rid]')?.dataset.rid, document.body.dataset.phase].join()"

with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome")
    def ctx(w=375, h=667, k=2): return br.new_context(viewport={"width": w, "height": h}, device_scale_factor=k, has_touch=True)
    def player(n, room=None, context=None, more=""):
        pg = context.new_page(); pg.set_default_timeout(12000)
        pg.on("pageerror", lambda e: errors.append(f"{n}: {e}"))
        pg.on("console", lambda m: errors.append(f"{n}: {m.text}") if m.type == "error" and "fonts.g" not in m.text else None)
        pg.on("dialog", lambda d: d.accept())
        pg.goto(URL + f"?local={n}{more}" + (f"&r={room}" if room else "")); return pg
    def create(n, context, more=""): pg = player(n, None, context, more); assert "par joueur" in pg.inner_text("#btn-create"); pg.click("#btn-tele"); assert "facultatif" in pg.inner_text("#dlg-in"), "la télé doit être annoncée facultative"; pg.click("#dlg [data-do=close]"); pg.fill("#in-name", n); pg.click("#btn-create"); pg.wait_for_selector("#lobby:not([hidden])"); return pg, pg.inner_text("#lobby-code")
    def join(n, room, context, more=""): pg = player(n, room, context, more); pg.fill("#in-name", n); pg.click("#btn-join"); pg.wait_for_selector("#lobby:not([hidden])"); return pg
    def table(ns, more="&rapide"):
        c = ctx(); a, code = create(ns[0], c, more); P = {ns[0]: a, **{n: join(n, code, c, more) for n in ns[1:]}}
        for q in P.values(): q.wait_for_function(f"document.querySelectorAll('#players .p').length === {len(ns)}")
        return c, code, P
    def shot(pg, n): pg.wait_for_timeout(250); pg.screenshot(path=str(OUT / f"{n}.png"))
    def calm(pg): pg.wait_for_function("document.querySelector('#announce').hidden && document.querySelector('#count').hidden && document.querySelector('#draw').hidden")
    def fits(pg, what): assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"{what} déborde en largeur"
    def inview(pg, sel, what):
        r = pg.locator(sel).first.bounding_box(); v = pg.viewport_size; assert r and r["y"] >= 0 and r["y"] + r["height"] <= v["height"] + 1, f"{what} hors de l'écran : {r} dans {v}"
    def write(pg, *l):  # répond, quel que soit le genre de la carte
        for t in l:
            pg.wait_for_selector("#ans-in, [data-ans]")
            if pg.locator("#ans-in").count(): pg.fill("#ans-in", t); pg.click("#ans-form .btn")
            else: pg.locator("[data-ans]").nth(0 if t == l[0] and t != "autre" else 1).click()
    def split(P):  # ceux qui répondent, et ceux qui lisent
        P = list(P.values()) if isinstance(P, dict) else P; P[0].wait_for_function("document.body.dataset.phase === 'play'"); P[0].wait_for_timeout(250)
        w = [q for q in P if q.locator("#ans-in, [data-ans]").count()]; return w, [q for q in P if q not in w]
    def state(pg, code): return pg.evaluate("c => JSON.parse(localStorage.getItem(`pp-test:${c}/state`))", code)

    if PART == "moteur":
        a = ctx().new_page(); a.goto(URL + "?local=Moteur"); r = a.evaluate(ENGINE)
        for k in ("phrases", "kinds", "stat", "son", "choix"): print(k, ":", r[k])
        assert not r["bad"], r["bad"]

    if PART == "ecrit":
        c, code, P = table(["Alice", "Bruno", "Chloé", "David"]); a, b = P["Alice"], P["Bruno"]
        assert a.locator(".team").count() == 2 and b.locator("[data-do=start]").count() == 0; shot(a, "2-salon"); fits(a, "salon")
        a.click("#opts summary"); a.fill("#o-custom", "Camping ou hôtel ?"); a.evaluate("document.activeElement.blur()"); a.wait_for_function("document.querySelector('#opts-sum').textContent.includes('à vous')"); a.click("#opts summary")
        a.click("[data-voice=false]"); a.wait_for_selector("[data-voice=false][aria-pressed=true]"); b.wait_for_function("document.querySelector('#how-txt').textContent.includes('En écrivant')"); a.click("[data-do=mix]"); b.wait_for_selector("#draw .tk", state="attached"); [q.wait_for_selector("#draw", state="hidden") for q in P.values()]
        a.evaluate(RIG, [0.3, 0.4, 0.5, *TXT1, *FLASH]); a.click("[data-do=start]"); w, r = split(P); assert len(w) == 2 and len(r) == 2; shot(w[0], "3-ecrire"); shot(r[0], "3-lire"); fits(w[0], "écriture")
        w[0].set_viewport_size({"width": 375, "height": 360}); inview(w[0], "#ans-in", "champ avec clavier"); inview(w[0], ".band.cur", "phrase avec clavier"); shot(w[0], "3-clavier"); w[0].set_viewport_size({"width": 375, "height": 667})
        # iPhone : le clavier recouvre la page (hauteur visible 300, décalée de 250). La phrase et le champ doivent rester dans la partie visible
        w[0].focus("#ans-in"); w[0].evaluate("for (const [k, v] of [['height', 300], ['offsetTop', 250]]) Object.defineProperty(visualViewport, k, { get: () => v, configurable: true }); visualViewport.dispatchEvent(new Event('resize'))")
        for q in (".band.cur", "#ans-in", "#ans-form .btn"): r_ = w[0].locator(q).first.bounding_box(); assert r_["y"] >= 250 and r_["y"] + r_["height"] <= 550, f"clavier d'iPhone : {q} caché {r_}"
        shot(w[0], "3-clavier-iphone"); w[0].evaluate("delete visualViewport.height; delete visualViewport.offsetTop; visualViewport.dispatchEvent(new Event('resize'))"); assert not w[0].locator("body.kb").count(), "le jeu reste serré, clavier fermé"
        write(w[0], "miel"); w[0].wait_for_selector("[data-do=edit]"); shot(w[0], "3-envoye"); r[0].click("[data-say='0']"); w[0].wait_for_selector(".say"); w[0].click("[data-do=edit]"); write(w[0], "sucre"); write(w[1], "Du sucre")
        w[0].wait_for_selector(".verdict.ok"); assert "Éclair" in w[0].inner_text(".dare"), "la suivante doit être annoncée"; shot(w[0], "4-decider"); shot(r[0], "4-adverse"); assert r[0].locator("[data-do=bank]").count() == 0
        a.evaluate(RIG, [0.32, *PICK1]); w[0].click("[data-do=more]"); w[0].wait_for_function("document.querySelector('.vf .band.cur')"); calm(w[0]); shot(w[0], "5-eclair"); assert r[0].locator(".hiddencard").count()
        for q in w: write(q, "un", "deux", "trois", "quatre" if q is w[0] else "cinq")
        w[0].wait_for_selector(".verdict.ko"); shot(w[0], "5-eclair-rate"); assert w[0].locator(".band.ko").count() == 1
        r[0].click("[data-do=fix]"); w[0].wait_for_selector(".verdict.ok"); a.evaluate(RIG, [0.33, *WHO2]); w[0].click("[data-do=bank]"); print("à l'écrit : carte, éclair, réponse accordée, encaissé : ok")
        w2, r2 = split(P); assert set(w2) == set(r), "la main doit passer"; assert w2[0].locator("[data-ans]").count() == 2; shot(w2[0], "6-choix"); assert w2[0].locator("[data-do=joker]").count() == 0
        w2[0].locator("[data-ans]").nth(0).click(); w2[1].locator("[data-ans]").nth(1).click(); w2[0].wait_for_selector(".verdict.ko"); assert w2[0].locator("[data-do=bank]").count() == 0; shot(w2[0], "6-rate")
        a.evaluate(RIG, [0.34, *TXT2]); w2[0].click("[data-do=next]"); w3, _ = split(P); assert w3[0].locator("[data-ans]").count() == 4, "Qui ici : les 4 prénoms"; shot(w3[0], "6-qui")
        for q in w3: q.click("[data-ans=Chloé]")
        w3[0].wait_for_selector("[data-do=more]"); a.evaluate(RIG, [0.35, *NUM3]); w3[0].click("[data-do=more]"); split(P)
        w3[0].click("[data-do=joker]"); w3[0].fill("#joker-in", "p"); w3[0].click("#joker-form .btn"); w3[1].wait_for_selector(".joker"); assert "P" in w3[1].inner_text(".joker"); shot(w3[1], "7-joker"); assert state(a, code)["tm"][state(a, code)["turn"]]["pts"] == 1
        for q in w3: write(q, "pizza")
        w3[0].wait_for_selector("[data-do=more]"); a.evaluate(RIG, [0.36, *TXT2]); w3[0].click("[data-do=more]"); split(P); assert w3[0].get_attribute("#ans-in", "inputmode") == "decimal" and w3[0].locator("[data-do=joker]").count() == 0
        write(w3[0], "7"); write(w3[1], "sept"); w3[0].wait_for_selector("[data-do=bank]"); w3[0].click("[data-do=bank]"); a.wait_for_selector("body[data-phase=end]"); a.wait_for_timeout(400); shot(a, "8-fin"); assert "gagnent" in a.inner_text("#g-main h2"); print("joker, prénoms, chiffres, victoire : ok")
        a.click("#g-bar [data-do=again]"); split(P); assert state(a, code)["phase"] == "play"; print("revanche : ok")

    if PART == "voix":
        c, code, P = table(["Alice", "Bruno", "Chloé", "David", "Emma"], ""); a = P["Alice"]; assert a.locator("[data-voice=true][aria-pressed=true]").count(), "à voix haute par défaut"
        a.evaluate(RIG, [0.3, 0.4, 0.5, *TXT1, *FLASH]); a.click("[data-do=start]"); a.wait_for_selector("#announce:not([hidden])"); shot(a, "10-annonce"); [calm(q) for q in P.values()]
        s = state(a, code); by = lambda l: [P[u[6:]] if u[6:] in P else next(P[n] for n in P if n.replace("é", "_") == u[6:]) for u in l]; w, r = by(s["answering"]), by(s["readers"]); assert len(w) == 2, "autant de réponses dans chaque équipe"
        assert w[0].locator("[data-judge]").count() == 0; shot(w[0], "10-pret"); shot(r[0], "10-lire"); w[0].click("[data-do=go]"); r[0].wait_for_selector("#count:not([hidden])"); e = r[0].evaluate("[document.querySelector('#count').className, document.querySelectorAll('[data-judge]').length]"); assert e[0] == "n0" or not e[1], "on ne juge pas avant la fin du décompte"; shot(w[0], "11-compte")
        r[0].wait_for_selector("[data-judge='1']"); assert w[0].locator("[data-judge]").count() == 0; r[0].wait_for_selector("#count", state="hidden"); assert r[0].locator("#g-next .back.vf").count() and r[0].locator("#g-main .hint").is_visible(), "la question aux juges disparaît quand la carte suivante est une Éclair"; shot(r[0], "11-juger"); r[0].click("[data-judge='1']"); w[0].wait_for_selector("[data-do=bank]"); shot(w[0], "12-paire")
        r[0].click("[data-do=fix]"); w[0].wait_for_selector(".verdict.ko"); r[0].click("[data-do=fix]"); w[0].wait_for_selector(".verdict.ok"); w[0].click("[data-do=more]"); r[0].wait_for_selector(".vf .band.cur"); calm(r[0]); shot(r[0], "13-eclair-juge")
        for i in range(4): r[0].wait_for_function(f"document.querySelectorAll('.vf .band:not(.hid)').length === {i + 1}"); r[0].wait_for_timeout(400); r[0].click("[data-do=go]"); r[0].wait_for_selector("[data-judge='1']"); i == 1 and shot(r[0], "13-eclair-go"); r[0].click("[data-judge='1']")
        w[0].wait_for_selector("[data-do=bank]"); assert "2 points" in w[0].inner_text(".bankit"); w[0].click("[data-do=bank]"); w[0].wait_for_function("document.querySelector('.sc:not(.on) b')"); w[0].wait_for_timeout(500); s = state(a, code); assert sorted(t["pts"] for t in s["tm"]) == [0, 2]; print("à voix haute : décompte, jugement, correction, éclair, encaissé : ok")
        for n, wd, h in [("petit", 320, 568), ("couche", 667, 375), ("grand", 1280, 800)]: q = w[0]; calm(q); q.set_viewport_size({"width": wd, "height": h}); shot(q, "14-" + n); fits(q, n)

    if PART == "trio":
        c, code, P = table(["Alice", "Bruno", "Chloé"]); a = P["Alice"]; shot(a, "15-salon-trio"); assert a.is_hidden("#f-goal"); a.click("#lobby [data-do=rules]"); a.click("[data-page='1']"); shot(a, "15-regles-trio"); a.click("[data-page='2']"); a.wait_for_timeout(200); a.click("[data-page='3']"); assert "pénalités" in a.inner_text("#dlg-in") and "Encaisse" not in a.inner_text("#dlg-in"); shot(a, "15-regles-trio-fin"); a.click("#dlg .btn.grow"); a.click("[data-voice=false]"); a.wait_for_selector("[data-voice=false][aria-pressed=true]"); a.click("[data-do=start]"); n = 0
        while not a.locator("body[data-phase=end]").count():
            w, r = split(P); assert len(w) == 2 and len(r) == 1; k = 4 if state(a, code)["card"].get("flash") else 1; n += 1; good = n % 4 != 3
            for i, q in enumerate(w): [write(q, "x1") if j < k - 1 or good or i == 0 else write(q, "autre") for j in range(k)]
            w[0].wait_for_selector(".verdict")
            if n == 1: shot(w[0], "15-trio")
            if good: w[0].click("[data-do=more]" if n % 5 == 1 else "[data-do=bank]")
            else: r[0].click("[data-do=next]")
            a.wait_for_function("document.body.dataset.phase === 'end' || !document.querySelector('.verdict')"); assert n < 60
        shot(a, "15-trio-fin"); assert "gagnent" in a.inner_text("#g-main h2"); print(f"à 3 avec le Juge : partie finie en {n} cartes")

    if PART == "duo":
        c, code, P = table(["Alice", "Bruno"]); a, b = P.values(); shot(a, "16-salon-duo"); a.click("[data-voice=false]"); a.wait_for_selector("[data-voice=false][aria-pressed=true]"); assert a.is_hidden("#f-goal") and not a.locator("[data-opt=choose]").count(), "à 2, pas de réglage d'équipes"
        a.click("#lobby [data-do=rules]"); [a.click(f"[data-page='{i}']") or a.wait_for_timeout(200) for i in (1, 2)]; assert "1, 2 ou 3 points" in a.inner_text("#dlg-in") and "équipe" not in a.inner_text("#dlg-in"); shot(a, "16-regles-duo"); a.click("[data-page='3']"); shot(a, "16-regles-duo-fin"); a.click("#dlg .btn.grow"); a.click("[data-do=start]"); n, reste, vus = 0, 5, set()
        while not a.locator("body[data-phase=end]").count():
            split(P); k = 4 if state(a, code)["card"].get("flash") else 1; n += 1; good = n % 3 != 0
            for i, q in enumerate((a, b)): [write(q, "x1") if j < k - 1 or good or i == 0 else write(q, "autre") for j in range(k)]
            a.wait_for_selector(".verdict"); reste = min(5, reste + 1) if good and k == 4 else reste - (not good and k == 1); v = 1 + n % 3; w = a.locator(f"[data-worth='{v}']"); f = "eclair" if a.locator(".btn.bonus").count() else "choix" if w.count() else "dernier"
            if (f, good) not in vus: vus.add((f, good)); shot(a, f"16-duo-{f}-{'ok' if good else 'ko'}"); fits(a, "duo"); inview(a, "#g-bar .btn", "la suite à 2")
            w.click() if w.count() else a.click("#g-bar .btn"); a.wait_for_function("document.body.dataset.phase === 'end' || !document.querySelector('.verdict')"); assert n < 60
            if f == "choix": s = state(a, code)["card"]; assert s["v"] == v and not s.get("flash"), "la carte choisie doit sortir"
        shot(a, "16-duo-fin"); assert reste == 0 and "point" in a.inner_text("#g-main h2") and a.inner_text("#g-bar [data-do=lobby]") == "Salon", reste; print(f"à 2, ensemble, cinq ratés, {n} cartes choisies : ok")

    if PART == "duovoix":
        css = re.findall(r"@keyframes ([\w-]+)", (ROOT / "css/style.css").read_text(encoding="utf-8")); assert len(css) == len(set(css)), "deux animations du même nom : " + str([x for x in css if css.count(x) > 1])
        c, code, P = table(["Alice", "Bruno"]); a, b = P.values(); a.click("[data-do=start]"); mal = []
        for k in range(4):  # de vive voix, les prénoms ne passent jamais derrière les boutons, quel que soit le téléphone
            split(P); a.click("[data-do=go]") if a.locator("[data-do=go]").count() else None
            while not a.locator(".verdict:not(.wait)").count(): a.evaluate("v => document.querySelector(`[data-judge='${v}']`)?.click()", k % 2); a.wait_for_timeout(150)
            a.wait_for_selector("#g-bar .btn"); m = a.evaluate("async () => { let m = 99; const t = performance.now(); while (performance.now() - t < 1300) { for (const l of document.querySelectorAll('.thinkers li')) m = Math.min(m, l.querySelector('span').getBoundingClientRect().top - l.querySelector('.pup').getBoundingClientRect().bottom); await new Promise(requestAnimationFrame); } return m; }"); assert m > -3, f"une marionnette mord sur son prénom : {m}"
            for w, h in ((360, 640), (375, 667), (360, 720), (412, 732), (360, 760), (412, 780), (393, 800), (412, 850), (412, 915)):
                a.set_viewport_size({"width": w, "height": h}); a.wait_for_timeout(120); d = a.evaluate("document.querySelector('#g-bar').getBoundingClientRect().top + 3 - Math.max(...[...document.querySelectorAll('.thinkers li span')].map((e) => e.getBoundingClientRect().bottom))"); d < 0 and mal.append((k, w, h, round(d))); (w, h) == (412, 780) and shot(a, f"16-duo-voix-{k}")
            a.set_viewport_size({"width": 375, "height": 667}); w = a.locator("[data-worth='2']"); (w if w.count() else a.locator("#g-bar .btn").first).click(); a.wait_for_function("!document.querySelector('.verdict')")
        assert not mal, f"prénoms cachés : {mal}"; print("à 2, de vive voix, prénoms visibles sur neuf téléphones : ok")

    if PART == "reprise":
        c, code, P = table(["Alice", "Bruno", "Chloé", "David"]); a, b, d = P["Alice"], P["Bruno"], P["David"]; a.click("[data-voice=false]"); a.wait_for_selector("[data-voice=false][aria-pressed=true]"); a.evaluate(RIG, [0.3, 0.4, 0.5, *TXT1, *TXT2]); a.click("[data-do=start]"); split(P)
        P.pop("Alice"); a.close(); b.wait_for_function("c => JSON.parse(localStorage.getItem(`pp-test:${c}/meta`)).host !== 'local-Alice'", arg=code, timeout=20000)
        w, r = split(P)
        for q in w: write(q, "rouge")
        b.wait_for_selector(".verdict"); a = player("Alice", code, c, "&rapide"); a.wait_for_selector("#game:not([hidden])"); P["Alice"] = a; print("l'arbitre part, un autre prend le relais, il revient : ok")
        d.reload(); d.wait_for_selector("#game:not([hidden])"); d.wait_for_selector(".verdict"); print("page rechargée en pleine partie : ok")
        e = player("Emma", code, c, "&rapide"); e.fill("#in-name", "Emma"); e.click("#btn-join"); e.wait_for_selector("#game:not([hidden])"); assert e.locator("[data-do=bank], #ans-in").count() == 0; print("un retardataire regarde : ok")

    if PART == "bots":
        s, code = create("Solo", ctx(), "&rapide"); [s.click("[data-do=bots]") or s.wait_for_function(f"document.querySelectorAll('#players .p').length === {i + 2}") for i in range(3)]; assert "écrivant" in s.inner_text("#how-txt"); shot(s, "17-bots"); s.click("[data-do=start]"); t0, n = time.time(), 0
        while not s.locator("body[data-phase=end]").count() and time.time() - t0 < 80:
            if s.locator("#ans-in, [data-ans]").count(): write(s, "chat"); n += 1
            for x in ("bank", "next"):
                if s.locator(f"#g-bar [data-do={x}]").count(): s.click(f"#g-bar [data-do={x}]")
            s.wait_for_timeout(120)
        assert s.locator("body[data-phase=end]").count(), "la partie avec les robots ne finit pas"; print(f"seul avec des robots : partie finie en {time.time() - t0:.0f} s, {n} réponses")

    if PART in ("solo", "ensemble"):  # un seul écran, sans téléphone
        for lab, wd, h, eq in [("tablette", 1180, 820, 3), ("telephone", 375, 667, 2)] if PART == "solo" else [("ensemble", 375, 667, 1)]:
            t = ctx(wd, h, 1).new_page(); t.set_default_timeout(12000); t.on("pageerror", lambda e: errors.append(str(e))); t.on("dialog", lambda d: d.accept()); t.goto(URL + "?solo&rapide"); t.wait_for_selector("[data-solo]"); shot(t, f"18-solo-{lab}"); fits(t, lab)
            t.evaluate(RIG, [0.3, 0.4, *TXT1, *FLASH]); t.click(f"[data-solo='{eq}']"); t.wait_for_selector(".front"); calm(t); n = 0; shot(t, f"18-jeu-{lab}"); fits(t, "jeu " + lab); inview(t, "[data-do=go]", "3, 2, 1")
            while not t.locator("body[data-phase=end]").count():
                n += 1; assert n < 120; good = n % 4 != 0 if eq > 1 else n % 3 == 1; t.wait_for_selector("[data-do=go], [data-judge]")
                fl = t.locator(".front.vf").count(); fl and n == 2 and shot(t, f"18-eclair-{lab}")
                for i in range(4 if fl and good else 1):
                    if fl: t.wait_for_function(f"document.querySelectorAll('.vf .band:not(.hid)').length === {i + 1}")
                    t.wait_for_selector("[data-do=go]"); t.wait_for_timeout(400 if i else 0); t.click("[data-do=go]"); n == 1 and (t.wait_for_selector("#count.n3"), shot(t, f"18-trois-{lab}"), t.wait_for_selector("#count.n0", state="attached"), shot(t, f"18-go-{lab}")); t.evaluate("() => { window.__n ??= Date.now; const d = window.__n; window.__o = (window.__o || 0) + 4000; Date.now = () => d.call(Date) + window.__o; }")
                    t.wait_for_selector("[data-judge]"); t.click(f"[data-judge='{int(good)}']")
                t.wait_for_selector(".verdict"); inview(t, "#g-bar .btn", "boutons"); n < 3 and eq == 1 and shot(t, f"18-suite-{n}"); t.click("#g-bar .btn" if eq == 1 else "[data-do=bank]" if good and n % 3 else "[data-do=more]" if good else "[data-do=next]"); t.wait_for_function("document.body.dataset.phase === 'end' || !document.querySelector('.verdict')")
            shot(t, f"18-fin-{lab}"); inview(t, "#g-bar [data-do=again]", "Rejouer"); t.click("#g-bar [data-do=again]"); t.wait_for_selector("[data-do=go], [data-judge]"); t.reload(); t.wait_for_selector("[data-do=go], [data-judge]"); t.click("[data-do=menu]"); t.click("#dlg [data-do=quit]"); t.click("#ask [data-do=no]"); assert t.is_hidden("#ask") and t.is_visible("#game"); t.click("#dlg [data-do=quit]"); t.click("#ask [data-do=yes]"); t.wait_for_selector("#home:not([hidden])"); print(f"sans téléphone sur {lab} : partie finie en {n} cartes, revanche, page rechargée : ok"); t.context.close()

    if PART == "tele":
        c = ctx(1920, 1080, 1); tv = player("tele", None, c, "&tele"); tv.wait_for_timeout(500); shot(tv, "20-tv-accueil"); inview(tv, "#home-line", "la corde à linge"); inview(tv, "#home-games", "les liens de l'accueil"); tv.click("#btn-create"); tv.wait_for_selector("#lobby:not([hidden])"); code = tv.inner_text("#lobby-code"); ph = {}
        for n in ("Kiki", "Berta", "Tom", "Mao", "Mat", "Lou", "Ida"): q = join(n, code, c); q.set_viewport_size({"width": 375, "height": 667}); ph[n] = q
        k = ph["Kiki"]; tv.wait_for_function("document.querySelectorAll('#players .p').length === 7"); tv.bring_to_front(); shot(tv, "21-tv-salon"); shot(k, "21-tel-salon"); assert "Kiki" in ph["Tom"].inner_text("#lobby-foot"), "la télé ne doit pas être le chef"
        k.click("[data-voice=false]"); k.wait_for_selector("[data-voice=false][aria-pressed=true]"); k.click("[data-do=mix]"); tv.wait_for_selector("#draw.done"); tv.wait_for_timeout(400); shot(tv, "22-tv-tirage"); assert k.is_hidden("#draw"); tv.wait_for_selector("#draw", state="hidden")
        tv.evaluate(RIG, [0.3, 0.2, 0.5, *TXT2, *FLASH]); k.click("[data-do=start]"); w, r = split(ph); calm(tv); shot(tv, "23-tv-ecrire"); shot(w[0], "23-tel-ecrire"); write(w[0], "Un vélo"); tv.wait_for_selector(".thinkers .ok"); assert "vélo" not in tv.content().lower(), "la télé montre une réponse avant l'heure"
        for q in w[1:]: write(q, "vélo")
        tv.wait_for_selector(".answers .see"); shot(tv, "24-tv-revele"); tv.wait_for_selector(".verdict.ok"); tv.wait_for_timeout(500); shot(tv, "25-tv-paire"); shot(w[0], "25-tel-paire")
        for n, wd, h in [("hd", 1280, 720), ("vieille", 960, 540), ("tablette", 1180, 820), ("debout", 820, 1180)]: tv.evaluate("document.querySelectorAll('.answers li').length < 3 && (document.querySelector('.answers').append(document.querySelector('.answers li').cloneNode(true)), document.querySelector('.answers').className = 'answers n3')"); tv.set_viewport_size({"width": wd, "height": h}); shot(tv, "27-tv-" + n); fits(tv, "télé " + n); inview(tv, "#g-bar .btn", "boutons télé " + n); m = tv.evaluate("[document.querySelector('.verdict').getBoundingClientRect().top - document.querySelector('#g-turn').getBoundingClientRect().bottom, document.querySelector('#g-bar').getBoundingClientRect().top - document.querySelector('.answers li:last-child').getBoundingClientRect().bottom]"); assert min(m) > -2, f"trois réponses ne tiennent pas, télé {n} : {m}"
        tv.set_viewport_size({"width": 1920, "height": 1080}); tv.click("[data-do=more]"); w, r = split(ph); calm(tv); shot(tv, "26-tv-eclair"); assert tv.locator(".hiddencard").count(), "la télé dévoile les phrases de l'éclair"
        for i, q in enumerate(w): write(q, "un", "deux", "autre" if i else "trois", "quatre")
        tv.wait_for_selector(".verdict.ko"); tv.wait_for_timeout(500); shot(tv, "26-tv-eclair-rate"); tv.click("[data-do=next]"); split(ph)
        z = c.new_page(); z.goto(URL + "tv/?r=" + code); z.wait_for_url("**/?tele&r=" + code); z.close(); tv.reload(); tv.wait_for_selector("#game:not([hidden])"); print("télé : salon, tirage, révélation, éclair, 5 tailles d'écran, télé rallumée : ok")
        k.click("[data-do=menu]"); k.click("#dlg [data-do=lobby]"); k.wait_for_selector("#ask[open]"); k.wait_for_timeout(400); shot(k, "29-arreter"); k.click("#ask [data-do=yes]"); k.wait_for_selector("[data-voice=true]"); k.click("[data-voice=true]"); k.wait_for_selector("[data-voice=true][aria-pressed=true]"); k.click("[data-do=start]"); tv.wait_for_selector("#game:not([hidden])"); calm(tv); tv.is_visible("#wake") and tv.click("#wake")
        if tv.locator("[data-do=go]").count(): tv.click("[data-do=go]"); tv.wait_for_timeout(120); shot(tv, "28-tv-compte")
        tv.wait_for_selector("[data-judge]"); print("télé à voix haute : ok")

    print(f"erreurs : {errors or 'aucune'} ({time.time() - T0:.0f} s)"); br.close(); sys.exit(1 if errors else 0)
