// Meet the family on a phone: there's no hover, so each character does their move once as their card scrolls into
// view (.play, the same animations as hover in home.css), then stops.
if (matchMedia("(hover: none)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      e.target.classList.add("play");
      setTimeout(() => e.target.classList.remove("play"), 2600);
    }
  }, { threshold: 0.6 });
  for (const m of document.querySelectorAll(".family .member")) seen.observe(m);
}
