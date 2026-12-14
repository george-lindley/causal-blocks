// The footer's signup on every page (George, 2026-12-14), as on the game's idea pages (the game repo's
// js/game/signup.js): one field, email only, posted to the game's /api/subscribe (functions/api/subscribe.js), tag
// "causal blocks", source the page ("site-home", "site-why", …, from the form's data-source). The function lets
// causalblocks.com read its reply, so it says thanks only when the signup was kept, and otherwise why not.
// The browser remembers only that it signed up (cb-signup: "joined"), never the email.

const API = "https://play.causalblocks.com/api/subscribe";
const KEY = "cb-signup";
const THANKS = "Thanks, you're on the list. Look out for George's first note.";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const joined = () => { try { return localStorage.getItem(KEY) === "joined"; } catch { return false; } };
const thanks = (form) => { form.outerHTML = `<p class="cb-signup cb-su-quiet cb-su-done" role="status">${THANKS}</p>`; };

if (joined()) document.querySelectorAll("form.cb-signup").forEach(thanks);

document.addEventListener("submit", async (e) => {
  const form = e.target.closest?.("form.cb-signup");
  if (!form) return;
  e.preventDefault();
  const input = form.querySelector("input"), msg = form.querySelector(".cb-su-msg"), go = form.querySelector(".cb-su-go");
  const email = input.value.trim();
  if (!EMAIL.test(email) || email.length > 254) { msg.textContent = "That doesn't look like an email address."; input.focus(); return; }
  go.disabled = true;
  msg.textContent = "Signing you up…";
  try {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, tag: "causal blocks", source: form.dataset.source }) });
    const reply = await r.json().catch(() => ({}));
    if (!r.ok || !reply.ok) throw new Error(reply.error ?? "");
    try { localStorage.setItem(KEY, "joined"); } catch { /* private mode */ }
    thanks(form);
  } catch (err) {
    msg.textContent = (!(err instanceof TypeError) && err.message) || "That didn't go through. Try again in a moment.";
    go.disabled = false;
  }
});
