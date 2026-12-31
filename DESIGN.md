---
name: Portfolio charbelsnn.com
description: Le parcours de Charbel Sonon dessiné comme l'historique d'un dépôt git, de 2014 jusqu'à HEAD.
colors:
  paper: "#f4f5f7"
  paper-dark: "#0b0d11"
  card: "#ffffff"
  card-dark: "#13161c"
  elevated-dark: "#1a1e26"
  ink: "#0b0e14"
  ink-field-dark: "#050608"
  ink-foreground: "#eef0f4"
  ink-muted: "#a3a9b6"
  muted: "#eceef2"
  muted-dark: "#101318"
  secondary: "#e7e9ee"
  secondary-dark: "#232832"
  muted-foreground: "#474e5c"
  muted-foreground-dark: "#a7adba"
  tertiary-foreground: "#5b6270"
  tertiary-foreground-dark: "#8d94a3"
  border: "#d9dde4"
  border-dark: "#262b35"
  input: "#c9ced8"
  input-dark: "#343a46"
  hairline: "rgb(11 14 20 / 0.1)"
  hairline-dark: "rgb(238 240 244 / 0.1)"
  grid-line: "rgb(11 14 20 / 0.07)"
  grid-line-dark: "rgb(238 240 244 / 0.07)"
  head: "#2343e6"
  head-dark: "#8ea6ff"
  lane-edu: "#5a3bd6"
  lane-edu-dark: "#a897ff"
  lane-work: "#0a7a4c"
  lane-work-dark: "#3ed08e"
  lane-cert: "#b8235f"
  lane-cert-dark: "#ff7eb6"
  warning: "#a34700"
  warning-dark: "#ffad42"
  destructive: "#c4161c"
  destructive-dark: "#ff5a52"
typography:
  display:
    fontFamily: "Mona Sans, -apple-system, Segoe UI Variable Display, system-ui, sans-serif"
    fontSize: "clamp(2.875rem, 8.2vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.96
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 125"
  title1:
    fontFamily: "Mona Sans, -apple-system, Segoe UI Variable Display, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 4.6vw, 3.5rem)"
    fontWeight: 760
    lineHeight: 1.02
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 118"
  title2:
    fontFamily: "Mona Sans, -apple-system, Segoe UI Variable Display, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 2.6vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.022em"
    fontVariation: "'wdth' 112"
  title3:
    fontFamily: "Mona Sans, -apple-system, Segoe UI Variable Display, system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.014em"
    fontVariation: "'wdth' 106"
  headline:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.012em"
  lead:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.6vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "-0.014em"
  body:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.008em"
  callout:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    lineHeight: 1.5
    letterSpacing: "-0.006em"
  footnote:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    lineHeight: 1.4
    letterSpacing: "0.002em"
  caption:
    fontFamily: "-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.75rem"
    lineHeight: 1.33
    letterSpacing: "0.01em"
  data:
    fontFamily: "Mona Sans, -apple-system, Segoe UI Variable Display, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.01em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 92"
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
  card: "16px"
  sheet: "28px"
  pill: "999px"
spacing:
  container-x: "20px"
  container-x-sm: "32px"
  container-max: "1240px"
  card-pad: "24px"
  row-x: "20px"
  row-y: "14px"
  section-y: "80px"
  section-y-sm: "112px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  button-primary-dark:
    backgroundColor: "{colors.ink-foreground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "40px"
  button-primary-lg:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "48px"
  button-inverse:
    backgroundColor: "{colors.ink-foreground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "40px"
  button-tinted:
    backgroundColor: "rgb(35 67 230 / 0.1)"
    textColor: "{colors.head}"
    rounded: "{rounded.pill}"
    height: "40px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "40px"
  ref-tag:
    backgroundColor: "transparent"
    textColor: "{colors.lane-work}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "24px"
    typography: "{typography.data}"
  ref-tag-solid:
    backgroundColor: "{colors.head}"
    textColor: "{colors.card}"
    rounded: "{rounded.pill}"
    padding: "0 10px"
    height: "24px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  filter-pill-active:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "36px"
