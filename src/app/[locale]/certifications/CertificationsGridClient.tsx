"use client";

import { useEffect, useId, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X, ChevronDown, Search } from "lucide-react";
import { springs } from "@/components/ui/motion";
import { cn, formatDateShort, pickLocalized } from "@/lib/utils";
import { Certification } from "@/types/Certification/Certification";

interface CertificationsGridClientProps {
  certifications: Certification[];
  locale: string;
}

/** Filtres par organisme : la pastille d'encre glisse vers l'option choisie. */
function FilterChips({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string | null; label: string; count: number }[];
  value: string | null;
  onChange: (value: string | null) => void;
  label: string;
}) {
  const thumbId = useId();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value ?? "__all"}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "relative h-9 cursor-pointer rounded-full px-4 type-footnote font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              active ? "text-primary-foreground" : "border border-hairline text-foreground hover:border-foreground/30"
            )}
          >
            {active && (
              <motion.span
                layoutId={`cert-filter-thumb-${thumbId}`}
                className="absolute inset-0 rounded-full bg-primary-fill"
                transition={springs.snappy}
              />
            )}
            <span className="relative">
              {option.label}
              <span className={cn("ml-1.5 tabular-nums", active ? "opacity-70" : "text-tertiary-foreground")}>{option.count}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function CertificationsGridClient({ certifications, locale }: CertificationsGridClientProps) {
  const t = useTranslations("Certifications");
  const [enlargedImage, setEnlargedImage] = useState<{ src: string; alt: string } | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [selectedIssuer, setSelectedIssuer] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);

  // Une ancre venue du graphe (#id) met la ligne en évidence.
  useEffect(() => {
    const read = () => setTargetId(window.location.hash.slice(1) || null);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // Échap ferme la visionneuse.
  useEffect(() => {
    if (!enlargedImage) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setEnlargedImage(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enlargedImage]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Les sous-certifications ne s'affichent que repliées sous leur parent.
  const topLevel = certifications.filter((cert) => !cert.parentId);

  if (topLevel.length === 0) {
    return <p className="type-title3 py-20 text-foreground">{t("noItemsFound")}</p>;
  }

  const issuers = Array.from(new Set(topLevel.map((c) => c.issuer))).sort();

  const filtered = topLevel.filter((cert) => {
    if (selectedIssuer && cert.issuer !== selectedIssuer) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return pickLocalized(cert.name, cert.nameFr, locale).toLowerCase().includes(q) || cert.issuer.toLowerCase().includes(q);
  });

  // Regroupement par année d'obtention, de la plus récente à la plus ancienne.
  const byYear = new Map<number, Certification[]>();
  for (const cert of filtered) {
    const year = new Date(cert.issueDate).getFullYear();
    byYear.set(year, [...(byYear.get(year) ?? []), cert]);
  }
  const years = Array.from(byYear.keys()).sort((a, b) => b - a);

  return (
    <div className="lane-cert">
      {/* Barre d'outils : filtres par organisme, recherche */}
      <div className="mb-4 flex flex-col gap-4 border-b border-hairline pb-6 lg:flex-row lg:items-center lg:justify-between">
        {issuers.length > 1 ? (
          <FilterChips
            label={t("filterLabel")}
            value={selectedIssuer}
            onChange={setSelectedIssuer}
            options={[
              { value: null, label: t("all"), count: topLevel.length },
              ...issuers.map((issuer) => ({
                value: issuer,
                label: issuer,
                count: topLevel.filter((c) => c.issuer === issuer).length,
              })),
            ]}
          />
        ) : (
          <span />
        )}
        <div className="relative w-full shrink-0 lg:max-w-xs">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="h-11 w-full rounded-full border border-input bg-card pl-10 pr-4 type-callout text-foreground placeholder:text-tertiary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <p className="type-footnote mb-6 text-muted-foreground tabular-nums" aria-live="polite">
        {t("count", { count: filtered.length })}
      </p>

      {filtered.length === 0 ? (
        <p className="type-title3 py-16 text-foreground">{t("noResultsFound")}</p>
      ) : (
        <div className="space-y-14">
          {years.map((year) => (
            <section key={year} aria-labelledby={`year-${year}`} className="grid gap-6 md:grid-cols-[8rem_minmax(0,1fr)]">
              <h2
                id={`year-${year}`}
                className="font-[family-name:var(--font-display)] text-[clamp(2rem,4vw,3rem)] font-[800] leading-none tracking-[-0.03em] text-foreground [font-stretch:118%] md:sticky md:top-24 md:self-start"
              >
                {year}
              </h2>
              <ol className="divide-y divide-hairline border-t border-foreground/80">
                {byYear.get(year)!.map((cert) => {
                  const isExpired = cert.expiryDate ? new Date(cert.expiryDate) < new Date() : false;
                  const certTitle = pickLocalized(cert.name, cert.nameFr, locale);
                  const isExpanded = expandedIds.has(cert.id);
                  const isTarget = targetId === cert.id;
                  const children = cert.children ?? [];
                  return (
                    <li
                      key={cert.id}
                      id={cert.id}
                      className={cn(
                        "scroll-mt-28 py-6 transition-colors duration-500",
                        isTarget && "-mx-4 rounded-[var(--radius)] bg-[color-mix(in_srgb,var(--lane)_10%,transparent)] px-4"
                      )}
                    >
                      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:items-center">
                        {cert.image ? (
                          <button
                            type="button"
                            onClick={() => setEnlargedImage({ src: cert.image!, alt: certTitle })}
                            aria-label={`${t("enlargeImage")} : ${certTitle}`}
                            className="relative h-14 w-14 cursor-zoom-in overflow-hidden rounded-[calc(var(--radius)-0.25rem)] bg-white ring-1 ring-hairline transition-transform duration-150 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-16 sm:w-16"
                          >
                            <Image src={cert.image} alt="" width={128} height={128} className="h-full w-full object-contain p-1" />
                          </button>
                        ) : (
                          <span className="flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16" aria-hidden="true">
                            <span className="h-4 w-4 rotate-45 bg-[var(--lane)]" />
                          </span>
                        )}

                        <div className="min-w-0">
                          <h3 className="type-headline text-foreground">{certTitle}</h3>
                          <p className="type-data mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground tabular-nums">
                            <span className="font-semibold text-foreground">{cert.issuer}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatDateShort(cert.issueDate, locale)}</span>
                            {cert.expiryDate &&
                              (isExpired ? (
                                <span className="ref-tag text-destructive">{t("expired")}</span>
                              ) : (
                                <span className="text-tertiary-foreground">
                                  {t("expires")} {formatDateShort(cert.expiryDate, locale)}
                                </span>
                              ))}
                          </p>
                          {cert.description && (
                            <p className="type-callout mt-2 line-clamp-2 max-w-[64ch] text-muted-foreground">
                              {pickLocalized(cert.description, cert.descriptionFr, locale)}
                            </p>
                          )}
                          {cert.credentialId && (
                            <p className="type-footnote mt-2 truncate text-tertiary-foreground">
                              {t("credentialId")} <span className="font-mono text-muted-foreground">{cert.credentialId}</span>
                            </p>
                          )}
                        </div>

                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-chevron type-callout col-start-2 justify-self-start sm:col-start-3"
                          >
                            {t("verifyShort")}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only"> : {certTitle}</span>
                          </a>
                        )}
                      </div>

                      {children.length > 0 && (
                        <div className="mt-4 sm:pl-20">
                          <button
                            type="button"
                            onClick={() => toggleExpanded(cert.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 -ml-3 type-callout font-semibold text-foreground transition-colors duration-200 hover:bg-foreground/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {isExpanded ? t("hideIncluded") : t("showIncluded", { count: children.length })}
                            <ChevronDown
                              className={cn("h-4 w-4 shrink-0 transition-transform duration-300 ease-[var(--ease-out-quint)]", isExpanded && "rotate-180")}
                              aria-hidden="true"
                            />
                          </button>
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.ul
                                key="children"
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={springs.default}
                                className="overflow-hidden border-l-2 border-[var(--lane)] pl-4"
                              >
                                {children.map((child) => {
                                  const childTitle = pickLocalized(child.name, child.nameFr, locale);
                                  return (
                                    <li key={child.id} className="flex items-center gap-3 py-2">
                                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rotate-45 bg-[var(--lane)]" />
                                      <div className="min-w-0 flex-1">
                                        <p className="type-callout truncate font-medium text-foreground">{childTitle}</p>
                                        <p className="type-footnote text-muted-foreground tabular-nums">{formatDateShort(child.issueDate, locale)}</p>
                                      </div>
                                      {child.credentialUrl && (
                                        <a
                                          href={child.credentialUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          aria-label={`${t("verifyCredential")} : ${childTitle}`}
                                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors duration-200 hover:bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                        </a>
                                      )}
                                    </li>
                                  );
                                })}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}

      {/* Visionneuse : fond assombri, badge sur papier */}
      <AnimatePresence>
        {enlargedImage && (
          <motion.div
            key="lightbox"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--scrim)] p-6 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label={enlargedImage.alt}
            onClick={() => setEnlargedImage(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              autoFocus
              className="material-sheet absolute right-5 top-5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-transform duration-150 active:scale-[0.94]"
              onClick={() => setEnlargedImage(null)}
              aria-label={t("closeEnlargedImage")}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={springs.default}
              className="overflow-hidden rounded-[calc(var(--radius)+0.5rem)] bg-white p-6 shadow-[var(--shadow-sheet)]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={enlargedImage.src}
                alt={enlargedImage.alt}
                width={800}
                height={800}
                className="max-h-[78vh] w-auto max-w-full object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
