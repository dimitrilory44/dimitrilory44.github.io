// Assistant du portfolio — DÉMO : réponses préparées, aucun modèle d'IA ni serveur appelé.
// Pour brancher un vrai modèle plus tard, remplacer answer() et analyzeOffer() par des appels au backend :
// l'interface n'utilise que leur résultat { text, sources, actions } / { strong, learning, missing }.
(() => {
const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'");

// Passages du site que l'assistant peut citer, faire défiler et surligner
const job = (company) => () => [...document.querySelectorAll(".job")].find((j) => j.querySelector(".company").textContent.startsWith(company));
const one = (selector) => () => document.querySelector(selector);
const SOURCES = {
  profil: { label: "Poste recherché", find: one(".seek") },
  competences: { label: "Compétences", find: one("#competences .skills") },
  kereis: { label: "Kereis", find: job("Kereis") },
  taskmanager: { label: "Task Manager", find: one("#projet-taskmanager") },
  leasecom: { label: "Leasecom", find: job("Leasecom") },
  eid: { label: "EID Information", find: job("EID") },
  sopra: { label: "Sopra Steria", find: job("Sopra") },
  sopump: { label: "Sopump", find: job("Sopump") },
  digiwin: { label: "Digiwin", find: job("Digiwin") },
  streaming: { label: "Streaming Explorer", find: one("#projet-streaming") },
  assistant: { label: "Assistant IA du portfolio", find: one("#projet-assistant") },
  segmentation: { label: "Segmentation de vêtements", find: one("#projet-segmentation") },
  suite: { label: "Suite du parcours AI Engineer", find: one(".path-next") },
  formation: { label: "Formation AI Engineer", find: one(".edu-current") },
  contact: { label: "Contact", find: one(".contact-box") },
};

const CONTACT_ACTION = { label: "Écrire à Dimitri", href: "mailto:lorydim44@gmail.com" };
const CV_ACTION = { label: "Ouvrir le CV (PDF)", href: "cv/CV_Dimitri_Lory.pdf" };

const JAVA_REPLY = {
  text: "Il a plus de 5 ans d'expérience, de Java 8 à Java 21, surtout avec Spring Boot. Ses missions couvrent l'assurance, le leasing, la banque et les collectivités.",
  sources: ["kereis", "leasecom", "competences"], actions: [CV_ACTION],
};

// En cas d'égalité entre deux sujets, le premier de la liste l'emporte
const TOPICS = [
  { match: /salaire|remuneration|pretention|\btjm\b/g,
    text: "Cette information n'est pas sur le site, et je préfère ne pas l'inventer. Le plus simple est d'en parler directement avec Dimitri.",
    sources: [], actions: [CONTACT_ACTION] },
  { match: /disponib|\bquand\b|\bdispo\b|\bcdi\b|embauche|recrut/g,
    text: "Dimitri vise une disponibilité à l'été 2027, à la fin de sa formation AI Engineer, pour un CDI à Nantes et alentours, en hybride. Il est ouvert aux échanges dès maintenant.",
    sources: ["profil", "formation"], actions: [CONTACT_ACTION] },
  { match: /microservice|micro-service|architecture|leasecom|kafka|kubernetes|argocd/g,
    text: "Chez Leasecom, il a participé à la refonte d'un outil de leasing en 10 microservices Java 17 / Spring Boot, avec une première mise en œuvre de Kafka et un déploiement sur Kubernetes via ArgoCD. Chez Kereis, il a travaillé sur des microservices Groovy / Micronaut.",
    sources: ["leasecom", "kereis"] },
  { match: /segmentation|segformer|vetements?|hugging ?face|pytorch|vision/g,
    text: "Dans sa formation AI Engineer, il a terminé un projet de segmentation de vêtements : le modèle pré-entraîné SegFormer (Hugging Face), exécuté en local avec PyTorch, isole chaque vêtement d'une photo. Il l'a évalué sur 50 photos annotées.",
    sources: ["segmentation"], actions: [{ label: "Voir le code sur GitHub", href: "https://github.com/dimitrilory44/P02-requeter-services-ia" }] },
  { match: /\brag\b|mlops|agents? ia|fine-?tuning/g,
    text: "Le MLOps, un système RAG, un agent IA et le fine-tuning d'un LLM sont au programme de sa formation AI Engineer en 2027. Ces projets restent à venir.",
    sources: ["suite", "formation"] },
  { match: /\bia\b|\bai\b|intelligence artificielle|formation|openclassrooms|machine learning|deep learning|python|copilot|claude|\bllm\b/g,
    text: "Il développe déjà avec l'IA. Chez Kereis, il utilisait GitHub Copilot en mode agent pour les tests, la documentation et la revue de code, en relisant et validant chaque sortie. Il se sert aussi de Claude Code sur ses projets personnels. Depuis novembre 2026, il suit à temps plein la formation AI Engineer d'OpenClassrooms, dont les compétences sont en cours d'acquisition ; il y a déjà terminé un projet de segmentation de vêtements.",
    sources: ["kereis", "segmentation", "formation"] },
  { match: /\btests?\b|\btdd\b|qualite|couverture|junit|fiab/g,
    text: "Les tests font partie de ses missions : 95 % de couverture en TDD chez Sopra Steria, tests unitaires et d'intégration chez Kereis, JUnit et Mockito sur Task Manager.",
    sources: ["sopra", "kereis", "taskmanager"] },
  { match: /\baws\b|datalake|\bcloud\b/g,
    text: "Chez Kereis, il a écrit des requêtes d'extraction sur un datalake AWS et participé au déploiement sur le cloud via GitLab CI. Le site ne mentionne pas d'autre usage d'AWS.",
    sources: ["kereis"] },
  { match: /docker|conteneur|devops|gitlab|\bci ?\/ ?cd\b|deploie|deploiement|\bmaven\b|\bgradle\b|\bgit\b/g,
    text: "Docker, Maven, Gradle, Git et GitLab CI font partie de ses outils. Il a déployé avec GitLab CI chez Kereis, et sur Kubernetes via ArgoCD chez Leasecom.",
    sources: ["competences", "kereis", "leasecom"] },
  { match: /postgres|mysql|\boracle\b|\bsql\b|bases? de donnees|hibernate|\bjpa\b/g,
    text: "Côté données, il utilise PostgreSQL et MySQL, avec JPA / Hibernate. Il a travaillé avec MySQL sur Task Manager et avec Oracle chez EID Information.",
    sources: ["competences", "taskmanager", "eid"] },
  { match: /micronaut|groovy|grails/g,
    text: "Il a conçu des fonctionnalités en microservices Groovy / Micronaut chez Kereis. Grails figure aussi dans ses compétences.",
    sources: ["kereis", "competences"] },
  { match: /task ?manager|\bapis?\b|\brest(ful)?\b|\bjwt\b|securite|openapi|swagger/g,
    text: "Sur Task Manager, il a conçu une API REST sécurisée par JWT et Spring Security, avec des rôles admin / utilisateur et une documentation OpenAPI.",
    sources: ["taskmanager", "competences"] },
  { match: /javascript/g,
    text: "Il a fait du front JavaScript chez Digiwin, et TypeScript fait partie de ses compétences. Ce site est aussi écrit en JavaScript, en pilotant Claude Code.",
    sources: ["digiwin", "competences"] },
  { match: /scrum|kanban|\bagile\b|methode|methodologie/g,
    text: "Scrum, Kanban et l'intégration continue font partie de ses méthodes de travail.",
    sources: ["competences"] },
  { match: /angular|\bvue\b|vue\.?js|front|typescript|interface/g,
    text: "Côté interface, il a travaillé avec Angular 18 chez Kereis, Vue.js chez Leasecom et Sopra Steria, et utilise Angular 21 avec Signals sur Streaming Explorer.",
    sources: ["kereis", "leasecom", "streaming"] },
  { match: /projet|streaming|github|realisation|portfolio/g,
    text: "Son projet du moment est Streaming Explorer : une application Angular 21 qui trouve des films et séries selon vos abonnements. Un backend Spring Boot et une recherche en langage naturel par IA sont prévus. Côté Java, Task Manager est une API REST sécurisée en Java 21 et Spring Boot. Il prépare aussi la version IA de cet assistant.",
    sources: ["streaming", "taskmanager", "assistant"], actions: [{ label: "Voir ses projets sur GitHub", href: "https://github.com/dimitrilory44" }] },
  { match: /\bjava\b|spring|backend|back-end/g, ...JAVA_REPLY },
  { match: /nantes|\bou\b.*(travailler|habite|\bbase\b)|localis|teletravail|hybride|remote|langue|anglais/g,
    text: "Dimitri est à Nantes et cherche en hybride, à Nantes et alentours. Il parle français et a un anglais technique.",
    sources: ["profil"] },
  { match: /contact|joindre|appeler|telephone|mail|\bcv\b|linkedin/g,
    text: "Vous pouvez le joindre par e-mail, par téléphone ou sur LinkedIn. Il répond rapidement.",
    sources: ["contact"], actions: [CONTACT_ACTION, CV_ACTION] },
  { match: /^(bonjour|salut|hello|bonsoir|coucou)\b/g,
    text: "Bonjour ! Posez-moi une question sur le parcours de Dimitri, ou collez une offre pour la comparer à son profil.", sources: [] },
];

// Question générale sur le parcours : utilisée seulement si aucun sujet précis n'est reconnu,
// et jamais pour une technologie inconnue (« son niveau en Haskell ? »)
const GENERAL = /experience|parcours|mission|niveau|\bou\b.*travaille/;
const UNKNOWN_SUBJECT = /\b(?:experience|niveau)s? (?:en|avec|sur|de|du) (?!(?:developpement|developpeur|entreprise|mission|informatique|general|equipe|dimitri)\b)\S/;

// Liens : la démo ne peut pas ouvrir une page, et les mots d'une adresse ne doivent pas compter comme du contenu
const LINK = /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|fr|org|eu)\/\S*/gi;
const LINK_REPLY = {
  text: "Je ne peux pas encore ouvrir les liens. Collez le texte de l'offre pour la comparer au profil de Dimitri.",
  sources: [], wantsOffer: true,
};
const stripLinks = (text) => text.replace(LINK, " ").trim();

const matching = (list, text) => list.filter(([, re]) => re.test(text));

// Technologie absente du site : on le dit clairement, puis on complète avec le sujet reconnu s'il y en a un
function missingReply(labels, topic) {
  const names = labels.length > 1 ? `${labels.slice(0, -1).join(", ")} et ${labels.at(-1)}` : labels[0];
  const gap = `${names} ${labels.length > 1 ? "ne sont pas mentionnés" : "n'est pas mentionné"} sur cette page.`;
  return {
    text: topic ? `${gap} ${topic.text}` : `${gap} Dimitri peut vous répondre directement.`,
    sources: topic ? topic.sources : [],
    actions: (topic && topic.actions) || [CONTACT_ACTION, CV_ACTION],
  };
}

function answer(question) {
  const text = stripLinks(question);
  const hasLink = text !== question.trim();
  const q = norm(text);
  if (hasLink && /\b(offre|annonce|poste|fiche|lien)s?\b/.test(q)) return LINK_REPLY;
  const missing = matching(OFFER_MISSING, q).map(([label]) => label);
  let best = null, bestScore = 0;
  TOPICS.forEach((t) => {
    const score = (q.match(t.match) || []).length;
    if (score > bestScore) { best = t; bestScore = score; }
  });
  if (missing.length) return missingReply(missing, best);
  if (!best && hasLink) return LINK_REPLY;
  if (!best && GENERAL.test(q) && !UNKNOWN_SUBJECT.test(q)) return JAVA_REPLY;
  return best || {
    text: "Cette démo ne couvre pas encore cette question. Dimitri peut vous répondre directement.",
    sources: [], actions: [CONTACT_ACTION],
  };
}

// Comparaison d'une offre : technologies repérées par mots-clés, rattachées à une preuve visible sur le site
const OFFER_SKILLS = [
  ["Java", /\bjava\b/, "kereis"], ["Spring Boot", /spring/, "leasecom"], ["Microservices", /micro-?services?/, "leasecom"],
  ["Micronaut", /micronaut/, "kereis"], ["Angular", /\bangular\b/, "kereis"], ["Vue.js", /\bvue(\.?js)?\b/, "leasecom"],
  ["TypeScript", /typescript/, "sopra"], ["API REST", /\brest(ful)?\b/, "taskmanager"], ["Tests / TDD", /\btdd\b|junit|mockito|tests? (unitaires?|automatises?)/, "sopra"],
  ["Kafka (première mise en œuvre)", /kafka/, "leasecom"], ["Kubernetes / ArgoCD", /kubernetes|\bk8s\b|argocd/, "leasecom"],
  ["AWS (extractions datalake)", /\baws\b/, "kereis"], ["CI / CD", /\bci ?\/ ?cd\b|gitlab|integration continue/, "kereis"],
  ["Docker", /docker/, "competences"], ["PostgreSQL / MySQL", /postgres|mysql/, "competences"], ["Oracle", /\boracle\b/, "eid"],
  ["Scrum / Kanban", /scrum|kanban|\bagile\b/, "competences"],
];
const OFFER_LEARNING = [["Python", /python/], ["Machine learning", /machine learning|apprentissage automatique/], ["Deep learning", /deep learning/], ["Intégration de l'IA", /\bia\b|\bai\b|\bllms?\b|intelligence artificielle/], ["RAG", /\brag\b/], ["MLOps", /mlops|llmops/]];
const OFFER_MISSING = [["LangChain", /langchain/], ["React", /\breact\b/], ["Node.js", /node\.?js/], ["C# / .NET", /c#|\.net\b/], ["PHP", /\bphp\b/], ["Go", /\bgolang\b/], ["Azure", /\bazure\b/], ["Google Cloud", /\bgcp\b|google cloud/], ["Terraform", /terraform/], ["Jenkins", /jenkins/], ["MongoDB", /mongo/], ["Elasticsearch", /elastic/], ["Kotlin", /\bkotlin\b/], ["Rust", /\brust\b/], ["C++", /\bc\+\+/], ["Ruby", /\bruby\b/], ["Django", /django/], ["NestJS", /nest\.?js/], ["Next.js", /next\.?js/], ["GraphQL", /graphql/], ["RabbitMQ", /rabbitmq/], ["Redis", /\bredis\b/], ["Ansible", /ansible/]];

function analyzeOffer(offer) {
  const t = norm(stripLinks(offer));
  const hits = (list) => matching(list, t);
  return {
    strong: hits(OFFER_SKILLS).map(([label, , source]) => ({ label, source })),
    learning: hits(OFFER_LEARNING).map(([label]) => label),
    missing: hits(OFFER_MISSING).map(([label]) => label),
  };
}

// Utilisé par la commande « ask » du mode développeur
window.PortfolioAssistant = { answer, sourceLabel: (id) => SOURCES[id].label };

// ---------- Interface (version classique) ----------
const host = document.getElementById("classic");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = window.matchMedia("(max-width: 560px)");
const EXAMPLE_OFFER = "Développeur Java / IA (H/F) à Nantes. Vous concevez des microservices Spring Boot et des écrans Angular, avec des tests unitaires et une CI/CD GitLab. Vous intégrez des LLM dans nos applications (RAG, Python). Une expérience Kafka et Azure est un plus.";
const SUGGESTIONS = ["Quelle est son expérience en Java ?", "Où en est-il avec l'IA ?", "A-t-il travaillé sur des microservices ?", "Quand est-il disponible ?"];

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.6a2 2 0 0 0 1.3 1.3L21 12l-5.8 2.100a2 2 0 0 0-1.3 1.300L12 21l-1.9-5.600a2 2 0 0 0-1.3-1.300L3 12l5.8-2.100a2 2 0 0 0 1.3-1.300Z"/></svg>';

const launcher = el("button", "as-launcher");
launcher.type = "button";
launcher.setAttribute("aria-expanded", "false");
launcher.setAttribute("aria-controls", "assistant");
launcher.innerHTML = `${SPARK}<span>Interroger l'assistant</span><b class="as-badge">Démo</b>`;

const panel = el("section", "as-panel");
panel.id = "assistant";
panel.hidden = true;
panel.setAttribute("role", "dialog");
panel.setAttribute("aria-labelledby", "as-title");
panel.innerHTML = `
  <header class="as-head">
    <span class="as-avatar">${SPARK}</span>
    <div><h2 id="as-title">Assistant de Dimitri</h2><p>Démo · version IA en préparation</p></div>
    <button type="button" class="as-icon" data-as="reset" aria-label="Recommencer la conversation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.700L3 8"/><path d="M3 3v5h5"/></svg></button>
    <button type="button" class="as-icon" data-as="close" aria-label="Fermer l'assistant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
  </header>
  <div class="as-log" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div>
  <form class="as-form">
    <label class="sr-only" for="as-input">Votre question</label>
    <input id="as-input" type="text" maxlength="300" autocomplete="off" placeholder="Posez une question sur Dimitri">
    <button type="submit" class="as-send" aria-label="Envoyer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
  </form>`;
host.append(launcher, panel);
const log = panel.querySelector(".as-log");
const input = panel.querySelector("#as-input");
let session = 0; // invalide une réponse en attente si la conversation est réinitialisée

function setOpen(open) {
  panel.hidden = !open;
  launcher.hidden = open;
  launcher.setAttribute("aria-expanded", String(open));
  document.documentElement.classList.toggle("assistant-open", open);
  if (!open) { launcher.focus({ preventScroll: true }); return; }
  if (!log.childElementCount) welcome();
  // Sur mobile, on évite d'ouvrir le clavier d'office : il cacherait les suggestions
  (small.matches ? panel.querySelector('[data-as="close"]') : input).focus({ preventScroll: true });
}

function showSource(id) {
  const target = SOURCES[id].find();
  if (!target) return;
  if (small.matches) setOpen(false);
  target.classList.remove("reveal-pending");
  const tall = target.offsetHeight > window.innerHeight * 0.7;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: tall ? "start" : "center" });
  document.querySelectorAll(".as-highlight").forEach((n) => n.classList.remove("as-highlight"));
  target.classList.add("as-highlight");
  setTimeout(() => target.classList.remove("as-highlight"), 4000);
}

function sourceButton(id, text) {
  const b = el("button", "as-source", text || SOURCES[id].label);
  b.type = "button";
  b.title = "Voir ce passage sur la page";
  b.addEventListener("click", () => showSource(id));
  return b;
}

function bubble(who, text) {
  const b = el("div", `as-msg as-${who}`);
  b.append(el("span", "sr-only", who === "user" ? "Vous : " : "Assistant : "));
  if (text) b.append(el("p", "", text));
  log.append(b);
  log.scrollTop = log.scrollHeight;
  return b;
}

// Affiche le message de l'utilisateur, puis la réponse après un court temps d'attente
function reply(userText, build, fullText) {
  log.querySelector(".as-suggest")?.remove();
  log.querySelector(".as-offer")?.remove();
  const asked = bubble("user", userText);
  if (fullText) {
    const more = el("button", "as-more", "Voir toute l'offre");
    more.type = "button";
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const open = more.getAttribute("aria-expanded") !== "true";
      asked.querySelector("p").textContent = open ? fullText : userText;
      more.textContent = open ? "Réduire l'offre" : "Voir toute l'offre";
      more.setAttribute("aria-expanded", String(open));
    });
    asked.append(more);
  }
  const current = session;
  const wait = el("div", "as-typing");
  wait.setAttribute("aria-hidden", "true");
  wait.innerHTML = "<i></i><i></i><i></i>";
  log.append(wait);
  log.scrollTop = log.scrollHeight;
  setTimeout(() => {
    if (current !== session) return;
    wait.remove();
    build();
    log.scrollTop = Math.min(asked.offsetTop - log.offsetTop - 12, log.scrollHeight);
  }, reduce ? 0 : 550);
}

