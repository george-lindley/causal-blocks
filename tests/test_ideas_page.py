"""The Ideas page (George, 2026-12-14): causalblocks.com's old Curriculum, renamed. It lists every idea in the game,
each with its one line and a link to its page on play.causalblocks.com/learn/, as static HTML written by
scripts/ideas_list.mjs from the game repo's data (between marker comments, so it's never typed by hand)."""

import os
import re
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
PAGE = (SITE / "ideas.html").read_text()
TOPICS = ["question", "fake", "real", "blur"]
GAME = Path(os.environ.get("CB_GAME", Path.home() / "causal-blocks-game"))


def ideas():
    return re.findall(r'<a class="i-idea" href="https://play\.causalblocks\.com/learn/([\w-]+)/"><b>([^<]+)</b><span>([^<]+)</span></a>', PAGE)


def test_every_idea_is_listed_once_with_its_line_and_link():
    found = ideas()
    assert len(found) == 38 and len({slug for slug, _, _ in found}) == 38
    for slug, term, line in found:
        assert term.strip() and re.search(r"[.!?]$", line), slug
    assert PAGE.count('class="i-idea"') == 38


def test_the_list_is_the_scripts_between_markers():
    for k in TOPICS:
        assert PAGE.count(f"<!-- ideas:{k} -->") == 1 and PAGE.count(f"<!-- /ideas:{k} -->") == 1
        inner = PAGE.split(f"<!-- ideas:{k} -->")[1].split(f"<!-- /ideas:{k} -->")[0]
        assert 'class="i-kinds"' in inner


@pytest.mark.skipif(shutil.which("node") is None or not all((GAME / "src/ideas" / f"{s}.js").exists() for s, _, _ in ideas()),
                    reason="needs Node and an up-to-date game repo")
def test_the_list_matches_the_games_data():
    out = subprocess.run(["node", str(ROOT / "scripts/ideas_list.mjs"), "--check"], capture_output=True, text=True)
    assert out.returncode == 0, out.stderr


def test_the_page_is_ideas_everywhere():
    assert "<title>Ideas · Causal Blocks</title>" in PAGE and '<link rel="canonical" href="https://causalblocks.com/ideas.html">' in PAGE
    for f in SITE.glob("*.html"):
        html = f.read_text()
        assert ">Curriculum<" not in html and "See the curriculum" not in html, f.name
        if f.name != "curriculum.html":
            assert 'href="curriculum.html"' not in html, f.name


def test_ideas_and_see_the_ideas_go_to_the_games_learn_page():
    """George, 2026-12-14: play.causalblocks.com/learn/ is THE ideas page, so every Ideas link (nav, footer) and every
    See the ideas goes there; site/ideas.html stays until George decides where its other sections go."""
    learn = "https://play.causalblocks.com/learn/"
    for f in SITE.glob("*.html"):
        if f.name == "curriculum.html":
            continue
        html = f.read_text()
        assert html.count(f'<a href="{learn}">Ideas</a>') == 2, f.name
        assert 'href="ideas.html"' not in html, f.name
        for a in re.findall(r'<a [^>]*>See the ideas', html):
            assert f'href="{learn}"' in a, f.name


def test_the_old_address_sends_you_to_ideas():
    old = (SITE / "curriculum.html").read_text()
    assert '<meta http-equiv="refresh" content="0; url=ideas.html">' in old
    assert '<link rel="canonical" href="https://causalblocks.com/ideas.html">' in old and '<a href="ideas.html">' in old

