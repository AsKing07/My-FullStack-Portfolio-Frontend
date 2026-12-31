import { cn } from "@/lib/utils";
import type { Lane } from "./parcours";

const laneClass: Record<Lane | "head", string> = {
  work: "lane-work",
  edu: "lane-edu",
  cert: "lane-cert",
  head: "lane-head",
};

/**
 * Version verticale du graphe, pour les pages de parcours : le tronc descend à gauche,
 * du présent (HEAD, en haut) vers les débuts. Chaque entrée part du tronc par une courbe.
 */
export function BranchRail({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <ol className={cn("relative", className)}>
      {/* Tronc */}
      <span aria-hidden="true" className="absolute bottom-6 left-[0.6875rem] top-3 w-0.5 rounded-full bg-foreground" />
      {children}
    </ol>
  );
}

/** Tête du tronc : HEAD, aujourd'hui. */
export function RailHead({ label, detail }: { label: string; detail?: React.ReactNode }) {
  return (
    <li className="lane-head relative flex items-center gap-3 pb-10 pl-0">
      <span aria-hidden="true" className="relative z-[1] flex h-6 w-6 items-center justify-center rounded-full border-[2.5px] border-[var(--head)] bg-background">
        <span className="h-2 w-2 rounded-full bg-[var(--head)]" />
      </span>
      <span className="ref-tag ref-tag-solid">{label}</span>
      {detail && <span className="type-footnote text-muted-foreground">{detail}</span>}
    </li>
  );
}

interface RailItemProps {
  id?: string;
  lane: Lane;
  /** En cours : la branche reste ouverte (trait de la voie jusqu'en haut de l'entrée). */
  open?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function RailItem({ id, lane, open, children, className }: RailItemProps) {
  return (
    <li id={id} className={cn(laneClass[lane], "group relative scroll-mt-24 pb-12 pl-14 last:pb-0", className)}>
      {/* Départ de la branche : courbe du tronc vers le nœud */}
      <svg aria-hidden="true" className="absolute left-0 top-0 overflow-visible" width={48} height={40} viewBox="0 0 48 40">
        <path d="M 12 2 C 12 16, 20 20, 40 20" fill="none" stroke="var(--lane)" strokeWidth={2} strokeLinecap="round" />
      </svg>
      {open && (
        <span aria-hidden="true" className="absolute -top-8 left-[39px] h-[3.25rem] w-0.5 rounded-full bg-[var(--lane)]" />
      )}
      <span aria-hidden="true" className="commit-node absolute left-[34px] top-[14px]" />
      {children}
    </li>
  );
}