function ask(question) {
  reply(question, () => {
    const a = answer(question);
    const b = bubble("bot", a.text);
    if (a.sources.length) {
      const row = el("div", "as-row");
      row.append(el("span", "as-label", "Sources"), ...a.sources.map((id) => sourceButton(id)));
      b.append(row);
    }
    if (a.actions) {
      const row = el("div", "as-row");
      a.actions.forEach(({ label, href }) => {
        const link = el("a", "as-action", label);
        link.href = href;
        if (!href.startsWith("mailto:")) { link.target = "_blank"; link.rel = "noopener"; }
        row.append(link);
      });
      b.append(row);
    }
    if (a.wantsOffer) offerForm();
  });
}

function offerForm(text = "") {
  log.querySelector(".as-suggest")?.remove();
  log.querySelector(".as-offer")?.remove();
  const f = el("form", "as-offer");
  const label = el("label", "", "Collez l'offre ou sa liste de compétences");
  const area = el("textarea");
  area.id = "as-offer-text"; label.htmlFor = area.id; area.rows = 5; area.required = true; area.value = text;
  const row = el("div", "as-row");
  const go = el("button", "as-primary", "Comparer au profil");
  const sample = el("button", "as-chip", "Utiliser un exemple");
  sample.type = "button";
  sample.addEventListener("click", () => { area.value = EXAMPLE_OFFER; area.focus(); });
  row.append(go, sample);
  const privacy = el("p", "as-note", "Votre offre reste dans votre navigateur : rien n'est envoyé ni enregistré.");
  privacy.id = "as-offer-privacy";
  area.setAttribute("aria-describedby", privacy.id);
  f.append(label, area, privacy, row);
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    if (area.value.trim()) compare(area.value.trim());
  });
  log.append(f);
  log.scrollTop = log.scrollHeight;
  area.focus({ preventScroll: true });
}

