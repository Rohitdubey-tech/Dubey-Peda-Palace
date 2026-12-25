// Decoration and motion for the customer pages. Nothing moves for people who ask their device for less motion.
window.FEST = (() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)"), make = (cls, to) => { const e = document.createElement("div"); e.className = cls; e.setAttribute("aria-hidden", "true"); to.append(e); return e; };
  // Marigold petals fall once, then disappear
  const petals = (to) => {
    if (calm.matches || document.hidden) return; const box = make(to ? "petals" : "petals all", to || document.body), h = box.clientHeight + 60, all = [];
    for (let i = 0; i < (to ? 16 : 34); i++) {
      const p = document.createElement("i"), x = (Math.random() - .5) * 160, r = Math.random() * 360; p.style.left = Math.random() * 100 + "%"; box.append(p);
      all.push(p.animate([{ transform: `translate(0,0) rotate(${r}deg)` }, { transform: `translate(${x}px,${h * .5}px) rotate(${r + 200}deg) rotateY(180deg)` }, { transform: `translate(${x * .3}px,${h}px) rotate(${r + 380}deg) rotateY(360deg)` }], { duration: 2600 + Math.random() * 1600, delay: Math.random() * 800, easing: "linear", fill: "backwards" }).finished);
    }
    Promise.allSettled(all).then(() => box.remove());
  };
  // The chosen sweet flies to the cart
  const fly = (img) => {
    const cart = document.getElementById("cart-a"), n = document.getElementById("cart-n"); if (calm.matches || !img || !cart) return;
    const a = img.getBoundingClientRect(), b = cart.getBoundingClientRect(), f = document.createElement("img"), at = (x, y, s) => `translate(${x - 55}px,${y - 55}px) scale(${s})`; f.src = img.src; f.alt = ""; f.className = "fly"; document.body.append(f);
    const x1 = a.left + a.width / 2, y1 = Math.max(120, Math.min(a.top + a.height / 2, innerHeight - 80)), x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
    f.animate([{ transform: at(x1, y1, 1.3), opacity: 1 }, { transform: at((x1 + x2) / 2, Math.min(y1, y2) + 40, .9), opacity: 1, offset: .5 }, { transform: at(x2, y2, .2), opacity: .5 }], { duration: 750, easing: "ease-in-out" }).finished.finally(() => { f.remove(); n.classList.remove("bump"); void n.offsetWidth; n.classList.add("bump"); });
  };
  const hero = document.querySelector(".hero");
  if (hero) {
    const t = make("toran", hero), hang = () => { const w = innerWidth > 900 ? 150 : 112, need = Math.ceil(innerWidth / w) + 1; while (t.children.length < need) { const i = document.createElement("i"), k = t.children.length; i.style.left = `calc(var(--w)*${k})`; i.style.animationDelay = (k % 5) * .09 + "s"; t.append(i); } };
    hang(); addEventListener("resize", hang);
    new IntersectionObserver(([e]) => { t.classList.toggle("go", e.isIntersecting); if (e.isIntersecting) petals(hero); }, { threshold: .15 }).observe(hero);
  }
  // Sections ease in the first time they are scrolled to. Anything already on screen stays as it is.
  if (!calm.matches) {
    const seen = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".facts4 li,.pair>*,.gift .wrap>*,.occ li,.contact dl>div,main>.sec.wrap:not(.pair)>*,.narrow>*").forEach((e) => {
      if (e.getBoundingClientRect().top < innerHeight || e.parentElement.closest(".rv")?.matches(".panel")) return;
      e.style.setProperty("--d", Math.min([...e.parentElement.children].indexOf(e), 5) * .09 + "s"); e.classList.add("rv"); seen.observe(e);
    });
    addEventListener("focusin", (e) => { let x = e.target; while ((x = x.closest?.(".rv"))) { x.classList.add("in"); x = x.parentElement; } });
  }
  return { petals, fly };
})();
