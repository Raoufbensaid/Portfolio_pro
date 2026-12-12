# Portfolio d'Abderraouf Bensaid

Site Vite statique (three.js, GSAP), en ligne sur https://raouf-bensaid.vercel.app, déployé par `git push origin main` (Vercel).

## Avant toute modification visuelle

Lis `DESIGN.md` : c'est la charte graphique (couleurs, typographie, touches, mouvement, scène 3D). Les valeurs exactes sont dans `design-tokens.json`, et dans le code `src/styles.css` (`:root`) fait foi.

## Règles de travail

- Montrer une maquette ou une direction et la faire valider avant d'appliquer un changement de design.
- N'inventer aucun projet, client, chiffre, témoignage ou résultat.
- Demander confirmation avant chaque mise en ligne.
- Ne jamais committer `.agents/`, `.claude/`, `.codex/`, `skills-lock.json`, ni `cv/upload/` : ajouter les fichiers un par un.

## Repères

- Ouverture : `#intro`, trois écrans calés au défilement dans `src/main.js` (plans 0, 0.4, 1) ; scène 3D dans `src/iso/scene.js`.
- Étude de cas Ra Pilot : `ra-pilot/index.html` + `src/ra-pilot.css` (deuxième entrée de `vite.config.js`) ; le panneau de l'accueil en donne le résumé.
- Section Data et IA : `#competences` dans `index.html`, entre les réalisations et le parcours ; huit touches mènent aux compétences (`#sk-…`), chacune prouvée par des projets réels.
- CV : source `cv/cv.html` (orienté data et IA), PDF `public/CV_BENSAID.pdf` (deux pages A4 pleines : parcours, puis projets), généré avec Edge en mode headless (commande en tête de `cv/cv.html`).
