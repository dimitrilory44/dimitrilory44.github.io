// Copie de l'adresse e-mail (le résultat est aussi annoncé aux lecteurs d'écran via #copy-status)
const copyBtn = document.getElementById("copy-email");
const emailEl = document.getElementById("email");
const copyStatus = document.getElementById("copy-status");

copyBtn?.addEventListener("click", async () => {
  const email = emailEl.textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    copyBtn.textContent = "Copié";
    copyStatus.textContent = "Adresse e-mail copiée";
  } catch {
    // Repli : sélectionne le texte pour une copie manuelle
    const range = document.createRange();
    range.selectNodeContents(emailEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    copyBtn.textContent = "Sélectionné";
    copyStatus.textContent = "Adresse e-mail sélectionnée, copiez-la avec Ctrl+C";
  }
  setTimeout(() => {
    copyBtn.textContent = "Copier";
    copyStatus.textContent = "";
  }, 2000);
});

// Lien de navigation actif selon la section visible
const links = document.querySelectorAll(".nav-links a");
const sections = [...links].map((a) => document.querySelector(a.getAttribute("href")));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
      );
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
sections.forEach((s) => s && observer.observe(s));

// Barre de navigation : le logo reste seul tant que le grand nom de l'en-tête est visible
const brand = document.querySelector(".nav-brand");
const heroName = document.querySelector(".hero h1");
if (brand && heroName && "IntersectionObserver" in window) {
  new IntersectionObserver(
    (entries) => brand.classList.toggle("logo-seul", entries[entries.length - 1].isIntersecting),
    { rootMargin: "-60px 0px 0px 0px" } // hauteur de la barre, qui recouvre le haut de la page
  ).observe(heroName);
}

// Année du pied de page
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Parallaxe : [data-speed] suit le défilement de la page, [data-rel] suit la position de l'élément à l'écran
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pageLayers = [...document.querySelectorAll("[data-speed]")];
const relLayers = [...document.querySelectorAll("[data-rel]")];
let ticking = false;

function renderParallax() {
  const y = window.scrollY;
  const vh = window.innerHeight;
  pageLayers.forEach((el) => {
    if (y > vh * 1.5) return; // décor de l'en-tête : inutile une fois hors de l'écran
    el.style.transform = `translate3d(0, ${(y * parseFloat(el.dataset.speed)).toFixed(1)}px, 0)`;
  });
  relLayers.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const offset = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.rel);
    el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  });
  ticking = false;
}

if (!reduceMotion) {
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(renderParallax); }
  }, { passive: true });
  window.addEventListener("resize", renderParallax);
  renderParallax();
}

// Fin du chargement : on retire le squelette dès que le HTML et les polices sont prêts, sans attendre les images
// (au moins 500 ms d'affichage pour éviter un flash, au plus 1 s d'attente pour les polices)
function endLoading() {
  const wait = Math.max(0, 500 - performance.now());
  setTimeout(() => document.documentElement.classList.remove("is-loading"), wait);
}
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1000))]).then(endLoading);

// Apparition des blocs : seuls ceux situés sous l'écran au chargement sont masqués puis révélés
const revealTargets = document.querySelectorAll(
  "section .eyebrow, section h2, .feature, .skill-group, .job, .project, .edu li, .contact-box"
);
if (!reduceMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("reveal-pending");
      entry.target.classList.add("reveal-in");
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  revealTargets.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return; // déjà visible : on n'y touche pas
    const siblings = [...el.parentElement.children];
    el.style.setProperty("--i", Math.min(siblings.indexOf(el), 4));
    el.classList.add("reveal-pending");
    revealObserver.observe(el);
  });
}

