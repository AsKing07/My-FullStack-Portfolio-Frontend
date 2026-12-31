/**
 * Modèle du « graphe du parcours » : chaque formation et chaque poste est une branche
 * qui part du tronc le jour où il commence et y revient le jour où il se termine.
 * Ce qui est en cours file jusqu'à HEAD (aujourd'hui). Les certifications sont des
 * commits posés sur le tronc. Fonctions pures, utilisables côté serveur et client.
 */
import type { Experience } from "@/types/Experience/Experience";
import type { Education } from "@/types/Education/Education";
import type { Certification } from "@/types/Certification/Certification";
import { pickLocalized } from "@/lib/utils";

export type Lane = "work" | "edu" | "cert";

export interface Branch {
  id: string;
  lane: Lane;
  /** Intitulé (poste, diplôme, certification), déjà dans la langue de la page. */
  title: string;
  /** Organisation (entreprise, école, émetteur). */
  org: string;
  /** Libellé court pour le graphe. */
  short: string;
  place?: string;
  start: number;
  /** `null` : en cours, la branche file jusqu'à HEAD. */
  end: number | null;
  href: string;
}

const toTime = (value: Date | string | null | undefined) => {
  if (!value) return NaN;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : NaN;
};

/** Nom court d'une organisation : la partie avant « - », « | » ou « , ». */
/**
 * Rend lisible un intitulé saisi au tableau de bord : une espace fine insécable
 * collée entre deux mots s'affiche comme une absence d'espace.
 */
export function readable(text: string) {
  return text.replace(/([A-Za-z\u00c0-\u024f])[\u202f\u00a0]([A-Za-z\u00c0-\u024f])/g, "$1 $2");
}

export function shortOrg(org: string): string {
  const head = org.split(/\s[-–|]\s|,/)[0]?.trim() ?? org;
  return head.length > 0 ? head : org;
}

export function experienceBranch(exp: Experience, locale: string): Branch | null {
  const start = toTime(exp.startDate);
  if (!Number.isFinite(start)) return null;
  const end = exp.current || !exp.endDate ? null : toTime(exp.endDate);
  return {
    id: exp.id,
    lane: "work",
    title: readable(pickLocalized(exp.title, exp.titleFr, locale)),
    org: exp.company,
    short: shortOrg(exp.company),
    place: exp.location || undefined,
    start,
    end: end !== null && Number.isFinite(end) ? end : null,
    href: `/experience#${exp.id}`,
  };
}

export function educationBranch(edu: Education, locale: string): Branch | null {
  const start = toTime(edu.startDate);
  if (!Number.isFinite(start)) return null;
  const end = edu.current || !edu.endDate ? null : toTime(edu.endDate);
  return {
    id: edu.id,
    lane: "edu",
    title: readable(pickLocalized(edu.degree, edu.degreeFr, locale)),
    org: edu.school,
    short: shortOrg(edu.school),
    place: edu.location || undefined,
    start,
    end: end !== null && Number.isFinite(end) ? end : null,
    href: `/education#${edu.id}`,
  };
}

export function certificationCommit(cert: Certification, locale: string): Branch | null {
  const start = toTime(cert.issueDate);
  if (!Number.isFinite(start)) return null;
  return {
    id: cert.id,
    lane: "cert",
    title: readable(pickLocalized(cert.name, cert.nameFr, locale)),
    org: cert.issuer,
    short: cert.issuer,
    start,
    end: start,
    href: `/certifications#${cert.id}`,
  };
}

export interface ParcoursInput {
  experiences?: Experience[] | null;
  educations?: Education[] | null;
  certifications?: Certification[] | null;
  locale: string;
}

export function buildBranches({ experiences, educations, certifications, locale }: ParcoursInput): Branch[] {
  const list: Branch[] = [];
  for (const exp of experiences ?? []) {
    const branch = experienceBranch(exp, locale);
    if (branch) list.push(branch);
  }
  for (const edu of educations ?? []) {
    const branch = educationBranch(edu, locale);
    if (branch) list.push(branch);
  }
  for (const cert of certifications ?? []) {
    if (cert.parentId) continue; // les certifications incluses dans une autre ne font pas un commit à part
    const commit = certificationCommit(cert, locale);
    if (commit) list.push(commit);
  }
  return list.sort((a, b) => a.start - b.start);
}

/** Les branches en cours, de la plus récente à la plus ancienne. */
export function ongoing(branches: Branch[]): Branch[] {
  return branches.filter((b) => b.lane !== "cert" && b.end === null).sort((a, b) => b.start - a.start);
}

/* ---------------------------------------------------------------------------
   Mise en page horizontale (accueil, à propos)
   --------------------------------------------------------------------------- */

export interface LaidBranch extends Branch {
  x0: number;
  x1: number;
  /** Ordonnée de la voie de la branche (le tronc pour une certification). */
  y: number;
  track: number;
  /** Rayon horizontal des courbes de départ et de retour. */
  bend: number;
  path: string;
  /** Place disponible pour l'étiquette, en px. */
  labelRoom: number;
}

export interface YearTick {
  year: number;
  x: number;
  /** Faux si l'étiquette serait trop serrée avec la précédente. */
  labelled: boolean;
}

export interface HorizontalLayout {
  width: number;
  height: number;
  trunkY: number;
  headX: number;
  startX: number;
  branches: LaidBranch[];
  ticks: YearTick[];
}

interface LayoutOptions {
  width: number;
  now?: number;
  /** Marge à droite pour HEAD. */
  padRight?: number;
  padLeft?: number;
  trackGap?: number;
  /** Exposant de la règle des temps : > 1 donne plus de place aux années récentes. */
  warp?: number;
}

