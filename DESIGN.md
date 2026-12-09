# Charte graphique · Abderraouf Bensaid

Le portfolio raouf-bensaid.vercel.app : un fond porcelaine, des touches mates façon argile, une seule famille de caractères, et une ouverture en verre et chrome. Chaque surface est une touche : une face, une tranche dessous, une ombre douce.

**Source de vérité :** les variables CSS de `src/styles.css` (`:root`) et la scène `src/iso/scene.js`. Les valeurs exactes sont aussi dans `design-tokens.json`. Si le code et ce document divergent, le code gagne : mettre ce document à jour.

Variables CSS existantes : `--paper --face --edge --ink --ink-2 --ink-3 --line --line-2 --clay --clay-edge --clay-ink --peri --peri-edge --peri-ink --slate --slate-edge --sans --ease-out --dur-press --dur-hover --gutter --section --header-h --radius --radius-s --block --block-low`. Les autres valeurs de ce document (braise, mint, honey, vert de statut, petits rayons, ombre du bouton principal) sont écrites en dur dans `src/styles.css` ou `src/iso/scene.js`.

Version consultable en ligne (aperçus des composants) : https://claude.ai/artifact/SeidbMw3xE7tAxgbesvK9A

## Principes

1. **La touche.** Une surface a une face, une tranche pleine de 3 à 6 px dessous et une ombre portée diffuse (`block`, `block-low`). Au clic, elle descend de 4 px et la tranche s'écrase (`block-pressed`). C'est la signature du site : on appuie, ça répond.
2. **Deux couleurs d'identité, une ardoise.** Argile (`clay`) et pervenche (`peri`) portent l'identité ; ardoise (`slate`) porte l'action. Le reste est neutre. Braise (`ember`) ne vit que dans la lumière : cœur de la scène 3D, liaisons, favicon.
3. **Une seule famille.** Space Grotesk, de 300 à 600. Les grands titres en 300, serrés (-0,045 em), la seconde ligne en `ink-3`.
4. **Le spectacle est en ouverture.** La scène 3D vit dans les trois premiers écrans, puis s'efface. Elle ne passe jamais devant le texte.
5. **Le mouvement confirme ou explique.** Pression, survol, défilement. Tout respecte `prefers-reduced-motion`.

## Ton et contenu

- Première personne, phrases courtes et concrètes : « Je conçois et développe des SaaS, des logiciels et des applications web et mobiles, de l'API à l'interface. »
- Des faits vérifiables, pas d'adjectifs : « 4 réalisations menées de bout en bout », « 2 ans d'alternance avant le CDI », « Bac+5 ».
- Les titres de section disent ce qu'on va voir : « Quatre réalisations menées de bout en bout ».
- Majuscule en début de phrase seulement. Pas d'emoji. Le point médian sépare les métadonnées : « 01 · Vision ».
- Statut toujours explicite : En ligne, En cours, Prévu.

## Couleurs

| Rôle | Tokens | Usage |
|---|---|---|
| Fond | `paper`, `face`, `edge` | Page porcelaine ; touches blanches et leur tranche. |
| Texte | `ink`, `ink-2`, `ink-3` | Titres et texte ; secondaire ; métadonnées et seconde ligne des titres. |
| Identité chaude | `clay`, `clay-edge`, `clay-ink` | Blocs, logo, kickers et liens au survol (`clay-ink` en texte). |
| Identité froide | `peri`, `peri-edge`, `peri-ink` | Blocs Web, halo du fond, anneau de focus. |
| Action | `slate`, `slate-edge` | Bouton principal, marque. |
| Lumière | `ember`, `ember-chip`, `ember-edge` | Scène 3D, favicon, pastille Analyse. Jamais en texte. |
| Familles d’outils | `mint…`, `honey…` | Données, et IA et automatisation, dans le tableau des outils. |
| Statut | `ok-bg`, `ok-ink`, `ok-edge`, `ok-dot` | Disponibilité, applis En ligne. |

Le fond de page n'est pas plat : deux halos très doux s'y superposent, pervenche en haut à droite (35 %) et argile en bas à gauche (22 %), plus une grille isométrique à 3,5 % d'opacité qui s'efface vers les bords.

