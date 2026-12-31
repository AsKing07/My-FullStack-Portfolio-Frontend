# Product

<!-- impeccable:product-schema 1 -->

> Rédigé sans entretien : Charbel a demandé de ne pas lui faire choisir (« Fais le choix et surprends-moi »). Les faits marqués *(déduit)* viennent du dépôt, du contenu en base et de sa demande ; ils sont à confirmer.

## Platform

web

## Users

- **Visiteurs du site public** *(déduit)* : recruteurs, responsables techniques, clients potentiels et pairs développeurs. Ils arrivent par LinkedIn, GitHub ou une candidature, souvent sur mobile, et veulent comprendre en quelques secondes qui est Charbel, ce qu'il a fait et comment le joindre.
- **Charbel lui-même**, seul administrateur : il met à jour profil, projets, expériences, formations, certifications, compétences, articles, et lit les messages de contact depuis le tableau de bord (`/dashboard`).

## Product Purpose

Portfolio personnel de Charbel SONON, développeur full stack (charbelsnn.com). Le site doit donner envie d'admirer les pages, de découvrir son parcours et son expérience, et de prendre contact. Le tableau de bord doit rendre la gestion du contenu rapide et agréable.

## Positioning

Un parcours réel et daté, de Cotonou et Abomey-Calavi (Bénin) à Orléans puis Paris et Montreuil (France) : formation scientifique, licence en génie logiciel, certification de chef de projet digital, mastère Lead Developer en alternance chez BNP Paribas CIB. Fait vérifiable : Abomey-Calavi, Cotonou et Paris sont presque sur le même méridien (≈ 2°20′–2°26′ E).

## Operating Context

- Contenu bilingue anglais / français (champs sans suffixe en anglais, suffixe `Fr` en français), interface traduite par next-intl (`src/messages/en.json`, `fr.json`). Anglais par défaut, `/fr` pour le français.
- Données servies par l'API `https://api.charbelsnn.com` (Express + Prisma) ; un agent IA propose des brouillons d'articles ; un widget de discussion répond aux visiteurs.
- Thème clair et sombre (suivant le système par défaut).

## Capabilities and Constraints

- Next.js 15 (App Router) sur Vercel, Tailwind v4, Radix Themes, framer-motion, sonner.
- Les refontes ne touchent que l'interface : pas de changement d'API, de services, de store ni d'authentification.
- Des champs peuvent être vides (descriptions d'expérience, images de projet, titre français) : l'interface doit rester belle sans eux.

## Brand Commitments

- Nom affiché : « Charbel SONON ». Domaine : charbelsnn.com. Logo : `public/logo.png`.

## Evidence on Hand

- En base (déc. 2026) : 6 expériences, 4 formations, 19 certifications, 13 projets (dont 5 mis en avant), 14 compétences, 1 article publié, photo de profil, CV FR et EN.
- Aucune recommandation, aucun client nommé, aucun chiffre d'impact vérifié : ne pas en inventer. Les anciens chiffres « 60+ projets, 15+ clients » ne correspondent pas aux données et ne doivent pas être affichés comme des faits.

## Product Principles

1. Le parcours est le sujet : chaque page relie un élément (poste, diplôme, projet) à un moment et un lieu.
2. Montrer plutôt qu'affirmer : données réelles, dates, technologies, liens vers le code et les démos.
3. Contacter doit toujours être à un geste.
4. Dans le tableau de bord, l'efficacité prime sur l'effet.

## Accessibility & Inclusion

Contraste AA en clair et en sombre, `prefers-reduced-motion` et `prefers-reduced-transparency` respectés, navigation complète au clavier, mobile soigné, deux langues.
