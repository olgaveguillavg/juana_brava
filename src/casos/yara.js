/* Comportamiento de la ficha «yara» (código del HTML de referencia, aplicado solo dentro de la ficha). */
export function run({ root, IntersectionObserver }) {
  const red = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Retrasos escalonados de cada grupo, como en la referencia.
  const order = (selector, step) => {
    root.querySelectorAll(selector).forEach((el, i) => el.style.setProperty("--d", (i * step).toFixed(2) + "s"));
  };
  order(".facts .fx", 0.12);
  order(".reel .fx", 0.08);
  order(".g-id .fx", 0.08);
  order(".caps .fx", 0.06);
  order(".scenes .fx", 0.1);
  order(".g-mk .fx", 0.2);
  order(".steps .fx", 0.15);
  order(".trio .fx", 0.15);
  order(".end li.fx", 0.06);

  const els = root.querySelectorAll(".rv, .fx");
  if (red || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
  }

  // Los vídeos se reproducen solo cuando se ven.
  const vids = root.querySelectorAll("video");
  if (red) {
    vids.forEach((v) => v.pause());
  } else if ("IntersectionObserver" in window) {
    const vo = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const p = e.target.play();
            if (p && p.catch) p.catch(() => {});
          } else {
            e.target.pause();
          }
        }),
      { threshold: 0.4 },
    );
    vids.forEach((v) => vo.observe(v));
  }
}
