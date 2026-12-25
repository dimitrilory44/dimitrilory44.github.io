// Scène IA de l'en-tête : tout est calculé à partir d'un temps t, donc pause et reprise sont exactes.
// Sans JavaScript, ou si les animations sont réduites, la page montre l'état final.
{
  const root = document.querySelector(".ai-scene");
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const scene = $(".ai-stage"), pointer = $(".ai-pointer"), btn = $(".ai-ctrl"), steps = $$(".ai-steps li");
  const asks = $$(".ai-ask"), answers = $$(".ai-ans"), checks = $$(".ai-ans li");
  const input = $(".ai-input"), typed = $(".ai-typed"), bar = $(".ai-bar"), hint = $(".ai-hint"), send = $(".ai-input .ai-send");
  const valid = $(".ai-valid"), label = $(".ai-valid span"), verdict = label.textContent;
  const lines = $$(".ai-ln"), added = $(".ai-ajout"), author = $(".ai-file span"), review = $(".relu");
  const CPS = 34;
  // La première demande est longue : elle s'écrit plus vite, dans un grand champ, puis se replie sur ses quatre titres
  const prompt = $(".ai-prompt"), parts = $$(".ai-prompt p"), LONG_CPS = 95;
  let count = 0;
  const texts = parts.flatMap((p) => [...p.children]).map((el) => {
    const text = el.textContent, from = count, done = document.createElement("i"), rest = document.createElement("i");
    count += text.length;
    rest.className = "reste";
    el.replaceChildren(done, rest);
    return { text, from, done, rest };
  });
  // Message court de Dimitri : début de frappe, fin de frappe, envoi
  const say = (start, el) => { const type = start + el.textContent.length / CPS; return { start, type, sent: type + 0.35, text: el.textContent }; };
  const A = { start: 0.6, type: 0.6 + count / LONG_CPS };
  A.sent = A.type + 2.4;
  const CODE = A.sent + 0.5, WRITE = 1.6; // l'agent écrit le code
  const FOLD = CODE + WRITE, FIRST = FOLD + 0.4, VERIF = FIRST + 2.6; // sa réponse, puis la vérification de Dimitri
  const B = say(VERIF + 3.2, asks[1]);
  const FIX = B.sent + 0.5, FIXED = 1.1; // l'agent ajoute la ligne demandée
  const ANSWER = [FIRST, VERIF, FIX + FIXED + 0.2];
  const SHOW = [FIRST + 0.4, FIRST + 0.8, VERIF + 0.4, VERIF + 1.2, ANSWER[2] + 0.4];
  const PASS = [FIRST + 1.2, FIRST + 1.5, VERIF + 1, VERIF + 2, ANSWER[2] + 1.1];
  const P0 = PASS[4] + 0.6, CLICK = P0 + 1.3, END = CLICK + 0.8;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = (x) => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
  const show = (el, on) => { el.style.opacity = on ? 1 : 0; el.style.transform = on ? "none" : "translateY(8px)"; };

  // Écrit une ligne de gauche à droite
  const write = (el, x) => { el.style.clipPath = x >= 1 ? "none" : `inset(0 ${100 - Math.max(0, x) * 100}% 0 0)`; };

  // Une colonne : la zone de conversation prend la hauteur de la première demande, ou des trois derniers messages.
  // La hauteur ne change pas pendant l'animation : ce sont les messages qui défilent.
  const talk = $(".ai-talk"), foot = $(".ai-foot"), narrow = matchMedia("(max-width: 860px)");
  let view = 0, stops = [];
  function measure() {
    const compact = narrow.matches && !reduce.matches;
    root.classList.toggle("compact", compact);
    talk.style.height = talk.style.paddingBottom = foot.style.marginTop = foot.style.minHeight = prompt.style.minHeight = ""; view = 0; stops = [];
    if (!compact) { talk.scrollTop = 0; return; }
    const top = talk.offsetTop, pad = parseFloat(getComputedStyle(talk).paddingTop);
    // Pied à la hauteur du message le plus long, une fois tapé en entier
    typed.textContent = B.text; hint.style.display = "none";
    const h = foot.offsetHeight;
    foot.style.minHeight = `${h}px`;
    const bottom = (el) => el.offsetTop + el.offsetHeight - top;
    view = Math.ceil(Math.max(bottom(answers[2]) - (answers[1].offsetTop - top) + pad, pad + prompt.offsetHeight - h));
    stops = [[ANSWER[0], answers[0]], [ANSWER[1], answers[1]], [B.sent, asks[1]], [ANSWER[2], answers[2]]]
      .map(([at, el]) => [at, Math.max(0, bottom(el) - view)]);
    // Le pied (saisie, validation) se pose sur le bas de la zone, que la première demande occupe en entier
    talk.style.height = `${view + h}px`;
    talk.style.paddingBottom = `${h}px`;
    foot.style.marginTop = `${-h}px`;
    prompt.style.minHeight = `${view + h - pad}px`;
  }

  function render(t) {
    if (view) {
      const y = stops.reduce((from, [at, to]) => from + (to - from) * ease((t - at + 0.3) / 0.35), 0);
      talk.scrollTop = y;
      talk.classList.toggle("defile", y > 0);
      foot.style.opacity = t < FIRST ? 0 : 1;
    } else { talk.classList.remove("defile"); foot.style.opacity = 1; }
    const body = lines.filter((l) => l !== added);
    body.forEach((l, i) => write(l, ((t - CODE) / WRITE) * body.length - i));
    write(added, (t - FIX) / FIXED);
    // La suite du code se décale pour laisser la place à la ligne ajoutée
    body[1].style.transform = `translateY(${-(1 - ease((t - FIX + 0.25) / 0.25)) * added.offsetHeight}px)`;
    author.style.opacity = t >= CODE ? 1 : 0;
    review.style.display = t >= CLICK ? "" : "none";

    const m = t >= B.start && t < B.sent ? B : null;
    const text = m ? m.text.slice(0, Math.max(0, Math.floor((t - m.start) * CPS))) : "";
    typed.textContent = text;
    hint.style.display = text ? "none" : "";
    bar.style.opacity = m ? 1 : 0;
    send.classList.toggle("on", !!m && t >= m.type);

    const n = Math.floor((t - A.start) * LONG_CPS);
    texts.forEach((x) => {
      const k = Math.min(x.text.length, Math.max(0, n - x.from));
      x.done.textContent = x.text.slice(0, k); x.rest.textContent = x.text.slice(k);
    });
    prompt.classList.toggle("pret", t >= A.type);
    prompt.classList.toggle("envoye", t >= A.sent);
    // Se replie vers le haut, jusqu'à la hauteur du message replié
    const fold = ease((t - FOLD) / 0.4);
    prompt.style.opacity = fold < 1 ? 1 : 0;
    prompt.style.clipPath = `inset(0 0 ${fold * (prompt.offsetHeight - asks[0].offsetHeight)}px 0 round 14px 14px 4px 14px)`;
    asks[0].style.opacity = fold < 1 ? 0 : 1; show(asks[1], t >= B.sent);
    answers.forEach((a, i) => show(a, t >= ANSWER[i]));
    checks.forEach((li, i) => { li.style.opacity = t >= SHOW[i] ? 1 : 0; li.classList.toggle("ok", t >= PASS[i]); });

    const done = t >= CLICK, ready = t >= P0;
    input.style.opacity = ready || t < FIRST ? 0 : 1;
    // Le champ de saisie suit la conversation : il occupe la place du prochain message
    const at = t + (view ? 0.3 : 0); // part en même temps que le défilement
    const next = at < VERIF ? answers[1] : at < B.sent ? asks[1] : at < ANSWER[2] ? answers[2] : input;
    input.style.transform = `translateY(${Math.min(0, next.offsetTop - talk.scrollTop - input.offsetTop)}px)`;
    valid.style.opacity = ready ? 1 : 0;
    valid.classList.toggle("ready", ready && !done);
    valid.classList.toggle("done", done);
    label.textContent = done ? verdict : "Valider le code";

    // Le pointeur de Dimitri descend du dernier test vers le bouton
    const box = scene.getBoundingClientRect(), r = checks[4].getBoundingClientRect(), v = valid.getBoundingClientRect();
    const from = [box.width * 0.68, r.top - box.top + 4], to = [v.left - box.left + v.width * 0.76, v.top - box.top + v.height * 0.45];
    const e = ease((t - P0 - 0.4) / 0.75);
    pointer.style.opacity = ready && t < END - 0.05 ? 1 : 0;
    pointer.style.transform = `translate(${from[0] + (to[0] - from[0]) * e}px, ${from[1] + (to[1] - from[1]) * e}px) scale(${Math.abs(t - CLICK) < 0.1 ? 0.88 : 1})`;

    const step = t < CODE ? 0 : t < VERIF ? 1 : 2;
    steps.forEach((s, k) => s.classList.toggle("on", k === step || t >= END));
  }

  const WAVES = [[ANSWER[0], "ai"], [ANSWER[2], "ai"], [CLICK, "me"]];
  let t = 0, last = 0, raf = 0;
  const playing = () => raf !== 0;
  const text = () => { btn.textContent = playing() ? "Pause" : t >= END ? "Rejouer" : t === 0 ? "Lancer" : "Reprendre"; };
  function tick(now) {
    const before = t;
    t = Math.min(END, t + Math.min(0.1, (now - last) / 1000)); last = now;
    // Le fond réagit aux réponses de l'agent et à la validation
    WAVES.forEach(([at, who]) => { if (before < at && t >= at) root.dispatchEvent(new CustomEvent("scene:onde", { detail: who })); });
    render(t);
    raf = t < END ? requestAnimationFrame(tick) : 0;
    if (!raf) text();
  }
  const play = () => { if (playing()) return; if (t >= END) t = 0; last = performance.now(); raf = requestAnimationFrame(tick); text(); };
  const pause = () => { cancelAnimationFrame(raf); raf = 0; text(); };
  btn.addEventListener("click", () => (playing() ? pause() : play()));
  reduce.addEventListener("change", () => { measure(); if (reduce.matches) { pause(); t = END; } render(t); text(); });
  let width = 0;
  new ResizeObserver(() => { if (root.offsetWidth !== width) { width = root.offsetWidth; measure(); render(t); } }).observe(root);
  document.fonts.ready.then(() => { measure(); render(t); });

  measure();
  if (reduce.matches) { t = END; render(t); text(); }
  else {
    render(0); text();
    // Démarre quand la scène est visible, une fois l'intitulé écrit
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); Promise.resolve(window.titreFini).then(() => setTimeout(() => { if (t === 0) play(); }, 500)); }
    }, { threshold: 0.3 });
    io.observe(root);
  }
}
