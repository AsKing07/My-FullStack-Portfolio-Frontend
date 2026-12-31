"use client";

import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";
import { ArrowUpRight, Github, Figma } from "lucide-react";
import Image from "next/image";
import { useId, useState } from "react";
import { springs } from "@/components/ui/motion";
import { PageHeader } from "@/components/layout/page_header";
import { Link } from "@/i18n/navigation";
import { cn, pickLocalized } from "@/lib/utils";
import { Project } from "@/types/Project/Project";
import { Category } from "@/types/Category/Category";

interface ProjectsListClientProps {
  projects: Project[];
  categories: Category[];
}

/** Initiales d'un projet sans image. */
function initialsOf(title: string) {
  return title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** Filtres : la pastille d'encre glisse vers l'option choisie (ressort sans rebond). */
function FilterChips({
  options,
  value,
  onChange,
  label,
}: {
  options: { key: string; value: string | null; label: string; count: number }[];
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
            key={option.key}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "relative h-9 cursor-pointer rounded-full px-4 type-footnote font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              active
                ? "text-primary-foreground"
                : "border border-hairline text-foreground hover:border-foreground/30 active:bg-foreground/[0.06]"
            )}
          >
            {active && (
              <motion.span
                layoutId={`project-filter-thumb-${thumbId}`}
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

export function ProjectsListClient({ projects, categories }: ProjectsListClientProps) {
  const t = useTranslations("Projects");
  const locale = useLocale();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const list = Array.isArray(projects) ? projects : [];

  // Catégories réellement utilisées, dans l'ordre de la liste globale.
  const usedNames = new Set(list.map((p) => p.category?.name).filter(Boolean) as string[]);
  const categoryNames = (categories.length > 0 ? categories.map((c) => c.name) : Array.from(usedNames)).filter((n) =>
    usedNames.has(n)
  );

  const filtered = (selectedCategory ? list.filter((p) => p.category?.name === selectedCategory) : list)
    .slice()
    .sort((a, b) => {
      const pa = b.priority ?? 0;
      const pb = a.priority ?? 0;
      if (pa !== pb) return pa - pb;
      return new Date(b.startDate ?? 0).getTime() - new Date(a.startDate ?? 0).getTime();
    });

  const options = [
    { key: "__all", value: null, label: t("all"), count: list.length },
    ...categoryNames.map((name) => ({
      key: name,
      value: name,
      label: name,
      count: list.filter((p) => p.category?.name === name).length,
    })),
  ];

  const iconLinkClass =
    "relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="w-full pb-24 sm:pb-32">
      <PageHeader title={t("pageTitle")} lead={t("lead")} />

      <div className="container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
          <FilterChips label={t("filterLabel")} value={selectedCategory} onChange={setSelectedCategory} options={options} />
          <p className="type-footnote text-muted-foreground tabular-nums" aria-live="polite">
            {t("count", { count: filtered.length })}
          </p>
        </div>

        {filtered.length === 0 ? (
          <p className="type-body py-16 text-muted-foreground">{t("empty")}</p>
        ) : (
          <ol className="divide-y divide-hairline">
            {filtered.map((project, index) => {
              const title = pickLocalized(project.title, project.titleFr, locale);
              const summary =
                pickLocalized(project.shortDesc, project.shortDescFr, locale) ||
                pickLocalized(project.description, project.descriptionFr, locale);
              const techs = project.technologies
                ? project.technologies.split(",").map((tech) => tech.trim()).filter(Boolean)
                : [];
              const year = project.startDate ? new Date(project.startDate).getFullYear() : null;
              return (
                <li key={project.id}>
                  <article className="group relative grid gap-5 py-8 sm:grid-cols-[5rem_minmax(0,1fr)] md:grid-cols-[5rem_minmax(0,1fr)_14rem] md:items-start lg:grid-cols-[6rem_minmax(0,1fr)_18rem]">
                    <p className="type-data flex items-center gap-2.5 text-muted-foreground">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2.5 w-2.5 rounded-full border-2 border-foreground/40 transition-colors duration-200 group-hover:border-[var(--head)] group-hover:bg-[var(--head)]",
                          project.featured && "border-[var(--head)] bg-[var(--head)]"
                        )}
                      />
                      {String(index + 1).padStart(2, "0")}
                    </p>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {project.category && <span className="ref-tag">{project.category.name}</span>}
                        {project.featured && <span className="ref-tag ref-tag-solid">{t("featured")}</span>}
                        {year && <span className="type-data text-tertiary-foreground">{year}</span>}
                      </div>
                      <h2 className="type-title2 mt-3 text-foreground">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-[var(--radius)] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring decoration-[var(--head)] decoration-2 underline-offset-[0.18em] group-hover:underline"
                        >
                          {title}
                        </Link>
                      </h2>
                      {summary && <p className="type-body mt-3 line-clamp-3 max-w-[62ch] text-muted-foreground">{summary}</p>}
                      {techs.length > 0 && (
                        <p className="type-callout mt-4 text-foreground">
                          <span className="type-data mr-2 text-tertiary-foreground">{t("stack")}</span>
                          {techs.join(" · ")}
                        </p>
                      )}
                      <div className="-ml-2 mt-3 flex items-center gap-0.5">
                        {project.liveUrl && (
                          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t("viewLive")} : ${title}`} title={t("viewLive")} className={iconLinkClass}>
                            <ArrowUpRight className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t("viewGithub")} : ${title}`} title={t("viewGithub")} className={iconLinkClass}>
                            <Github className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </a>
                        )}
                        {project.figmaUrl && (
                          <a href={project.figmaUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t("viewFigma")} : ${title}`} title={t("viewFigma")} className={iconLinkClass}>
                            <Figma className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="relative hidden aspect-[16/10] overflow-hidden rounded-[var(--radius)] bg-muted ring-1 ring-hairline md:block">
                      {project.image ? (
                        <Image
                          fill
                          sizes="(min-width: 1024px) 288px, 224px"
                          src={project.image}
                          alt=""
                          className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="surface-grid flex h-full w-full items-center justify-center" aria-hidden="true">
                          <span className="font-[family-name:var(--font-display)] text-3xl font-[800] tracking-[-0.04em] text-foreground/25 [font-stretch:125%]">
                            {initialsOf(title)}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
