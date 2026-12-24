// Fond vivant : la grille s'éclaire autour du curseur, une onde part de la scène IA quand l'agent répond (ambre)
// ou quand Dimitri valide (vert), et une onde douce accompagne l'arrivée de chaque section.
// Rien n'est dessiné quand rien ne bouge.
{
  const page = document.getElementById("classic"), canvas = document.querySelector(".fond");
  const ctx = canvas.getContext("2d"), scene = document.querySelector(".ai-scene");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const GAP = 22, REACH = 170, SPEED = 560, LIFE = 2.1, BAND = 58, DEPTH = 0.88;
  let W = 0, H = 0, zones = [], texts = [], card = null, colors = {}, raf = 0, last = 0, waves = [];
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, goal: 0 }; // position à l'écran

  // Positions en coordonnées de page, relevées seulement quand la mise en page change
  function measure() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W) return; // version classique masquée par le mode dev
    const d = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const css = getComputedStyle(canvas), v = (n) => css.getPropertyValue(n).trim();
    colors = { me: v("--accent"), ai: v("--warm"), contact: "#5cc6a6" };
    const sy = scrollY;
    // Une zone par section : la grille est plus dense à droite, puis à gauche, en alternance
    zones = [...page.querySelectorAll(":scope > .hero, :scope > section:not(.as-panel), :scope > footer")].map((el, i) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + sy, bottom: r.bottom + sy, h: Math.min(r.height, 1100), left: i % 2 === 1, hero: i === 0, dark: el.id === "contact" };
    });
    // Textes posés directement sur le fond : les points y restent discrets
    texts = [...page.querySelectorAll(".hero-text > *, section .eyebrow, section h2, .when, .job-compact .what, .projects-more, .path-intro, .path-next h3, .path-steps li, .contact-lead, footer .wrap")].map((el) => {
      const g = document.createRange(); g.selectNodeContents(el);
      const r = g.getBoundingClientRect();
      return [r.left - 14, r.top + sy - 10, r.right + 14, r.bottom + sy + 10];
    });
    // Carte de contact translucide : aucun point derrière l'adresse et le téléphone
    const b = page.querySelector(".contact-box").getBoundingClientRect();
    card = [b.left, b.top + sy, b.right, b.bottom + sy];
    draw();
  }

  // Densité au repos, entre 0 et 1
  function density(z, x, y) {
    const cx = z.left ? W * 0.165 : W * 0.835, cy = z.top + z.h * 0.4;
    if (z.hero && x < W * 0.45) return 0;
    // Dans une longue section, la grille se prolonge le long du bord
    const dy = y > cy ? Math.max(0, y - Math.max(cy, z.bottom - z.h * 0.6)) : y - cy;
    const m = Math.hypot((x - cx) / (W * 0.544), dy / (z.h * 0.85));
    return Math.min(1, Math.max(0, (0.7 - m) / 0.5)) * (z.hero ? 1 : 0.85);
  }

  function draw() {
    const sy = scrollY, shift = reduce.matches ? sy : sy * DEPTH;
    ctx.clearRect(0, 0, W, H);
    const near = texts.filter((t) => t[3] > sy && t[1] < sy + H);
    for (let y = GAP / 2 - (shift % GAP); y < H + GAP; y += GAP) {
      const Y = y + sy, z = zones.find((s) => Y >= s.top && Y < s.bottom);
      if (!z) continue;
      const row = near.filter((t) => Y > t[1] && Y < t[3]);
      for (let x = GAP / 2; x < W; x += GAP) {
        if (z.dark && x > card[0] && x < card[2] && Y > card[1] && Y < card[3]) continue;
        const rest = density(z, x, Y);
        let glow = 0, tint = "me", px = x, py = y;
        if (mouse.on > 0.01) {
          const q = 1 - Math.hypot(x - mouse.x, y - mouse.y) / REACH;
          if (q > 0) glow = q * q * (3 - 2 * q) * mouse.on;
        }
        for (const w of waves) {
          const dx = x - w.x, dy = Y - w.y, r = Math.hypot(dx, dy) || 1, off = (r - w.r) / BAND;
          if (off > 2.2 || off < -2.2) continue;
          const g = Math.exp(-off * off) * w.power;
          if (g > glow) { glow = g; tint = w.tint; }
          px += (dx / r) * g * 5; py += (dy / r) * g * 5;
        }
        if (glow && row.some((t) => x > t[0] && x < t[2])) glow *= 0.35;
        const alpha = Math.max(rest * 0.22, glow * 0.75);
        if (alpha < 0.012) continue;
        ctx.globalAlpha = alpha; ctx.fillStyle = z.dark && tint === "me" ? colors.contact : colors[tint];
        ctx.beginPath(); ctx.arc(px, py, 1.4 + glow * 1.7, 0, 6.2832); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = 1 - Math.exp(-dt * 9);
    mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
    mouse.on += (mouse.goal - mouse.on) * (1 - Math.exp(-dt * 5));
    waves.forEach((w) => { w.age += dt; w.r = w.from + SPEED * w.age; w.power = Math.pow(1 - Math.min(1, w.age / LIFE), 1.4) * w.force; });
    waves = waves.filter((w) => w.age < LIFE);
    draw();
    const still = !waves.length && Math.abs(mouse.goal - mouse.on) < 0.01 && Math.hypot(mouse.tx - mouse.x, mouse.ty - mouse.y) < 0.3;
    raf = still ? 0 : requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && W) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  function wave(clientX, clientY, tint, from, force) {
    if (reduce.matches || !W) return;
    waves.push({ x: clientX, y: clientY + scrollY, tint, from, force, r: from, age: 0, power: force });
    wake();
  }

  addEventListener("scroll", wake, { passive: true });
  page.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || reduce.matches) return;
    mouse.tx = e.clientX; mouse.ty = e.clientY;
    if (mouse.on < 0.02) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.goal = 1; wake();
  });
  page.addEventListener("pointerleave", () => { mouse.goal = 0; wake(); });
  // Un clic ou un toucher dans le fond lance une petite onde
  page.addEventListener("click", (e) => { if (!e.target.closest("a, button, input, .ai-scene")) wave(e.clientX, e.clientY, "me", 0, 0.7); });
  scene.addEventListener("scene:onde", (e) => {
    const r = scene.getBoundingClientRect();
    if (r.bottom < 0) return; // la scène n'est plus à l'écran
    wave(r.left + r.width / 2, r.top + r.height / 2, e.detail, Math.min(r.width, r.height) * 0.35, 1);
  });
  // Première arrivée d'une section : une onde douce part de son titre
  const arrive = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    arrive.unobserve(e.target);
    const r = e.target.getBoundingClientRect();
    wave(r.left, r.top + r.height / 2, "me", 0, 0.75);
  }), { rootMargin: "0px 0px -25% 0px" });
  page.querySelectorAll(":scope > section:not(.as-panel) h2").forEach((h) => arrive.observe(h));

  const sizes = new ResizeObserver(measure);
  sizes.observe(canvas); sizes.observe(page);
  document.fonts?.ready.then(measure);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", measure);
  new MutationObserver(measure).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
}
