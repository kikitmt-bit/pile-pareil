"""Fabrique les icônes (icons/icon-192.png, icon-512.png) à partir des têtes du jeu. Usage : python tools/icons.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
faces = (ROOT / "js" / "faces.js").read_text(encoding="utf-8").replace("export ", "")
page = f"""<html><body style="margin:0"><div id=i style="width:512px;height:512px;background:#FFF1DC;border-radius:0;position:relative;overflow:hidden"></div>
<script>{faces}
document.getElementById('i').innerHTML = '<div style="position:absolute;left:30px;top:120px;width:260px">'+head(0,'happy')+'</div><div style="position:absolute;left:222px;top:120px;width:260px">'+head(1,'happy')+'</div><div style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font:900 96px Arial Black,sans-serif;color:#2B1E3F">=</div>';
</script></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); pg = b.new_page(viewport={"width": 512, "height": 512})
    pg.set_content(page)
    for s in (512, 192):
        pg.set_viewport_size({"width": 512, "height": 512})
        el = pg.locator("#i"); path = ROOT / "icons" / f"icon-{s}.png"
        el.screenshot(path=str(path))
        if s != 512:
            from PIL import Image
            Image.open(path).resize((s, s), Image.LANCZOS).save(path)
    b.close()
print("icônes faites")