// Bilan en une phrase : des nombres vérifiables plutôt qu'un score en pourcentage
function offerSummary(r) {
  const s = (n) => (n > 1 ? "s" : "");
  const parts = [];
  if (r.strong.length) parts.push(`${r.strong.length} déjà pratiquée${s(r.strong.length)}`);
  if (r.learning.length) parts.push(`${r.learning.length} au programme de sa formation`);
  if (r.missing.length) parts.push(`${r.missing.length} non mentionnée${s(r.missing.length)} sur le site`);
  const total = r.strong.length + r.learning.length + r.missing.length;
  return `${total} compétence${s(total)} reconnue${s(total)} dans l'offre : ${parts.join(", ")}.`;
}

// « Java (chez Kereis) » ; une précision déjà entre parenthèses est complétée plutôt que doublée
const PROOF_PLACE = { competences: "section Compétences", taskmanager: "projet Task Manager" };
function withProof({ label, source }) {
  const place = PROOF_PLACE[source] || `chez ${SOURCES[source].label}`;
  return label.endsWith(")") ? `${label.slice(0, -1)}, ${place})` : `${label} (${place})`;
}

// Version texte du bilan, à transmettre par e-mail ou messagerie
function offerReport(r) {
  return [
    "Dimitri Lory · comparaison avec votre offre",
    offerSummary(r),
    r.strong.length && `Déjà pratiqué : ${r.strong.map(withProof).join(", ")}`,
    r.learning.length && `Au programme de sa formation : ${r.learning.join(", ")}`,
    r.missing.length && `Non mentionné sur le site : ${r.missing.join(", ")}`,
    "Comparaison automatique par mots-clés, à confirmer en entretien.",
    "Disponible à l'été 2027 · lorydim44@gmail.com",
    "https://dimitrilory44.github.io",
  ].filter(Boolean).join("\n");
}

