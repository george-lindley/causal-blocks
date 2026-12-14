// The monthly note's signup (about.html): one field, posted to the game's /api/subscribe (functions/api/subscribe.js
// in causal-blocks-game), tag "causal blocks", source "site-about". The function lets causalblocks.com read its reply,
// so this says thanks only when the signup was kept, and otherwise shows why not.
const URL = "https://play.causalblocks.com/api/subscribe";
const form = document.getElementById("note-form");
const field = document.getElementById("note-email");
const status = document.getElementById("note-status");
const button = form.querySelector("button");
const say = (text, ok = false) => { status.textContent = text; status.classList.toggle("ok", ok); };

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = field.value.trim();
  if (!email || !field.checkValidity()) { say("That doesn't look like an email address."); field.focus(); return; }
  button.disabled = true;
  say("Sending…");
  try {
    const r = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, tag: "causal blocks", source: "site-about" }) });
    const reply = await r.json().catch(() => ({}));
    if (r.ok && reply.ok) {
      form.classList.add("done");
      say("Thanks! The first note comes next month.", true);
      return;
    }
    say(reply.error ?? "Something went wrong. Please try again.");
  } catch {
    say("We couldn't reach the server. Please try again in a moment.");
  }
  button.disabled = false;
});
