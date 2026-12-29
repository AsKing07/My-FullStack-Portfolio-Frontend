import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge_component";
import { Card } from "@/components/ui/card_component";
import { Reveal } from "@/components/ui/motion";
import { Briefcase, Check, MapPin, Terminal, LightbulbIcon } from "lucide-react";
import { ResumeDownloadButton } from "@/components/ui/resume_download_button";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { cn, formatDateShort, pickLocalized } from "@/lib/utils";
import { ExperienceService } from "@/services/experience.service";
import { SkillsService } from "@/services/skills.service";
import { CategoryService } from "@/services/category.service";
import { UserService } from "@/services/user.service";
import { Experience } from "@/types/Experience/Experience";
import { Skill } from "@/types/Skill/Skill";
import { Category } from "@/types/Category/Category";
import { User } from "@/types/User/User";

/** Niveau de compétence sur quatre crans, pour l'indicateur discret à côté du libellé. */
const levelSteps: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

/** En-tête de section : pastille d'icône, grand titre, chapeau. */
function SectionHeading({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <Reveal className="mb-10 max-w-2xl sm:mb-12">
      <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </span>
      <h2 className="type-title1 text-foreground">{title}</h2>
      <p className="type-lead mt-3 text-muted-foreground">{subtitle}</p>
    </Reveal>
  );
}

interface ExperiencePageProps {
  params: Promise<{ locale: string }>;
}

