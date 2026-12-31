"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { cn, formatDateShort } from "@/lib/utils";
import { fitLabel, layoutHorizontal, type Branch, type Lane, type LaidBranch } from "./parcours";

export interface ParcoursGraphLabels {
  /** Titre accessible de la figure. */
  title: string;
  present: string;
  head: string;
  lanes: Record<Lane, string>;
  /** Consigne affichée sous le graphe (« Survolez une branche… »). */
  hint: string;
}

interface ParcoursGraphProps {
  branches: Branch[];
  labels: ParcoursGraphLabels;
  locale: string;
  avatarUrl?: string | null;
  /** Initiales affichées dans HEAD sans photo. */
  initials?: string;
  className?: string;
  /** Voies affichées (toutes par défaut). */
  lanes?: Lane[];
  /** Hauteur réservée avant la mesure, pour éviter un saut de mise en page. */
  reservedHeight?: number;
}

const laneClass: Record<Lane, string> = {
  work: "lane-work",
  edu: "lane-edu",
  cert: "lane-cert",
};

/**
 * Graphe horizontal du parcours. Chaque branche est un lien : au survol ou au focus,
 * elle passe au premier plan et les autres reculent (mise au point).
 * La légende met une voie entière au point.
 */
export function ParcoursGraph({
  branches,
  labels,
  locale,
  avatarUrl,
  initials = "CS",
  className,
  lanes = ["edu", "work", "cert"],
  reservedHeight = 260,
}: ParcoursGraphProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [laneFocus, setLaneFocus] = useState<Lane | null>(null);
  const reduce = useReducedMotion();
  // L'heure est figée au montage : rendu serveur et client identiques à la seconde près n'ont pas d'importance ici
  const [now] = useState(() => Date.now());

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.getBoundingClientRect().width));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visible = useMemo(() => branches.filter((b) => lanes.includes(b.lane)), [branches, lanes]);
  const compact = (width ?? 1000) < 640;
  const layout = useMemo(
    () =>
      width
        ? layoutHorizontal(visible, {
            width,
            now,
            padRight: compact ? 24 : 40,
            trackGap: compact ? 22 : 42,
            warp: compact ? 1.9 : 1.7,
          })
        : null,
    [visible, width, now, compact]
  );

  const activeBranch = layout?.branches.find((b) => b.id === active) ?? null;
  const dim = (b: LaidBranch) => (active ? b.id !== active : laneFocus ? b.lane !== laneFocus : false);

  const dates = (b: Branch) =>
    b.lane === "cert"
      ? formatDateShort(new Date(b.start), locale)
      : `${formatDateShort(new Date(b.start), locale)} – ${b.end === null ? labels.present : formatDateShort(new Date(b.end), locale)}`;

  // Durées du tracé : le tronc se dessine de gauche à droite, chaque branche part quand le tronc l'atteint
  const drawDuration = 1.5;
  const delayFor = (x: number) => (layout ? ((x - layout.startX) / (layout.headX - layout.startX)) * drawDuration : 0);
  const animate = !reduce;

  return (
    <figure className={cn("relative w-full", className)} aria-label={labels.title}>
      <div ref={wrapRef} className="relative w-full" style={{ minHeight: layout ? undefined : reservedHeight }}>
        {layout && (
          <svg
            width={layout.width}
            height={layout.height}
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            className="block overflow-visible"
            onMouseLeave={() => setActive(null)}
          >
            {/* Pas de <title> : le navigateur l'afficherait en infobulle par-dessus la fiche. Le nom accessible est porté par la <figure>. */}

            {/* Trame des années */}
            <g aria-hidden="true">
              {layout.ticks.map((tick) => (
                <g key={tick.year}>
                  <line
                    x1={tick.x}
                    x2={tick.x}
                    y1={8}
                    y2={layout.height - 26}
                    stroke="var(--grid-line)"
                    strokeWidth={1}
                  />
                  {tick.labelled && tick.x < layout.headX - (compact ? 118 : 150) && (
                    <text
                      x={tick.x + 4}
                      y={layout.height - 10}
                      className="fill-tertiary-foreground"
                      style={{ fontFamily: "var(--font-display)", fontSize: 11, fontWeight: 600, fontStretch: "92%", fontVariantNumeric: "tabular-nums" }}
                    >
                      {tick.year}
                    </text>
                  )}
                </g>
              ))}
            </g>

            {/* Tronc : de la première date jusqu'à HEAD */}
            <motion.path
              d={`M ${layout.startX} ${layout.trunkY} L ${layout.headX} ${layout.trunkY}`}
              stroke="var(--foreground)"
              strokeWidth={compact ? 2 : 2.5}
              strokeLinecap="round"
              fill="none"
              aria-hidden="true"
              initial={animate ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: drawDuration, ease: [0.16, 1, 0.3, 1] }}
            />

            {/* Branches */}
            {layout.branches
              .filter((b) => b.lane !== "cert")
              .map((b) => {
                // Sur mobile, un libellé ne dépasse pas sa propre branche : sinon il chevauche les voisines.
                const room = compact && b.end !== null ? Math.min(b.labelRoom, b.x1 - b.x0 - 2 * b.bend - 6) : b.labelRoom;
                const label = fitLabel(b.short, room, compact ? 6.2 : 6.6);
                const dimmed = dim(b);
                return (
                  <Link
                    key={b.id}
                    href={b.href}
                    className={cn(laneClass[b.lane], "outline-none [&:focus-visible_.focus-ring]:opacity-100")}
                    onMouseEnter={() => setActive(b.id)}
                    onFocus={() => setActive(b.id)}
                    onBlur={() => setActive(null)}
                    aria-label={`${b.title}, ${b.org}, ${dates(b)}`}
                  >
                    <motion.g
                      initial={animate ? { opacity: 0 } : false}
                      animate={{ opacity: dimmed ? 0.18 : 1 }}
                      transition={{
                        opacity: { duration: 0.25, delay: animate && !active && !laneFocus ? delayFor(b.x0) : 0 },
                      }}
                    >
                      {/* Zone de survol plus large que le trait */}
                      <path d={b.path} stroke="transparent" strokeWidth={18} fill="none" />
                      <motion.path
                        d={b.path}
                        stroke="var(--lane)"
                        strokeWidth={active === b.id ? 3.5 : compact ? 2 : 2.5}
                        strokeLinecap="round"
                        fill="none"
                        initial={animate ? { pathLength: 0 } : false}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.8, delay: animate ? delayFor(b.x0) : 0, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <circle
                        className="focus-ring opacity-0 transition-opacity"
                        cx={b.x0 + b.bend}
                        cy={b.y}
                        r={10}
                        fill="none"
                        stroke="var(--ring)"
                        strokeWidth={2}
                      />
                      <circle cx={b.x0 + b.bend} cy={b.y} r={compact ? 3.5 : 5} fill="var(--lane)" stroke="var(--background)" strokeWidth={2.5} />
                      {b.end !== null && (
                        <circle cx={b.x1} cy={layout.trunkY} r={2.5} fill="var(--lane)" stroke="var(--background)" strokeWidth={2} />
                      )}
                      {label && (
                        <text
                          x={b.x0 + b.bend + 9}
                          y={b.y - 7}
                          fill="var(--foreground)"
                          style={{
                            fontFamily: "var(--font-display)",
                            fontSize: compact ? 10.5 : 13,
                            fontWeight: 650,
                            fontStretch: "96%",
                            // Halo couleur du fond : le libellé reste lisible quand une branche le croise.
                            paintOrder: "stroke",
                            stroke: "var(--background)",
                            strokeWidth: 4,
                            strokeLinejoin: "round",
                          }}
                        >
                          {label}
                        </text>
                      )}
                    </motion.g>
                  </Link>
                );
              })}

            {/* Certifications : commits sur le tronc */}
            <g className="lane-cert">
              {layout.branches
                .filter((b) => b.lane === "cert")
                .map((b) => (
                  <Link
                    key={b.id}
                    href={b.href}
                    className="outline-none [&:focus-visible_.focus-ring]:opacity-100"
                    onMouseEnter={() => setActive(b.id)}
                    onFocus={() => setActive(b.id)}
                    onBlur={() => setActive(null)}
                    aria-label={`${b.title}, ${b.org}, ${dates(b)}`}
                  >
                    <motion.g
                      initial={animate ? { opacity: 0 } : false}
                      animate={{ opacity: dim(b) ? 0.18 : 1 }}
                      transition={{ opacity: { duration: 0.25, delay: animate && !active && !laneFocus ? delayFor(b.x0) + 0.2 : 0 } }}
                    >
                      <circle cx={b.x0} cy={layout.trunkY} r={10} fill="transparent" />
                      <circle className="focus-ring opacity-0 transition-opacity" cx={b.x0} cy={layout.trunkY} r={8} fill="none" stroke="var(--ring)" strokeWidth={2} />
                      <rect
                        x={b.x0 - 4.5}
                        y={layout.trunkY - 4.5}
                        width={9}
                        height={9}
                        rx={1.5}
                        transform={`rotate(45 ${b.x0} ${layout.trunkY})`}
                        fill="var(--lane)"
                        stroke="var(--background)"
                        strokeWidth={1.5}
                      />
                    </motion.g>
                  </Link>
                ))}
            </g>

            {/* HEAD : aujourd'hui */}
            <motion.g
              className="lane-head"
              initial={animate ? { opacity: 0, scale: 0.6 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", bounce: 0, duration: 0.5, delay: animate ? drawDuration * 0.85 : 0 }}
              style={{ transformOrigin: `${layout.headX}px ${layout.trunkY}px` }}
              aria-hidden="true"
            >
              <circle cx={layout.headX} cy={layout.trunkY} r={compact ? 15 : 22} fill="var(--background)" stroke="var(--head)" strokeWidth={2.5} />
            </motion.g>
          </svg>
        )}

        {/* Photo dans HEAD (HTML pour l'optimisation d'image) */}
        {layout && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute overflow-hidden rounded-full bg-muted"
            style={{
              left: layout.headX - (compact ? 12 : 18),
              top: layout.trunkY - (compact ? 12 : 18),
              width: compact ? 24 : 36,
              height: compact ? 24 : 36,
            }}
            initial={animate ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: animate ? drawDuration * 0.9 : 0 }}
          >
            {avatarUrl ? (
              <Image src={avatarUrl} alt="" width={72} height={72} className="h-full w-full object-cover" />
            ) : (
              <span className="type-data flex h-full w-full items-center justify-center">{initials}</span>
            )}
          </motion.div>
        )}

        {/* Étiquette HEAD */}
        {layout && (
          <div
            className="lane-head pointer-events-none absolute"
            style={{ left: layout.headX + (compact ? 15 : 22), top: layout.height - 30, transform: "translateX(-100%)" }}
          >
            <span className="ref-tag ref-tag-solid">{labels.head}</span>
          </div>
        )}

        {/* Fiche de la branche au point */}
        {layout && activeBranch && (
          <div
            role="status"
            className={cn(
              laneClass[activeBranch.lane],
              "pointer-events-none absolute z-10 w-max max-w-[min(20rem,90vw)] rounded-xl border border-hairline bg-popover px-3.5 py-2.5 shadow-[var(--shadow-raised)]"
            )}
            style={{
              left: Math.min(Math.max(activeBranch.x0 + activeBranch.bend - 12, 0), Math.max(layout.width - 280, 0)),
              top:
                activeBranch.lane === "edu"
                  ? Math.max(activeBranch.y - 92, -40)
                  : activeBranch.y + 14,
            }}
          >
            <p className="type-data flex items-center gap-2 text-[var(--lane)]">
              <span className="commit-node !h-2 !w-2 !shadow-none" aria-hidden="true" />
              {labels.lanes[activeBranch.lane]} · {dates(activeBranch)}
            </p>
            <p className="type-callout mt-1 font-semibold text-foreground">{activeBranch.title}</p>
            <p className="type-footnote text-muted-foreground">
              {activeBranch.org}
              {activeBranch.place ? ` · ${activeBranch.place}` : ""}
            </p>
          </div>
        )}
      </div>

      {/* Légende : met une voie au point */}
      <figcaption className="mt-4 flex flex-wrap items-center gap-2">
        {lanes.map((lane) => {
          const pressed = laneFocus === lane;
          return (
            <button
              key={lane}
              type="button"
              aria-pressed={pressed}
              onClick={() => setLaneFocus(pressed ? null : lane)}
              className={cn(
                laneClass[lane],
                "ref-tag cursor-pointer transition-[background-color,color,transform] duration-150 active:scale-[0.96] hover:bg-[color-mix(in_srgb,var(--lane)_10%,transparent)]",
                pressed && "ref-tag-solid hover:bg-[var(--lane)]"
              )}
            >
              {lane === "cert" ? (
                <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-current" />
              ) : (
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
              )}
              {labels.lanes[lane]}
            </button>
          );
        })}
        <span className="type-footnote ml-1 text-tertiary-foreground">{labels.hint}</span>
      </figcaption>
    </figure>
  );
}