function copyButton(text) {
  const b = el("button", "as-chip", "Copier le bilan");
  b.type = "button";
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      b.textContent = "Bilan copié";
      setTimeout(() => { b.textContent = "Copier le bilan"; }, 2000);
    } catch {
      // Repli : on affiche le texte sélectionné, à copier avec Ctrl+C
      const area = el("textarea", "as-copy");
      area.readOnly = true; area.rows = 6; area.value = text;
      area.setAttribute("aria-label", "Bilan à copier");
      b.replaceWith(area);
      area.select();
    }
  });
  return b;
}

function compare(offer) {
  const long = offer.length > 140;
  reply(long ? `${offer.slice(0, 140)}…` : offer, () => {
    const r = analyzeOffer(offer);
    if (!r.strong.length && !r.learning.length && !r.missing.length) {
      const rest = stripLinks(offer);
      if (rest !== offer && rest.length < 80) {
        bubble("bot", LINK_REPLY.text);
        offerForm();
        return;
      }
      bubble("bot", "Je n'ai reconnu aucune technologie dans ce texte. Essayez avec la liste des compétences demandées.");
      return;
    }
    const b = bubble("bot", offerSummary(r));
    const group = (title, cls, nodes) => {
      if (!nodes.length) return;
      const g = el("div", `as-group ${cls}`);
      const row = el("div", "as-row");
      row.append(...nodes);
      g.append(el("h3", "", title), row);
      b.append(g);
    };
    group("Déjà pratiqué", "is-strong", r.strong.map((s) => sourceButton(s.source, s.label)));
    group("Au programme de sa formation", "is-learning", r.learning.map((t) => el("span", "as-tag", t)));
    group("Non mentionné sur le site", "is-missing", r.missing.map((t) => el("span", "as-tag", t)));
    b.append(el("p", "as-note", "Comparaison par mots-clés : seules les technologies reconnues apparaissent. Cliquez sur un point fort pour voir la preuve."), copyButton(offerReport(r)));
  }, long ? offer : null);
}

