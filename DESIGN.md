# Système de design — portfolio charbelsnn.com

Refonte « Apple » de l'interface (branche `redesign-apple-ui`). Ce document fixe les règles ; le code de référence est la page d'accueil (`src/app/[locale]/page.tsx`), l'en-tête (`src/components/layout/header_component.tsx`) et la barre latérale du tableau de bord (`src/components/dashboard/DashboardSidebar.tsx`).

Principes : retenue, une seule couleur d'accent, hiérarchie par la taille, la graisse et l'espace (pas par la couleur), retour visuel immédiat à l'appui, mouvements par ressorts qu'on peut interrompre.

## Couleurs

Toujours les jetons, jamais une couleur Tailwind brute (`blue-600`, `slate-900`, `purple-…`) ni un dégradé décoratif (`bg-gradient-to-*`, texte en dégradé).

| Jeton | Usage |
| --- | --- |
| `bg-background` | fond de page |
| `surface-grouped` / `bg-muted` | section alternée, fond du tableau de bord |
| `bg-card` (via `surface-card`) | cartes |
| `text-foreground` | texte principal |
| `text-muted-foreground` | texte secondaire |
| `text-tertiary-foreground` | dates, métadonnées, indications |
| `text-primary` | accent en texte (liens, icônes, sélection) |
| `bg-primary-fill` + `text-primary-foreground` | fond bleu plein sous du texte blanc (bouton principal, sélection, bulle de message) — jamais `bg-primary` sous du texte blanc, trop clair en mode sombre |
| `bg-primary/10 text-primary` | état teinté (pastille, icône dans un cercle) |
| `success`, `warning`, `destructive` | statuts uniquement (`bg-success/10 text-success`, etc.) |
| `border-hairline` | filets et séparateurs |
| `bg-foreground/[0.05]` | survol neutre ; `[0.08]` à l'appui |

Graphiques : `var(--chart-1)` … `var(--chart-5)` (couleurs système).

## Typographie

Classes d'échelle (approche et interlignage déjà réglés pour chaque taille ; ne pas ajouter `tracking-*` ni `leading-*` par-dessus) :

| Classe | Usage |
| --- | --- |
| `type-display` | nom sur l'accueil, un seul par page |
| `type-title1` | titre de page (h1) et titres de grandes sections |
| `type-title2` | sous-titre fort, titre d'article dans une carte large |
| `type-title3` | titre de carte |
| `type-headline` | libellé fort, titre de ligne de liste |
| `type-lead` | chapeau sous un titre (en `text-muted-foreground`) |
| `type-body` | texte courant (défaut du `body`) |
| `type-callout` | texte de carte, descriptions |
| `type-footnote` | métadonnées, dates, aide sous un champ |
| `type-caption` | mentions minuscules |
| `type-eyebrow` | petit libellé bleu au-dessus d'un titre |

Nombres : `tabular-nums`. Pas d'emoji décoratif dans les titres ou les métadonnées (📍, 🎓…) : utiliser une icône Lucide discrète ou rien.

## Mise en page

- Conteneur public : `container` (max 1120 px, marges adaptatives).
- En-tête de page publique : `pt-16 pb-12 sm:pt-24` ; `type-eyebrow` facultatif, `h1.type-title1` (ou `type-display` pour une page vitrine), `p.type-lead text-muted-foreground max-w-2xl`.
- Sections : `py-20 sm:py-24`, alterner `bg-background` et `surface-grouped`.
- Grilles de cartes : `gap-5`.
- Tableau de bord : le cadre (barre latérale, barre du haut, fond `bg-muted`, largeur max 1200 px) est déjà en place. En haut de page : `h1.type-title1` + `p.type-callout text-muted-foreground` à gauche, action principale à droite. Contenu en cartes `surface-card`.

## Composants

- `Button` (`@/components/ui/button_component`) : pilules. Variantes `default` (une action principale par zone), `tinted`, `secondary`, `outline`, `ghost`, `link`, `destructive`, `inverse`. Tailles `sm`, `default`, `lg`, `icon`. Ne pas surcharger couleurs, ombres ou `hover:-translate-y`.
- `Card` : utilise `surface-card`. Carte entièrement cliquable : un `Link` avec `surface-card surface-interactive` (survol soulevé, appui `scale(0.985)`), pas un bouton dans la carte.
- `Badge` : variantes `default` (teinté bleu), `secondary` (gris, pour les technologies), `outline`, `success`, `warning`, `destructive`, `solid`.
- Liens d'action : `link-chevron` + `<ChevronRight className="h-4 w-4" />` (« Voir tout › »).
- Champs : `Input`, `Textarea` maison ; les champs Radix Themes (`TextField`, `TextArea`, `Select`, `Checkbox`, `Switch`) héritent déjà de l'accent bleu et du rayon. Libellé au-dessus du champ en `type-footnote font-medium`, aide/erreur dessous en `type-footnote`.
- Listes de réglages / lignes (dashboard) : liste groupée `surface-card divide-y divide-hairline`, lignes `px-5 py-3.5`.
- Chargement : `skeleton` (bloc) ou `LoadingSpinner`. Erreur : `ErrorRetryCard`.
- Vide : icône dans un cercle `bg-foreground/[0.05]`, `type-headline`, `type-callout text-muted-foreground`, une action.

## Mouvement

- `Reveal` (`@/components/ui/motion`) pour l'apparition des blocs à l'entrée dans l'écran (fondu + 16 px). Échelonner avec `delay={i * 0.06}` au plus.
- Ressorts : `springs.default` (sans rebond), `springs.snappy` (petits indicateurs), `springs.sheet` (seulement après un geste avec élan). Indicateur de sélection partagé : `motion.span layoutId=…`.
- Interdits : `animate-bounce`, boucles décoratives, `hover:scale-105` sur des cartes, `transition-all duration-500`, rotations au survol, animations de frappe (`typing-animation`), dégradés animés.
- `MotionProvider` respecte « Réduire les animations » ; les classes CSS de soulèvement sont déjà conditionnées.

## Matériaux

`material-chrome` (barres), `material-thick` (barre latérale), `material-sheet` (panneaux, menus flottants). Jamais un matériau translucide posé sur un autre. Repli opaque automatique si l'utilisateur réduit la transparence.

## Accessibilité

Rapport de contraste AA sur tous les textes, focus visible (déjà global), `aria-hidden` sur les icônes décoratives, cibles tactiles de 36 px minimum, libellés explicites sur les boutons-icônes.
