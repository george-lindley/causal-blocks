#!/usr/bin/env node
// The Ideas page's list of ideas (George, 2026-12-14): every idea the game has a page for, written into
// site/ideas.html as static HTML (so search engines read it), from the game's own data, never typed by hand.
//
//   node scripts/ideas_list.mjs                 rewrite the lists in site/ideas.html
//   node scripts/ideas_list.mjs --check         fail if site/ideas.html is out of date (writes nothing)
//   CB_GAME=/path/to/causal-blocks-game node scripts/ideas_list.mjs     read another checkout of the game
//
// It reads the game repo (default ~/causal-blocks-game, pulled to the latest main first):
//   src/js/ideas.js       the 38 ideas, in order, and the card or character each is about
//   src/ideas/<slug>.js   each idea's words: its term (else the card's name) and its explanation, whose first
//                         sentence is the one-line description (as on play.causalblocks.com/learn/)
//   src/js/game/deck.js   each card's kind (tool, trap, paradox) and topic; the kinds' names (Causal blocks, Tools…)
//   src/js/game/profile.js each character's topic (a character's idea is a Causal block)
// Each of the page's four topic rows (The question, Fake links, Real links, Red herrings) has a pair of marker
// comments, <!-- ideas:<topic> --> … <!-- /ideas:<topic> -->; the script replaces what's between them with that
// topic's ideas, grouped by kind, each linking to its idea page. Everything outside the markers is the page's own.
// An idea with no file in src/ideas/ fails the run (an old checkout of the game, or a page not built yet).

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const GAME = process.env.CB_GAME ?? join(homedir(), "causal-blocks-game");
const PAGE = new URL("../site/ideas.html", import.meta.url);
const PLAY = "https://play.causalblocks.com";
const check = process.argv.includes("--check");

const src = (p) => join(GAME, "src", p);
const load = (p) => import(pathToFileURL(src(p)).href);
const { IDEAS } = await load("js/ideas.js");
const { CARDS, KINDS, TOPICS } = await load("js/game/deck.js");
const { PROFILES } = await load("js/game/profile.js");

const list = (x) => (x == null ? [] : [].concat(x));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// As the game's /learn/ pages do it (scripts/learn_pages.mjs): links to their words, tags out, the first sentence.
const plain = (s) => String(s).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/<[^>]+>/g, "").replace(/[{}]/g, "");
const firstSentence = (s) => s.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s;

const missing = IDEAS.filter((i) => !existsSync(src(`ideas/${i.slug}.js`))).map((i) => i.slug);
if (missing.length) throw new Error(`${GAME} has no page for ${missing.join(", ")}: pull the game repo, or set CB_GAME`);

const ideas = await Promise.all(IDEAS.map(async (i) => {
  const words = (await import(pathToFileURL(src(`ideas/${i.slug}.js`)).href)).default;
  const card = CARDS.find((c) => c.key === list(i.card)[0]);
  const who = PROFILES[list(i.who)[0]];
  if (!card && !who) throw new Error(`ideas.js: ${i.slug} is about no card or character`);
  const term = words.term ?? card.name;
  return { slug: i.slug, term, kind: card ? card.kind : "character", topic: card ? card.topic : who.topic,
    line: firstSentence(plain(words.explain[0])) };
}));

const KIND_ORDER = ["character", "tool", "trap", "paradox"];
const block = (topic) => {
  const ts = ideas.filter((t) => t.topic === topic);
  const kinds = KIND_ORDER.map((k) => [k, ts.filter((t) => t.kind === k)]).filter(([, xs]) => xs.length);
  return `\n      <div class="i-kinds">\n${kinds.map(([k, xs]) => `        <div class="i-kind"><h3 class="kind-label">${esc(KINDS[k].plural)}</h3><ul>
${xs.map((t) => `          <li><a class="i-idea" href="${PLAY}/learn/${t.slug}/"><b>${esc(t.term)}</b><span>${esc(t.line)}</span></a></li>`).join("\n")}
        </ul></div>`).join("\n")}\n      </div>\n      `;
};

let html = readFileSync(PAGE, "utf8");
const before = html;
for (const { key } of TOPICS) {
  const re = new RegExp(`(<!-- ideas:${key} -->)[\\s\\S]*?(<!-- /ideas:${key} -->)`);
  if (!re.test(html)) throw new Error(`site/ideas.html has no <!-- ideas:${key} --> … <!-- /ideas:${key} --> markers`);
  html = html.replace(re, (_, a, b) => `${a}${block(key)}${b}`);
}
const shown = ideas.filter((t) => TOPICS.some((x) => x.key === t.topic)).length;
if (shown !== ideas.length) throw new Error(`${ideas.length - shown} ideas have a topic the page has no row for`);

if (check) {
  if (html !== before) { console.error("site/ideas.html is out of date: run node scripts/ideas_list.mjs"); process.exit(1); }
  console.log(`site/ideas.html is up to date: ${ideas.length} ideas`);
} else {
  writeFileSync(PAGE, html);
  console.log(`site/ideas.html: ${ideas.length} ideas, from ${GAME}${html === before ? " (no change)" : ""}`);
}