---

# Design System: Portfolio charbelsnn.com

## Overview

**Creative North Star: "Branches"**

Le parcours est un graphe de branches. Chaque formation, poste et certification part d'un tronc à sa date de début et y revient à sa date de fin ; ce qui est en cours file jusqu'à HEAD, le présent, au bord droit (graphe horizontal) ou en haut (rail vertical). Le même graphe, avec les mêmes couleurs de voie, revient sur l'accueil, À propos, Expérience et Formation : une seule feuille, lue à des échelles différentes.

Tout le reste est encre sur papier froid. Le papier est un gris bleuté très clair (nuit froide en sombre), le texte et les actions principales sont à l'encre, et la couleur est réservée aux données du parcours. Les titres sont en Mona Sans élargie par l'axe de largeur, la lecture reste en police système. La densité est éditoriale sur le site public (grands titres, sections de 80 à 112 px, une idée par bloc) et sobre dans le tableau de bord (mode Operate : listes groupées, cartes, aucune mise en scène).

Divergence avec le contrat de direction : il prévoyait Formation en cobalt et une voie Projets safran. Le code livre Formation en violet, le cobalt pour HEAD seul, et aucune voie Projets (les projets forment un index numéroté hors graphe). Ce document décrit le code livré.

**Key Characteristics:**
- Trois voies de données (Formation violet, Expérience vert, Certifications magenta) et HEAD cobalt ; aucune autre couleur décorative.
- Traits de 2 à 2,5 px, nœuds ronds, certifications en losanges posés sur le tronc.
- Étiquettes de référence (ref-tags) en pilule au trait, pleines pour HEAD et « en cours ».
- Actions principales en pilule encre, une par zone.
- Titrage Mona Sans élargie (wdth 106 à 125), lecture système, données en chiffres tabulaires.
- Pied de page en champ d'encre, identique en clair et en sombre.

## Colors

Encre et papier froid, plus quatre couleurs qui ne signifient que des données. Chaque jeton a une valeur claire et une valeur sombre (suffixe `-dark` dans le frontmatter) ; le code les expose comme variables CSS (`--background`, `--head`, `--lane-edu`…) commutées par la classe `.dark`.

### Primary
- **Cobalt HEAD** (`head`, `head-dark`) : le présent. Anneau et point de HEAD dans le graphe, le rail, le logo de l'en-tête, la connexion et le pied de page ; étiquette HEAD pleine. C'est aussi l'accent interactif : `--primary` et `--ring` valent la même couleur (liens `link-chevron`, focus, sélection de texte à 26 %, curseur des champs, bouton `tinted`).

### Secondary
- **Violet Formation** (`lane-edu`, `lane-edu-dark`) : branches, nœuds, dates et étiquettes de la voie Formation.
- **Vert Expérience** (`lane-work`, `lane-work-dark`) : voie Expérience. Même valeur que le statut `success`.

### Tertiary
- **Magenta Certifications** (`lane-cert`, `lane-cert-dark`) : losanges sur le tronc, puces de la liste des certifications, page Certifications entière (`lane-cert` posé sur le conteneur).

