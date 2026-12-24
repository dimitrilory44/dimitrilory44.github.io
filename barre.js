// Barre du haut : voile et progression de lecture au défilement, thème clair ou sombre, menu burger.
// Sans choix du visiteur, le thème suit le réglage de l'appareil ; le choix est relu au chargement, dans l'en-tête de index.html.
{
  const root = document.documentElement, nav = document.querySelector(".nav");
  const themes = document.querySelectorAll(".theme"), burger = nav.querySelector(".burger"), menu = document.getElementById("menu");
  const system = matchMedia("(prefers-color-scheme: dark)");

  function veil() {
    const max = root.scrollHeight - innerHeight;
    nav.classList.toggle("defile", scrollY > 8);
    nav.style.setProperty("--progress", (max > 0 ? Math.min(scrollY / max, 1) : 0).toFixed(3));
  }
  addEventListener("scroll", veil, { passive: true });
  veil();

  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
  function showTheme() {
    themes.forEach((theme) => {
      theme.classList.toggle("sombre", isDark());
      theme.setAttribute("aria-label", isDark() ? "Passer en thème clair" : "Passer en thème sombre");
    });
    // La barre du navigateur mobile prend la couleur du fond, pour prolonger la page
    const color = getComputedStyle(root).getPropertyValue(root.dataset.mode === "dev" ? "--dev-bg" : "--bg").trim();
    document.querySelector('meta[name="theme-color"]').content = color;
  }
  themes.forEach((theme) => theme.addEventListener("click", () => {
    root.classList.add("change-theme");
    root.dataset.theme = isDark() ? "light" : "dark";
    getComputedStyle(root).color; // applique les nouvelles couleurs avant de rétablir les transitions
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("change-theme")));
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  }));
  system.addEventListener("change", showTheme);
  new MutationObserver(showTheme).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-mode"] });
  showTheme();

  // Le menu couvre toute la page : elle ne défile plus et n'est plus accessible au clavier tant qu'il est ouvert
  const behind = [...nav.parentElement.children].filter((n) => n !== nav);
  function toggle(open) {
    root.classList.toggle("menu-plein", open);
    behind.forEach((n) => { n.inert = open; });
    menu.classList.toggle("ouvert", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }
  const isOpen = () => menu.classList.contains("ouvert");
  burger.addEventListener("click", (e) => {
    toggle(!isOpen());
    if (isOpen() && e.detail === 0) menu.querySelector("a").focus(); // ouvert au clavier
  });
  menu.addEventListener("click", (e) => { if (e.target.closest("a, button")) toggle(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { toggle(false); burger.focus(); } });
  nav.addEventListener("click", (e) => { if (isOpen() && e.target.closest(".nav-brand, .nav-contact")) toggle(false); });
  matchMedia("(max-width: 720px)").addEventListener("change", (e) => { if (!e.matches && isOpen()) toggle(false); });

  // Retour en haut : la flèche reste affichée pendant la remontée
  const brand = nav.querySelector(".nav-brand");
  brand.addEventListener("click", () => {
    if (scrollY < 9) return;
    brand.classList.add("monte");
    const start = performance.now();
    (function wait() {
      const past = performance.now() - start;
      if ((past > 700 && scrollY < 9) || past > 4000) brand.classList.remove("monte"); else requestAnimationFrame(wait);
    })();
  });

  themes.forEach((theme) => { theme.hidden = false; });
  burger.hidden = false;
}