**À surveiller :** `ink-3` sur `paper` fait 4,0:1, sous le seuil AA pour du texte courant ; il est réservé aux métadonnées en 500 et aux grands titres. `peri-ink` sur `peri` fait 4,3:1.

## Typographie

Space Grotesk, fichiers locaux (`public/fonts/`, licence OFL), `font-display: swap`. Les tailles sont fluides sur le site (`clamp`) ; la charte donne la valeur maximale, la fourchette est dans la note de chaque style.

- Titres : 300, interligne 0,96 à 1,08, approche négative.
- Texte : 400 pour le courant, 500 pour les libellés, kickers et métadonnées.
- Chiffres tabulaires pour les dates, compteurs et numéros.

## Formes

- Rayons : 20 px pour les cartes (`radius`), 14 px pour les boutons et éléments (`radius-s`), 9 px pour la marque, 6 px pour les pastilles-cubes, pilule pour les statuts.
- Bouton : 50 px de haut, 24 px de marge interne, libellé 15 px en 500.
- Focus : anneau 2 px `peri-ink`, décalé de 3 px.

## Mouvement

| Élément | Durée | Courbe |
|---|---|---|
| Pression d'un bouton (descend de 4 px) | 140 ms | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Survol (couleur, soulignement) | 180 ms | `ease` / la même courbe |
| Élément du tableau au survol | 180 ms | la même courbe |
| Entrée du canevas 3D | 900 ms | la même courbe |
| Ouverture : un geste = un écran, calage | 0,6 à 1 s | `sine.inOut` |

En mouvement réduit : plus de translation, la scène 3D est posée dans son état final, les compteurs s'affichent directement.

## Scène 3D d'ouverture

Three.js 0.169, chargée après le texte, canevas transparent par-dessus le fond.

- **Plan 1 :** quatre modules en verre (Web, Mobile, Logiciel, Analyse) tournent en orbite autour d'un socle chromé. Verre transmissif, irisé, dispersion sur ordinateur ; teintes `peri`, `clay`, gris, braise.
- **Plan 2 :** les modules plongent en arc et s'emboîtent ; une onde braise part à chaque arrivée, une grille s'allume dans la plaque de verre fumé, des paquets circulent depuis le cœur.
- **Plan 3 :** l'objet s'efface, les 19 applications se posent en touches (`.tray`, `.key`) : le plateau Ra Pilot (15), puis INORA, UNIRA, DeliverConnect et Flying For You. Chaque touche ouvre son étude de cas.
- Le curseur incline la caméra avec un ressort et déplace une lumière sur le chrome ; un module se soulève au survol ou au toucher.
- L'objet laisse la place au texte : à droite, à gauche, à droite sur ordinateur ; en bas puis en haut sur téléphone.

## Iconographie

- **Marque :** chevrons de code `‹ ›` en argile sur carré ardoise de 32 px (`.brand-mark` dans `index.html`). Favicon : chevrons braise sur porcelaine (favicon SVG en ligne dans `index.html`).
- **Pictogrammes d'interface :** trait 1,75 px, extrémités et angles arrondis, `currentColor`, 16 px dans les boutons.
- **Logos d'outils :** Simple Icons, une seule encre (`currentColor`), 16 px dans le coin des éléments du tableau.
- Pas d'illustrations ni de photos d'ambiance : la seule image est le portrait.

## Composants

- **Bouton** (`.btn`, `.btn-primary`, `.btn-glass`) : 50 px, marge 0 24 px, rayon 14 px, libellé 15 px en 500. Principal ardoise + texte blanc, ombre `block-primary` ; clair blanc + ombre `block-low` et filet `line`. Au clic `translateY(4px)` et tranche écrasée, 140 ms. Une seule action principale par écran.
- **Pastille de disponibilité** (`.avail`) : fond `ok-bg`, texte `ok-ink` 14 px en 500, tranche 2 px `ok-edge`, point 8 px `ok-dot` avec halo 3 px, forme pilule.
- **Pastille-cube** (`.chip-peri`, `.chip-clay`, `.chip-white`, `.chip-ember`) : carré 22 px, rayon 6 px, tranche décalée de 3 px. Relie une ligne de texte à un module 3D : Web, Mobile, Logiciel et API, Analyse.
- **Schéma Ra Pilot** (`.hub-app`) : 15 touches en grille 5 × 3, Ra Pilot au centre, toutes reliées à lui. Chaque touche prend la couleur (`--c`), la tranche (`--ce`) et l'encre (`--ci`) de son app, avec son icône Lucide (trait 1,75 px) ; valeurs du catalogue `packages/shared/apps` du dépôt ra-pilot. Touche choisie : enfoncée, anneau `clay-edge`.
- **Élément du tableau des outils** (`.el` + `.c-lang|web|back|data|ops|ia`) : carré, rayon 14 px, tranche 5 px de la couleur `-edge`, numéro, symbole de deux lettres, nom, logo Simple Icons 16 px. Six familles, 60 outils ; 5 colonnes et familles repliables sous 560 px.

