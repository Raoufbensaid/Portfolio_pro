# Design system · Orbite

Un ciel de nuit bleu-noir. Les outils du métier (logos d'applications et de data) tournent en orbite 3D autour du nom. Le texte reste net et éditorial, posé sur des panneaux vitrés. Un seul accent vermillon, hérité de l'identité précédente.

## Principes

1. Le spectacle est dans le hero ; derrière le texte, la scène se calme (elle monte, recule et s'assombrit au défilement).
2. Typographie éditoriale nette au premier plan : la 3D ne passe jamais devant le texte.
3. Les logos racontent le profil : orbites intérieures = applications, orbite extérieure = données.
4. Vermillon rare : point de statut, puces, nœuds clés, impulsions de données.
5. Le mouvement confirme, révèle ou explique. Tout respecte `prefers-reduced-motion`.

## Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `--bg` | `#070A12` | Fond, ciel |
| `--bg-2` | `#0B1020` | Nœuds des schémas |
| `--surface` | `rgba(15,21,37,.62)` + flou 16px | Panneaux vitrés (études de cas) |
| `--ink` | `#E9EDF5` | Texte, titres, bouton principal |
| `--ink-2` | `#AEB6C7` | Texte secondaire |
| `--ink-3` | `#8C95A8` | Métadonnées mono |
| `--rule` | `rgba(233,237,245,.12)` | Filets |
| `--accent` | `#FF7A50` | Texte accentué, liens au survol |
| `--accent-mark` | `#FF5A2E` | Points lumineux, halos |
| Nébuleuses | vermillon, bleu `#466EFF`, teal | Lueurs additives très douces |

## Typographie

Inchangée : **Newsreader** (titres, nom en italique sur la 2e ligne), **Instrument Sans** (texte), **IBM Plex Mono** (métadonnées). Nom du hero : `clamp(3.25rem, 9.5vw, 8rem)`, interligne 0.92, centré.

## Formes

- Panneaux : rayon 14px, filet 1px, halo vermillon qui suit le curseur (souris uniquement).
- Boutons : pilules 48px. Principal encre claire ; secondaire vitré.
- Schémas : fond quadrillé, nœuds 8px de rayon, nœuds clés cerclés de vermillon.

## Scène 3D (`src/space.js`, three.js + simple-icons)

- 3 couches d'étoiles (1 740 points desktop, 800 mobile), rotation lente et parallaxe souris.
- 3 nébuleuses en sprites additifs, lueur centrale derrière le nom.
- 3 orbites inclinées, 18 logos desktop / 12 mobile, profondeur lisible (taille et opacité selon z).
- Écran portrait : orbites resserrées et remontées au-dessus du nom.
- Chargée après la page (import dynamique, idle) ; fond CSS de secours sans WebGL ; pause quand l'onglet est caché ; une seule image fixe en mouvement réduit.

## Mouvement

| Élément | Durée | Courbe |
|---|---|---|
| Entrée du hero (flou + montée, décalage 90ms) | 700ms | `--ease-out` |
| Apparition des sections (une fois) | 800ms | `--ease-out` |
| Nœuds des schémas en cascade | 500ms, +70ms | `--ease-out` |
| Impulsions de données dans les liens | 2.4 à 2.8s en boucle | `--ease-in-out` |
| Tracé GPS du parcours | 1600ms | `--ease-in-out` |
| Pression | 120ms, `scale(0.97)` | `--ease-out` |

## Accessibilité

Contrastes AA (ink-3 sur fond : 6:1), focus visible vermillon, lien d'évitement, canvas `aria-hidden`, plaque sombre derrière le texte du hero, aucune animation en mouvement réduit.
