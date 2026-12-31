---
version: 1
slug: "src-app-locale-page-tsx"
primary_target: "src/app/[locale]/page.tsx"
related_targets: ["src/app/dashboard/page.tsx"]
---

Scope: site public charbelsnn.com (accueil d'abord, puis toutes les pages publiques) ; mode Experience. Le tableau de bord hérite du monde en mode Operate (retenue, efficacité).
Audience: recruteurs, responsables techniques, clients, pairs. Job: comprendre le parcours en un regard, découvrir les travaux, prendre contact.
Constraints: interface seulement ; données réelles ; champs vides tolérés ; fr/en ; clair/sombre ; AA ; mouvements réduits.
Memorable moment: le graphe du parcours qui se trace de 2014 jusqu'à HEAD, aujourd'hui, à Paris.
Unresolved: aucune réponse de Charbel (il a demandé de ne pas choisir) ; direction tirée au sort et non validée.

## Direction contract

THESIS: Le parcours est un graphe de branches : chaque diplôme, poste et certification part de sa voie le jour où il commence et y revient quand il se termine ; ce qui est en cours file jusqu'à HEAD, aujourd'hui. Refuse l'avatar centré sur un nom suivi d'une rangée de cartes égales.

OWN-WORLD: fond papier millimétré froid (clair #F4F5F7, sombre #0B0D11), texte encre ; trois couleurs de voie qui ne signifient que des données : Formation violet, Expérience vert, Certifications magenta ; le cobalt est réservé à HEAD (aujourd'hui, liens, focus) pour qu'il ne se confonde avec aucune voie. Les projets n'ont pas de voie colorée : ils forment un index numéroté, et seul « À la une » reprend le cobalt de HEAD. (Écart assumé par rapport au premier jet, qui prévoyait formation cobalt et projets safran.) Nœuds ronds, traits de 2 px, étiquettes de référence arrondies (« en cours », HEAD). Mona Sans élargie en titrage, police système en lecture, boutons pilule encre. Relèvement (orizuru) : une seule feuille, le même graphe et les mêmes couleurs sur chaque page. Relèvement (linogravure) : nom monumental, un message par écran. Relèvement (boîte à rythmes) : HEAD indique toujours où est « maintenant ». Relèvement (multiplan) : focaliser une branche fait reculer les autres. Relèvement (sachet de graines) : un projet dit d'abord ce qu'il fait, la fiche technique suit.

STORY: Le visiteur voit douze ans d'études et de travail en parallèle converger vers Paris aujourd'hui, lit les branches en cours, parcourt les travaux, écrit à Charbel.

FIRST VIEWPORT: Le nom à 6rem, élargi, en haut à gauche ; rôle, bio d'une phrase, « Me contacter » (encre) et CV à côté. Les 55 % du bas : graphe horizontal pleine largeur 2014 → aujourd'hui, HEAD (nœud photo) au bord droit.

FORM: candidat ancré 7 sur 7 (le parcours comme historique de versions). seed: 02450c3c0523390b

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
