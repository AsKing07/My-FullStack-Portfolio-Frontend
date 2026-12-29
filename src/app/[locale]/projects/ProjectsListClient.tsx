"use client";

import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { Badge, type BadgeProps } from "@/components/ui/badge_component";
import { Button } from "@/components/ui/button_component";
import { Reveal, springs } from "@/components/ui/motion";
import { ArrowUpRight, Github, Figma, Layers, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn, formatDateShort, pickLocalized } from "@/lib/utils";
import { useId, useState } from "react";
import Image from "next/image";
import { Project } from "@/types/Project/Project";
import { Category } from "@/types/Category/Category";

/** Statuts : couleurs de statut du système uniquement (publié = succès, archivé = avertissement). */
const statusVariants: Record<string, BadgeProps["variant"]> = {
  DRAFT: "secondary",
  PUBLISHED: "success",
  ARCHIVED: "warning",
};

const MAX_VISIBLE_TECHS = 4;

interface ProjectsListClientProps {
  projects: Project[];
  categories: Category[];
}

/** Pastilles de filtre : la pastille sombre glisse vers l'option choisie (ressort sans rebond). */
function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { key: string; value: string | null; label: string }[];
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
            key={option.key}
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
                layoutId={`project-filter-thumb-${thumbId}`}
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

export function ProjectsListClient({ projects, categories }: ProjectsListClientProps) {
  const t = useTranslations("Projects");
  const tHome = useTranslations("Home");
  const locale = useLocale();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 6; // Nombre de projets par page

  // Récupère toutes les catégories présentes dans les projets (sécurité si jamais la catégorie n'est pas dans la liste globale)
  const projectCategories = Array.from(
    new Set(
      (projects || [])
        .filter((p) => p.category)
        .map((p) => p.category?.name)
    )
  );

  // Filtrage des projets
  const filteredProjects = selectedCategory
    ? projects.filter((p) => p.category?.name === selectedCategory)
    : projects;

  // Calculs de pagination
  const totalProjects = filteredProjects.length;
  const totalPages = Math.ceil(totalProjects / projectsPerPage);
  const startIndex = (currentPage - 1) * projectsPerPage;
  const endIndex = startIndex + projectsPerPage;
  const currentProjects = filteredProjects
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))
    .slice(startIndex, endIndex);

  // Réinitialiser la page quand on change de catégorie
  const handleCategoryChange = (category: string | null) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const categoryOptions = [
    { key: "__all", value: null, label: t("all") },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...(categories.length > 0 ? categories : projectCategories).map((cat: any) => ({
      key: typeof cat === "string" ? cat : cat.id,
      value: typeof cat === "string" ? cat : cat.name,
      label: typeof cat === "string" ? cat : cat.name,
    })),
  ];

  const iconLinkClass =
    "relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground active:bg-foreground/[0.1]";

  return (
    <div className="w-full pb-24 sm:pb-32">
      <header className="container pb-12 pt-16 sm:pt-24">
        <Reveal className="max-w-2xl">
          <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 className="type-title1 text-foreground">{t("pageTitle")}</h1>
          <p className="type-lead mt-3 text-muted-foreground">{tHome("projects.subtitle")}</p>
        </Reveal>
      </header>

      <div className="container">
        {/* Filtres par catégorie */}
        <div className="mb-10">
          <FilterChips value={selectedCategory} onChange={handleCategoryChange} options={categoryOptions} />
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(Array.isArray(currentProjects) ? currentProjects : []).map((project, i) => {
            const title = pickLocalized(project.title, project.titleFr, locale);
            const techs = project.technologies
              ? project.technologies.split(",").map((tech) => tech.trim()).filter(Boolean)
              : [];
            return (
              <Reveal key={project.id} delay={i * 0.06} className="h-full">
                {/* Carte entièrement cliquable : le lien du titre couvre la carte, les liens externes restent au-dessus */}
                <article className="group surface-card surface-interactive relative flex h-full flex-col overflow-hidden">
                  {project.image && (
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      <Image
                        fill
                        sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                        src={project.image}
                        alt={title}
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.03]"
                        priority={!!project.featured}
                        placeholder="blur"
                        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkbHB0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="type-footnote text-muted-foreground tabular-nums">
                      {project.startDate && formatDateShort(project.startDate, locale)}
                      {project.endDate && <> – {formatDateShort(project.endDate, locale)}</>}
                      {project.category && (
                        <>
                          {(project.startDate || project.endDate) && <span aria-hidden="true"> · </span>}
                          <span className="font-medium text-muted-foreground">{project.category.name}</span>
                        </>
                      )}
                    </p>

                    <h2 className="type-title3 mt-2 line-clamp-2 text-foreground">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                      >
                        {title}
                      </Link>
                    </h2>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant={statusVariants[project.status] ?? "secondary"}>
                        {t(`status.${project.status}` as Parameters<typeof t>[0])}
                      </Badge>
                      {project.featured && <Badge variant="default">{t("featured")}</Badge>}
                    </div>

                    <p className="type-callout mt-3 line-clamp-3 text-muted-foreground">
                      {pickLocalized(project.shortDesc, project.shortDescFr, locale) ||
                        pickLocalized(project.description, project.descriptionFr, locale).slice(0, 120) + "..."}
                    </p>

                    {techs.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {techs.slice(0, MAX_VISIBLE_TECHS).map((tech) => (
                          <Badge key={tech} variant="secondary">
                            {tech}
                          </Badge>
                        ))}
                        {techs.length > MAX_VISIBLE_TECHS && (
                          <Badge variant="outline">
                            {tHome("projects.moreTech", { count: techs.length - MAX_VISIBLE_TECHS })}
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                      <span className="link-chevron type-callout" aria-hidden="true">
                        {t("moreDetails")}
                        <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                      <div className="-mr-2 flex items-center gap-0.5">
                        {project.liveUrl && (
                          <Link
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("viewLive")}
                            title={t("viewLive")}
                            className={iconLinkClass}
                          >
                            <ArrowUpRight className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </Link>
                        )}
                        {project.githubUrl && (
                          <Link
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("viewGithub")}
                            title={t("viewGithub")}
                            className={iconLinkClass}
                          >
                            <Github className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </Link>
                        )}
                        {project.figmaUrl && (
                          <Link
                            href={project.figmaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t("viewFigma")}
                            title={t("viewFigma")}
                            className={iconLinkClass}
                          >
                            <Figma className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2 sm:gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft aria-hidden="true" />
              <span className="hidden sm:inline">{t("previous")}</span>
              <span className="sr-only sm:hidden">{t("previous")}</span>
            </Button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                // Afficher seulement quelques pages autour de la page actuelle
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
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <span className="hidden sm:inline">{t("next")}</span>
              <span className="sr-only sm:hidden">{t("next")}</span>
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        )}

        {/* Informations de pagination */}
        <p className="mt-6 text-center type-footnote text-muted-foreground tabular-nums">
          {t("showingRange", { start: startIndex + 1, end: Math.min(endIndex, totalProjects), total: totalProjects })}
          {selectedCategory && t("inCategory", { category: selectedCategory })}
        </p>
      </div>
    </div>
  );
}