export default async function ExperiencePage({ params }: ExperiencePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Experience" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const softSkills = t.raw("softSkillsList") as string[];

  let experiences: Experience[] = [];
  let skills: Skill[] = [];
  let categories: Category[] = [];
  let user: User | null = null;
  let error: string | null = null;

  try {
    const [expRes, skillsRes, catRes, userRes] = await Promise.all([
      ExperienceService.getExperiences({ limit: 1000 }),
      SkillsService.getSkills({ limit: 100 }),
      CategoryService.getCategories(),
      UserService.getUserPublic(),
    ]);
    experiences = expRes.data.items;
    skills = skillsRes.data.items;
    categories = catRes.data.items;
    user = userRes.data.items;
  } catch (err) {
    error = err instanceof Error ? err.message : "Unknown error";
  }

  if (error) {
    return (
      <ErrorRetryCard
        title={tCommon("errorTitle")}
        message={t("errorPrefix")}
        error={error}
        retryLabel={tCommon("tryAgain")}
      />
    );
  }

  const skillsByCategory = categories.reduce<Record<string, Skill[]>>((acc, cat) => {
    acc[cat.name] = skills.filter((s) => s.category?.id === cat.id);
    return acc;
  }, {});

  return (
    <div className="flex w-full flex-col">
      {/* En-tête de page */}
      <header className="container pb-12 pt-16 sm:pt-24">
        <Reveal>
          <h1 className="type-title1 text-foreground">{t("heroTitle")}</h1>
          <p className="type-lead mt-4 max-w-2xl text-muted-foreground">{t("heroSubtitle")}</p>
        </Reveal>
        <Reveal delay={0.06} className="mt-8 inline-flex">
          <ResumeDownloadButton
            resumeUrl={user?.resumeUrl}
            resumeUrlFr={user?.resumeUrlFr}
            name={user?.name}
            label={t("downloadResume")}
            size="lg"
            variant="default"
          />
        </Reveal>
      </header>

      {/* Chronologie */}
      <section className="surface-grouped py-20 sm:py-24">
        <div className="container">
          <SectionHeading
            icon={<Briefcase className="h-4 w-4" aria-hidden="true" />}
            title={t("timelineTitle")}
            subtitle={t("timelineSubtitle")}
          />

          <ol className="flex flex-col">
            {(Array.isArray(experiences) ? experiences : [])
              .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
              .map((exp, i) => {
                const isCurrent = exp.current || !exp.endDate;
                const dates = (
                  <>
                    {formatDateShort(exp.startDate, locale)} – {exp.current || !exp.endDate ? t("present") : formatDateShort(exp.endDate, locale)}
                  </>
                );
                return (
                  <Reveal
                    as="li"
                    key={exp.id}
                    delay={Math.min(i, 4) * 0.06}
                    className="group grid md:grid-cols-[10rem_1fr] md:gap-8"
                  >
                    {/* Dates dans la marge (écrans larges) */}
                    <p className="type-footnote hidden pt-7 text-right text-tertiary-foreground tabular-nums md:block">
                      {dates}
                    </p>

                    <div className="relative pb-6 pl-8 group-last:pb-0 sm:pl-10">
                      {/* Filet vertical et repère */}
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-[3px] top-0 w-px bg-hairline group-first:top-8 group-last:bottom-auto group-last:h-8"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute left-0 top-[1.875rem] h-[7px] w-[7px] rounded-full ring-4 ring-muted",
                          isCurrent ? "bg-primary" : "bg-tertiary-foreground"
                        )}
                      />

                      <Card className="p-6 sm:p-7">
                        <p className="type-footnote text-tertiary-foreground tabular-nums md:hidden">{dates}</p>
                        <div className="mt-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 md:mt-0">
                          <h3 className="type-title3 text-foreground">
                            {pickLocalized(exp.title, exp.titleFr, locale)}
                          </h3>
                          <Badge variant="outline" className="mt-0.5">
                            {t(`employmentTypes.${exp.type}` as Parameters<typeof t>[0])}
                          </Badge>
                        </div>
                        <p className="type-callout mt-1 flex flex-wrap items-center gap-x-1.5 text-muted-foreground">
                          <span>{exp.company}</span>
                          {exp.location && (
                            <span className="inline-flex items-center gap-1 text-tertiary-foreground">
                              <span aria-hidden="true">·</span>
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                              {exp.location}
                            </span>
                          )}
                        </p>

                        <div className="type-callout mt-4 text-muted-foreground">
                          {pickLocalized(exp.description, exp.descriptionFr, locale)}
                        </div>

                        {exp.technologies && (
                          <div className="mt-5 flex flex-wrap gap-1.5">
                            {exp.technologies.split(",").map((tech) => (
                              <Badge key={tech.trim()} variant="secondary">
                                {tech.trim()}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </Card>
                    </div>
                  </Reveal>
                );
              })}
          </ol>
        </div>
      </section>

      {/* Compétences techniques */}
      <section className="py-20 sm:py-24">
        <div className="container">
          <SectionHeading
            icon={<Terminal className="h-4 w-4" aria-hidden="true" />}
            title={t("skillsTitle")}
            subtitle={t("skillsSubtitle")}
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, catIndex) =>
              skillsByCategory[cat.name] && skillsByCategory[cat.name].length > 0 ? (
                <Reveal key={cat.id} delay={Math.min(catIndex, 5) * 0.06} className="h-full">
                  <Card className="flex h-full flex-col p-6">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        {cat.icon ? (
                          <i className={cn(cat.icon, "text-base")} aria-hidden="true" />
                        ) : (
                          <Terminal className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="type-headline text-foreground">{cat.name}</h3>
                        <p className="type-footnote text-tertiary-foreground tabular-nums">
                          {t("skillsCount", { count: skillsByCategory[cat.name].length })}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-5 divide-y divide-hairline border-t border-hairline">
                      {skillsByCategory[cat.name].map((skill) => {
                        const steps = skill.level ? levelSteps[skill.level] ?? 0 : 0;
                        return (
                          <li key={skill.id} className="flex items-center justify-between gap-4 py-2.5">
                            <span className="type-callout flex min-w-0 items-center gap-2 text-foreground">
                              {skill.icon && (
                                <i className={cn(skill.icon, "w-4 text-center text-sm text-muted-foreground")} aria-hidden="true" />
                              )}
                              <span className="truncate">{skill.name}</span>
                            </span>
                            {skill.level && (
                              <span className="flex shrink-0 items-center gap-2">
                                <span className="type-footnote text-tertiary-foreground">
                                  {t(`levels.${skill.level}` as Parameters<typeof t>[0])}
                                </span>
                                <span className="flex gap-0.5" aria-hidden="true">
                                  {[1, 2, 3, 4].map((step) => (
                                    <span
                                      key={step}
                                      className={cn(
                                        "h-1 w-2.5 rounded-full",
                                        step <= steps ? "bg-primary" : "bg-foreground/10"
                                      )}
                                    />
                                  ))}
                                </span>
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                </Reveal>
              ) : null
            )}
          </div>
        </div>
      </section>

      {/* Savoir-être */}
      <section className="surface-grouped py-20 sm:py-24">
        <div className="container">
          <SectionHeading
            icon={<LightbulbIcon className="h-4 w-4" aria-hidden="true" />}
            title={t("softSkillsTitle")}
            subtitle={t("softSkillsSubtitle")}
          />

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {softSkills.map((skill, index) => (
              <Reveal as="li" key={skill} delay={Math.min(index, 5) * 0.06}>
                <Card className="flex h-full items-center gap-4 p-5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="type-headline text-foreground">{skill}</h3>
                </Card>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
