"""The project site's preview pictures for sharing (site/img/og/<page>.png, 1200 × 630): the page's headline in the
house style, the family along the bottom, causalblocks.com. The game's own (one per level) come from the game repo's
scripts/og_images.py; this borrows its look and the line-up drawing.

    python scripts/site_og.py            # all of them
    python scripts/site_og.py ideas      # just these pages

Needs Playwright for Python (with Chromium) and the internet (the fonts come from Google Fonts)."""

import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "img" / "og"
LINEUP = (Path.home() / "causal-blocks-game" / "src" / "img" / "cast" / "lineup.svg").read_text()
INK = "#1f2933"
PAGES = {
    "home": ("Correlation?", "Find out who's really behind it."),
    "why": ("Correlation isn't causation.", "So what is?"),
    "ideas": ("The ideas.", "What school leaves out."),
    "teaching": ("Causality in school.", "The case for teaching it."),
}
LOGO = "".join(f'<rect x="{x}" y="{y}" width="26" height="26" rx="6" fill="{c}" stroke="{INK}" stroke-width="2.6"/>'
               for c, x, y in (("#ff8a1f", 2, 2), ("#1e90ff", 32, 2), ("#a24bd8", 2, 32), ("#00b386", 32, 32)))


def page(top, bottom):
    return f"""<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap">
<style>
  body {{ margin: 0; width: 1200px; height: 630px; background: #faf6ee; font-family: "Zen Kaku Gothic New", sans-serif; color: {INK}; overflow: hidden; }}
  .card {{ position: absolute; inset: 28px; background: #fff; border: 4px solid {INK}; border-radius: 28px; box-shadow: 10px 10px 0 {INK}; overflow: hidden; }}
  .brand {{ position: absolute; left: 52px; top: 44px; display: flex; align-items: center; gap: 14px; font: 400 34px "Dela Gothic One"; }}
  h1 {{ position: absolute; left: 52px; right: 52px; top: 120px; margin: 0; font: 400 72px/1.05 "Dela Gothic One"; }}
  h1 span {{ display: block; color: #d9731f; }}
  .lineup {{ position: absolute; left: 50%; bottom: 26px; transform: translateX(-50%); width: 880px; }}
  .lineup svg {{ width: 100%; height: auto; display: block; }}
  .url {{ position: absolute; right: 52px; top: 54px; font: 900 24px "Zen Kaku Gothic New"; color: #5b6673; }}
</style></head><body><div class="card">
  <div class="brand"><svg width="60" height="60" viewBox="0 0 60 60">{LOGO}</svg>Causal Blocks</div>
  <div class="url">causalblocks.com</div>
  <h1>{top}<span>{bottom}</span></h1>
  <div class="lineup">{LINEUP}</div>
</div></body></html>"""


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    for name, (top, bottom) in PAGES.items():
        if sys.argv[1:] and name not in sys.argv[1:]:
            continue
        pg.set_content(page(top, bottom), wait_until="networkidle")
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / f"{name}.png"))
        print("wrote", OUT / f"{name}.png")
    b.close()