// Bascule entre la version classique et le mode développeur (#dev dans l'URL pour partager ce mode)
// Chaque bascule crée une entrée d'historique : le bouton retour du navigateur revient au mode précédent
const classicView = document.getElementById("classic");
const devView = document.getElementById("dev");
function setMode(mode, animate = true, push = true) {
  const apply = () => {
    const dev = mode === "dev";
    document.documentElement.dataset.mode = mode;
    classicView.hidden = dev;
    devView.hidden = !dev;
    window.scrollTo(0, 0);
    if (push) try { history.pushState(null, "", dev ? "#dev" : location.pathname + location.search); } catch (e) {}
    if (dev && window.DevMode) window.DevMode.onEnter();
    // Avec le menu burger, le bouton du mode dev est masqué en haut de page : le focus revient alors sur le burger
    const burger = classicView.querySelector(".burger");
    const focusTarget = dev ? devView.querySelector(".exit-dev") : burger.offsetParent ? burger : classicView.querySelector(".mode-switch");
    focusTarget?.focus({ preventScroll: true });
  };
  if (!animate || reduceMotion) { apply(); return; }
  const root = document.documentElement;
  root.classList.remove("switching");
  void root.offsetWidth;
  root.classList.add("switching");
  setTimeout(apply, 190);
  setTimeout(() => root.classList.remove("switching"), 600);
}
document.querySelectorAll("[data-mode-switch]").forEach((btn) =>
  btn.addEventListener("click", () => setMode(btn.dataset.modeSwitch))
);
if (location.hash === "#dev") setMode("dev", false, false);

// Bulle du mode développeur, sur les écrans sans survol où rien ne dit ce que fait le bouton </> : une seule fois par visiteur,
// à partir des compétences et avant le contact, et jamais en même temps que celle de l'assistant (assistant.js)
{
  const SEEN = "dev-invite", button = classicView.querySelector(".mode-switch");
  const skills = document.getElementById("competences"), contact = document.getElementById("contact");
  const noHover = window.matchMedia("(hover: none), (max-width: 720px)");
  let seen = false, busy = -Infinity;
  try { seen = localStorage.getItem(SEEN) === "1"; } catch {}
  const done = () => {
    window.removeEventListener("scroll", invite);
    try { localStorage.setItem(SEEN, "1"); } catch {}
  };
  function invite() {
    // Quelques secondes de calme après la bulle ou le panneau de l'assistant
    if (document.querySelector(".as-bulle, .assistant-open")) busy = performance.now();
    if (performance.now() - busy < 4000 || !noHover.matches || classicView.hidden) return;
    if (skills.getBoundingClientRect().top > window.innerHeight / 2 || contact.getBoundingClientRect().top < window.innerHeight) return;
    done();
    const box = document.createElement("div");
    box.className = "as-bulle dev-bulle";
    box.innerHTML = `<button type="button">Vous êtes technique ? <span>Essayez le mode dev</span></button>
      <button type="button" aria-label="Fermer la bulle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
    button.before(box);
    const nearContact = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) end(); });
    const timer = setTimeout(() => { if (!box.matches(":hover, :focus-within")) end(); else box.addEventListener("pointerleave", end); }, 10000);
    function end() { clearTimeout(timer); nearContact.disconnect(); box.remove(); }
    nearContact.observe(contact);
    box.firstElementChild.addEventListener("click", () => { end(); setMode("dev"); });
    box.lastElementChild.addEventListener("click", end);
    document.querySelectorAll('[data-mode-switch="dev"]').forEach((b) => b.addEventListener("click", end, { once: true }));
  }
  if (!seen) {
    window.addEventListener("scroll", invite, { passive: true });
    document.querySelectorAll('[data-mode-switch="dev"]').forEach((b) => b.addEventListener("click", done, { once: true }));
  }
}

// Retour / avance du navigateur, ou #dev ajouté à la main dans l'adresse
window.addEventListener("hashchange", () => {
  const mode = location.hash === "#dev" ? "dev" : "classic";
  if ((document.documentElement.dataset.mode || "classic") !== mode) setMode(mode, true, false);
});
