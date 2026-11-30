const r = document.documentElement;
const mobileNav = document.querySelector(".mobile-nav");
if (mobileNav) {
  const menuButton = mobileNav.querySelector(".menu-toggle");
  const menu = mobileNav.querySelector(".mobile-menu");
  const setMenuOpen = (open) => {
    menu.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  menuButton.addEventListener("click", () => setMenuOpen(menu.hidden));
  document.addEventListener("click", (event) => {
    if (!mobileNav.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });
}
document.getElementById("tg").onclick = () => {
  const d = r.dataset.t === "dark";
  r.dataset.t = d ? "light" : "dark";
  localStorage.t = r.dataset.t;
};
const io = new IntersectionObserver(
  (e) =>
    e.forEach((x) => {
      if (x.isIntersecting) {
        x.target.classList.add("in");
        io.unobserve(x.target);
      }
    }),
  { threshold: 0.1 },
);
document.querySelectorAll(".reveal").forEach((e) => io.observe(e));
// Foto principal de cada artigo: várias fontes, por ordem, até uma funcionar
const test = (s) =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => (i.naturalWidth > 40 ? ok(s) : no());
    i.onerror = no;
    i.src = s;
  });
const j = (u, t = 9000) =>
  Promise.race([
    fetch(u).then((r) => r.json()),
    new Promise((_, n) => setTimeout(n, t)),
  ]);
const og = (h) => {
  const m =
    h.match(/<meta[^>]+(?:property|name)=["']og:image["'][^>]*>/i) ||
    h.match(/<meta[^>]+twitter:image[^>]*>/i);
  const c = m && m[0].match(/content=["']([^"']+)["']/i);
  return c && c[1].replace(/&amp;/g, "&");
};
const sources = (u) => [
  () =>
    j("https://api.microlink.io/?url=" + encodeURIComponent(u)).then(
      (d) => d.data.image.url,
    ),
  () =>
    j("https://api.allorigins.win/get?url=" + encodeURIComponent(u)).then(
      (d) => {
        const s = og(d.contents);
        if (!s) throw 0;
        return new URL(s, u).href;
      },
    ),
  () =>
    j(
      "https://api.microlink.io/?screenshot=true&meta=false&url=" +
        encodeURIComponent(u),
    ).then((d) => d.data.screenshot.url),
  () =>
    Promise.resolve(
      "https://image.thum.io/get/width/900/crop/506/noanimate/" + u,
    ),
];
document.querySelectorAll(".img[data-url]").forEach(async (el) => {
  const u = el.dataset.url,
    k = "img2:" + u;
  let s = localStorage.getItem(k);
  const set = (x) => {
    el.style.backgroundImage = `url("${x}")`;
    el.classList.add("ok");
  };
  if (s) return set(s);
  for (const f of sources(u)) {
    try {
      const x = await test(await f());
      localStorage.setItem(k, x);
      return set(x);
    } catch (e) {}
  }
});