## Valeurs

### Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `paper` | `#EEF0F4` | Fond de page, porcelaine. Toujours clair : le site n'a pas de thème sombre. |
| `face` | `#FFFFFF` | Face d'une touche blanche : cartes, boutons clairs, éléments du tableau. |
| `edge` | `#D9DDE6` | Tranche sous une touche blanche (6 px sous la face). |
| `ink` | `#161922` | Texte principal et titres, sur paper ou face (15,4:1). |
| `ink-2` | `#4B5263` | Texte secondaire, chapeaux, descriptions (6,9:1 sur paper). |
| `ink-3` | `#6E7586` | Métadonnées et seconde ligne des titres. 4,0:1 sur paper : sous AA pour du texte courant, réservé aux tailles ≥ 13 px en 500 ou aux grands titres. |
| `line` | `rgba(22, 25, 34, 0.10)` | Filet fin, contour 1 px des touches. |
| `line-2` | `rgba(22, 25, 34, 0.18)` | Filet appuyé, séparateurs. |
| `clay` | `#FFB59C` | Argile : couleur d'identité chaude. Blocs, sélection de texte, logo (chevrons). |
| `clay-edge` | `#EE9478` | Tranche d'un bloc argile, filet coloré des repères. |
| `clay-ink` | `#A63A12` | Texte d'accent chaud : kickers, liens au survol, étape active (5,7:1 sur paper). |
| `peri` | `#B4C3FF` | Pervenche : couleur d'identité froide. Blocs Web, halo du fond en haut à droite. |
| `peri-edge` | `#8EA2F0` | Tranche d'un bloc pervenche. |
| `peri-ink` | `#2F47C4` | Texte sur pervenche et anneau de focus. 4,3:1 sur peri : juste sous AA, à garder en 500 et ≥ 15 px. |
| `slate` | `#2A2F3D` | Ardoise : bouton principal, marque, blocs Langages. Texte blanc dessus (13,4:1). |
| `slate-edge` | `#141822` | Tranche d'un bloc ardoise. |
| `ember` | `#FF7A50` | Braise : cœur lumineux de la scène 3D, liaisons, favicon. Jamais en texte sur fond clair (2,3:1). |
| `ember-chip` | `#FF8A5C` | Pastille Analyse du deuxième écran. |
| `ember-edge` | `#D9603A` | Tranche de la pastille Analyse. |
| `mint` | `#BDEBDC` | Famille Données du tableau des outils. |
| `mint-ink` | `#0B6B52` | Texte sur mint (5:1). |
| `mint-edge` | `#86D3BA` | Tranche d'une touche mint. |
| `honey` | `#FFE3A3` | Famille IA et automatisation du tableau des outils. |
| `honey-ink` | `#7A5200` | Texte sur honey (5,5:1). |
| `honey-edge` | `#F2C766` | Tranche d'une touche honey. |
| `ok-bg` | `#DDF5E6` | Fond de la pastille de disponibilité. |
| `ok-ink` | `#155C33` | Texte de la pastille de disponibilité (7:1 sur ok-bg). |
| `ok-edge` | `#B5E3C6` | Tranche de la pastille de disponibilité. |
| `ok-dot` | `#22A355` | Point de statut En ligne / Disponible. |

### Styles de texte (Space Grotesk)