/**
 * Place les branches : Formation au-dessus du tronc, Expérience en dessous,
 * certifications sur le tronc. Les branches qui se chevauchent prennent une voie de plus.
 */
export function layoutHorizontal(branches: Branch[], opts: LayoutOptions): HorizontalLayout {
  const now = opts.now ?? Date.now();
  const padLeft = opts.padLeft ?? 8;
  const padRight = opts.padRight ?? 64;
  const trackGap = opts.trackGap ?? 30;
  const warp = opts.warp ?? 1.7;
  const width = Math.max(opts.width, 280);

  const earliest = branches.length > 0 ? Math.min(...branches.map((b) => b.start)) : now - 365 * 864e5;
  const t0 = new Date(new Date(earliest).getFullYear(), 0, 1).getTime();
  const span = Math.max(now - t0, 1);
  const startX = padLeft;
  const headX = width - padRight;
  const usable = headX - startX;
  const x = (t: number) => startX + usable * Math.pow(Math.min(Math.max((t - t0) / span, 0), 1), warp);

  const tracksBySide: Record<"above" | "below", number[]> = { above: [], below: [] };
  const minGap = 14;

  const placed: Omit<LaidBranch, "y" | "path">[] = [];
  for (const branch of branches) {
    const x0 = x(branch.start);
    const x1 = branch.end === null ? headX : Math.max(x(branch.end), x0 + 6);
    if (branch.lane === "cert") {
      placed.push({ ...branch, x0, x1: x0, track: 0, bend: 0, labelRoom: 0 });
      continue;
    }
    const side = branch.lane === "edu" ? "above" : "below";
    const tracks = tracksBySide[side];
    let track = tracks.findIndex((lastEnd) => lastEnd + minGap <= x0);
    if (track === -1) {
      track = tracks.length;
      tracks.push(x1);
    } else {
      tracks[track] = x1;
    }
    const bend = Math.min(22, Math.max((x1 - x0) / 2.5, 3));
    placed.push({ ...branch, x0, x1, track: track + 1, bend, labelRoom: 0 });
  }

  const above = Math.max(tracksBySide.above.length, 1);
  const below = Math.max(tracksBySide.below.length, 1);
  const top = 30; // place pour l'étiquette de la voie la plus haute
  const trunkY = top + above * trackGap;
  const height = trunkY + below * trackGap + 44; // place pour les années

  const laid: LaidBranch[] = placed.map((b) => {
    if (b.lane === "cert") return { ...b, y: trunkY, path: "" };
    const dir = b.lane === "edu" ? -1 : 1;
    const y = trunkY + dir * b.track * trackGap;
    const { x0, x1, bend } = b;
    const merge = b.end !== null;
    const path = merge
      ? `M ${x0} ${trunkY} C ${x0 + bend * 0.55} ${trunkY}, ${x0 + bend * 0.45} ${y}, ${x0 + bend} ${y} L ${x1 - bend} ${y} C ${x1 - bend * 0.45} ${y}, ${x1 - bend * 0.55} ${trunkY}, ${x1} ${trunkY}`
      : `M ${x0} ${trunkY} C ${x0 + bend * 0.55} ${trunkY}, ${x0 + bend * 0.45} ${y}, ${x0 + bend} ${y} L ${x1} ${y}`;
    return { ...b, y, path };
  });

  // Place pour l'étiquette : jusqu'à la prochaine branche de la même voie, ou la fin de la branche
  for (const b of laid) {
    if (b.lane === "cert") continue;
    const next = laid
      .filter((o) => o !== b && o.lane === b.lane && o.track === b.track && o.x0 > b.x0)
      .sort((p, q) => p.x0 - q.x0)[0];
    const limit = next ? next.x0 : b.end === null ? width - 4 : Math.max(b.x1, b.x0 + 180);
    b.labelRoom = Math.max(limit - (b.x0 + b.bend) - 10, 0);
  }

  const ticks: YearTick[] = [];
  const firstYear = new Date(t0).getFullYear();
  const lastYear = new Date(now).getFullYear();
  let lastLabelX = -Infinity;
  for (let year = firstYear; year <= lastYear; year++) {
    const tx = x(new Date(year, 0, 1).getTime());
    const labelled = tx - lastLabelX >= 40;
    if (labelled) lastLabelX = tx;
    ticks.push({ year, x: tx, labelled });
  }
  // Toujours étiqueter l'année en cours (près de HEAD) si la place le permet
  const last = ticks[ticks.length - 1];
  if (last && !last.labelled && headX - last.x > 0) {
    const prev = [...ticks].reverse().find((t) => t.labelled && t !== last);
    if (prev && last.x - prev.x >= 30) last.labelled = true;
  }

  return { width, height, trunkY, headX, startX, branches: laid, ticks };
}

/** Coupe un libellé pour qu'il tienne dans `room` px (estimation à 6,6 px par caractère). */
export function fitLabel(label: string, room: number, charWidth = 6.6): string | null {
  const max = Math.floor(room / charWidth);
  if (max < 5) return null;
  if (label.length <= max) return label;
  return `${label.slice(0, max - 1).trimEnd()}…`;
}

/** Durée d'une branche en années et mois entiers (au moins un mois). */
export function spanParts(start: number, end: number | null, now = Date.now()) {
  const a = new Date(start);
  const b = new Date(end ?? now);
  let months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  if (b.getDate() >= a.getDate()) months += 1;
  months = Math.max(months, 1);
  return { years: Math.floor(months / 12), months: months % 12 };
}