function welcome() {
  bubble("bot", "Bonjour ! Je suis une démo : mes réponses sont écrites à l'avance, et je vous montre d'où elles viennent sur ce site. Dimitri prépare la version IA, avec Spring Boot et Spring AI.");
  const box = el("div", "as-suggest");
  const offer = el("button", "as-chip as-chip-strong", "Comparer une offre à son profil");
  offer.type = "button";
  offer.addEventListener("click", () => offerForm());
  box.append(offer);
  SUGGESTIONS.forEach((q) => {
    const b = el("button", "as-chip", q);
    b.type = "button";
    b.addEventListener("click", () => { ask(q); input.focus({ preventScroll: true }); });
    box.append(b);
  });
  log.append(box);
}

launcher.addEventListener("click", () => setOpen(true));
document.querySelectorAll("[data-open-assistant]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => setOpen(true)); });
document.querySelectorAll("[data-open-offer]").forEach((b) => { b.hidden = false; b.addEventListener("click", () => { setOpen(true); offerForm(); }); });
// Sur mobile, le lanceur se réduit à son icône dès qu'on fait défiler la page,
// et dès l'ouverture sur les petits écrans, où il recouvrirait les boutons de l'en-tête
const tiny = window.matchMedia("(max-width: 380px), (max-width: 560px) and (max-height: 720px)");
const compactLauncher = () => launcher.classList.toggle("is-compact", tiny.matches || window.scrollY > 120);
tiny.addEventListener("change", compactLauncher);
window.addEventListener("scroll", compactLauncher, { passive: true });
compactLauncher();

// Bulle d'invitation : une seule fois par visiteur, après l'en-tête et avant le contact, pour ne couvrir ni leurs boutons ni leurs liens
const INVITED = "assistant-invite";
let invited = false;
try { invited = localStorage.getItem(INVITED) === "1"; } catch {}
const contact = document.getElementById("contact");
function invite() {
  if (window.scrollY < window.innerHeight * 0.8 || host.hidden || !panel.hidden) return;
  window.removeEventListener("scroll", invite);
  if (contact.getBoundingClientRect().top < window.innerHeight) return;
  try { localStorage.setItem(INVITED, "1"); } catch {}
  const box = el("div", "as-bulle"), talk = el("button", "", "Une question sur mon parcours ?"), close = el("button");
  talk.type = close.type = "button";
  close.setAttribute("aria-label", "Fermer la bulle");
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  box.append(talk, close);
  box.style.setProperty("--lanceur", `${launcher.offsetWidth}px`);
  launcher.before(box);
  const nearContact = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) end(); });
  const timer = setTimeout(() => { if (!box.matches(":hover, :focus-within")) end(); else box.addEventListener("pointerleave", end); }, 10000);
  function end() { clearTimeout(timer); nearContact.disconnect(); box.remove(); }
  nearContact.observe(contact);
  talk.addEventListener("click", () => { end(); setOpen(true); });
  close.addEventListener("click", end);
  launcher.addEventListener("click", end, { once: true });
}
if (!invited) window.addEventListener("scroll", invite, { passive: true });

panel.querySelector('[data-as="close"]').addEventListener("click", () => setOpen(false));
panel.querySelector('[data-as="reset"]').addEventListener("click", () => { session++; log.replaceChildren(); welcome(); log.scrollTop = 0; });
panel.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
// Offre collée dans le champ de question (limité à 300 caractères) : on la bascule en entier vers la comparaison
input.addEventListener("paste", (e) => {
  const text = e.clipboardData?.getData("text") || "";
  if (text.length <= input.maxLength) return;
  e.preventDefault();
  offerForm(text.trim());
});
panel.querySelector(".as-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) return;
  input.value = "";
  ask(q);
});
})();
