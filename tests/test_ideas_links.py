"""The ideas page is play.causalblocks.com/learn/ (George, 2026-12-14: we don't need two curriculum pages). Every Ideas
link and See the ideas goes there; the site's old addresses for it, /curriculum and /ideas, forward there; the
sitemap lists only the site's own pages."""

import re
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "site"
LEARN = "https://play.causalblocks.com/learn/"
FORWARDS = {"curriculum.html", "ideas.html"}


def test_ideas_and_see_the_ideas_go_to_learn():
    for f in SITE.glob("*.html"):
        if f.name in FORWARDS:
            continue
        html = f.read_text()
        assert html.count(f'<a href="{LEARN}">Ideas</a>') == 2, f.name            # the nav and the footer
        assert 'href="ideas.html"' not in html and 'href="curriculum.html"' not in html, f.name
        assert ">Curriculum<" not in html and "See the curriculum" not in html, f.name
        for a in re.findall(r"<a [^>]*>See the ideas", html):
            assert f'href="{LEARN}"' in a, f.name


def test_the_old_addresses_forward_to_learn():
    for name in FORWARDS:
        html = (SITE / name).read_text()
        assert f'<meta http-equiv="refresh" content="0; url={LEARN}">' in html, name
        assert f'<link rel="canonical" href="{LEARN}">' in html and f'<a href="{LEARN}">' in html, name
        assert '<meta name="robots" content="noindex">' in html and "<footer" not in html, name


def test_the_sitemap_lists_the_sites_own_pages():
    xml = (SITE / "sitemap.xml").read_text()
    locs = re.findall(r"<loc>https://causalblocks\.com/([^<]*)</loc>", xml)
    pages = {f.name for f in SITE.glob("*.html")} - FORWARDS
    assert sorted(l if l.endswith(".html") else (f"{l}.html" if l else "index.html") for l in locs) == sorted(pages)
    assert "Sitemap: https://causalblocks.com/sitemap.xml" in (SITE / "robots.txt").read_text()
