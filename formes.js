// Formes géométriques du fond et remplissage du bloc contact.
// Sans JavaScript : pas de formes, et le bloc est déjà rempli.
{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TRACES = {
    cercle: '<circle cx="50" cy="50" r="49" pathLength="1"/>',
    carre: '<rect x="2" y="2" width="96" height="96" rx="22" pathLength="1"/>',
    triangle: '<path d="M50 8 95 88H5Z" pathLength="1"/>',
    hexagone: '<path d="M50 2 92 26v48L50 98 8 74V26Z" pathLength="1"/>',
    arc: '<path d="M2 75a48 48 0 0 1 96 0Z" pathLength="1"/>',
  };
  // section, forme, position horizontale depuis le bord du contenu (négatif = dans la marge), haut, taille, options
  const FORMES = [
    ["atouts", "carre", "droite", 40, "5.5rem", "3.6rem", "", 24, 35],
    ["atouts", "cercle", "gauche", -70, "68%", "8rem", "pleine", 28, 20],
    ["competences", "hexagone", "droite", 30, "3.4rem", "6rem", "", 30, 30],
    ["competences", "triangle", "gauche", -80, "62%", "6.5rem", "", 26, -25],
    ["parcours", "cercle", "droite", 60, "3.6rem", "5rem", "", 28, 0],
    ["parcours", "carre", "gauche", 20, "34%", "4.5rem", "pleine", 24, 40],
    ["parcours", "triangle", "gauche", 40, "72%", "5rem", "", 30, 30],
    ["projets", "triangle", "droite", 50, "3.8rem", "5rem", "", 26, 25],
    ["projets", "hexagone", "droite", -80, "56%", "8.5rem", "pleine", 30, 30],
    ["parcours-ia", "cercle", "droite", 40, "0.6rem", "4rem", "", 28, 0],
    ["parcours-ia", "carre", "gauche", -70, "58%", "6.5rem", "pleine", 26, 35],
    ["formation", "arc", "droite", 40, "2rem", "5.5rem", "", 28, -20],
    ["formation", "carre", "gauche", -60, "60%", "5.5rem", "", 24, 40],
    ["contact", "cercle", "gauche", -150, "56%", "15rem", "pleine", 30, 0],
    ["contact", "hexagone", "droite", -50, "2.2rem", "6rem", "", 28, 30],
  ];
  const groups = new Map();
  for (const [id, type, side, inset, top, size, look, time, turn] of FORMES) {
    const section = document.getElementById(id), el = document.createElement("span");
    el.className = `forme ${look} ${look.includes("pleine") ? "cachee" : "trace"}`;
    el.dataset.rel = look.includes("pleine") ? "0.05" : "-0.06"; // légère parallaxe, gérée par script.js
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<svg viewBox="0 0 100 100">${TRACES[type]}</svg>`;
    // Calées sur la colonne de contenu (68rem), sans jamais sortir de plus d'un tiers sur petit écran
    const edge = `max(calc(50% - 34rem + ${inset}px), calc(${size} / -3))`;
    el.style.cssText = `top:${top};width:${size};height:${size};${side === "droite" ? "right" : "left"}:${edge};--duree:${time}s;--tour:${turn}deg`;
    section.prepend(el);
    groups.set(section, [...(groups.get(section) || []), el]);
  }

  // Menu burger : quelques formes derrière les liens, tracées à l'ouverture (barre.css)
  const MENU = [
    ["hexagone", "", "top:6.5rem;right:2rem;width:7rem;height:7rem;--duree:9s;--tour:40deg"],
    ["carre", "", "top:50%;right:2.2rem;width:4.2rem;height:4.2rem;--duree:7s;--tour:-50deg"],
    ["triangle", "", "bottom:8%;left:22%;width:4.6rem;height:4.6rem;--duree:8s;--tour:35deg"],
    ["cercle", "pleine", "bottom:-4rem;right:-4rem;width:14rem;height:14rem;--duree:10s;--tour:0deg"],
  ];
  document.getElementById("menu").insertAdjacentHTML("afterbegin", `<div class="menu-formes" aria-hidden="true">${MENU.map(([type, look, style]) =>
    `<span class="forme ${look || "trace"}" style="${style}"><svg viewBox="0 0 100 100">${TRACES[type]}</svg></span>`).join("")}</div>`);
  const reveal = (els) => els.forEach((el) => { el.classList.add("vue"); el.classList.remove("cachee"); });

  // Chaque forme se trace à son arrivée ; le flottement s'arrête quand la section n'est plus à l'écran
  if (reduce) groups.forEach(reveal);
  else {
    const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { reveal([e.target]); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    const active = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("formes-off", !e.isIntersecting)));
    groups.forEach((els, section) => { active.observe(section); els.forEach((el) => seen.observe(el)); });
  }

  // Remplissage : utilisable sur n'importe quel bloc portant la classe .remplissage
  if (!reduce) document.querySelectorAll(".remplissage").forEach((box) => {
    box.classList.add("vide");
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      box.classList.add("monte"); box.classList.remove("vide");
    }, { threshold: 0.45 });
    io.observe(box);
  });
}
