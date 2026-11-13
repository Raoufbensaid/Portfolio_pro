# Design system · Carnet de terrain

Un carnet de terrain d'ingénieur : papier chaud, encre bleu-noir, un seul accent vermillon. La typographie porte tout. Le seul élément graphique signature est un tracé GPS, celui du parcours réel (Villetaneuse, Saint-Denis, Paris 17e, Puteaux), dessiné une fois au chargement.

## Principes

1. Typographie d'abord. Aucune icône décorative, aucune carte flottante, aucun dégradé.
2. Une colonne de marge pour les métadonnées (mono, petit), une colonne de texte. Comme les notes en marge d'un carnet.
3. Le vermillon est rare : liens au survol, point de position, numéros de section. Jamais en aplat de fond.
4. Fond clair uniquement. Pas de mode sombre automatique.
5. Le mouvement confirme une action ou raconte le tracé. Il ne décore jamais.

## Couleurs

| Token | Valeur | Usage | Contraste sur `--paper` |
|---|---|---|---|
| `--paper` | `#F3EFE6` | Fond de page | |
| `--paper-2` | `#EAE5D9` | Surfaces (schémas, bouton secondaire au survol) | |
| `--ink` | `#16202E` | Texte, titres, bouton principal | 14.3:1 |
| `--ink-2` | `#4A5262` | Texte secondaire | 6.8:1 |
| `--ink-3` | `#5B6272` | Métadonnées mono | ≥ 4.5:1 |
| `--rule` | `#D6CEBD` | Filets 1px | décoratif |
| `--accent` | `#B5361A` | Texte et liens accentués | 5.2:1 |
| `--accent-mark` | `#D2441F` | Point GPS, puces de tracé (non textuel) | décoratif |

## Typographie

- Titres : **Newsreader** (serif éditoriale, optical size), 400 et 500, italique pour une seule inflexion par titre au plus.
- Texte : **Instrument Sans**, 400, 500, 600.
- Métadonnées : **IBM Plex Mono** 400, chiffres tabulaires, capitales espacées interdites (casse normale, petit corps).

| Rôle | Taille | Interligne | Graisse |
|---|---|---|---|
| Display (nom) | `clamp(2.75rem, 6.5vw, 5.25rem)` | 1.0 | Newsreader 400, `letter-spacing: -0.02em` |
| H2 | `clamp(1.875rem, 3.6vw, 2.75rem)` | 1.08 | Newsreader 400 |
| H3 | `1.375rem` | 1.2 | Newsreader 500 |
| Lead | `clamp(1.125rem, 1.6vw, 1.3125rem)` | 1.5 | Instrument Sans 400 |
| Body | `1rem` (17px sur desktop) | 1.6 | Instrument Sans 400 |
| Meta | `0.8125rem` | 1.5 | IBM Plex Mono 400 |

Longueur de ligne : 62 caractères max pour le texte courant.

## Espacements

Échelle en rem : 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8, 10.
- Entre sections : `clamp(5rem, 11vw, 9rem)`.
- Gouttière de page : 20px mobile, 32px tablette, 48px desktop. Largeur max du contenu : 1120px.
- Grille desktop : colonne marge 200px + colonne principale, écart 48px. Sous 860px : une seule colonne, la marge passe au-dessus.

## Rayons, bordures

- Rayons : 0 pour la structure, 6px pour boutons et schémas, 999px réservé au point GPS.
- Bordures : filets 1px `--rule`. Aucune ombre portée, sauf l'anneau de focus.

## Composants

- **En-tête** : nom à gauche, trois liens à droite. Filet bas qui apparaît après 8px de défilement.
- **Bouton principal** : fond `--ink`, texte `--paper`, 44px de haut, rayon 6px.
- **Bouton secondaire** : filet `--ink` 1px, fond transparent, `--paper-2` au survol.
- **Lien texte** : souligné 1px dessiné de gauche à droite au survol, couleur `--accent`.
- **Fiche d'étude de cas** : marge mono (rôle, type, stack, dépôt) + corps (problème, construit, décisions, résultat) + schéma d'architecture en HTML.
- **Schéma** : nœuds texte à filet 1px, connecteurs fins, aucun pictogramme.
- **Ligne de parcours** : dates mono | organisation et rôle | une ligne de description.
- **Copier l'e-mail** : bouton texte qui passe de « Copier » à « Copié » avec une coche, 2 s.

## Mouvement

| Token | Valeur |
|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` |
| `--dur-press` | `120ms` |
| `--dur-hover` | `180ms` |
| `--dur-enter` | `560ms` |

- Entrée du hero : une seule fois, trois éléments décalés de 70ms, `opacity` + `translateY(8px)`, `--ease-out`.
- Tracé GPS : `stroke-dashoffset` en 1600ms `--ease-in-out` (exception assumée : animation explicative), puis apparition des points d'étape.
- Pression : `scale(0.97)` sur `:active`, 120ms.
- Survol : uniquement sur `(hover: hover) and (pointer: fine)`.
- Aucune apparition au scroll, aucun parallax, aucun tilt.
- `prefers-reduced-motion: reduce` : tout est affiché à l'état final, sans transition de position.

## États interactifs

- `:hover` : couleur ou soulignement, 180ms `ease`.
- `:focus-visible` : anneau 2px `--accent`, décalage 3px, sur tous les éléments interactifs.
- `:active` : `scale(0.97)`.
- Désactivé : non utilisé.

## Accessibilité

- Contrastes AA minimum (voir tableau), cible tactile 44px.
- Lien d'évitement « Aller au contenu ».
- Le tracé GPS est `aria-hidden` ; son information (les lieux) existe en texte dans le parcours.
- Langue `fr`, titres hiérarchisés sans saut, schémas lisibles en texte par les lecteurs d'écran.
