// Barre du haut : voile et progression de lecture au défilement, thème clair ou sombre, menu burger.
// Sans choix du visiteur, le thème suit le réglage de l'appareil ; le choix est relu au chargement, dans l'en-tête de index.html.
{
  const root = document.documentElement, nav = document.querySelector(".nav");
  const theme = nav.querySelector(".theme"), burger = nav.querySelector(".burger"), menu = document.getElementById("menu");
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
    theme.classList.toggle("sombre", isDark());
    theme.dataset.info = isDark() ? "Passer en thème clair" : "Passer en thème sombre";
    theme.setAttribute("aria-label", theme.dataset.info);
    // La barre du navigateur mobile prend la couleur du fond, pour prolonger la page
    const color = root.dataset.mode === "dev" ? "#0b0f14" : getComputedStyle(root).getPropertyValue("--bg").trim();
    document.querySelector('meta[name="theme-color"]').content = color;
  }
  theme.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  });
  system.addEventListener("change", showTheme);
  new MutationObserver(showTheme).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-mode"] });
  showTheme();

  function toggle(open) {
    menu.classList.toggle("ouvert", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }
  const isOpen = () => menu.classList.contains("ouvert");
  burger.addEventListener("click", (e) => {
    toggle(!isOpen());
    if (isOpen() && e.detail === 0) menu.querySelector("a").focus(); // ouvert au clavier
  });
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) toggle(false); });
  document.addEventListener("pointerdown", (e) => { if (isOpen() && !menu.contains(e.target) && !burger.contains(e.target)) toggle(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { toggle(false); burger.focus(); } });
  menu.addEventListener("focusout", (e) => { if (isOpen() && e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== burger) toggle(false); });

  theme.hidden = burger.hidden = false;
}
