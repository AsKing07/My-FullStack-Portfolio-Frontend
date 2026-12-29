import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Briefcase,
  BookOpen,
  WorkflowIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button_component";
import { Card } from "@/components/ui/card_component";
import { Reveal } from "@/components/ui/motion";
import { Badge } from "@/components/ui/badge_component";
import { ResumeDownloadButton } from "@/components/ui/resume_download_button";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { ExperienceService } from "@/services/experience.service";
import { EducationService } from "@/services/education.service";
import { ProjectsService } from "@/services/projects.service";
import { UserService } from "@/services/user.service";
import { BlogService } from "@/services/blog.service";
import { formatDate, formatDateShort, pickLocalized } from "@/lib/utils";
import { PersonSchema, WebsiteSchema } from "@/components/seo/StructuredData";
import { Experience } from "@/types/Experience/Experience";
import { Education } from "@/types/Education/Education";
import { Project } from "@/types/Project/Project";
import { User } from "@/types/User/User";
import { BlogPost } from "@/types/BlogPost/BlogPost";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

// Fonction utilitaire pour normaliser les technologies en array
function getTechArray(technologies: string | string[] | undefined): string[] {
  if (Array.isArray(technologies)) {
    return technologies;
  }
  if (typeof technologies === "string" && technologies) {
    return technologies.split(",");
  }
  return [];
}

/** En-tête de section : petit libellé, grand titre, sous-titre, lien « Voir tout » aligné à droite. */
function SectionHeader({
  eyebrow,
  title,
  subtitle,
  href,
  linkLabel,
}: {
  eyebrow: React.ReactNode;
  title: string;
  subtitle: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <Reveal className="mb-10 flex flex-col gap-4 sm:mb-12 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          {eyebrow}
        </span>
        <h2 className="type-title1 text-foreground">{title}</h2>
        <p className="type-lead mt-3 text-muted-foreground">{subtitle}</p>
      </div>
      <Link href={href} className="link-chevron type-callout shrink-0">
        {linkLabel}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </Reveal>
  );
}

