import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/motion";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { PageHeader } from "@/components/layout/page_header";
import { ParcoursGraph } from "@/components/graph/ParcoursGraph";
import { BranchRail, RailHead } from "@/components/graph/BranchRail";
import { TimelineEntry, durationLabel } from "@/components/graph/TimelineEntry";
import { buildBranches, spanParts } from "@/components/graph/parcours";
import { formatDateShort, pickLocalized } from "@/lib/utils";
import { EducationService } from "@/services/education.service";
import { Education } from "@/types/Education/Education";

interface EducationPageProps {
  params: Promise<{ locale: string }>;
}

export default async function EducationPage({ params }: EducationPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Education" });
  const tg = await getTranslations({ locale, namespace: "Graph" });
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
  const sorted = [...list].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  const branches = buildBranches({ educations: list, locale });

  const graphLabels = {
    title: tg("laneTitle", { lane: tg("lanes.edu") }),
    present: tg("present"),
    head: tg("head"),
    lanes: { work: tg("lanes.work"), edu: tg("lanes.edu"), cert: tg("lanes.cert") },
    hint: tg("hintSingle"),
  };

  return (
    <div className="lane-edu flex w-full flex-col">
      <PageHeader title={t("heroTitle")} lead={t("heroSubtitle")} />

      {branches.length > 0 && (
        <div className="container pb-16">
          <ParcoursGraph branches={branches} labels={graphLabels} locale={locale} lanes={["edu"]} reservedHeight={180} />
        </div>
      )}

      <section aria-labelledby="timeline-title" className="border-t border-hairline py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Reveal>
            <h2 id="timeline-title" className="type-title2 hyphens-auto text-foreground lg:sticky lg:top-24">
              {t("timelineTitle")}
            </h2>
          </Reveal>
          {sorted.length === 0 ? (
            <p className="type-body text-muted-foreground">{t("empty")}</p>
          ) : (
            <BranchRail>
              <RailHead label={tg("head")} />
              {sorted.map((edu, i) => {
                const open = !!edu.current || !edu.endDate;
                const start = new Date(edu.startDate).getTime();
                const end = open ? null : new Date(edu.endDate as Date).getTime();
                const tags: { label: string; solid?: boolean }[] = [];
                if (edu.grade) tags.push({ label: edu.grade });
                if (open) tags.push({ label: tg("ongoing"), solid: true });
                return (
                  <TimelineEntry
                    key={edu.id}
                    id={edu.id}
                    lane="edu"
                    open={open}
                    index={i}
                    dates={`${formatDateShort(edu.startDate, locale)} – ${open ? t("present") : formatDateShort(edu.endDate as Date, locale)}`}
                    duration={durationLabel(spanParts(start, end), (key, count) => tg(key, { count }))}
                    title={pickLocalized(edu.degree, edu.degreeFr, locale)}
                    org={edu.school}
                    place={edu.location}
                    tags={tags}
                    description={[edu.field, pickLocalized(edu.description, edu.descriptionFr, locale)].filter(Boolean).join("\n\n")}
                  />
                );
              })}
            </BranchRail>
          )}
        </div>
      </section>

      {/* La suite : ce qui s'apprend hors des diplômes */}
      <section aria-labelledby="next-title" className="surface-grouped border-t border-hairline py-20 sm:py-24">
        <div className="container grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Reveal>
            <h2 id="next-title" className="type-title2 hyphens-auto text-foreground">{t("nextTitle")}</h2>
          </Reveal>
          <Reveal as="div">
            <p className="type-lead max-w-[52ch] text-muted-foreground">{t("nextLead")}</p>
            <ul className="mt-8 divide-y divide-hairline border-y border-hairline">
              <li>
                <Link href="/certifications" className="lane-cert group flex items-center justify-between gap-4 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rotate-45 bg-[var(--lane)]" />
                    <span className="type-title3 text-foreground">{t("nextCerts")}</span>
                  </span>
                  <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link href="/experience" className="lane-work group flex items-center justify-between gap-4 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--lane)]" />
                    <span className="type-title3 text-foreground">{t("nextWork")}</span>
                  </span>
                  <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
