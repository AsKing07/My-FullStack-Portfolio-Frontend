'use client';

import { useLocale, useTranslations } from "next-intl";
import {
  Code,
  Monitor,
  TrendingUp,
  Github,
  Gitlab,
  ArrowUpRight,
  ListTree,
  type LucideIcon,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from "recharts";
import { Button } from "@/components/ui/button_component";
import { Reveal } from "@/components/ui/motion";
import { PageHeader } from "@/components/layout/page_header";
import { formatDate } from "@/lib/utils";
import { GitHubStats } from "@/types/Github/Github";
import { GitlabStats } from "@/types/Gitlab/Gitlab";
import { WakapiStats, WakapiDailySummary } from "@/types/Wakapi/Wakapi";

interface DevStatsContentClientProps {
  stats: GitHubStats | null;
  gitlabStats: GitlabStats | null;
  wakapiStats: WakapiStats | null;
  wakapiSummaries: WakapiDailySummary[];
}

/* Graphiques : une seule couleur d'accent, filets neutres, pas de dégradé ni d'arc-en-ciel. */
const SERIES_COLOR = "var(--chart-1)";
const GRID_STROKE = "color-mix(in srgb, var(--foreground) 8%, transparent)";
const AXIS_TICK = { fontSize: 12, fill: "var(--muted-foreground)" };
const TOOLTIP_PROPS = {
  cursor: { fill: "color-mix(in srgb, var(--foreground) 5%, transparent)" },
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--hairline)",
    borderRadius: 12,
    boxShadow: "var(--shadow-raised)",
    fontSize: 13,
    padding: "8px 12px",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 600, marginBottom: 2 },
  itemStyle: { color: "var(--muted-foreground)", padding: 0 },
};

/** Relevé chiffré : une bande de valeurs séparées par des filets, lisible comme un tableau de bord. */
function StatStrip({ items, locale }: { items: { label: string; value: number }[]; locale: string }) {
  return (
    <dl className="grid grid-cols-2 border-y border-foreground/80 lg:grid-cols-4">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`py-5 pr-4 ${i % 2 === 1 ? "border-l border-hairline pl-5" : ""} ${i >= 2 ? "border-t border-hairline lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-5" : ""}`}
        >
          <dt className="type-data text-tertiary-foreground">{item.label}</dt>
          <dd className="mt-2 font-[family-name:var(--font-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-[750] leading-none tracking-[-0.02em] text-foreground tabular-nums [font-stretch:100%]">
            {item.value.toLocaleString(locale === "fr" ? "fr-FR" : "en-US")}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SectionTitle({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <h2 className="type-title2 mb-6 flex items-center gap-3 text-foreground">
      <Icon className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
      {children}
    </h2>
  );
}

function ChartCard({
  icon: Icon,
  title,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`surface-card p-6 sm:p-8 ${className ?? ""}`}>
      <h3 className="type-title3 flex items-center gap-2.5 text-foreground">
        <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        {title}
      </h3>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function UnavailableNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius)] border border-dashed border-hairline px-6 py-10">
      <p className="type-callout text-muted-foreground">{children}</p>
    </div>
  );
}

