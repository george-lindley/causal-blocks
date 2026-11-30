// The banner: the Suspect's and the Effect's eyes follow the mouse. Each pupil sits in its eye (data-ex, data-ey: the
// eye's centre, in the drawing's units) and leans up to 5 units towards the pointer; leave the page and they rest.
const pupils = [...document.querySelectorAll(".hero .eye-p")];
if (pupils.length && matchMedia("(hover: hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const rest = () => { for (const p of pupils) p.style.transform = ""; };
  let frame = 0;
  addEventListener("pointermove", (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      for (const p of pupils) {
        const r = p.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120) * 5;
        const ex = +p.dataset.ex + (dx / d) * k - +p.getAttribute("cx"), ey = +p.dataset.ey + (dy / d) * k - +p.getAttribute("cy");
        p.style.transform = `translate(${ex.toFixed(2)}px, ${ey.toFixed(2)}px)`;
      }
    });
  });
  document.documentElement.addEventListener("pointerleave", rest);
}
