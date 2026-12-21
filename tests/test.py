"""Teste tout dans Chrome, sans toucher à Firebase : le moteur, puis une partie complète à 3 joueurs dans 3 onglets.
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
  const E = await import('./js/engine.js'); const bad = []; const ok = (c, m) => { if (!c) bad.push(m); };
  const yes = [['Banane','une banane'],['bananes','Banane !'],['Chocolat','chocolta'],['7','sept'],["L'eau",'eau'],['pomme de terre','Pommes de terre'],['Tour Eiffel','la tour eifel'],['Père Noël','pere noel'],['les chats','Chat']];
  const no = [['vélo','bicyclette'],['chat','chien'],['mer','mère'],['rien','bien'],['Paris','Pâte'],['oui','non'],['lion','lien'],['rien','bien'],['lapin','sapin'],['poule','poulpe']];
  for (const [a, b] of yes) ok(E.same(a, b), `devrait aller ensemble : ${a} / ${b}`);
  for (const [a, b] of no) ok(!E.same(a, b), `ne devrait pas aller ensemble : ${a} / ${b}`);
  const P = E.pool({ piment: true });
  ok(new Set(P.map(E.norm)).size === P.length, 'phrase en double');
  ok(P.every((p) => p.length < 70 && /…$/.test(p)), 'phrase mal formée');
  ok(!P.some((p) => /mouton|brebis|agneau|troupeau/i.test(p)), 'pas de moutons');
  ok(E.points([['a','b','c']]).pts === 6, 'unanimité doublée');
  ok(E.points([['a','b'],['c']]).pts === 2, 'paire');
  ok(E.points([['a'],['b'],['c']]).pts === 0, 'personne');
  // 500 parties au hasard, avec des tentatives de triche
  for (let n = 0; n < 500; n++) {
    const st = E.newRoom(), on = new Set(['a', 'b', 'c', 'd']), env = { host: 'a', now: 0, rand: Math.random, online: (u) => on.has(u) };
    const go = (u, a) => E.apply(st, env, u, a);
    go('a', { t: 'hi' }); go('b', { t: 'hi' });
    ok(!go('a', { t: 'start' }), 'lancée à 2');
    go('c', { t: 'hi' }); if (n % 2) go('d', { t: 'hi' });
    ok(!go('b', { t: 'start' }), 'lancée par un autre');
    go('a', { t: 'opts', rounds: 5 });
    ok(go('a', { t: 'start' }), 'lancement'); ok(st.ids.length === (n % 2 ? 4 : 3), 'joueurs');
    const prompts = new Set();
    let k = 0;
    while (st.phase !== 'end' && k++ < 50) {
      prompts.add(st.prompt);
      ok(!go('z', { t: 'answer', rid: st.rid, text: 'x' }), 'inconnu répond');
      ok(!go('a', { t: 'answer', rid: 'vieux', text: 'x' }), 'ancienne phrase');
      ok(!go('a', { t: 'next', rid: st.rid }), 'suivante trop tôt');
      for (const u of st.ids) { ok(go(u, { t: 'answer', rid: st.rid, text: ['chat', 'Chats', 'chien', 'lapin'][Math.floor(Math.random() * 4)] }), 'réponse'); if (u !== st.ids.at(-1)) ok(st.phase === 'write', 'révélé trop tôt'); }
      ok(st.phase === 'reveal', 'pas révélé'); ok(Object.keys(st.ans).length === st.ids.length, 'réponses perdues');
      const tot = st.groups.reduce((s, g) => s + g.length, 0); ok(tot === st.ids.length, 'bandes');
      if (st.groups.length > 1) { const before = st.groups.length; go('b', { t: 'pick', rid: st.rid, u: st.groups[0][0] }); go('c', { t: 'pick', rid: st.rid, u: st.groups[1][0] }); ok(st.groups.length === before - 1, 'réunion');
        go('b', { t: 'split', rid: st.rid, u: st.groups[0][0] }); ok(st.groups.length === before, 'séparation'); }
      const rid = st.rid; ok(go('c', { t: 'next', rid }), 'suivante'); ok(!go('b', { t: 'next', rid }), 'double suivante');
    }
    ok(st.phase === 'end' && st.round === 5 && st.hist.length === 5, 'fin'); ok(prompts.size === 5, 'phrase répétée');
    ok(st.score <= st.max * 2 && st.base <= st.max && st.base <= st.score, 'score');
  }
  // un joueur qui part : on n'attend pas les absents
  const st = E.newRoom(), on = new Set(['a', 'b', 'c']), env = { host: 'a', now: 0, rand: Math.random, online: (u) => on.has(u) };
  ['a', 'b', 'c'].forEach((u) => E.apply(st, env, u, { t: 'hi' })); E.apply(st, env, 'a', { t: 'start' });
  on.delete('c'); E.apply(st, env, 'a', { t: 'answer', rid: st.rid, text: 'x' }); E.apply(st, env, 'b', { t: 'answer', rid: st.rid, text: 'x' });
  ok(st.phase === 'reveal', 'attend un absent');
  return { bad: [...new Set(bad)], phrases: P.length };
}"""

