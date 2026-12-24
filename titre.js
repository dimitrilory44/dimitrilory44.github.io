// Intitulé de poste écrit caractère par caractère, comme dans un éditeur. Le nom, lui, est affiché tout de suite.
// Le texte complet reste dans le HTML et pour les lecteurs d'écran ; la scène IA attend la fin (window.titreFini).
window.titreFini = (async () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SPEED = 30; // millisecondes par caractère
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const make = (cls, text = "") => { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; };

  const el = document.querySelector(".hero .role"), text = el.textContent;
  const done = make("ecrit"), caret = make("curseur", "\u2060"), rest = make("reste", text), view = make("");
  view.setAttribute("aria-hidden", "true");
  view.append(done, caret, rest);
  el.replaceChildren(make("sr-only", text), view);

  // Attend que le squelette de chargement ait disparu
  while (document.documentElement.classList.contains("is-loading")) await pause(50);
  await pause(350);

  const start = performance.now();
  for (let n = 0; n < text.length;) {
    n = Math.min(text.length, Math.floor((performance.now() - start) / SPEED) + 1);
    // Le curseur reste collé au dernier mot : une espace en fin de saisie déplacerait la coupure de ligne
    done.textContent = text.slice(0, n).trimEnd();
    rest.textContent = text.slice(done.textContent.length);
    await pause(16);
  }
  caret.classList.add("attend");
  setTimeout(() => { el.textContent = text; }, 2700);
})();
