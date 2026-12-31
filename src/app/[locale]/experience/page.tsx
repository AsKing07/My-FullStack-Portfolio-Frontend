import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/motion";
import { ResumeDownloadButton } from "@/components/ui/resume_download_button";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { PageHeader } from "@/components/layout/page_header";
import { ParcoursGraph } from "@/components/graph/ParcoursGraph";
import { BranchRail, RailHead } from "@/components/graph/BranchRail";
import { TimelineEntry, durationLabel } from "@/components/graph/TimelineEntry";
import { buildBranches, spanParts } from "@/components/graph/parcours";
import { cn, formatDateShort, pickLocalized } from "@/lib/utils";
import { ExperienceService } from "@/services/experience.service";
import { SkillsService } from "@/services/skills.service";
import { CategoryService } from "@/services/category.service";
import { UserService } from "@/services/user.service";
import { Experience } from "@/types/Experience/Experience";
import { Skill } from "@/types/Skill/Skill";
import { Category } from "@/types/Category/Category";
import { User } from "@/types/User/User";

/** Niveau de compétence sur quatre crans. */
const levelSteps: Record<string, number> = {
  BEGINNER: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
  EXPERT: 4,
};

interface ExperiencePageProps {
  params: Promise<{ locale: string }>;
}

export default async function ExperiencePage({ params }: ExperiencePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Experience" });
  const tg = await getTranslations({ locale, namespace: "Graph" });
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
    experiences = expRes.data.items ?? [];
    skills = skillsRes.data.items ?? [];
    categories = catRes.data.items ?? [];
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

  const sorted = [...experiences].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  const branches = buildBranches({ experiences, locale });
  const skillsByCategory = categories
    .map((cat) => ({ cat, items: skills.filter((s) => s.category?.id === cat.id) }))
    .filter((group) => group.items.length > 0);

  const graphLabels = {
    title: tg("laneTitle", { lane: tg("lanes.work") }),
    present: tg("present"),
    head: tg("head"),
    lanes: { work: tg("lanes.work"), edu: tg("lanes.edu"), cert: tg("lanes.cert") },
    hint: tg("hintSingle"),
  };

  return (
    <div className="lane-work flex w-full flex-col">
      <PageHeader title={t("heroTitle")} lead={t("heroSubtitle")}>
        <ResumeDownloadButton
          resumeUrl={user?.resumeUrl}
          resumeUrlFr={user?.resumeUrlFr}
          name={user?.name}
          label={t("downloadResume")}
          size="lg"
          variant="default"
          align="start"
        />
      </PageHeader>

      {branches.length > 0 && (
        <div className="container pb-16">
          <ParcoursGraph branches={branches} labels={graphLabels} locale={locale} avatarUrl={user?.avatarUrl} lanes={["work"]} reservedHeight={180} />
        </div>
      )}

      {/* Rail : du présent vers les débuts */}
      <section aria-labelledby="timeline-title" className="border-t border-hairline py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Reveal>
            <h2 id="timeline-title" className="type-title2 hyphens-auto text-foreground lg:sticky lg:top-24">
              {t("timelineTitle")}
            </h2>
          </Reveal>
          <BranchRail>
            <RailHead label={tg("head")} detail={user?.location?.replace(/\s*\|\s*/g, ", ")} />
            {sorted.map((exp, i) => {
              const open = exp.current || !exp.endDate;
              const start = new Date(exp.startDate).getTime();
              const end = open ? null : new Date(exp.endDate as Date).getTime();
              return (
                <TimelineEntry
                  key={exp.id}
                  id={exp.id}
                  lane="work"
                  open={open}
                  index={i}
                  dates={`${formatDateShort(exp.startDate, locale)} – ${open ? t("present") : formatDateShort(exp.endDate as Date, locale)}`}
                  duration={durationLabel(spanParts(start, end), (key, count) => tg(key, { count }))}
                  title={pickLocalized(exp.title, exp.titleFr, locale)}
                  org={exp.company}
                  place={exp.location}
                  tags={[
                    { label: t(`employmentTypes.${exp.type}` as Parameters<typeof t>[0]) },
                    ...(open ? [{ label: tg("ongoing"), solid: true }] : []),
                  ]}
                  description={pickLocalized(exp.description, exp.descriptionFr, locale)}
                  stack={(exp.technologies ?? "").split(",").map((s) => s.trim()).filter(Boolean)}
                  stackLabel={tg("stack")}
                />
              );
            })}
          </BranchRail>
        </div>
      </section>

      {/* Compétences techniques */}
      {skillsByCategory.length > 0 && (
        <section aria-labelledby="skills-title" className="surface-grouped border-t border-hairline py-20 sm:py-24">
          <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
            <Reveal>
              <h2 id="skills-title" className="type-title2 hyphens-auto text-foreground">{t("skillsTitle")}</h2>
              <p className="type-callout mt-3 text-muted-foreground">{t("skillsSubtitle")}</p>
            </Reveal>
            <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {skillsByCategory.map(({ cat, items }, catIndex) => (
                <Reveal key={cat.id} delay={Math.min(catIndex, 5) * 0.05}>
                  <h3 className="type-data flex items-center justify-between border-b border-foreground pb-2 text-foreground">
                    <span className="flex items-center gap-2">
                      {cat.icon && <i className={cn(cat.icon, "text-sm")} aria-hidden="true" />}
                      {cat.name.trim()}
                    </span>
                    <span className="text-tertiary-foreground">{t("skillsCount", { count: items.length })}</span>
                  </h3>
                  <ul className="divide-y divide-hairline">
                    {items.map((skill) => {
                      const steps = skill.level ? levelSteps[skill.level] ?? 0 : 0;
                      return (
                        <li key={skill.id} className="flex items-center justify-between gap-4 py-3">
                          <span className="type-callout min-w-0 text-foreground">
                            <span className="truncate">{skill.name}</span>
                          </span>
                          {skill.level && (
                            <span className="flex shrink-0 items-center gap-2.5">
                              <span className="type-footnote text-tertiary-foreground">
                                {t(`levels.${skill.level}` as Parameters<typeof t>[0])}
                              </span>
                              <span className="flex items-center gap-1" aria-hidden="true">
                                {[1, 2, 3, 4].map((step) => (
                                  <span
                                    key={step}
                                    className={cn(
                                      "h-2 w-2 rounded-full",
                                      step <= steps ? "bg-[var(--lane)]" : "border border-foreground/25"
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
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Savoir-être */}
      <section aria-labelledby="soft-title" className="border-t border-hairline py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Reveal>
            <h2 id="soft-title" className="type-title2 hyphens-auto text-foreground">{t("softSkillsTitle")}</h2>
            <p className="type-callout mt-3 text-muted-foreground">{t("softSkillsSubtitle")}</p>
          </Reveal>
          <Reveal as="div">
            <ul className="flex flex-wrap gap-x-3 gap-y-4">
              {softSkills.map((skill) => (
                <li key={skill} className="font-[family-name:var(--font-display)] text-[clamp(1.375rem,2.4vw,2rem)] font-[700] leading-none tracking-[-0.02em] text-foreground [font-stretch:112%] after:ml-3 after:text-foreground/25 after:content-['/'] last:after:content-none">
                  {skill}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
