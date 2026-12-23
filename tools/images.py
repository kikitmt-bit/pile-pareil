"""Fabrique l'icône (icons/) et l'aperçu des liens partagés (og.jpg) à partir des marionnettes du jeu.
Usage : python tools/images.py"""
import functools, http.server, io, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass

ICON = """<style>body{margin:0;width:512px;height:512px;overflow:hidden;background:#9ADCF7}.l{display:flex;justify-content:center;padding-top:74px}.l svg{width:250px;height:auto;margin:0 -10px;flex:none}</style><div class=l>PUPS</div>"""
OG = """<style>body{margin:0;width:1200px;height:630px;overflow:hidden;background:#9ADCF7;color:#22203A;text-align:center;position:relative}
.r{position:absolute;left:0;right:0;top:20px;border-top:6px solid #22203A;display:flex;justify-content:space-around;padding:0 20px}.r svg{height:104px;width:auto;margin-top:-4px}
h1{font:400 158px/1 'Lilita One';margin:0;padding-top:136px}p{font:900 40px Nunito;margin:8px 0 0}.l{position:absolute;left:0;right:0;bottom:-14px;display:flex;justify-content:center}.l svg{width:200px;height:auto;margin:0 4px}</style>
<div class=r>SOCKS</div><h1>Pile Pareil</h1><p>Une phrase à finir, et tout le monde doit dire pareil.</p><div class=l>PUPS</div>"""

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html?local=atelier"); pg.wait_for_timeout(800)
    pups, socks = pg.evaluate("""async () => { const { TEAMS } = await import('./js/engine.js'), { puppet, sock } = await import('./js/socks.js');
      return [[[0, 0, 'happy'], [0, 1, 'happy'], [2, 4, 'alone'], [1, 7, 'happy'], [1, 3, 'happy']].map(([t, hat, mood]) => puppet({ ...TEAMS[t], hat, mood })), [0, 0, 1, 1, 2, 3, 3].map((i) => sock(TEAMS[i].c, TEAMS[i].pat))]; }""")
    def shoot(h, w, ht):
        pg.set_viewport_size({"width": w, "height": ht})
        pg.evaluate("h => { document.body.className = ''; document.body.innerHTML = h; document.querySelectorAll('link[href*=\"css/\"]').forEach((l) => l.remove()); }", h)
        pg.evaluate("Promise.all(['40px \"Lilita One\"', '900 40px Nunito'].map((f) => document.fonts.load(f)))"); pg.wait_for_timeout(400)
        return Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    shoot(OG.replace("PUPS", "".join(pups)).replace("SOCKS", "".join(socks)), 1200, 630).save(ROOT / "og.jpg", quality=86)
    icon = shoot(ICON.replace("PUPS", pups[0] + pups[3]), 512, 512)
    for s in (512, 192): icon.resize((s, s), Image.LANCZOS).save(ROOT / "icons" / f"icon-{s}.png", optimize=True)
    b.close()
