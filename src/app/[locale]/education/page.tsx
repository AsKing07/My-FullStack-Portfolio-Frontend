import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge_component";
import { Card } from "@/components/ui/card_component";
import { Reveal } from "@/components/ui/motion";
import { GraduationCap, MapPin, Calendar, BookOpen } from "lucide-react";
import { cn, formatDateShort, pickLocalized } from "@/lib/utils";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { EducationService } from "@/services/education.service";
import { Education } from "@/types/Education/Education";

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

interface EducationPageProps {
  params: Promise<{ locale: string }>;
}

export default async function EducationPage({ params }: EducationPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Education" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  let educations: Education[] = [];
  let error: string | null = null;

  try {
    const res = await EducationService.getEducations({ limit: 1000 });
    educations = res.data.items;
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

  const list = Array.isArray(educations) ? educations : [];
  const stats = [
    {
      icon: GraduationCap,
      value: `${list.length}`,
      label: t("degreesObtained"),
    },
    {
      icon: BookOpen,
      value: `${list.filter(edu => edu.grade).length}`,
      label: t("gradedAchievements"),
    },
    {
      icon: Calendar,
      value: `${(() => {
        const years = list.reduce((total, edu) => {
          if (edu.startDate && edu.endDate) {
            return total + Math.abs(new Date(edu.endDate).getFullYear() - new Date(edu.startDate).getFullYear());
          }
          return total;
        }, 0);
        return years;
      })()}+`,
      label: t("yearsOfLearning"),
    },
  ];

  return (
    <div className="flex w-full flex-col">
      {/* En-tête de page */}
      <header className="container pb-12 pt-16 sm:pt-24">
        <Reveal>
          <h1 className="type-title1 text-foreground">{t("heroTitle")}</h1>
          <p className="type-lead mt-4 max-w-2xl text-muted-foreground">{t("heroSubtitle")}</p>
        </Reveal>
      </header>

      {/* Chronologie */}
      <section className="surface-grouped py-20 sm:py-24">
        <div className="container">
          <SectionHeading
            icon={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
            title={t("timelineTitle")}
            subtitle={t("timelineSubtitle")}
          />

          <ol className="flex flex-col">
            {list
              .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
              .map((edu, i) => {
                const isCurrent = edu.current || !edu.endDate;
                const dates = (
                  <>
                    {formatDateShort(edu.startDate, locale)} – {edu.current || !edu.endDate ? t("present") : formatDateShort(edu.endDate, locale)}
                  </>
                );
                return (
                  <Reveal
                    as="li"
                    key={edu.id}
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
                            {pickLocalized(edu.degree, edu.degreeFr, locale)}
                          </h3>
                          {edu.grade && (
                            <Badge variant="default" className="mt-0.5">
                              {edu.grade}
                            </Badge>
                          )}
                        </div>
                        <p className="type-callout mt-1 text-muted-foreground">
                          {edu.school}
                          {edu.field && <span className="text-tertiary-foreground"> · {edu.field}</span>}
                        </p>
                        {edu.location && (
                          <p className="type-footnote mt-1 inline-flex items-center gap-1 text-tertiary-foreground">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {edu.location}
                          </p>
                        )}

                        {edu.description && (
                          <div className="type-callout mt-4 text-muted-foreground">
                            {pickLocalized(edu.description, edu.descriptionFr, locale)}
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

      {/* Faits marquants */}
      <section className="py-20 sm:py-24">
        <div className="container">
          <SectionHeading
            icon={<BookOpen className="h-4 w-4" aria-hidden="true" />}
            title={t("highlightsTitle")}
            subtitle={t("highlightsSubtitle")}
          />

          <div className="grid gap-5 md:grid-cols-3">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 0.06} className="h-full">
                <Card className="flex h-full flex-col p-7">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <stat.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="mt-6 flex flex-col-reverse gap-1">
                    <p className="type-callout text-muted-foreground">{stat.label}</p>
                    <p className="type-title1 text-foreground tabular-nums">{stat.value}</p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
