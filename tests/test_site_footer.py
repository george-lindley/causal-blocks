"""The footer on every causalblocks.com page (George, 2026-12-14) is the game's idea-page maker footer: the photo and
one text block (the short bio, Read more to /about) beside the email signup, then the site's links in a slim row.
/about has only the signup half. Each form tags its page as the source; js/signup.js posts it."""

import re
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "site"
PAGES = {"index": "home", "why": "why", "teaching": "teaching", "about": "about", "ideas": "ideas"}
BIO = ("Causal Blocks is made by George Lindley, who has worked in education for over a decade. Once a month he writes "
       "up one claim about AI and education, checked against the evidence. Sign up to hear more.")


def footer(name):
    html = (SITE / f"{name}.html").read_text()
    m = re.search(r'<footer class="site-foot">(.*?)</footer>', html, re.S)
    assert m and html.count("<footer") - html.count("<footer>Judea") == 1, name
    return html, m.group(1)


def test_every_page_has_the_maker_footer_and_its_links():
    for name, source in PAGES.items():
        html, foot = footer(name)
        assert f'<form class="cb-signup cb-su-quiet" data-source="site-{source}" novalidate>' in foot, name
        assert 'type="email"' in foot and ">Sign me up</button>" in foot and "No spam. Unsubscribe any time." in foot, name
        assert '<script type="module" src="js/signup.js' in html, name
        links = re.search(r'<p class="foot-links">(.*?)</p>', foot, re.S).group(1)
        for say in ("Why causation", "About", "The essay", "Code", "Get in touch"):
            assert f">{say}" in links, (name, say)
        if name == "about":
            assert "lp-maker\"" not in foot and BIO not in html, "about has the signup half only"
            assert "A monthly note from George Lindley" in foot
        else:
            assert BIO in foot and '<a href="about.html">Read more' in foot, name
            assert 'class="lp-maker"><img src="https://play.causalblocks.com/img/maker/george.svg" alt="George Lindley"' in foot, name


def test_one_signup_per_page_and_no_old_bio_section():
    for name in PAGES:
        html = (SITE / f"{name}.html").read_text()
        assert html.count("<form") == 1, name
    assert "who-short" not in (SITE / "index.html").read_text()
    assert not (SITE / "js/subscribe.js").exists()


def test_the_signup_posts_to_the_game_and_reads_the_reply():
    js = (SITE / "js/signup.js").read_text()
    assert 'const API = "https://play.causalblocks.com/api/subscribe";' in js
    assert 'tag: "causal blocks", source: form.dataset.source' in js
    assert "if (!r.ok || !reply.ok) throw" in js