with sync_playwright() as p:
    br = p.chromium.launch(channel="chrome")
    c = br.new_context(viewport={"width": 390, "height": 760}, device_scale_factor=2, has_touch=True)

    def player(n, room=None):
        pg = c.new_page(); pg.set_default_timeout(10000)
        pg.on("pageerror", lambda e: errors.append(f"{n}: {e}"))
        pg.on("console", lambda m: errors.append(f"{n}: {m.text}") if m.type == "error" and "fonts.g" not in m.text else None)
        pg.on("dialog", lambda d: d.accept())
        pg.goto(URL + f"?local={n}&rapide" + (f"&r={room}" if room else ""))
        return pg
    def join(n, room):
        pg = player(n, room); pg.fill("#in-name", n); pg.click("#btn-join"); pg.wait_for_selector("#lobby:not([hidden])"); return pg
    def shot(pg, n): pg.wait_for_timeout(1800); pg.screenshot(path=str(OUT / f"{n}.png"), full_page=True)
    def answer(pg, t): pg.fill("#ans-in", t); pg.click("#ans-form .btn")

    a = player("Alice"); r = a.evaluate(ENGINE); print("moteur :", r); assert not r["bad"], r["bad"]
    shot(a, "1-accueil")
    a.fill("#in-name", "Alice"); a.click("#btn-create"); a.wait_for_selector("#lobby:not([hidden])")
    code = a.text_content("#lobby-code"); print("code de la partie :", code)
    b = join("Bob", code); ch = join("Chloé", code)
    a.wait_for_function("document.querySelectorAll('#players li:not(.empty)').length === 3")
    a.click("#opts summary"); a.click("[data-rounds='5']"); a.wait_for_selector("[data-rounds='5'][aria-pressed=true]")
    shot(a, "2-salon")
    assert b.is_disabled("#lobby-foot .btn") if b.query_selector("#lobby-foot .btn") else True
    a.click("[data-do=start]")
    for pg in (a, b, ch): pg.wait_for_selector("#ans-in")
    shot(b, "3-ecrire")

    rounds = [
        ({"Alice": "Banane", "Bob": "une banane", "Chloé": "bananes"}, None, 6),          # tout le monde pareil
        ({"Alice": "vélo", "Bob": "bicyclette", "Chloé": "chat"}, ("vélo", "bicyclette"), 2),  # réunies à la main
        ({"Alice": "pizza", "Bob": "chocolat", "Chloé": "Chocolta"}, None, 2),           # petite faute
        ({"Alice": "rouge", "Bob": "bleu", "Chloé": "vert"}, None, 0),                   # personne
        ({"Alice": "Père Noël", "Bob": "pere noel", "Chloé": "Le père Noël"}, None, 6),
    ]
    total = 0
    pages = {"Alice": a, "Bob": b, "Chloé": ch}
    for i, (ans, merge, pts) in enumerate(rounds):
        a.wait_for_selector("#ans-in"); prompt = a.text_content(".prompt")
        for n, pg in pages.items():
            pg.wait_for_selector("#ans-in"); answer(pg, ans[n])
            if n != "Chloé": pg.wait_for_selector("[data-do=edit]")
        if i == 1:  # Bob change d'avis avant la révélation ? Non : tout le monde a répondu, c'est révélé
            pass
        for pg in pages.values(): pg.wait_for_selector(".groups")
        if merge:
            b.click(f".bubble:has-text('{merge[0]}')"); b.wait_for_selector(".grp.sel")
            ch.click(f".bubble:has-text('{merge[1]}')"); a.wait_for_function("document.querySelectorAll('.grp').length === 2")
            shot(a, "5-reunies")
        got = int(a.text_content(".gain-total").split()[0].lstrip("+"))
        print(f"phrase {i + 1} : « {prompt} » → {ans} : +{got}")
        assert got == pts, (got, pts)
        total += got
        if i == 0: shot(ch, "4-pile-pareil")
        if i == 2: shot(a, "6-revelation")
        (b if i % 2 else ch).click("[data-do=next]")
        if i == 2:  # Alice (l'hôte) ferme son onglet : Bob ou Chloé prennent le relais, puis elle revient
            a.close(); b.wait_for_selector("#ans-in"); b.wait_for_timeout(6000)
            a = player("Alice", code); a.wait_for_selector("#game:not([hidden])"); pages["Alice"] = a
            print("Alice est revenue après avoir fermé son onglet")
    for pg in pages.values(): pg.wait_for_selector(".final")
    pct = a.text_content(".final .pct"); print("fin :", pct, "—", a.text_content(".final h2"), "| total", total)
    assert pct.strip() == "67 %", pct
    assert a.text_content(".pts b") == str(total)
    shot(a, "7-fin")
    ch.click("[data-do=close]") if ch.is_visible("#dlg [data-do=close]") else None
    br.close()

srv.shutdown()
errors = [e for e in errors if "ERR_" not in e and "net::" not in e]
print("erreurs :", errors or "aucune")
assert not errors
print("TOUT EST BON")
