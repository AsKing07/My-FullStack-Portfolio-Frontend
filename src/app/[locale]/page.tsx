import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, ChevronRight, Github } from "lucide-react";
import { Button } from "@/components/ui/button_component";
import { Reveal } from "@/components/ui/motion";
import { ResumeDownloadButton } from "@/components/ui/resume_download_button";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { ParcoursGraph } from "@/components/graph/ParcoursGraph";
import { buildBranches, ongoing } from "@/components/graph/parcours";
import { ExperienceService } from "@/services/experience.service";
import { EducationService } from "@/services/education.service";
import { ProjectsService } from "@/services/projects.service";
import { UserService } from "@/services/user.service";
import { BlogService } from "@/services/blog.service";
import { CertificationService } from "@/services/certification.service";
import { cn, formatDate, formatDateShort, pickLocalized } from "@/lib/utils";
import { PersonSchema, WebsiteSchema } from "@/components/seo/StructuredData";
import { Experience } from "@/types/Experience/Experience";
import { Education } from "@/types/Education/Education";
import { Project } from "@/types/Project/Project";
import { User } from "@/types/User/User";
import { BlogPost } from "@/types/BlogPost/BlogPost";
import { Certification } from "@/types/Certification/Certification";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

function getTechArray(technologies: string | string[] | undefined): string[] {
  if (Array.isArray(technologies)) return technologies.map((t) => t.trim()).filter(Boolean);
  if (typeof technologies === "string" && technologies) return technologies.split(",").map((t) => t.trim()).filter(Boolean);
  return [];
}

