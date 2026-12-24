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

FONTS = "@font-face{font-family:Nunito;font-weight:200 1000;src:url(css/fonts/nunito.woff2)}"
ICON = """<style>body{margin:0;width:512px;height:512px;overflow:hidden;background:#9ADCF7;position:relative}.logo{position:absolute;left:26px;top:34px;width:460px}.l{position:absolute;left:0;right:0;bottom:-34px;display:flex;justify-content:center;gap:26px}.l svg{width:206px;height:auto}</style><div class=l>PUPS</div>LOGO"""
OG = """<style>FONTS body{margin:0;width:1200px;height:630px;overflow:hidden;background:#9ADCF7;color:#22203A;text-align:center;position:relative}
.r{position:absolute;left:0;right:0;top:20px;border-top:6px solid #22203A;display:flex;justify-content:space-around;padding:0 20px}.r svg{height:104px;width:auto;margin-top:-4px}
.logo{position:absolute;left:330px;top:66px;width:540px}p{position:absolute;left:0;right:0;bottom:18px;font:900 38px Nunito;margin:0;padding:14px 0 12px;background:#22203A;color:#fff;bottom:0}
.l{position:absolute;bottom:70px;display:flex;gap:14px}.l svg{width:176px;height:auto}.a{left:40px}.b{left:424px;gap:0}.c{right:40px}.b svg{margin:0}</style>
<div class=r>SOCKS</div><div class="l a">LEFT</div><div class="l b">PUPS</div><div class="l c">RIGHT</div>LOGO<p>Vous dites la même chose ? Chips !</p>"""

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html?local=atelier"); pg.wait_for_timeout(800)
    d = pg.evaluate("""async () => { const { TEAMS } = await import('./js/engine.js'), { puppet, sock, logo } = await import('./js/socks.js'), P = (l) => l.map(([t, hat, mood = 'happy']) => puppet({ ...TEAMS[t], hat, mood })).join('');
      return { PUPS: P([[0, 0], [0, 1]]), LEFT: P([[1, 3], [1, 7]]), RIGHT: P([[2, 4, 'alone'], [3, 10]]), SOCKS: [0, 0, 1, 1, 2, 3, 3].map((i) => sock(TEAMS[i].c, TEAMS[i].pat)).join(''), LOGO: logo() }; }""")
    def page(h):
        for k, v in {**d, "FONTS": FONTS}.items(): h = h.replace(k, v)
        return h
    def shoot(h, w, ht):
        pg.set_viewport_size({"width": w, "height": ht})
        pg.evaluate("h => { document.body.className = ''; document.body.innerHTML = h; document.querySelectorAll('link[href*=\"css/\"]').forEach((l) => l.remove()); }", h)
        pg.evaluate("document.fonts.load('900 40px Nunito')"); pg.wait_for_timeout(400)
        return Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
    shoot(page(OG), 1200, 630).save(ROOT / "og.jpg", quality=86)
    icon = shoot(page(ICON), 512, 512)
    for s in (512, 192): icon.resize((s, s), Image.LANCZOS).save(ROOT / "icons" / f"icon-{s}.png", optimize=True)
    b.close()