| Style | Taille max | Graisse | Interligne | Approche | Usage |
|---|---|---|---|---|---|
| `display` | 6.8rem | 300 | 0.96 | -0.045em | Titre d'accueil, une ligne par mot-clé. Fluide : clamp(3rem, 7.2vw, 6.8rem). Seconde ligne en ink-3. |
| `display-2` | 5rem | 300 | 0.96 | -0.045em | Titres des plans 2 et 3 de l'ouverture. clamp(2.5rem, 5.2vw, 5rem). |
| `h2` | 3.8rem | 300 | 1.02 | -0.035em | Titre de section. clamp(2.2rem, 4.6vw, 3.8rem), 13 em de large au plus. |
| `case-title` | 3rem | 300 | 1 | -0.04em | Nom d'un projet dans une étude de cas. clamp(2rem, 3.6vw, 3rem). |
| `h3` | 2.4rem | 400 | 1.08 | -0.025em | Sous-titre. clamp(1.75rem, 3vw, 2.4rem). |
| `lead` | 1.25rem | 400 | 1.55 | 0 | Chapeau sous un titre, ink-2, 34 em de large au plus. |
| `body` | 1rem | 400 | 1.6 | 0 | Texte courant. |
| `h4` | 1rem | 500 | 1.4 | 0 | Titre d'étape ou de carte. |
| `button` | 0.9375rem | 500 | 1 | 0 | Libellé de bouton. |
| `kicker` | 0.8125rem | 500 | 1.4 | 0 | Surtitre d'étape, clay-ink. |
| `meta` | 0.8125rem | 500 | 1.5 | 0 | Dates, compteurs, ink-3, chiffres tabulaires. |
| `tile-number` | 0.68rem | 500 | 1 | 0 | Numéro d'un élément du tableau des outils. |

### Espacements

| Token | Valeur | Usage |
|---|---|---|
| `gutter-s` | `20px` | Marge latérale sous 640 px. |
| `gutter-m` | `32px` | Marge latérale de 640 à 1099 px. |
| `gutter-l` | `56px` | Marge latérale à partir de 1100 px. |
| `header-h` | `64px` | Hauteur de l'en-tête fixe. |
| `container` | `1180px` | Largeur maximale du contenu, hors marges. |
| `section` | `10rem` | Espace entre sections, fluide : clamp(6rem, 13vw, 10rem). |
| `gap-tile` | `10px` | Écart entre éléments du tableau des outils. |
| `gap-list` | `12px` | Écart entre lignes d'une liste de cartes (crafts). |
| `gap-step` | `22px` | Écart entre étapes d'une étude de cas. |

### Rayons

| Token | Valeur | Usage |
|---|---|---|
| `radius` | `20px` | Cartes, études de cas, panneaux. |
| `radius-s` | `14px` | Boutons, éléments du tableau, lignes de liste. |
| `radius-xs` | `9px` | Marque (carré du logo, 32 px). |
| `radius-chip` | `6px` | Pastille-cube de 22 px. |
| `radius-pill` | `999px` | Pastille de disponibilité, onglets de famille. |

### Ombres

| Token | Valeur | Usage |
|---|---|---|
| `block` | `0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 6px 0 -1px #D9DDE6, 0 22px 40px -22px rgba(22, 25, 34, 0.35)` | Carte ou panneau blanc. |
| `block-low` | `0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 3px 0 -1px #D9DDE6, 0 10px 18px -12px rgba(22, 25, 34, 0.3)` | Bouton clair, ligne de liste. |
| `block-primary` | `0 1px 0 rgba(255, 255, 255, 0.15) inset, 0 5px 0 0 #141822, 0 18px 30px -16px rgba(22, 25, 34, 0.6)` | Bouton principal ardoise. |
| `block-pressed` | `0 1px 0 0 #D9DDE6, 0 0 0 1px rgba(22, 25, 34, 0.10)` | Bouton clair enfoncé. |

## Règles pour modifier le site

- Utiliser les variables CSS existantes (`var(--clay)`, `var(--radius-s)`…). Une nouvelle couleur s'ajoute d'abord ici et dans `design-tokens.json`.
- Toute nouvelle surface cliquable suit le modèle de la touche (face, tranche, ombre, enfoncement au clic).
- Pas de nouvelle police, pas de dégradé violet-bleu, pas d'emoji, pas de carte à liseré coloré sur le côté.
- Chaque animation respecte `prefers-reduced-motion` et les survols sont limités à `(hover: hover) and (pointer: fine)`.
- Texte : 4,5:1 minimum sur son fond (voir « À surveiller »).