/** Première phrase d'un texte (pour la bio de l'accueil). */
function firstSentence(text: string): string {
  const match = text.match(/^(.+?[.!?])(\s|$)/);
  return match ? match[1] : text;
}

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/** En-tête de section : grand titre à gauche, lien « tout voir » à droite. Pas de surtitre. */
function SectionHeader({ title, lead, href, linkLabel }: { title: string; lead?: string; href?: string; linkLabel?: string }) {
  return (
    <Reveal className="mb-10 flex flex-col gap-4 sm:mb-14 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 className="type-title1 text-foreground">{title}</h2>
        {lead && <p className="type-lead mt-4 text-muted-foreground">{lead}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="link-chevron type-callout shrink-0">
          {linkLabel}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </Reveal>
  );
}

/** Visuel d'un projet sans image : une feuille quadrillée avec ses initiales. */
function ProjectPlate({ title, className }: { title: string; className?: string }) {
  return (
    <div className={cn("surface-grid flex items-center justify-center bg-muted", className)} aria-hidden="true">
      <span className="font-[family-name:var(--font-display)] text-5xl font-[800] tracking-[-0.04em] text-foreground/25 [font-stretch:125%]">
        {initialsOf(title)}
      </span>
    </div>
  );
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  const tg = await getTranslations({ locale, namespace: "Graph" });

  let experiences: Experience[] = [];
  let educations: Education[] = [];
  let projects: Project[] = [];
  let user: User | null = null;
  let posts: BlogPost[] = [];
  let certifications: Certification[] = [];
  let error: string | null = null;

  try {
    const [expRes, eduRes, projRes, userRes, blogRes, certRes] = await Promise.all([
      ExperienceService.getExperiences({ limit: 100 }),
      EducationService.getEducations({ limit: 100 }),
      ProjectsService.getProjects({ limit: 100 }),
      UserService.getUserPublic(),
      BlogService.getBlogPosts(),
      CertificationService.getCertifications({ limit: 200 }).catch(() => null),
    ]);
    experiences = expRes.data.items ?? [];
    educations = eduRes.data.items ?? [];
    projects = projRes.data.items ?? [];
    user = userRes.data.items;
    posts = blogRes.data.items ?? [];
    certifications = certRes?.data.items ?? [];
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

  const name = user?.name || "Charbel SONON";
  const bio = pickLocalized(user?.bio, user?.bioFr, locale) || t("hero.bioFallback");
  const branches = buildBranches({ experiences, educations, certifications, locale });
  const current = ongoing(branches);
  const firstYear = branches.length > 0 ? new Date(branches[0].start).getFullYear() : null;

  const featured = (() => {
    const flagged = projects.filter((p) => p.featured);
    return (flagged.length >= 3 ? flagged : projects).slice(0, 4);
  })();
  const [leadProject, ...otherProjects] = featured;

  const recentCerts = [...certifications]
    .filter((c) => !c.parentId)
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime())
    .slice(0, 4);
  const certCount = certifications.filter((c) => !c.parentId).length;

  const graphLabels = {
    title: tg("title", { name }),
    present: tg("present"),
    head: tg("head"),
    lanes: { work: tg("lanes.work"), edu: tg("lanes.edu"), cert: tg("lanes.cert") },
    hint: tg("hint"),
  };

  return (
    <>
      <div className="flex w-full flex-col">
        {/* Premier écran : le nom, puis le graphe du parcours jusqu'à HEAD */}
        <section className="relative overflow-hidden border-b border-hairline">
          <div className="container pb-12 pt-12 sm:pt-20">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-16">
              <Reveal immediate>
                <h1 className="type-display text-foreground">
                  {name.split(" ").map((part, i) => (
                    <span key={i} className="block">
                      {part.charAt(0) + part.slice(1).toLowerCase()}
                    </span>
                  ))}
                </h1>
                <p className="type-title3 mt-5 text-foreground">
                  {t("hero.role")}
                  {user?.location ? (
                    <span className="text-muted-foreground"> · {user.location.replace(/\s*\|\s*/g, ", ")}</span>
                  ) : null}
                </p>
              </Reveal>

              <Reveal immediate delay={0.08} className="flex flex-col gap-6">
                <p className="type-callout max-w-[44ch] text-muted-foreground">{firstSentence(bio)}</p>
                <div className="flex flex-wrap items-start gap-3">
                  <Button asChild size="lg">
                    <Link href="/contact">
                      {t("hero.contact")}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <ResumeDownloadButton
                    resumeUrl={user?.resumeUrl}
                    resumeUrlFr={user?.resumeUrlFr}
                    name={user?.name}
                    label={t("hero.downloadResume")}
                    toastMessages={{ downloading: t("hero.downloadToast"), success: t("hero.downloadSuccess") }}
                    size="lg"
                    variant="outline"
                    align="start"
                  />
                </div>
              </Reveal>
            </div>

            <div className="mt-12 sm:mt-16">
              <ParcoursGraph
                branches={branches}
                labels={graphLabels}
                locale={locale}
                avatarUrl={user?.avatarUrl}
                initials={initialsOf(name)}
              />
            </div>
          </div>
        </section>

        {/* Les branches ouvertes aujourd'hui */}
        {current.length > 0 && (
          <section className="py-20 sm:py-28">
            <div className="container">
              <SectionHeader
                title={t("now.title")}
                lead={firstYear ? t("now.lead", { year: firstYear, count: branches.filter((b) => b.lane !== "cert").length }) : undefined}
                href="/about"
                linkLabel={t("now.story")}
              />
              <ul className="grid gap-px overflow-hidden rounded-[calc(var(--radius)+4px)] border border-hairline bg-hairline md:grid-cols-2">
                {current.map((branch, i) => (
                  <Reveal as="li" key={branch.id} delay={i * 0.06} className={cn(branch.lane === "work" ? "lane-work" : "lane-edu", "bg-card")}>
                    <Link href={branch.href} className="group flex h-full flex-col gap-5 p-7 transition-colors hover:bg-foreground/[0.02] sm:p-9">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="ref-tag ref-tag-solid">{branch.lane === "work" ? tg("lanes.work") : tg("lanes.edu")}</span>
                        <span className="ref-tag">{t("now.since", { date: formatDateShort(new Date(branch.start), locale) })}</span>
                      </div>
                      <div>
                        <h3 className="type-title2 text-foreground">{branch.title}</h3>
                        <p className="type-callout mt-2 text-muted-foreground">
                          {branch.org}
                          {branch.place ? <span className="text-tertiary-foreground"> · {branch.place}</span> : null}
                        </p>
                      </div>
                      <span className="link-chevron type-callout mt-auto">
                        {t("now.read")}
                        <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Travaux choisis : un projet en grand, les autres en fiches */}
        {leadProject && (
          <section className="surface-grouped border-y border-hairline py-20 sm:py-28">
            <div className="container">
              <SectionHeader title={t("projects.title")} lead={t("projects.subtitle")} href="/projects" linkLabel={t("projects.viewAll")} />

              <Reveal>
                <article className="surface-card grid overflow-hidden lg:grid-cols-[1.35fr_1fr]">
                  <Link href={`/projects/${leadProject.slug}`} className="group relative block aspect-[16/10] overflow-hidden bg-muted lg:aspect-auto lg:min-h-[26rem]" tabIndex={-1} aria-hidden="true">
                    {leadProject.image ? (
                      <Image
                        src={leadProject.image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 700px, 100vw"
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.02]"
                      />
                    ) : (
                      <ProjectPlate title={leadProject.title} className="absolute inset-0" />
                    )}
                  </Link>
                  <div className="flex flex-col p-7 sm:p-10">
                    <h3 className="type-title1 text-foreground">
                      <Link href={`/projects/${leadProject.slug}`} className="hover:underline">
                        {pickLocalized(leadProject.title, leadProject.titleFr, locale)}
                      </Link>
                    </h3>
                    <p className="type-body mt-4 line-clamp-5 text-muted-foreground">
                      {pickLocalized(leadProject.shortDesc || leadProject.description, leadProject.shortDescFr || leadProject.descriptionFr, locale)}
                    </p>
                    {getTechArray(leadProject.technologies).length > 0 && (
                      <div className="mt-6 border-t border-hairline pt-5">
                        <p className="type-data text-tertiary-foreground">{t("projects.stack")}</p>
                        <p className="type-callout mt-1.5 text-foreground">{getTechArray(leadProject.technologies).join(" · ")}</p>
                      </div>
                    )}
                    <div className="mt-auto flex flex-wrap gap-2 pt-8">
                      <Button asChild>
                        <Link href={`/projects/${leadProject.slug}`}>
                          {t("projects.exploreProject")}
                          <ArrowRight aria-hidden="true" />
                        </Link>
                      </Button>
                      {leadProject.liveUrl && (
                        <Button asChild variant="outline">
                          <a href={leadProject.liveUrl} target="_blank" rel="noopener noreferrer">
                            {t("projects.live")}
                            <ArrowUpRight aria-hidden="true" />
                          </a>
                        </Button>
                      )}
                      {leadProject.githubUrl && (
                        <Button asChild variant="ghost">
                          <a href={leadProject.githubUrl} target="_blank" rel="noopener noreferrer">
                            <Github aria-hidden="true" />
                            {t("projects.code")}
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>

              {otherProjects.length > 0 && (
                <ul className="mt-5 grid gap-5 md:grid-cols-3">
                  {otherProjects.map((proj, i) => {
                    const techs = getTechArray(proj.technologies);
                    return (
                      <Reveal as="li" key={proj.id} delay={i * 0.06} className="h-full">
                        <Link href={`/projects/${proj.slug}`} className="group surface-card surface-interactive flex h-full flex-col overflow-hidden">
                          <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                            {proj.image ? (
                              <Image src={proj.image} alt="" fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
                            ) : (
                              <ProjectPlate title={proj.title} className="absolute inset-0" />
                            )}
                          </div>
                          <div className="flex flex-1 flex-col p-6">
                            <h3 className="type-title3 text-foreground">{pickLocalized(proj.title, proj.titleFr, locale)}</h3>
                            <p className="type-callout mt-2 line-clamp-3 text-muted-foreground">
                              {pickLocalized(proj.shortDesc || proj.description, proj.shortDescFr || proj.descriptionFr, locale)}
                            </p>
                            {techs.length > 0 && (
                              <p className="type-footnote mt-auto pt-5 text-tertiary-foreground">{techs.slice(0, 4).join(" · ")}</p>
                            )}
                          </div>
                        </Link>
                      </Reveal>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* Écrits et certifications, côte à côte */}
        <section className="py-20 sm:py-28">
          <div className="container grid gap-16 lg:grid-cols-2 lg:gap-12">
            <div>
              <Reveal className="mb-8 flex items-end justify-between gap-4">
                <h2 className="type-title1 text-foreground">{t("blog.title")}</h2>
                <Link href="/blog" className="link-chevron type-callout shrink-0">
                  {t("blog.viewAll")}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Reveal>
              {posts.length > 0 ? (
                <ul className="divide-y divide-hairline border-y border-hairline">
                  {posts.slice(0, 3).map((post, i) => (
                    <Reveal as="li" key={post.id} delay={i * 0.06}>
                      <Link href={`/blog/${post.slug}`} className="group block py-6">
                        <p className="type-data text-tertiary-foreground">
                          {formatDate(post.publishedAt, undefined, locale)}
                          {post.readingTime ? ` · ${t("blog.minRead", { minutes: post.readingTime })}` : ""}
                        </p>
                        <h3 className="type-title3 mt-2 text-foreground group-hover:underline">{pickLocalized(post.title, post.titleFr, locale)}</h3>
                        {(post.excerpt || post.excerptFr) && (
                          <p className="type-callout mt-2 line-clamp-2 text-muted-foreground">{pickLocalized(post.excerpt, post.excerptFr, locale)}</p>
                        )}
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              ) : (
                <p className="type-callout text-muted-foreground">{t("blog.empty")}</p>
              )}
            </div>

            <div className="lane-cert">
              <Reveal className="mb-8 flex items-end justify-between gap-4">
                <h2 className="type-title1 text-foreground">{t("certs.title")}</h2>
                <Link href="/certifications" className="link-chevron type-callout shrink-0">
                  {t("certs.viewAll", { count: certCount })}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Reveal>
              {recentCerts.length > 0 ? (
                <ul className="divide-y divide-hairline border-y border-hairline">
                  {recentCerts.map((cert, i) => (
                    <Reveal as="li" key={cert.id} delay={i * 0.06}>
                      <Link href={`/certifications#${cert.id}`} className="group flex items-start gap-4 py-5">
                        <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rotate-45 rounded-[1px] bg-[var(--lane)]" />
                        <span className="min-w-0 flex-1">
                          <span className="type-headline block text-foreground group-hover:underline">{pickLocalized(cert.name, cert.nameFr, locale)}</span>
                          <span className="type-footnote mt-0.5 block text-muted-foreground">{cert.issuer}</span>
                        </span>
                        <span className="type-data shrink-0 pt-0.5 text-tertiary-foreground">{formatDateShort(cert.issueDate, locale)}</span>
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              ) : (
                <p className="type-callout text-muted-foreground">{t("certs.empty")}</p>
              )}
            </div>
          </div>
        </section>

        {/* Fermeture : la prochaine branche */}
        <section className="border-t border-hairline py-20 sm:py-28">
          <div className="container">
            <Reveal className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div>
                <h2 className="type-display max-w-[14ch] text-foreground">{t("close.title")}</h2>
                <p className="type-lead mt-6 max-w-2xl text-muted-foreground">{t("close.subtitle")}</p>
              </div>
              <div className="flex flex-col items-start gap-3">
                <Button asChild size="lg">
                  <Link href="/contact">
                    {t("close.contact")}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <p className="type-footnote text-tertiary-foreground">{t("close.responseTime")}</p>
              </div>
            </Reveal>
          </div>
        </section>
      </div>

      {/* Données structurées pour le SEO */}
      {user && (
        <>
          <PersonSchema
            name={name}
            jobTitle={t("hero.jobTitle")}
            bio={bio || t("hero.personSchemaBioFallback")}
            url={process.env.NEXT_PUBLIC_APP_URL || ""}
            image={user.avatarUrl}
            email={user.email}
            sameAs={[user.linkedin, user.github, user.twitter].filter((link): link is string => Boolean(link))}
          />
          <WebsiteSchema
            name="Portfolio - Charbel SONON"
            url={process.env.NEXT_PUBLIC_APP_URL || ""}
            description={t("hero.websiteSchemaDescription")}
            author={name}
          />
        </>
      )}
    </>
  );
}
