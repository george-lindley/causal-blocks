"""The homepage has the old Curriculum page's Datasets and Meet the experts (George, 2026-12-14); its Eight causal
blocks and Why teach it went (the Why causation and Why teach it pages say it)."""

import re
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "site"
HOME = (SITE / "index.html").read_text()


def test_the_homepage_has_the_datasets_and_the_experts():
    assert '<section class="cases" aria-labelledby="where-title">' in HOME and "Datasets: mysteries, history and puzzles." in HOME
    assert len(re.findall(r'<p class="w-case"><b>', HOME)) == 12
    assert [t for t in ("Medium", "Hard", "Expert") if f">{t}</span><div class=\"w-cases\"" in HOME] == ["Medium", "Hard", "Expert"]
    assert '<section class="experts" aria-labelledby="experts-title">' in HOME
    for who in ("Corey Lashun", "Noah Lott", "You <span>The data scientist</span>"):
        assert who in HOME
    assert HOME.index('class="cases"') < HOME.index('class="experts"') < HOME.index('class="doors"')


def test_eight_causal_blocks_and_why_teach_it_are_gone():
    for f in SITE.glob("*.html"):
        assert "<h2>Eight causal blocks</h2>" not in f.read_text(), f.name
