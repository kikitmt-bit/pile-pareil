"""Teste tout dans Chrome, sans toucher à Firebase : le moteur, puis une partie complète à 3 joueurs (mode Juge)
et une partie complète à 4 joueurs (2 équipes), chaque joueur dans son onglet.
Usage : python tests/test.py   (captures dans tests/captures/)"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "tests" / "captures"; OUT.mkdir(exist_ok=True)

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
errors = []

ENGINE = """async () => {
  const E = await import('./js/engine.js'), { PACKS } = await import('./js/prompts.js'); const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
  const yes = [['Banane','une banane'],['bananes','Banane !'],['Chocolat','chocolta'],['7','sept'],["L'eau",'eau'],['pomme de terre','Pommes de terre'],
    ['Tour Eiffel','la tour eifel'],['Père Noël','pere noel'],['les chats','Chat'],['2 €','deux euros'],['20h','20 heures'],['vingt','20'],['1,20 €','1.20'],['dix-sept','17'],['Chien !','chien']];
  const no = [['vélo','bicyclette'],['chat','chien'],['mer','mère'],['rien','bien'],['lapin','sapin'],['poule','poulpe'],['2','3'],['1 euro','1 an et 1 euro de plus'],['oui','non']];
  for (const [a, b] of yes) ok(E.same(a, b), `devrait aller ensemble : ${a} / ${b}`);
  for (const [a, b] of no) ok(!E.same(a, b), `ne devrait pas aller ensemble : ${a} / ${b}`);
  const all = Object.values(PACKS).flat();
  ok(new Set(all.map(E.norm)).size === all.length, 'phrase en double : ' + all.filter((p, i) => all.map(E.norm).indexOf(E.norm(p)) !== i).join(' | '));
  ok(all.every((p) => p.length < 80 && (/___/.test(p) || /\\?$/.test(p))), 'phrase sans trou : ' + all.filter((p) => !/___/.test(p) && !/\\?$/.test(p)).join(' | '));
  ok(!all.some((p) => /mouton|brebis|agneau|troupeau|berger/i.test(p)), 'pas de moutons');
  const stat = { teams: 0, trio: 0, turbo: 0, joker: 0, cartes: 0 };
  for (let n = 0; n < 400; n++) {
    const N = n % 2 ? 3 : 4 + (n % 6), ids = 'abcdefghi'.slice(0, N).split(''), on = new Set(ids);
    const st = E.newRoom(), env = { host: 'a', now: 0, rand: Math.random, online: (u) => on.has(u) };
    const go = (u, a) => E.apply(st, env, u, a);
    ids.slice(0, 2).forEach((u) => go(u, { t: 'hi' }));
    ok(!go('a', { t: 'start' }), 'lancée à 2');
    ids.slice(2).forEach((u) => go(u, { t: 'hi' }));
    if (n % 5 === 0) go('a', { t: 'opts', choose: true });
    if (N > 3 && E.startProblem(st, env.online)) go('a', { t: 'mix' });
    ok(!E.startProblem(st, env.online), `équipes de départ (${N})`);
    ok(!go('b', { t: 'start' }), 'lancée par un autre'); ok(go('a', { t: 'start' }), 'lancement');
    ok(st.mode === (N === 3 ? 'trio' : 'teams'), 'mode'); stat[st.mode]++;
    env.host = 'arbitre'; // l'arbitre n'est plus un joueur : les tests de triche ne profitent pas de ses droits
    if (st.mode === 'teams') ok(st.tm.every((t) => t.m.length >= 2 && t.m.length <= 3), 'taille des équipes');
    let k = 0;
    while (st.phase !== 'end' && k++ < 2000) {
      ok(!st.answering.some((u) => st.readers.includes(u)), 'lecteur qui répond');
      if (st.phase === 'choose') { ok(!go(st.answering[0], { t: 'choose', rid: st.rid, i: 0 }), 'mauvais choix'); ok(go(st.readers[0], { t: 'choose', rid: st.rid, i: 2 }), 'choix'); continue; }
      if (st.phase === 'write') {
        ok(!go(st.readers[0], { t: 'answer', rid: st.rid, text: 'x' }), 'le lecteur répond');
        if (st.mode === 'teams' && st.tm[st.turn].pts && !st.card.turbo && Math.random() < 0.2) { const p = st.tm[st.turn].pts; ok(go(st.answering[0], { t: 'joker', rid: st.rid, letter: 'c' }), 'joker'); ok(st.tm[st.turn].pts === p - 1, 'joker payé'); stat.joker++; }
        const same = Math.random() < 0.65, txt = st.answering.map((u, i) => same ? ['chat', 'Chats', 'un chat'][i % 3] : ['chat', 'chien', 'lapin'][i % 3]);
        st.answering.forEach((u, i) => go(u, { t: 'answer', rid: st.rid, text: txt[i] }));
        ok(st.phase === 'reveal', 'pas révélé'); ok(st.ok === same, 'verdict');
        continue;
      }
      if (st.phase === 'reveal') {
        if (st.autoAt) { stat.turbo++; env.now = st.autoAt; ok(E.tick(st, env), 'turbo suivant'); continue; }
        stat.cartes++;
        if (!st.ok) { ok(!go(st.answering[0], { t: 'bank', rid: st.rid }), 'encaisser un raté'); ok(go(st.readers[0], { t: 'next', rid: st.rid }), 'suivant'); continue; }
        ok(!go(st.readers[0], { t: 'bank', rid: st.rid }), "l'adversaire encaisse");
        const t = st.turn, before = st.mode === 'trio' ? st.tm[t].pen + st.won : st.tm[t].pts + st.pot;
        if (Math.random() < 0.6) { ok(go(st.answering[1], { t: 'bank', rid: st.rid }), 'encaisser'); ok((st.mode === 'trio' ? st.tm[t].pen : st.tm[t].pts) === before, 'points encaissés'); }
        else ok(go(st.answering[0], { t: 'more', rid: st.rid }), 'tenter');
      }
    }
    ok(st.phase === 'end', 'partie sans fin');
    ok(st.mode === 'trio' ? st.tm[st.win].pen >= E.PENALTIES : st.tm[st.win].pts >= st.opts.goal, 'gagnant');
    ok(st.tm.every((t) => t.pts >= 0 && t.pen >= 0), 'points négatifs');
  }
  // un joueur qui part : on n'attend pas les absents
  const st = E.newRoom(), on = new Set('abcd'.split('')), env = { host: 'a', now: 0, rand: Math.random, online: (u) => on.has(u) };
  'abcd'.split('').forEach((u) => E.apply(st, env, u, { t: 'hi' })); E.apply(st, env, 'a', { t: 'start' });
  st.answering = st.tm[st.turn].m; on.delete(st.answering[1]); E.apply(st, env, st.answering[0], { t: 'answer', rid: st.rid, text: 'x' });
  ok(st.phase === 'reveal', 'attend un absent');
  return { bad: [...new Set(bad)], phrases: Object.fromEntries(Object.entries(PACKS).map(([k, v]) => [k, v.length])), stat };
}"""

with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome")

    def player(c, n, room=None):
        pg = c.new_page(); pg.set_default_timeout(12000)
        pg.on("pageerror", lambda e: errors.append(f"{n}: {e}"))
        pg.on("console", lambda m: errors.append(f"{n}: {m.text}") if m.type == "error" and "fonts.g" not in m.text else None)
        pg.on("dialog", lambda d: d.accept())
        pg.goto(URL + f"?local={n}&rapide" + (f"&r={room}" if room else ""))
        return pg
    def table(names, shotname):
        c = br.new_context(viewport={"width": 390, "height": 760}, device_scale_factor=2, has_touch=True)
        a = player(c, names[0]); a.fill("#in-name", names[0]); a.click("#btn-create"); a.wait_for_selector("#lobby:not([hidden])")
        code = a.text_content("#lobby-code"); pages = {names[0]: a}
        for n in names[1:]:
            pg = player(c, n, code); pg.fill("#in-name", n); pg.click("#btn-join"); pg.wait_for_selector("#lobby:not([hidden])"); pages[n] = pg
        a.wait_for_function(f"document.querySelectorAll('#players li:not(.empty)').length === {len(names)}")
        a.click("#opts summary"); a.click("[data-goal='5']"); a.wait_for_selector("[data-goal='5'][aria-pressed=true]")
        shot(a, f"{shotname}-salon")
        return c, code, pages
    def shot(pg, n): pg.wait_for_timeout(1200); pg.screenshot(path=str(OUT / f"{n}.png"), full_page=True)

    def play_game(pages, label, plan):
        """Joue jusqu'à la fin. plan(i) -> (pareil ?, action après réussite)."""
        a = list(pages.values())[0]
        a.click("[data-do=start]")
        i = 0; shots = set()
        while True:
            # attendre que quelqu'un puisse écrire, ou la fin
            for _ in range(200):
                if any(pg.query_selector(".final") for pg in pages.values()): break
                writers = [pg for pg in pages.values() if pg.query_selector("#ans-in")]
                if writers: break
                a.wait_for_timeout(100)
            if any(pg.query_selector(".final") for pg in pages.values()): break
            same, after = plan(i)
            prompt = writers[0].text_content(".prompt p"); turbo = "Turbo" in (writers[0].text_content(".val") or "")
            if "write" not in shots: shot(writers[0], f"{label}-ecrire"); shots.add("write")
            for k, pg in enumerate(writers):
                pg.fill("#ans-in", "chat" if same or turbo else ["chat", "chien", "lapin"][k % 3]); pg.click("#ans-form .btn")
            w = writers[0]
            w.wait_for_selector(".verdict")
            ok = "ok" in w.get_attribute(".verdict", "class")
            if "reveal" not in shots and ok: shot(w, f"{label}-pareil"); shots.add("reveal")
            if "fail" not in shots and not ok: shot(w, f"{label}-rate"); shots.add("fail")
            print(f"  carte {i + 1} « {prompt} » : {'pareil' if ok else 'raté'}{' (turbo)' if turbo else ''}")
            if not ok: w.click("[data-do=next]")
            else:
                w.wait_for_function("document.querySelector('[data-do=bank]') || !document.querySelector('.verdict')")
                if w.query_selector("[data-do=bank]"):
                    if "decide" not in shots: shot(w, f"{label}-decider"); shots.add("decide")
                    w.click(f"[data-do={after}]")
            w.wait_for_function("!document.querySelector('.verdict')", timeout=15000)
            i += 1
            assert i < 80, "partie trop longue"
        fin = a.text_content(".final h2"); print(f"  fin : {fin}")
        for pg in pages.values(): assert pg.text_content(".final h2") == fin
        shot(a, f"{label}-fin")

    a = br.new_page(); a.goto(URL + "?local=Moteur"); r = a.evaluate(ENGINE); print("moteur :", r); assert not r["bad"], r["bad"]; a.close()

    print("Partie à 3 (le Juge) :")
    c, code, pages = table(["Alice", "Bob", "Chloé"], "trio")
    play_game(pages, "trio", lambda i: (i % 3 != 2, "more" if i % 4 == 0 else "bank"))
    c.close()

    print("Partie à 4 (2 équipes) :")
    c, code, pages = table(["Alice", "Bob", "Chloé", "David"], "equipes")
    play_game(pages, "equipes", lambda i: (i % 3 != 1, "more" if i % 5 == 0 else "bank"))
    c.close()
    br.close()

srv.shutdown()
errors = [e for e in errors if "ERR_" not in e and "net::" not in e]
print("erreurs :", errors or "aucune")
assert not errors
print("TOUT EST BON")
