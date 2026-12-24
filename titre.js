// Nom et intitulé écrits caractère par caractère, comme dans un éditeur.
// Le texte complet reste dans le HTML et pour les lecteurs d'écran ; la scène IA attend la fin (window.titreFini).
window.titreFini = (async () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const make = (cls, text = "") => { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; };

  const lines = [["h1", 65], [".role", 26]].map(([sel, speed]) => {
    const el = document.querySelector(".hero " + sel), text = el.textContent;
    const done = make("ecrit"), caret = make("curseur", "\u2060"), rest = make("reste", text), view = make("");
    view.setAttribute("aria-hidden", "true");
    view.append(done, caret, rest);
    caret.hidden = true;
    el.replaceChildren(make("sr-only", text), view);
    return { el, text, speed, done, caret, rest };
  });

  // Attend que le squelette de chargement ait disparu
  const root = document.documentElement;
  while (root.classList.contains("is-loading")) await pause(50);
  await pause(250);

  for (const [i, l] of lines.entries()) {
    l.caret.hidden = false;
    const start = performance.now();
    for (let n = 0; n < l.text.length;) {
      n = Math.min(l.text.length, Math.floor((performance.now() - start) / l.speed) + 1);
      // Le curseur reste collé au dernier mot : une espace en fin de saisie déplacerait la coupure de ligne
      l.done.textContent = l.text.slice(0, n).trimEnd();
      l.rest.textContent = l.text.slice(l.done.textContent.length);
      await pause(16);
    }
    if (i === 0) { await pause(180); l.el.textContent = l.text; }
    else { l.caret.classList.add("attend"); setTimeout(() => { l.el.textContent = l.text; }, 2700); }
  }
})();
