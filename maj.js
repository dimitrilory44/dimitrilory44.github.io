// Dernière version du site sans manipulation : GitHub Pages laisse le navigateur garder une page 10 minutes.
// À l'ouverture et au retour sur l'onglet, la date de la page en ligne est comparée à celle de la page affichée.
// Si le site a été mis à jour entre-temps, la page se recharge, une seule fois par mise à jour.
{
  let enCours = false;

  async function verifier() {
    // Une conversation ouverte avec l'assistant n'est pas interrompue
    if (enCours || document.documentElement.classList.contains("assistant-open")) return;
    enCours = true;
    try {
      const page = location.pathname + location.search;
      const enLigne = (await fetch(page, { method: "HEAD", cache: "no-store" })).headers.get("Last-Modified");
      if (!enLigne || Date.parse(enLigne) - Date.parse(document.lastModified) < 2000) return;
      if (sessionStorage.getItem("maj") === enLigne) return;
      sessionStorage.setItem("maj", enLigne);
      await fetch(page, { cache: "reload" });
      location.reload();
    } catch (e) {
      // Hors ligne, fichier ouvert en local ou stockage bloqué : la page reste telle quelle
    } finally {
      enCours = false;
    }
  }

  verifier();
  addEventListener("pageshow", (e) => { if (e.persisted) verifier(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) verifier(); });
}

// Adresse d'un PDF avec son numéro de version, qui n'est écrit que dans index.html
function lienPdf(chemin) {
  const lien = document.querySelector(`a[href^="${chemin}"]`);
  return lien ? lien.getAttribute("href") : chemin;
}
