// Ports — comportamento da landing. Sem dependências; sem JS a página continua completa.
const root = document.documentElement;
root.classList.add("js"); // já feito em assets/js-flag.js; mantido como garantia
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Nav: fundo ao rolar, link ativo, menu mobile */
const nav = document.querySelector("[data-nav]");
const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 24);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navLinks = [...nav.querySelectorAll('.nav__links a[href^="#"]')];
const sectionObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.hash === "#" + e.target.id));
    }
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
navLinks.forEach((a) => {
  const s = document.querySelector(a.hash);
  if (s) sectionObserver.observe(s);
});

const toggle = nav.querySelector("[data-menu-toggle]");
const menu = nav.querySelector("#menu");
const setMenu = (open) => {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  document.body.style.overflow = open ? "hidden" : "";
  if (open) menu.querySelector("a").focus();
};
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => {
  if (!nav.classList.contains("is-open")) return;
  if (e.key === "Escape") { setMenu(false); toggle.focus(); }
  if (e.key === "Tab") {
    const items = [toggle, ...menu.querySelectorAll("a")];
    const i = items.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); items.at(-1).focus(); }
    else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
  }
});

/* Revelar ao rolar */
document.querySelectorAll(".hero .reveal").forEach((el, i) => el.style.setProperty("--delay", `${i * 60}ms`));
document.querySelectorAll(".links .reveal, .steps .reveal").forEach((el, i, list) => {
  el.style.setProperty("--delay", `${[...el.parentElement.children].indexOf(el) * 80}ms`);
});
document.querySelectorAll(".principle").forEach((el, i) => el.style.setProperty("--delay", `${i * 80}ms`));
document.querySelectorAll(".principle").forEach((el, i) => (el.style.transitionDelay = `${i * 80}ms`));
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-in");
      revealObserver.unobserve(e.target);
    }
  },
  { rootMargin: "0px 0px -10% 0px" }
);
document.querySelectorAll(".reveal, .principle").forEach((el) => revealObserver.observe(el));

/* Dock: entrada escalonada e clique que destaca o card */
document.querySelectorAll(".dock__item").forEach((a, i) => {
  a.style.setProperty("--i", i);
  a.addEventListener("click", () => {
    const card = document.querySelector(a.hash);
    if (!card) return;
    if (card.classList.contains("is-hidden")) selectFilter("todos", false);
    card.classList.remove("is-pulsing");
    void card.offsetWidth;
    card.classList.add("is-pulsing");
  });
});

/* Números contam ao entrar na tela */
const counters = document.querySelectorAll("[data-count]");
const countObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countObserver.unobserve(e.target);
      const el = e.target;
      const end = Number(el.dataset.count);
      if (reduceMotion) { el.textContent = end; continue; }
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 700);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = "0";
      requestAnimationFrame(tick);
    }
  },
  { threshold: 0.5 }
);
counters.forEach((c) => countObserver.observe(c));

/* Filtros (radiogroup) com FLIP e estado no hash #apps/<categoria> */
const filters = document.querySelector("[data-filters]");
const chips = [...filters.querySelectorAll("[data-filter]")];
const grid = document.querySelector("[data-grid]");
const cards = [...grid.children];
filters.hidden = false;

function selectFilter(id, updateHash = true) {
  if (!chips.some((c) => c.dataset.filter === id)) id = "todos";
  chips.forEach((c) => {
    const on = c.dataset.filter === id;
    c.setAttribute("aria-checked", String(on));
    c.tabIndex = on ? 0 : -1;
  });
  const shows = (card) => id === "todos" || card.dataset.category === id || card.dataset.category === "todos";
  const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
  const leaving = cards.filter((c) => !c.classList.contains("is-hidden") && !shows(c));
  const apply = () => {
    cards.forEach((c) => { c.classList.toggle("is-hidden", !shows(c)); c.classList.remove("is-leaving"); });
    if (reduceMotion) return;
    for (const c of cards) {
      if (c.classList.contains("is-hidden")) continue;
      const a = first.get(c), b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (!dx && !dy) continue;
      c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  };
  if (leaving.length && !reduceMotion) {
    leaving.forEach((c) => c.classList.add("is-leaving"));
    setTimeout(() => { cards.forEach((c) => first.set(c, c.getBoundingClientRect())); apply(); }, 160);
  } else apply();
  if (updateHash) history.replaceState(null, "", id === "todos" ? "#apps" : `#apps/${id}`);
}

filters.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-filter]");
  if (chip) selectFilter(chip.dataset.filter);
});
filters.addEventListener("keydown", (e) => {
  const i = chips.indexOf(document.activeElement);
  if (i < 0) return;
  const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!dir) return;
  e.preventDefault();
  const next = chips[(i + dir + chips.length) % chips.length];
  next.focus();
  selectFilter(next.dataset.filter);
});
const fromHash = location.hash.match(/^#apps\/([\w-]+)/);
if (fromHash) {
  selectFilter(fromHash[1], false);
  document.getElementById("apps").scrollIntoView();
}

/* Copiar comando */
const copyBtn = document.querySelector("[data-copy]");
const copyStatus = document.querySelector("[data-copy-status]");
if (copyBtn && navigator.clipboard) {
  copyBtn.hidden = false;
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector("[data-code]").textContent.trim());
      copyBtn.textContent = "Copiado ✓";
      copyStatus.textContent = "Comando copiado";
      setTimeout(() => { copyBtn.textContent = "Copiar"; copyStatus.textContent = ""; }, 1600);
    } catch {
      copyBtn.textContent = "Não deu, copie à mão";
    }
  });
}
