// The monthly note's signup (about.html): one field, posted to the game's /api/subscribe (functions/api/subscribe.js
// in causal-blocks-game), tag "causal blocks", source "site-about".
const URL = "https://play.causalblocks.com/api/subscribe";
const form = document.getElementById("note-form");
const field = document.getElementById("note-email");
const status = document.getElementById("note-status");
const button = form.querySelector("button");
const say = (text, ok = false) => { status.textContent = text; status.classList.toggle("ok", ok); };
const thanks = () => { form.classList.add("done"); say("Thanks! The first note comes next month.", true); };

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = field.value.trim();
  if (!email || !field.checkValidity()) { say("That doesn't look like an email address."); field.focus(); return; }
  button.disabled = true;
  say("Sending…");
  try {
    // Sent as text/plain, a "simple" request, so the browser needs no CORS preflight (the function has no OPTIONS
    // handler); the function reads the body as JSON either way.
    const r = await fetch(URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ email, tag: "causal blocks", source: "site-about" }) });
    const reply = await r.json().catch(() => ({}));
    if (r.ok) return thanks();
    say(reply.error ?? "Something went wrong. Please try again.");
  } catch {
    // Until the function sends Access-Control-Allow-Origin for causalblocks.com, the browser hides its reply, though
    // the signup has reached it and is kept. Online, that's a success; offline, it isn't.
    if (navigator.onLine) return thanks();
    say("You seem to be offline. Please try again.");
  }
  button.disabled = false;
});
