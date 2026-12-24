// Intitulé écrit caractère par caractère, comme dans un éditeur, en deux temps : le métier, puis la formation.
// Le nom, lui, est affiché tout de suite. Le texte complet reste dans le HTML et pour les lecteurs d'écran ;
// la scène IA attend la fin (window.titreFini).
window.titreFini = (async () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const SPEED = 30; // millisecondes par caractère
  const BREAK = 700; // pause entre les deux lignes
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const make = (cls, text = "") => { const s = document.createElement("span"); s.className = cls; s.textContent = text; return s; };

  const el = document.querySelector(".hero .role"), lines = [...el.children];
  const caret = make("curseur", "\u2060"), view = make("role-saisie");
  caret.setAttribute("aria-hidden", "true");
  view.setAttribute("aria-hidden", "true");
  const typed = lines.map((line) => {
    const box = make(line.className), done = make("ecrit"), rest = make("reste", line.textContent);
    box.append(done, rest);
    view.append(box);
    return { text: line.textContent, done, rest };
  });
  typed[0].done.after(caret);
  el.replaceChildren(make("sr-only", lines.map((l) => l.textContent).join(", ")), view);

  // Attend que le squelette de chargement ait disparu
  while (document.documentElement.classList.contains("is-loading")) await pause(50);
  await pause(350);

  for (const [i, { text, done, rest }] of typed.entries()) {
    if (i) await pause(BREAK);
    done.after(caret);
    const start = performance.now();
    for (let n = 0; n < text.length;) {
      n = Math.min(text.length, Math.floor((performance.now() - start) / SPEED) + 1);
      // Le curseur reste collé au dernier mot : une espace en fin de saisie déplacerait la coupure de ligne
      done.textContent = text.slice(0, n).trimEnd();
      rest.textContent = text.slice(done.textContent.length);
      await pause(16);
    }
  }

  // Le vrai texte reprend sa place ; le curseur clignote trois fois puis reste fixe à la fin
  caret.classList.add("attend");
  lines[lines.length - 1].append(caret);
  el.replaceChildren(lines[0], " ", ...lines.slice(1));
})();