### Neutral
- **Papier froid** (`paper`, `paper-dark`) : fond de page.
- **Carte** (`card`, `card-dark`) : cartes, lignes d'index sur fond, popovers. `elevated-dark` pour les surfaces surélevées en sombre et le repli opaque des matériaux.
- **Encre** (`ink`) : texte principal en clair, fond plein des actions principales (`--primary-fill`). En sombre, l'action principale passe au papier (`ink-foreground`) avec texte encre.
- **Champ d'encre** (`ink`, `ink-field-dark`, `ink-foreground`, `ink-muted`) : pied de page ; HEAD y repasse à `head-dark`.
- **Section grisée** (`muted`, `muted-dark`) : sections groupées, fond du tableau de bord et des pages de connexion, plaques de projet sans image.
- **Texte secondaire** (`muted-foreground`) et **tertiaire** (`tertiary-foreground`) : chapeaux et descriptions, puis dates, métadonnées, années du graphe.
- **Filets** (`hairline`) pour les séparateurs et bords de carte ; `border` et `input` pour les bordures de champs ; `grid-line` pour la trame du papier millimétré.
- **Statuts** : `success` (= `lane-work`), `warning`, `destructive`, uniquement en teinte légère (`/10`, `/12`) ou en texte.

### Named Rules
**The Lane Means Data Rule.** Une couleur de voie ne colore que des données de sa voie : trait, nœud, date, étiquette, puce. Jamais un bouton, un fond de section ni un ornement.

**The One Now Rule.** Le cobalt désigne « maintenant » et ce qui est interactif. Il n'y a qu'un HEAD par graphe, toujours au bout du tronc.

**The Ink Fill Rule.** Un fond plein sous du texte clair est l'encre (`--primary-fill`), jamais `--primary` : en sombre, le cobalt clair ne porte pas de texte blanc. Exception livrée : la pastille de compteur HEAD du tableau de bord (cobalt plein, texte blanc en clair, encre en sombre).

## Typography

**Display Font:** Mona Sans (Google Fonts via `next/font`, axe `wdth`), repli -apple-system, Segoe UI Variable Display, system-ui
**Body Font:** police système (-apple-system, SF Pro Text, Segoe UI Variable Text, Segoe UI, system-ui)
**Label/Mono Font:** Mona Sans resserrée (wdth 92) en chiffres tabulaires pour les données ; ui-monospace pour le code

**Character:** Les titres s'élargissent à mesure qu'ils grandissent (wdth 106 → 125) et se resserrent en approche ; la lecture reste neutre et aérée. Le corps du document est à 17 px (1,0625rem), interlignage 1,47, approche -0,01em.

