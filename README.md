# Portfolio · Dimitri Lory

Portfolio de **Dimitri Lory, développeur Full Stack Java** (Spring Boot · Angular · Vue.js) basé à Nantes, en formation **AI Engineer** chez OpenClassrooms.
Un seul site, deux lectures : une version claire pour les recruteurs, et un **mode développeur** pour les profils techniques.

🔗 **En ligne :** https://dimitrilory44.github.io
💻 **Mode développeur direct :** https://dimitrilory44.github.io/#dev

| Version classique | Mode développeur |
|---|---|
| ![Version classique](docs/classique.png) | ![Mode développeur](docs/dev.png) |

## Deux modes, un seul site

- **Version classique** : scène animée de travail avec un agent IA, poste recherché, chiffres clés, compétences, frise du parcours, projets, parcours AI Engineer, formation et contact, avec le CV et le dossier de compétences à télécharger. Pensée pour être comprise en une minute.
- **Mode développeur** : le portfolio démarre comme une application Spring Boot (bannière ASCII et logs de démarrage qui retracent le parcours), puis le profil se consulte comme une **API documentée façon Swagger** (`GET /api/v1/profile`, `/skills`, `/experiences`, `/projects`, `/education`, `/education/projects`, `GET /actuator/health` et `POST /api/v1/hire`). Un **terminal interactif** permet aussi de taper des commandes (`help`, `whoami`, `skills`, `experience`, `projects`, `education`, `contact`, `cv`, `clear`… et une commande cachée).

La bascule se fait par le bouton `</>`, au-dessus de l'assistant, ou depuis le menu sur téléphone. L'ancre `#dev` permet de partager directement le mode développeur.

## Stack

**HTML, CSS et JavaScript, sans framework ni étape de build.**

C'est un choix volontaire : le site est statique, sans état à gérer ni données à synchroniser, donc un framework comme Angular n'apporterait que du poids et une chaîne de build. Le code tient en treize fichiers, et le dépôt se déploie tel quel sur GitHub Pages.

La seule ressource externe est Google Fonts, avec des polices de repli système.

## Fonctionnalités

- **Bascule de mode** avec transition animée et lien partageable (`#dev`)
- **Scène IA dans l'en-tête** : un échange de démonstration avec un agent (Dimitri cadre avec un prompt complet, l'agent code, Dimitri vérifie, repère une règle oubliée et tranche), avec pause et relecture ; rien n'est envoyé à un modèle
- **Squelette de chargement** affiché pendant le chargement de la page
- **Apparition progressive des blocs** au défilement (`IntersectionObserver`), sans jamais masquer ce qui est déjà visible à l'ouverture
- **Légendes des projets IA** qui glissent sur l'image au survol ou au clavier, et quelques secondes à l'arrivée sur mobile
- **Intitulé de poste écrit comme du code** à l'ouverture, en deux temps (le métier, puis la formation), sans décalage de la mise en page
- **Nom dans la barre de navigation** affiché seulement quand le grand nom de l'en-tête a quitté l'écran
- **Fond vivant** sur toute la page : une grille de points (`canvas`) qui réagit au curseur, aux réponses de la scène IA et à l'arrivée des sections ; rien n'est redessiné au repos
- **Formes géométriques** qui se tracent puis flottent lentement, et **effet de remplissage** sur le bloc contact
- **Effet parallax** dans l'en-tête (`requestAnimationFrame`)
- **Logo animé** : retour en haut de page, avec anneau de progression de lecture ; une version terminal en mode développeur (commande et barre de progression ASCII)
- **CV et dossier de compétences** en PDF, hébergés sur le site : le CV dès l'en-tête, les deux documents dans la section contact et via la commande `cv` du terminal
- **Contact adapté à l'appareil** : bouton *Copier* pour l'e-mail sur ordinateur, boutons *Écrire* (mailto) et *Appeler* sur mobile
- **Démo en ligne** du projet Streaming Explorer, sur ordinateur comme sur mobile
- **Thème clair / sombre** selon les préférences du système, ou au choix du visiteur, qui est mémorisé (variables CSS)
- **Documentation d'API simulée** : réponses JSON colorées, commandes `curl`, bouton *Try it out*
- **Assistant (démo)** : réponses écrites à l'avance avec sources cliquables, comparaison d'une offre au profil, commande `ask` dans le terminal ; version IA (Spring Boot / Spring AI) en préparation
- **Terminal** avec historique (↑ / ↓) et autocomplétion (Tab)
- **Mise en page responsive**, du mobile à l'écran large

## Accessibilité

- Toutes les animations sont désactivées pour les visiteurs qui ont activé la réduction des animations (`prefers-reduced-motion`)
- Navigation complète au clavier, avec un focus visible
- Attributs ARIA sur les éléments interactifs (sections dépliables de l'API, boutons, zones décoratives masquées)
- La version classique reste entièrement lisible même si le JavaScript ne se charge pas

## Organisation du code

```
index.html   Structure des deux modes
style.css    Version classique et bouton du mode dev
barre.*      Barre du haut : thème clair ou sombre, menu burger, progression de lecture
scene.css, scene.js   Scène IA animée de l'en-tête
fond.css, fond.js     Fond vivant : grille de points, et ondes de la scène IA
formes.js    Formes géométriques et remplissage du bloc contact
titre.js     Intitulé de poste écrit comme du code
script.js    Animations et bascule de mode
maj.js       Recharge la page si une version plus récente est en ligne
dev.css      Styles du mode développeur, isolés sous #dev
assistant.js, assistant.css   Assistant (démo), sans appel à un modèle
bulles.js, bulles.css   Bulles d'invitation de l'assistant et du mode développeur
dev.js       API simulée, logs de démarrage et terminal
img/         Images du site et image d'aperçu de partage (og-image.png)
favicon.svg, apple-touch-icon.png   Icônes du site
cv/          CV et dossier de compétences (PDF)
docs/        Captures d'écran du README
```

Les styles du mode développeur sont tous préfixés par `#dev`, pour que les deux versions cohabitent sans conflit.

## Lancer en local

Aucune installation n'est nécessaire : ouvrez `index.html` dans un navigateur.

Pour un rendu identique à la version en ligne, vous pouvez aussi lancer un petit serveur local :

```bash
python -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Mettre en ligne

Les adresses des fichiers `.css`, `.js` et des PDF portent un numéro dans `index.html` (`style.css?v=29`). Il faut l'augmenter partout quand l'un d'eux change, sinon le navigateur d'un visiteur peut garder l'ancien fichier pendant une dizaine de minutes.

La page elle-même se met à jour seule : `maj.js` la recharge si une version plus récente est en ligne.

## Contact

- LinkedIn : https://www.linkedin.com/in/dimitri-lory
- E-mail : lorydim44@gmail.com
