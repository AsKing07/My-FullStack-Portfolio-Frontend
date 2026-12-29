"use client";

import { motion, MotionConfig, type Transition } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Ressorts du système de design (équivalents web des valeurs Apple).
 * - `default` : amorti critique, aucun dépassement. Pour presque toute l'interface.
 * - `snappy` : même ressort, plus rapide. Pour les petits éléments (indicateur actif, interrupteurs).
 * - `sheet` : léger rebond, réservé aux gestes qui portent un élan (panneau qu'on lance du doigt).
 * Les ressorts repartent toujours de la valeur affichée : une animation peut être reprise en cours.
 */
export const springs = {
  default: { type: "spring", bounce: 0, duration: 0.45 } satisfies Transition,
  snappy: { type: "spring", bounce: 0, duration: 0.3 } satisfies Transition,
  sheet: { type: "spring", bounce: 0.15, duration: 0.4 } satisfies Transition,
};

/** Respecte « Réduire les animations » du système : les déplacements deviennent de simples fondus. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={springs.default}>
      {children}
    </MotionConfig>
  );
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Décalage en secondes, pour échelonner les éléments d'un même groupe. */
  delay?: number;
  as?: "div" | "section" | "li" | "article" | "header";
  /** Anime dès le montage plutôt qu'à l'entrée dans l'écran (contenu toujours visible au chargement : connexion, haut de page). */
  immediate?: boolean;
}

/**
 * Apparition : fondu et légère montée, une seule fois.
 * Par défaut à l'entrée dans l'écran ; `immediate` pour le contenu visible dès le chargement.
 * Le rendu serveur part de l'état initial (opacité 0) : réserver aux blocs de présentation.
 */
export function Reveal({ children, className, delay = 0, as = "div", immediate = false }: RevealProps) {
  const Component = motion[as];
  const target = { opacity: 1, y: 0 };
  return (
    <Component
      className={cn(className)}
      initial={{ opacity: 0, y: 16 }}
      {...(immediate
        ? { animate: target }
        : { whileInView: target, viewport: { once: true, margin: "0px 0px -8% 0px" } })}
      transition={{ ...springs.default, duration: 0.7, delay }}
    >
      {children}
    </Component>
  );
}