### Hierarchy
- **Display** (800, clamp 2,875 → 6rem, 0,96, -0,035em, wdth 125) : le nom sur l'accueil, et le titre de fermeture « contact » en bas de l'accueil. Rien d'autre.
- **Title 1** (760, clamp 2,125 → 3,5rem, 1,02, -0,03em, wdth 118) : h1 de page (via l'en-tête de page), titres de grandes sections, titre du projet mis en avant, h1 du tableau de bord.
- **Title 2** (700, clamp 1,5 → 2,125rem, 1,1, -0,022em, wdth 112) : titre de ligne de l'index des projets, branches en cours sur l'accueil, titre de connexion.
- **Title 3** (650, 1,3125rem, 1,2, -0,014em, wdth 106) : titre d'entrée du rail, de carte, d'article ; aussi le message d'état vide des certifications.
- **Headline** (600, 1,0625rem, 1,35) : titre de ligne de liste, libellé de groupe du tableau de bord.
- **Lead** (400, clamp 1,125 → 1,375rem, 1,45) : chapeau sous un titre, en `muted-foreground`, largeur max 2xl.
- **Body** (400, 1,0625rem, 1,55) : descriptions longues, max 62 à 68ch.
- **Callout** (0,9375rem, 1,5) : texte de carte, organisation, bio courte (44ch).
- **Footnote** (0,8125rem, 1,4) et **Caption** (0,75rem, 1,33) : métadonnées, aide de champ, mentions du pied.
- **Data** (600, 0,8125rem, 1,3, +0,01em, wdth 92, chiffres tabulaires) : dates, compteurs, numéros d'index, libellé « Stack », en-têtes de colonne du pied.

### Named Rules
**The Wide Title Rule.** Titrage en Mona Sans par les utilitaires `type-*` ; on n'ajoute ni `tracking-*` ni `leading-*` par-dessus. Le display plafonne à 6rem et aucune approche ne descend sous -0,04em (valeur atteinte seulement par les initiales des plaques de projet).

**The Data Is Not A Kicker Rule.** `type-data` porte une donnée réelle (date, durée, compteur, numéro). La ligne de dates d'une entrée du rail et la ligne de métadonnées d'un article sont des données ; un libellé de catégorie inventé au-dessus d'un titre n'en est pas une.

## Layout

- **Conteneur** : centré, marges 1,25rem puis 2rem dès 640 px, largeur max 1240 px dès 1280 px.
- **Premier écran de l'accueil** : grille `1fr / 22rem` dès `lg`, alignée en bas ; à gauche le nom en display sur plusieurs lignes, le rôle en title3 et la ville en `muted-foreground` ; à droite la bio d'une phrase, « Me contacter » (pilule encre `lg`) et le CV. Dessous, le graphe horizontal pleine largeur (marge 48 à 64 px).
- **En-tête de page** (`PageHeader`) : `pt-14 pb-12`, `sm:pt-20 sm:pb-16` ; h1 title1 (max 18ch), chapeau lead à 20 px dessous, actions à 32 px ; colonne `aside` à droite dès `lg` (portrait, compteurs).
- **Sections** : `py-20 sm:py-28`, séparées par des filets ; alternance avec `surface-grouped` bordée en haut et en bas.
- **Grilles** : cartes en `gap-5` ; grille à filets d'un pixel (`gap-px` sur fond `hairline`) pour les branches en cours de l'accueil.
- **Index des projets** : colonnes `5rem / 1fr / 14rem` (`md`), `6rem / 1fr / 18rem` (`lg`), lignes `py-8` séparées par des filets.
- **Certifications** : une section par année, colonne d'année de 8rem collante (`md:sticky top-24`), liste sous un filet d'encre à 80 %.
- **Tableau de bord** : fond `muted`, deux colonnes `1fr / 22rem` dès `xl` (« À traiter » et activité à gauche, « Inventaire » à droite).

## Elevation & Depth

Hybride, presque plat. Les cartes reposent par un filet et une ombre d'un pixel ; l'élévation n'apparaît qu'en réponse à un état (survol d'une carte cliquable, popover du graphe, menus). Les barres de navigation sont des matériaux translucides, avec repli opaque.

### Shadow Vocabulary
- **Card** (`0 1px 2px rgb(11 14 20 / 0.05)` ; sombre `0 0 0 1px rgb(255 255 255 / 0.02)`) : cartes au repos.
- **Raised** (`0 2px 6px rgb(11 14 20 / 0.06), 0 14px 32px rgb(11 14 20 / 0.09)` ; sombre `0 2px 8px rgb(0 0 0 / 0.45), 0 16px 40px rgb(0 0 0 / 0.5)`) : carte cliquable au survol, fiche de branche du graphe, notifications.
- **Sheet** (`0 8px 24px rgb(11 14 20 / 0.1), 0 32px 64px rgb(11 14 20 / 0.16)` ; sombre `0 16px 48px rgb(0 0 0 / 0.6)`) : menu mobile, panneaux.

### Named Rules
**The Flat At Rest Rule.** Au repos, filet plus ombre `card`. L'ombre `raised` n'existe qu'au survol ou pour un élément flottant.

**The One Glass Rule.** Matériaux : `material-chrome` (en-tête collant, flou 20 px), `material-thick` (barre latérale, 32 px), `material-sheet` (menu mobile, 40 px). Jamais un matériau translucide sur un autre.

## Shapes

- **Pilule** (999 px) : boutons, filtres, étiquettes de référence, champ de recherche, icônes du pied.
- **Carte** (16 px, rayon de base 12 px + 4) : cartes, grille des branches en cours ; 12 px pour les vignettes de l'index et la fiche du graphe ; 28 px pour le menu mobile.
- **Rond** : nœuds de commit (12 px, anneau de 3 px couleur du fond), HEAD (anneau 2,5 px, rayon 15 à 22 px, photo ou initiales dedans), logo (anneau 2 px et point).
- **Losange** : carré tourné de 45° aux coins de 1,5 px, réservé aux certifications.
- **Traits** : tronc encre 2,5 px (2 px en compact), branches 2,5 px (3,5 px au point), bouts arrondis ; départ de branche en courbe de Bézier.
- **Papier millimétré** : trame de 2rem en `grid-line`, uniquement là où vit le graphe et sur les plaques de projet sans image.

## Components

### Buttons
- **Shape :** pilule (999 px), Mona Sans semi-gras wdth 104.
- **Primary (`default`) :** encre pleine (`--primary-fill`), texte papier ; survol vers 16 % de cobalt ; hauteurs 32 / 40 / 48 px (`sm` / `default` / `lg`), padding 14 / 20 / 28 px. Une seule par zone.
- **Inverse :** papier sur champ d'encre, même rôle.
- **Tinted :** cobalt à 10 % (15 % en sombre), texte cobalt ; action secondaire.
- **Outline / Ghost / Secondary / Link :** bordure `input`, ou survol neutre à 4 à 6 %, ou gris, ou lien cobalt souligné au survol.
- **États :** appui `scale(0.97)` en 100 ms ; focus anneau de 3 px en `ring` à 40 % ; désactivé à 40 % d'opacité.

### Ref-tags (étiquettes de référence)
- **Style :** pilule de 24 px, trait de 1,5 px et texte de la couleur de voie courante (`--lane`, encre par défaut), Mona Sans 12 px 650 wdth 96, chiffres tabulaires.
- **Plein (`ref-tag-solid`) :** fond de la voie, texte couleur de carte ; pour HEAD, « en cours », « mis en avant », statut publié.
- **Légende interactive :** dans la légende du graphe, chaque voie est un ref-tag bouton (`aria-pressed`) qui met la voie au point ; pressé, il devient plein.

### Graphe de branches (`ParcoursGraph`)
Composant signature. SVG horizontal mesuré par `ResizeObserver` (mode compact sous 640 px) : trame des années, tronc encre de la première date à HEAD, branches Formation et Expérience en courbes vers leur voie, nœud de départ, petit nœud de retour sur le tronc quand la branche est terminée, certifications en losanges sur le tronc. Libellés en Mona Sans 13 px (10,5 en compact) avec halo couleur du fond. Chaque branche est un lien : au survol ou au focus elle passe à 3,5 px, les autres reculent à 18 % d'opacité, et une fiche (`role="status"`, popover 12 px, ombre `raised`) donne voie, dates, titre, organisation, lieu. L'option `lanes` restreint le graphe à une voie (Expérience, Formation).

### Rail vertical (`BranchRail`, `RailHead`, `TimelineEntry`)
Version verticale pour les pages Expérience et Formation : tronc encre de 2 px à gauche, HEAD en haut (anneau cobalt et ref-tag plein), chaque entrée part du tronc par une courbe vers un nœud de voie. Une entrée en cours garde un trait de voie ouvert vers le haut. Contenu : ligne de dates en `type-data` couleur de voie (durée en tertiaire) et ref-tags, titre title3, organisation en gras et lieu avec icône `MapPin`, description body (68ch), stack en liste séparée par « · ».

### Cards / Containers
- **Corner Style :** 16 px.
- **Background :** `card`, sur `paper` ou `muted`.
- **Shadow Strategy :** `card` au repos, `raised` au survol (voir Elevation & Depth).
- **Border :** filet `hairline` de 1 px.
- **Internal Padding :** 24 px (`p-6`), 28 à 40 px pour la carte du projet mis en avant.
- **Carte cliquable :** un lien entier avec `surface-interactive` : soulèvement de 2 px au survol (si survol et mouvement autorisés), bord à 18 % d'encre, appui `scale(0.985)`.
- **Champ d'encre (`surface-ink`) :** le pied de page, identique dans les deux thèmes : ligne de tronc terminée par l'anneau HEAD, nom en titrage élargi, colonnes « Explorer » et « Réseaux » titrées en `type-data`, mentions en caption.

### Index numéroté (projets)
Liste ordonnée, une ligne par projet séparée par des filets : numéro à deux chiffres en `type-data` précédé d'un anneau (plein cobalt si le projet est mis en avant, rempli au survol de la ligne), ref-tags de catégorie et « mis en avant », année, titre title2 dont le lien couvre toute la ligne (`after:inset-0`, anneau de focus sur toute la ligne), résumé, stack, liens icônes (site, GitHub, Figma) avec libellés accessibles, vignette 16:10 dès `md`. Au-dessus, filtres en pilules avec compteur ; la pilule active est un fond encre partagé (`layoutId`) qui glisse d'un filtre à l'autre.

### Inputs / Fields
- **Style :** pilule de 44 px, bordure `input`, fond carte (recherche des certifications) ; champs de formulaire `Input` / `Textarea` maison, champs Radix Themes alignés sur la police système et le fond.
- **Focus :** anneau `ring` (cobalt) ; contour global de 2 px décalé de 2 px sur tout `:focus-visible`.
- **Libellés et erreurs :** libellé au-dessus en footnote medium, erreur dessous en footnote `destructive`, reliée par `aria-describedby`.

### Navigation
- **En-tête :** collant, 56 px, `material-chrome`, filet qui apparaît au défilement. Logo : anneau cobalt et point (grossit de 10 % au survol) puis nom en Mona Sans 780 wdth 118. Liens : soulignement de 2 px arrondi, encre si actif, 35 % au survol. Menu « Plus » en dropdown Radix.
- **Mobile :** feuille `material-sheet` à droite (rayon 28 px) sur voile `scrim`, liste groupée sur carte, point cobalt devant la page active.
- **Lien d'action :** `link-chevron`, cobalt medium suivi d'un chevron de 16 px, souligné au survol, 60 % d'opacité à l'appui.

### États vides et chargement
- **Public :** une phrase, sans illustration : body en `muted-foreground` (projets, blog, certifications de l'accueil) ou title3 (recherche des certifications sans résultat).
- **Tableau de bord :** « Tout est en ordre » dans une carte, pastille ronde de succès teintée avec coche ; listes vides : une phrase et un bouton `outline` `sm`.
- **Chargement :** blocs `skeleton` (encre à 7 %, rayon 8 px, pulsation de 1,6 s seulement si le mouvement est autorisé) à la forme du contenu final.

### Tableau de bord (mode Operate)
Même monde, en retrait. Barre latérale `material-thick` : logo HEAD et nom, groupes titrés en 11 px tertiaire, élément actif sur fond encre partagé (`layoutId`), compte en bas. Accueil « À traiter » : h1 title1 « Bonjour, prénom », callout de contexte, actions à droite ; liste groupée de tâches (pastille de compteur cobalt pour ce qui attend, `warning` teinté pour ce qui manque, titre callout gras, aide footnote, chevron) ; listes d'activité récente ; « Inventaire » en liste de définitions (compteurs en Mona Sans 22 px 750 tabulaires). Statuts en ref-tags (plein = publié). Lignes `px-5 py-3.5` à `py-4`, survol à 3 % d'encre. Connexion : carte de 384 px centrée sur `muted`, anneau HEAD de 44 px, titre title2.

### Mouvement
- **Reveal :** fondu et montée de 16 px à l'entrée dans l'écran, ressort sans rebond de 0,7 s ; échelonnement de 0,05 à 0,06 s par élément au plus.
- **Ressorts :** `default` (0,45 s, sans rebond), `snappy` (0,3 s, filtres et sélections), `sheet` (0,4 s, rebond 0,15, menu mobile). `MotionConfig reducedMotion="user"`.
- **Tracé du graphe :** le tronc se dessine en 1,5 s (ease-out-expo), chaque branche part quand le tronc l'atteint (0,8 s), HEAD apparaît à 85 % du tracé. Avec « Réduire les animations », le graphe s'affiche entier sans tracé.
- **Courbes :** `ease-apple` (0,28, 0,11, 0,32, 1) pour les boutons, `ease-out-quint` pour les surfaces et vignettes (zoom 1,02 à 1,04 sur l'image seule, 700 ms).

### Accessibilité
- **Contrastes AA** vérifiés : voies et HEAD de 4,9:1 à 6,4:1 sur le papier clair (vert sur gris de section 4,6:1), de 7,9:1 à 9,8:1 sur la nuit ; texte tertiaire 5,3:1 sur section grisée ; `ink-muted` 8,2:1 sur le champ d'encre ; texte blanc sur magenta 6,1:1.
- **Contraste renforcé** (`prefers-contrast: more`) : filets à 35 % (40 % en sombre), texte secondaire assombri ou éclairci, matériaux opaques.
- **Transparence réduite** (`prefers-reduced-transparency: reduce`) : matériaux sans flou, fond `elevated` opaque.
- **Mouvement réduit :** pas de soulèvement au survol, pas de pulsation de squelette, `animate-bounce/ping/pulse` coupés, défilement non animé, graphe sans tracé.
- **Clavier :** lien d'évitement vers le contenu ; chaque branche et chaque certification du graphe est un lien focalisable (anneau `ring` de 10 px dessiné dans le SVG, fiche affichée au focus) ; légende en boutons `aria-pressed` ; figure titrée (`aria-label` et `<title>`), décor en `aria-hidden` ; filtres annoncés en `aria-live`.

## Do's and Don'ts

### Do:
- **Do** utiliser les jetons (`bg-background`, `text-muted-foreground`, `--lane`, `--head`) ; une voie se pose avec `lane-edu`, `lane-work`, `lane-cert` ou `lane-head` sur le conteneur, les enfants lisent `--lane`.
- **Do** garder une seule action principale en pilule encre par zone ; le reste en `outline`, `ghost`, `tinted` ou `link-chevron`.
- **Do** ouvrir chaque page publique par `PageHeader` : h1 title1, chapeau lead, actions en option.
- **Do** écrire les dates, durées et compteurs en `type-data` ou `tabular-nums`.
- **Do** réutiliser le graphe ou le rail pour tout contenu chronologique du parcours, avec les mêmes couleurs de voie.
- **Do** conditionner tout tracé ou déplacement à `prefers-reduced-motion` et donner un repli opaque à tout matériau translucide.

### Don't:
- **Don't** placer de sur-titre (eyebrow, kicker) au-dessus d'un titre : `type-eyebrow` n'est conservé que pour un écran existant du tableau de bord et ne doit pas servir ailleurs.
- **Don't** mettre de métriques héros (gros chiffres « 12 ans », « 30 projets ») dans le premier écran ; les compteurs restent des données en `type-data` ou dans l'inventaire du tableau de bord.
- **Don't** utiliser de texte en dégradé (`bg-clip-text`, `text-transparent`) ni de dégradé décoratif ; le seul `linear-gradient` du système est la trame millimétrée.
- **Don't** dépasser 6rem en display ni descendre sous -0,04em d'approche.
- **Don't** utiliser une couleur de voie hors de sa voie, ni le cobalt en fond sous du texte blanc (voir The Ink Fill Rule).
- **Don't** utiliser de couleur Tailwind brute (`blue-600`, `slate-900`), `animate-bounce`, de boucle décorative, `hover:scale-105` sur une carte, `transition-all duration-500`, de rotation au survol, d'animation de frappe ni d'emoji décoratif dans les titres et métadonnées.