function CardSkeleton() {
  return (
    <div className="surface-card h-56 space-y-4 p-6" aria-hidden="true">
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-5 w-4/5" />
      <div className="space-y-2 pt-2">
        <div className="skeleton h-3" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-2/3" />
      </div>
    </div>
  );
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });

  let experiences: Experience[] = [];
  let educations: Education[] = [];
  let projects: Project[] = [];
  let user: User | null = null;
  let posts: BlogPost[] = [];
  let error: string | null = null;

  try {
    const [expRes, eduRes, projRes, userRes, blogRes] = await Promise.all([
      ExperienceService.getExperiences(),
      EducationService.getEducations(),
      ProjectsService.getProjects(),
      UserService.getUserPublic(),
      BlogService.getBlogPosts(),
    ]);
    experiences = expRes.data.items;
    educations = eduRes.data.items;
    projects = projRes.data.items;
    user = userRes.data.items;
    posts = blogRes.data.items;
  } catch (err) {
    error = err instanceof Error ? err.message : "Unknown error";
  }

  if (error) {
    return (
      <ErrorRetryCard
        title={t("error.title")}
        message={t("error.prefix")}
        error={error}
        retryLabel={t("error.tryAgain")}
      />
    );
  }

  const sectionItems = <T,>(items: T[] | undefined, count: number): (T | null)[] =>
    Array.isArray(items) && items.length > 0 ? items.slice(0, count) : Array.from({ length: count }, () => null);

  return (
    <>
      <div className="flex w-full flex-col">
        {/* Accueil : une idée par écran, beaucoup d'air, une seule action principale */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_srgb,var(--primary)_9%,transparent),transparent)]"
          />
          <div className="container flex flex-col items-center pb-20 pt-16 text-center sm:pb-28 sm:pt-24">
            <Reveal immediate>
              <div className="relative mx-auto mb-8 h-28 w-28 overflow-hidden rounded-full bg-muted shadow-[var(--shadow-raised)] ring-1 ring-hairline sm:h-32 sm:w-32">
                {user?.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt={t('hero.profileAlt')}
                    className="h-full w-full object-cover"
                    width={256}
                    height={256}
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center type-title2 text-muted-foreground">
                    {(user?.name || "Charbel SONON").split(" ").map((part) => part[0]).join("").slice(0, 2)}
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal immediate delay={0.05}>
              <p className="type-eyebrow mb-3">{t('hero.greeting')}</p>
              <h1 className="type-display text-foreground">{user?.name || "Charbel SONON"}</h1>
              <p className="type-title2 mt-3 font-semibold text-muted-foreground">{t('hero.role')}</p>
            </Reveal>

            <Reveal immediate delay={0.1} className="mt-6 max-w-2xl">
              <p className="type-lead text-muted-foreground">
                {pickLocalized(user?.bio, user?.bioFr, locale) || t('hero.bioFallback')}
              </p>
            </Reveal>

            <Reveal immediate delay={0.15} className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <Button asChild size="lg">
                <Link href="/about">
                  {t('hero.discoverStory')}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <ResumeDownloadButton
                resumeUrl={user?.resumeUrl}
                resumeUrlFr={user?.resumeUrlFr}
                name={user?.name}
                label={t('hero.downloadResume')}
                toastMessages={{ downloading: t('hero.downloadToast'), success: t('hero.downloadSuccess') }}
                size="lg"
                variant="secondary"
              />
            </Reveal>

            <Reveal immediate delay={0.2} className="mt-10">
              <p className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3.5 py-1.5 type-footnote font-medium text-success">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50 [animation-duration:2.4s]" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                {t('hero.availableForOpportunities')}
              </p>
            </Reveal>
          </div>
        </section>

        {/* Expérience */}
        <section className="surface-grouped py-20 sm:py-24">
          <div className="container">
            <SectionHeader
              eyebrow={<Briefcase className="h-4 w-4" aria-hidden="true" />}
              title={t('experience.title')}
              subtitle={t('experience.subtitle')}
              href="/experience"
              linkLabel={t('experience.viewAll')}
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {sectionItems(experiences, 3).map((exp, i) =>
                exp ? (
                  <Reveal key={exp.id} delay={i * 0.06} className="h-full">
                    <Card className="flex h-full flex-col p-6">
                      <p className="type-footnote text-tertiary-foreground tabular-nums">
                        {exp.startDate ? formatDateShort(exp.startDate, locale) : exp.startDate} – {exp.current || !exp.endDate ? t('experience.present') : formatDateShort(exp.endDate, locale)}
                      </p>
                      <h3 className="type-title3 mt-3 text-foreground">
                        {pickLocalized(exp.title, exp.titleFr, locale)}
                      </h3>
                      <p className="type-callout mt-1 text-muted-foreground">
                        {exp.company}
                        {exp.location ? <span className="text-tertiary-foreground"> · {exp.location}</span> : null}
                      </p>
                      <p className="type-callout mt-4 line-clamp-3 text-muted-foreground">
                        {pickLocalized(exp.description, exp.descriptionFr, locale)}
                      </p>
                    </Card>
                  </Reveal>
                ) : (
                  <CardSkeleton key={`exp-skeleton-${i}`} />
                )
              )}
            </div>
          </div>
        </section>

        {/* Formation */}
        <section className="py-20 sm:py-24">
          <div className="container">
            <SectionHeader
              eyebrow={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
              title={t('education.title')}
              subtitle={t('education.subtitle')}
              href="/education"
              linkLabel={t('education.viewAll')}
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {sectionItems(educations, 3).map((edu, i) =>
                edu ? (
                  <Reveal key={edu.id} delay={i * 0.06} className="h-full">
                    <Card className="flex h-full flex-col p-6">
                      <p className="type-footnote text-tertiary-foreground tabular-nums">
                        {edu.startDate ? formatDateShort(edu.startDate, locale) : edu.startDate} – {edu.endDate ? formatDateShort(edu.endDate, locale) : t('education.present')}
                      </p>
                      <h3 className="type-title3 mt-3 text-foreground">
                        {pickLocalized(edu.degree, edu.degreeFr, locale)}
                      </h3>
                      <p className="type-callout mt-1 text-muted-foreground">{edu.school}</p>
                      <p className="type-callout mt-4 line-clamp-3 text-muted-foreground">
                        {pickLocalized(edu.description, edu.descriptionFr, locale)}
                      </p>
                    </Card>
                  </Reveal>
                ) : (
                  <CardSkeleton key={`edu-skeleton-${i}`} />
                )
              )}
            </div>
          </div>
        </section>

        {/* Projets */}
        <section className="surface-grouped py-20 sm:py-24">
          <div className="container">
            <SectionHeader
              eyebrow={<WorkflowIcon className="h-4 w-4" aria-hidden="true" />}
              title={t('projects.title')}
              subtitle={t('projects.subtitle')}
              href="/projects"
              linkLabel={t('projects.viewAll')}
            />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {sectionItems(projects, 3).map((proj, i) => {
                if (!proj) return <CardSkeleton key={`proj-skeleton-${i}`} />;
                const techs = getTechArray(proj.technologies);
                return (
                  <Reveal key={proj.id} delay={i * 0.06} className="h-full">
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="group surface-card surface-interactive flex h-full flex-col overflow-hidden"
                    >
                      {proj.image ? (
                        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                          <Image
                            src={proj.image}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                            className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.03]"
                          />
                        </div>
                      ) : null}
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="type-title3 line-clamp-2 text-foreground">
                          {pickLocalized(proj.title, proj.titleFr, locale)}
                        </h3>
                        <p className="type-callout mt-2 line-clamp-3 text-muted-foreground">
                          {pickLocalized(proj.description, proj.descriptionFr, locale)}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {techs.slice(0, 3).map((tech, techIndex) => (
                            <Badge key={`${proj.id}-tech-${techIndex}`} variant="secondary">
                              {tech.trim()}
                            </Badge>
                          ))}
                          {techs.length > 3 && (
                            <Badge variant="outline">{t('projects.moreTech', { count: techs.length - 3 })}</Badge>
                          )}
                        </div>
                        <span className="link-chevron type-callout mt-auto pt-5">
                          {t('projects.exploreProject')}
                          <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Blog */}
        <section className="py-20 sm:py-24">
          <div className="container">
            <SectionHeader
              eyebrow={<BookOpen className="h-4 w-4" aria-hidden="true" />}
              title={t('blog.title')}
              subtitle={t('blog.subtitle')}
              href="/blog"
              linkLabel={t('blog.viewAll')}
            />
            <div className="grid gap-5 md:grid-cols-2">
              {sectionItems(posts, 2).map((post, i) =>
                post ? (
                  <Reveal key={post.id} delay={i * 0.06} className="h-full">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group surface-card surface-interactive flex h-full flex-col p-7"
                    >
                      <p className="type-footnote text-tertiary-foreground tabular-nums">
                        {t('blog.published', { date: formatDate(post.publishedAt, undefined, locale) })}
                      </p>
                      <h3 className="type-title2 mt-3 line-clamp-2 text-foreground">
                        {pickLocalized(post.title, post.titleFr, locale)}
                      </h3>
                      <p className="type-callout mt-3 line-clamp-3 text-muted-foreground">
                        {pickLocalized(post.excerpt, post.excerptFr, locale)}
                      </p>
                      <span className="link-chevron type-callout mt-auto pt-6">
                        {t('blog.readArticle')}
                        <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </Reveal>
                ) : (
                  <CardSkeleton key={`blog-skeleton-${i}`} />
                )
              )}
            </div>
          </div>
        </section>

        {/* Appel à l'action : une tuile sombre, une seule action */}
        <section className="pb-24 sm:pb-32">
          <div className="container">
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] bg-[#1d1d1f] px-6 py-16 text-center text-[#f5f5f7] sm:px-12 sm:py-20 dark:bg-[#161617] dark:ring-1 dark:ring-hairline">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgb(41_151_255/0.22),transparent)]"
                />
                <div className="relative mx-auto max-w-2xl">
                  <h2 className="type-title1">
                    {t('cta.titlePrefix')} {t('cta.titleHighlight')} ?
                  </h2>
                  <p className="type-lead mx-auto mt-5 text-[#a1a1a6]">{t('cta.subtitle')}</p>
                  <div className="mt-9 flex flex-col items-center gap-4">
                    <Button asChild size="lg" className="bg-[#f5f5f7] text-[#1d1d1f] hover:bg-white">
                      <Link href="/contact">
                        {t('cta.letsTalk')}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    </Button>
                    <p className="type-footnote text-[#86868b]">{t('cta.responseTime')}</p>
                  </div>

                  <dl className="mt-14 grid grid-cols-3 gap-4 border-t border-white/10 pt-10">
                    {[
                      { value: "60+", label: t('cta.statsProjects') },
                      { value: "15+", label: t('cta.statsClients') },
                      { value: "4+", label: t('cta.statsExperience') },
                    ].map((stat) => (
                      <div key={stat.label} className="flex flex-col-reverse gap-1">
                        <dt className="type-footnote text-[#86868b]">{stat.label}</dt>
                        <dd className="type-title1 tabular-nums">{stat.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </div>

      {/* Données structurées pour le SEO */}
      {user && (
        <>
          <PersonSchema
            name={user.name || "Charbel SONON"}
            jobTitle={t('hero.jobTitle')}
            bio={pickLocalized(user.bio, user.bioFr, locale) || t('hero.personSchemaBioFallback')}
            url={process.env.NEXT_PUBLIC_APP_URL || ""}
            image={user.avatarUrl}
            email={user.email}
            sameAs={[
              `${user.linkedin}`,
              `${user.twitter}`,
              `${user.github}`,
              `${user.twitter}`,
            ]}
          />
          <WebsiteSchema
            name="Portfolio - Charbel SONON"
            url={process.env.NEXT_PUBLIC_APP_URL || ""}
            description={t('hero.websiteSchemaDescription')}
            author={user.name || "Charbel SONON"}
          />
        </>
      )}
    </>
  );
}
