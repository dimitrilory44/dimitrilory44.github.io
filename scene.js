// Scène IA de l'en-tête : tout est calculé à partir d'un temps t, donc pause et reprise sont exactes.
// Sans JavaScript, ou si les animations sont réduites, la page montre l'état final.
{
  const root = document.querySelector(".ai-scene");
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const scene = $(".ai-stage"), pointer = $(".ai-pointer"), btn = $(".ai-ctrl"), steps = $$(".ai-steps li");
  const asks = $$(".ai-ask"), answers = $$(".ai-ans"), checks = $$(".ai-ans li");
  const input = $(".ai-input"), typed = $(".ai-typed"), bar = $(".ai-bar"), hint = $(".ai-hint"), send = $(".ai-send");
  const valid = $(".ai-valid"), label = $(".ai-valid span"), verdict = label.textContent;
  const lines = $$(".ai-ln"), added = $(".ai-ajout"), author = $(".ai-file span");
  const CPS = 34;
  // Deux messages de Dimitri : début de frappe, fin de frappe, envoi
  const say = (start, el) => { const type = start + el.textContent.length / CPS; return { start, type, sent: type + 0.35, text: el.textContent }; };
  // Dimitri écrit son code avant de demander un avis
  const CODE = 0.4, WRITE = 1.6;
  const A = say(CODE + WRITE + 0.6, asks[0]);
  const FIRST = A.sent + 0.5;
  const B = say(FIRST + 3.8, asks[1]);
  const FIX = B.sent + 0.4, FIXED = 1.1; // Dimitri ajoute une ligne après la remarque de l'agent
  const ANSWER = [FIRST, FIX + FIXED + 0.2];
  const SHOW = [ANSWER[0] + 0.4, ANSWER[0] + 0.8, ANSWER[1] + 0.4];
  const PASS = [ANSWER[0] + 1.5, ANSWER[0] + 1.8, ANSWER[1] + 1.1];
  const P0 = PASS[2] + 0.6, CLICK = P0 + 1.3, END = CLICK + 0.8;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = (x) => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
  const show = (el, on) => { el.style.opacity = on ? 1 : 0; el.style.transform = on ? "none" : "translateY(8px)"; };

  // Écrit une ligne de gauche à droite
  const write = (el, x) => { el.style.clipPath = x >= 1 ? "none" : `inset(0 ${100 - Math.max(0, x) * 100}% 0 0)`; };

  function render(t) {
    const body = lines.filter((l) => l !== added);
    body.forEach((l, i) => write(l, ((t - CODE) / WRITE) * body.length - i));
    write(added, (t - FIX) / FIXED);
    // La suite du code se décale pour laisser la place à la ligne ajoutée
    body[1].style.transform = `translateY(${-(1 - ease((t - FIX + 0.25) / 0.25)) * added.offsetHeight}px)`;
    author.style.opacity = t >= CODE ? 1 : 0;

    const m = t < A.sent ? A : t >= B.start && t < B.sent ? B : null;
    const text = m ? m.text.slice(0, Math.max(0, Math.floor((t - m.start) * CPS))) : "";
    typed.textContent = text;
    hint.style.display = text ? "none" : "";
    bar.style.opacity = m ? 1 : 0;
    send.classList.toggle("on", !!m && t >= m.type);

    show(asks[0], t >= A.sent); show(asks[1], t >= B.sent);
    answers.forEach((a, i) => show(a, t >= ANSWER[i]));
    checks.forEach((li, i) => { li.style.opacity = t >= SHOW[i] ? 1 : 0; li.classList.toggle("ok", t >= PASS[i]); });

    const done = t >= CLICK, ready = t >= P0;
    input.style.opacity = ready ? 0 : 1;
    // Le champ de saisie suit la conversation : il occupe la place du prochain message
    const next = t < A.sent ? asks[0] : t < ANSWER[0] ? answers[0] : t < B.sent ? asks[1] : t < ANSWER[1] ? answers[1] : input;
    input.style.transform = `translateY(${next.offsetTop - input.offsetTop}px)`;
    valid.style.opacity = ready ? 1 : 0;
    valid.classList.toggle("ready", ready && !done);
    valid.classList.toggle("done", done);
    label.textContent = done ? verdict : "Valider le code";

    // Le pointeur de Dimitri descend du dernier test vers le bouton
    const box = scene.getBoundingClientRect(), r = checks[2].getBoundingClientRect(), v = valid.getBoundingClientRect();
    const from = [box.width * 0.68, r.top - box.top + 4], to = [v.left - box.left + v.width * 0.76, v.top - box.top + v.height * 0.45];
    const e = ease((t - P0 - 0.4) / 0.75);
    pointer.style.opacity = ready && t < END - 0.05 ? 1 : 0;
    pointer.style.transform = `translate(${from[0] + (to[0] - from[0]) * e}px, ${from[1] + (to[1] - from[1]) * e}px) scale(${Math.abs(t - CLICK) < 0.1 ? 0.88 : 1})`;

    const step = t < ANSWER[0] ? 0 : t < B.start ? 1 : 2;
    steps.forEach((s, k) => s.classList.toggle("on", k === step || t >= END));
  }

  const WAVES = [[ANSWER[0], "ai"], [ANSWER[1], "ai"], [CLICK, "me"]];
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
  reduce.addEventListener("change", () => { if (reduce.matches) { pause(); t = END; render(t); text(); } });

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