export function DevStatsContentClient({ stats, gitlabStats, wakapiStats, wakapiSummaries }: DevStatsContentClientProps) {
  const t = useTranslations("DevStats");
  const locale = useLocale();
  const year = new Date().getFullYear();

  const languageData = (wakapiStats?.languages || [])
    .filter((l) => l.total_seconds > 0)
    .slice(0, 7)
    .map((l) => ({ name: l.name, hours: Math.round((l.total_seconds / 3600) * 10) / 10, percent: l.percent }));

  const editorData = (wakapiStats?.editors || [])
    .filter((e) => e.total_seconds > 0)
    .map((e) => ({ name: e.name, hours: Math.round((e.total_seconds / 3600) * 10) / 10, percent: e.percent }));

  const categoryData = (wakapiStats?.categories || [])
    .filter((c) => c.total_seconds > 0)
    .map((c) => ({ name: c.name, hours: Math.round((c.total_seconds / 3600) * 10) / 10, percent: c.percent }));

  const activityData = wakapiSummaries.map((d) => ({
    date: formatDate(d.date, { month: "short", day: "numeric" }, locale),
    hours: Math.round((d.total_seconds / 3600) * 10) / 10,
  }));

  const renderHorizontalBars = (
    data: { name: string; hours: number; percent: number }[],
    label: string,
    heightClass: string
  ) => (
    <div className={`w-full ${heightClass}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke={GRID_STROKE} horizontal={false} />
          <XAxis type="number" unit="h" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={104} tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <Tooltip
            {...TOOLTIP_PROPS}
            formatter={(value: number, _name, item) => [`${value}h (${item.payload.percent}%)`, label]}
          />
          <Bar dataKey="hours" fill={SERIES_COLOR} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <div className="w-full pb-24 sm:pb-32">
      <PageHeader
        title={t("pageTitle")}
        lead={t("pageSubtitle")}
        aside={
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="https://github.com/AsKing07" target="_blank" rel="noopener noreferrer">
                <Github aria-hidden="true" />
                {t("visitGithub")}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            {gitlabStats && (
              <Button asChild size="lg" variant="outline">
                <a href={gitlabStats.profile.web_url} target="_blank" rel="noopener noreferrer">
                  <Gitlab aria-hidden="true" />
                  {t("visitGitlab")}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            )}
          </div>
        }
      />

      <div className="container space-y-16 sm:space-y-20">
        {/* GitHub */}
        {stats ? (
          <Reveal as="section">
            <SectionTitle icon={Github}>{t("githubSectionTitle")}</SectionTitle>
            <StatStrip
              locale={locale}
              items={[
                { label: t("repositories"), value: stats.stats.totalRepos || 0 },
                { label: t("totalStars"), value: stats.stats.totalStars || 0 },
                { label: t("totalForks"), value: stats.stats.totalForks || 0 },
                { label: t("commitsThisYear", { year }), value: stats.stats.totalCommitsThisYear || 0 },
              ]}
            />
          </Reveal>
        ) : (
          <UnavailableNote>{t("errorPrefix")}</UnavailableNote>
        )}

        {/* GitLab */}
        {gitlabStats && (
          <Reveal as="section">
            <SectionTitle icon={Gitlab}>{t("gitlabSectionTitle")}</SectionTitle>
            <StatStrip
              locale={locale}
              items={[
                { label: t("repositories"), value: gitlabStats.stats.totalRepos || 0 },
                { label: t("totalStars"), value: gitlabStats.stats.totalStars || 0 },
                { label: t("totalForks"), value: gitlabStats.stats.totalForks || 0 },
                { label: t("commitsThisYear", { year }), value: gitlabStats.stats.totalCommitsThisYear || 0 },
              ]}
            />
          </Reveal>
        )}

        {/* Wakapi : temps de code */}
        {wakapiStats ? (
          <div className="space-y-5">
            {activityData.length > 0 && (
              <Reveal>
                <ChartCard icon={TrendingUp} title={t("codingActivity")}>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={activityData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                        <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                        <XAxis
                          dataKey="date"
                          tick={AXIS_TICK}
                          axisLine={false}
                          tickLine={false}
                          interval="preserveStartEnd"
                          minTickGap={24}
                        />
                        <YAxis unit="h" tick={AXIS_TICK} axisLine={false} tickLine={false} width={44} />
                        <Tooltip
                          {...TOOLTIP_PROPS}
                          cursor={{ stroke: GRID_STROKE, strokeWidth: 1 }}
                          formatter={(value: number) => [`${value}h`, t("codingActivity")]}
                        />
                        <Area
                          type="monotone"
                          dataKey="hours"
                          stroke={SERIES_COLOR}
                          strokeWidth={2}
                          fill={SERIES_COLOR}
                          fillOpacity={0.1}
                          activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)", fill: SERIES_COLOR }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>
              </Reveal>
            )}

            {languageData.length > 0 && (
              <Reveal>
                <ChartCard icon={Code} title={t("languagePercentage")}>
                  {renderHorizontalBars(languageData, t("languagePercentage"), "h-80")}
                </ChartCard>
              </Reveal>
            )}

            {(editorData.length > 0 || categoryData.length > 0) && (
              <div className="grid gap-5 lg:grid-cols-2">
                {editorData.length > 0 && (
                  <Reveal className="h-full">
                    <ChartCard icon={Monitor} title={t("editors")} className="h-full">
                      {renderHorizontalBars(editorData, t("editors"), "h-60")}
                    </ChartCard>
                  </Reveal>
                )}
                {categoryData.length > 0 && (
                  <Reveal delay={0.06} className="h-full">
                    <ChartCard icon={ListTree} title={t("categories")} className="h-full">
                      {renderHorizontalBars(categoryData, t("categories"), "h-60")}
                    </ChartCard>
                  </Reveal>
                )}
              </div>
            )}
          </div>
        ) : (
          <UnavailableNote>{t("wakapiUnavailable")}</UnavailableNote>
        )}
      </div>
    </div>
  );
}
