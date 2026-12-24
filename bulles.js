// Bulles d'invitation de l'assistant et du mode développeur, à côté de leurs boutons.
// Chacune s'affiche deux fois par visite, au fil du défilement, et jamais les deux ensemble.
// Un visiteur qui ferme une bulle avec sa croix, ou qui ouvre ce qu'elle propose, ne la revoit plus.
{
  const root = document.documentElement, page = document.getElementById("classic"), contact = document.getElementById("contact");
  const SHOWN = 9000, MINIMUM = 5000; // durée d'affichage, et durée minimale avant de laisser la place à l'autre bulle
  const reached = (id) => document.getElementById(id).getBoundingClientRect().top < innerHeight / 2;
  const bubbles = [
    {
      key: "bulle-dev", name: "dev-bulle", button: page.querySelector(".mode-switch"), opened: () => root.dataset.mode === "dev",
      text: "Vous êtes technique&nbsp;? <span>Essayez le mode dev</span>", steps: [() => scrollY > 8, () => reached("competences")],
    },
    {
      key: "bulle-assistant", name: "assistant-bulle", button: page.querySelector(".as-launcher"), opened: () => root.classList.contains("assistant-open"),
      text: "Une question sur mon parcours&nbsp;? <span>Demandez à l'assistant</span>", steps: [() => reached("atouts"), () => reached("projets")],
    },
  ];
  let current = null, last = null, box = null, shownAt = 0, timer = 0;

  function hide() { clearTimeout(timer); box?.remove(); box = current = null; }
  function stop(bubble) {
    bubble.stopped = true;
    if (current === bubble) hide();
    try { localStorage.setItem(bubble.key, "1"); } catch {}
  }
  function show(bubble) {
    hide();
    current = last = bubble;
    bubble.waiting = false;
    shownAt = performance.now();
    box = document.createElement("div");
    box.className = `bulle ${bubble.name}`;
    box.innerHTML = `<button type="button">${bubble.text}</button>
      <button type="button" aria-label="Fermer la bulle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
    box.firstElementChild.addEventListener("click", () => bubble.button.click());
    box.lastElementChild.addEventListener("click", () => { stop(bubble); update(); });
    bubble.button.before(box);
    place();
    timer = setTimeout(update, MINIMUM);
  }
  // Le bouton de l'assistant se réduit au défilement : sa bulle reste collée à lui
  function place() { box?.style.setProperty("--bouton", `${current.button.offsetWidth}px`); }

  function update() {
    for (const b of bubbles) while (b.steps.length && b.steps[0]()) { b.steps.shift(); b.waiting = true; }
    // Rien au-dessus du bloc contact, du menu, de l'assistant ou du mode développeur
    const busy = page.hidden || root.matches(".menu-plein, .assistant-open") || contact.getBoundingClientRect().top < innerHeight;
    if (busy) { hide(); return; }
    place();
    const age = performance.now() - shownAt, held = box?.matches(":hover, :focus-within");
    const ready = bubbles.filter((b) => b.waiting && !b.stopped && b !== current);
    const next = ready.find((b) => b !== last) || ready[0];
    if (current && (held || age < MINIMUM || (!next && age < SHOWN))) {
      clearTimeout(timer);
      timer = setTimeout(update, held ? 1000 : age < MINIMUM ? MINIMUM - age : SHOWN - age);
      return;
    }
    if (next) show(next); else hide();
  }

  for (const b of bubbles) try { b.stopped = localStorage.getItem(b.key) === "1"; } catch {}
  const watchOpened = () => { bubbles.forEach((b) => { if (!b.stopped && b.opened()) stop(b); }); update(); };
  new MutationObserver(watchOpened).observe(root, { attributes: true, attributeFilter: ["class", "data-mode"] });
  addEventListener("scroll", update, { passive: true });
  watchOpened();
}
