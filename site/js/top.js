// The header sits on the stage at the top of the page: the stage runs up behind it, as tall as the header is
// (--top-h, read by home.css). On the homepage and Why causation.
const top = document.querySelector(".top"), wrap = document.querySelector(".wrap");
if (top && wrap && document.querySelector(".hero")) {
  const set = () => wrap.style.setProperty("--top-h", `${top.offsetHeight}px`);
  new ResizeObserver(set).observe(top);
  set();
}
