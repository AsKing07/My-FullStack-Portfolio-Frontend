"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Calendar,
  ArrowUpRight,
  BadgeCheck,
  Hash,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge_component";
import { Button } from "@/components/ui/button_component";
import { Reveal, springs } from "@/components/ui/motion";
import { cn, formatDateShort, pickLocalized } from "@/lib/utils";
import { Certification } from "@/types/Certification/Certification";

interface CertificationsGridClientProps {
  certifications: Certification[];
  locale: string;
}

const CERTS_PER_PAGE = 6;

/** Pastilles de filtre : la pastille sombre glisse vers l'option choisie (ressort sans rebond). */
function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { value: string | null; label: string }[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const thumbId = useId();
  return (
    <div className="flex flex-wrap gap-2" role="group">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value ?? "__all"}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "relative h-9 cursor-pointer rounded-full px-4 type-footnote font-medium transition-colors duration-200",
              active
                ? "text-background"
                : "bg-foreground/[0.05] text-foreground hover:bg-foreground/[0.08] active:bg-foreground/[0.1]"
            )}
          >
            {active && (
              <motion.span
                layoutId={`cert-filter-thumb-${thumbId}`}
                className="absolute inset-0 rounded-full bg-foreground"
                transition={springs.snappy}
              />
            )}
            <span className="relative">{option.label}</span>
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
  const [currentPage, setCurrentPage] = useState(1);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Les sous-certifications (rattachées à une certification globale) ne sont
  // affichées que repliées sous leur parent, pas comme cartes indépendantes.
  const topLevelCertifications = certifications.filter((cert) => !cert.parentId);

  if (topLevelCertifications.length === 0) {
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
          <Award className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="type-headline text-foreground">{t("noItemsFound")}</p>
      </div>
    );
  }

  const issuers = Array.from(new Set(topLevelCertifications.map((c) => c.issuer))).sort();

  const filteredCertifications = topLevelCertifications.filter((cert) => {
    const matchesIssuer = !selectedIssuer || cert.issuer === selectedIssuer;
    if (!matchesIssuer) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      pickLocalized(cert.name, cert.nameFr, locale).toLowerCase().includes(q) ||
      cert.issuer.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredCertifications.length / CERTS_PER_PAGE);
  const startIndex = (currentPage - 1) * CERTS_PER_PAGE;
  const endIndex = startIndex + CERTS_PER_PAGE;
  const currentCertifications = filteredCertifications.slice(startIndex, endIndex);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleIssuerChange = (issuer: string | null) => {
    setSelectedIssuer(issuer);
    setCurrentPage(1);
  };

  return (
    <>
      {/* Barre d'outils : recherche et filtres par organisme */}
      <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="h-10 w-full rounded-full bg-foreground/[0.05] pl-10 pr-4 type-callout text-foreground placeholder:text-muted-foreground transition-[background-color,box-shadow] duration-200 hover:bg-foreground/[0.07] focus:bg-card focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          />
        </div>

        {issuers.length > 1 && (
          <FilterChips
            value={selectedIssuer}
            onChange={handleIssuerChange}
            options={[
              { value: null, label: t("all") },
              ...issuers.map((issuer) => ({ value: issuer, label: issuer })),
            ]}
          />
        )}
      </div>

      {filteredCertifications.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="type-headline text-foreground">{t("noResultsFound")}</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {currentCertifications.map((cert, i) => {
            const isExpired = cert.expiryDate ? new Date(cert.expiryDate) < new Date() : false;
            const certTitle = pickLocalized(cert.name, cert.nameFr, locale);
            const isExpanded = expandedIds.has(cert.id);
            return (
              <Reveal key={cert.id} delay={i * 0.06} className="h-full">
                <article className="surface-card flex h-full flex-col p-6">
                  <div className="flex items-start gap-4">
                    {cert.image ? (
                      <button
                        type="button"
                        onClick={() => setEnlargedImage({ src: cert.image!, alt: certTitle })}
                        aria-label={t("enlargeImage")}
                        className="group/badge relative h-20 w-20 shrink-0 cursor-zoom-in overflow-hidden rounded-2xl bg-foreground/[0.03] ring-1 ring-hairline transition-transform duration-200 active:scale-[0.96]"
                      >
                        <Image
                          src={cert.image}
                          alt={certTitle}
                          width={160}
                          height={160}
                          className="h-full w-full object-contain p-1.5"
                        />
                      </button>
                    ) : (
                      <span className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Award className="h-8 w-8" aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0 pt-1">
                      <p className="type-footnote font-medium text-muted-foreground">{cert.issuer}</p>
                      <h3 className="type-headline mt-1 text-foreground">{certTitle}</h3>
                    </div>
                  </div>

                  {cert.description && (
                    <p className="type-callout mt-4 line-clamp-3 text-muted-foreground">
                      {pickLocalized(cert.description, cert.descriptionFr, locale)}
                    </p>
                  )}

                  <ul className="mt-auto space-y-1.5 pt-5 type-footnote text-muted-foreground">
                    <li className="flex items-center gap-2 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-tertiary-foreground" aria-hidden="true" />
                      <span>
                        {t("issued")} {formatDateShort(cert.issueDate, locale)}
                      </span>
                    </li>

                    {cert.expiryDate ? (
                      <li className="flex items-center gap-2 tabular-nums">
                        <BadgeCheck
                          className={cn("h-3.5 w-3.5 shrink-0", isExpired ? "text-destructive" : "text-success")}
                          aria-hidden="true"
                        />
                        {isExpired ? (
                          <Badge variant="destructive">{t("expired")}</Badge>
                        ) : (
                          <span>
                            {t("expires")} {formatDateShort(cert.expiryDate, locale)}
                          </span>
                        )}
                      </li>
                    ) : (
                      <li className="flex items-center gap-2">
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                        <span>{t("noExpiry")}</span>
                      </li>
                    )}

                    {cert.credentialId && (
                      <li className="flex items-center gap-2">
                        <Hash className="h-3.5 w-3.5 shrink-0 text-tertiary-foreground" aria-hidden="true" />
                        <span className="truncate">
                          {t("credentialId")}: <span className="font-mono">{cert.credentialId}</span>
                        </span>
                      </li>
                    )}
                  </ul>

                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-chevron type-callout mt-5 self-start"
                    >
                      {t("verifyCredential")}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}

                  {cert.children && cert.children.length > 0 && (
                    <div className="mt-5 border-t border-hairline pt-3">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(cert.id)}
                        aria-expanded={isExpanded}
                        className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center justify-between rounded-xl px-2 py-2 text-left type-callout font-medium text-primary transition-colors duration-200 hover:bg-primary/[0.06] active:bg-primary/[0.1]"
                      >
                        {isExpanded ? t("hideIncluded") : t("showIncluded", { count: cert.children.length })}
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform duration-300 ease-[var(--ease-out-quint)]",
                            isExpanded && "rotate-180"
                          )}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            key="children"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={springs.default}
                            className="overflow-hidden"
                          >
                            <ul className="space-y-1 pt-2">
                              {cert.children.map((child) => {
                                const childTitle = pickLocalized(child.name, child.nameFr, locale);
                                return (
                                  <li key={child.id} className="flex items-center gap-3 rounded-xl px-2 py-1.5">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-foreground/[0.04] ring-1 ring-hairline">
                                      {child.image ? (
                                        <Image
                                          src={child.image}
                                          alt={childTitle}
                                          width={40}
                                          height={40}
                                          className="h-full w-full object-contain"
                                        />
                                      ) : (
                                        <Award className="h-4 w-4 text-tertiary-foreground" aria-hidden="true" />
                                      )}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                      <p className="type-callout truncate font-medium text-foreground">{childTitle}</p>
                                      <p className="type-footnote text-muted-foreground tabular-nums">
                                        {formatDateShort(child.issueDate, locale)}
                                      </p>
                                    </div>
                                    {child.credentialUrl && (
                                      <a
                                        href={child.credentialUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={t("verifyCredential")}
                                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-primary transition-colors duration-200 hover:bg-primary/[0.08] active:bg-primary/[0.12]"
                                      >
                                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                      </a>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2 sm:gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrentPage((p) => p - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft aria-hidden="true" />
            <span className="hidden sm:inline">{t("previous")}</span>
            <span className="sr-only sm:hidden">{t("previous")}</span>
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 2 && page <= currentPage + 2)
              ) {
                const active = currentPage === page;
                return (
                  <button
                    type="button"
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "h-9 min-w-9 cursor-pointer rounded-full px-2 type-footnote font-medium tabular-nums transition-colors duration-200",
                      active
                        ? "bg-foreground text-background"
                        : "text-foreground hover:bg-foreground/[0.06] active:bg-foreground/[0.1]"
                    )}
                  >
                    {page}
                  </button>
                );
              } else if (page === currentPage - 3 || page === currentPage + 3) {
                return (
                  <span key={page} className="px-1 type-footnote text-tertiary-foreground" aria-hidden="true">
                    …
                  </span>
                );
              }
              return null;
            })}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={currentPage === totalPages}
          >
            <span className="hidden sm:inline">{t("next")}</span>
            <span className="sr-only sm:hidden">{t("next")}</span>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}

      {filteredCertifications.length > 0 && (
        <p className="mt-6 text-center type-footnote text-muted-foreground tabular-nums">
          {t("showingRange", {
            start: startIndex + 1,
            end: Math.min(endIndex, filteredCertifications.length),
            total: filteredCertifications.length,
          })}
        </p>
      )}

      {/* Visionneuse : fond assombri, image dans un cadre arrondi */}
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
              className="overflow-hidden rounded-[1.75rem] bg-card p-6 shadow-[var(--shadow-sheet)]"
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
    </>
  );
}
