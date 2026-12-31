import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ProjectsService } from '@/services/projects.service';
import { Project } from '@/types/Project/Project';
import { Badge, type BadgeProps } from '@/components/ui/badge_component';
import { Button } from '@/components/ui/button_component';
import { BackButton } from '@/components/ui/back_button';
import { ErrorRetryCard } from '@/components/ui/error_retry_card';
import { Reveal } from '@/components/ui/motion';
import {
  ArrowUpRight,
  Github,
  Figma,
  ArrowLeft,
  FolderSearch,
} from 'lucide-react';
import Image from 'next/image';
import { formatDate, pickLocalized } from '@/lib/utils';
import { ProjectSchema } from '@/components/seo/StructuredData';

/** Statuts : couleurs de statut du système uniquement. */
const statusVariants: Record<string, BadgeProps['variant']> = {
  DRAFT: 'secondary',
  PUBLISHED: 'success',
  ARCHIVED: 'warning',
  IN_PROGRESS: 'default',
  PLANNED: 'outline',
  COMPLETED: 'success',
};

/** Contenu HTML riche (détails techniques) : échelle typographique du système, colonne de lecture. */
const RICH_TEXT = [
  'type-body text-foreground',
  '[&>*:first-child]:mt-0',
  '[&_h1]:type-title2 [&_h1]:mt-12 [&_h2]:type-title2 [&_h2]:mt-12 [&_h3]:type-title3 [&_h3]:mt-10 [&_h4]:type-headline [&_h4]:mt-8',
  '[&_p]:mt-5 [&_p]:text-foreground/85',
  '[&_ul]:mt-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-2 [&_li]:pl-1 [&_li]:marker:text-tertiary-foreground',
  '[&_a]:text-primary [&_a]:underline-offset-4 [&_a:hover]:underline',
  '[&_strong]:font-semibold',
  '[&_blockquote]:mt-6 [&_blockquote]:border-l-2 [&_blockquote]:border-hairline [&_blockquote]:pl-5 [&_blockquote]:text-muted-foreground',
  '[&_code]:rounded-md [&_code]:bg-foreground/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]',
  '[&_pre]:mt-6 [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-muted [&_pre]:p-5 [&_pre]:type-footnote [&_pre_code]:bg-transparent [&_pre_code]:p-0',
  '[&_img]:mt-8 [&_img]:rounded-2xl [&_hr]:my-10 [&_hr]:border-hairline',
  '[&_table]:mt-6 [&_table]:w-full [&_table]:type-callout [&_th]:border-b [&_th]:border-hairline [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border-b [&_td]:border-hairline [&_td]:py-2',
].join(' ');

/** Libellés i18n qui finissent par « : » : on les affiche sans deux-points dans une liste. */
function stripColon(label: string): string {
  return label.replace(/\s*:\s*$/, '');
}

interface ProjectDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: 'ProjectDetail' });
  const tCommon = await getTranslations({ locale, namespace: 'Common' });

  let project: Project | null = null;
  let error: string | null = null;

  try {
    const response = await ProjectsService.getProjectBySlug(slug);
    project = response.data.items;
  } catch (err) {
    error = err instanceof Error ? err.message : 'Unknown error';
  }

  if (error) {
    return (
      <ErrorRetryCard
        title={t('errorLoading')}
        message={t('errorPrefix')}
        error={error}
        retryLabel={t('back')}
      />
    );
  }

  if (!project) {
    return (
      <div className="container flex flex-col items-center py-32 text-center">
        <span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
          <FolderSearch className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="type-headline text-foreground">{t('notFound')}</h1>
        <Button asChild variant="secondary" className="mt-6">
          <Link href="/projects">
            <ArrowLeft aria-hidden="true" />
            {t('allProjects')}
          </Link>
        </Button>
      </div>
    );
  }

  const galleryImages = project.gallery ? project.gallery.split(',').map(url => url.trim()) : [];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://charbelsnn.com';
  const title = pickLocalized(project.title, project.titleFr, locale);
  const techs = project.technologies ? project.technologies.split(',').map((tech) => tech.trim()) : [];
  const statusLabel = t(`status.${project.status}` as Parameters<typeof t>[0]);

  const dates =
    project.startDate || project.endDate
      ? `${project.startDate ? formatDate(project.startDate, undefined, locale) : ''}${project.endDate ? ` – ${formatDate(project.endDate, undefined, locale)}` : ''}`
      : null;
  const summary = pickLocalized(project.shortDesc, project.shortDescFr, locale);

  const links = [
    project.liveUrl && { href: project.liveUrl, label: t('viewProject'), icon: ArrowUpRight, primary: true },
    project.githubUrl && { href: project.githubUrl, label: 'GitHub', icon: Github, primary: false },
    project.figmaUrl && { href: project.figmaUrl, label: 'Figma', icon: Figma, primary: false },
  ].filter(Boolean) as { href: string; label: string; icon: typeof ArrowUpRight; primary: boolean }[];

  return (
    <article className="w-full pb-24 sm:pb-32">
      <ProjectSchema
        name={pickLocalized(project.title, project.titleFr, locale)}
        description={summary || pickLocalized(project.description, project.descriptionFr, locale)}
        url={`${baseUrl}/projects/${project.slug}`}
        author="Charbel SONON"
        programmingLanguage={techs}
        dateCreated={project.createdAt?.toString()}
        dateModified={project.updatedAt?.toString()}
      />

      <div className="container pt-8 sm:pt-10">
        <BackButton label={t('back')} />

        {/* La promesse devant, la fiche technique derrière */}
        <header className="grid gap-12 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end xl:grid-cols-[minmax(0,1fr)_22rem]">
          <Reveal immediate>
            <div className="flex flex-wrap items-center gap-2">
              {project.category && <span className="ref-tag">{project.category.name}</span>}
              {project.featured && <span className="ref-tag ref-tag-solid">{t('featured')}</span>}
            </div>
            <h1 className="type-display mt-5 max-w-[16ch] hyphens-auto text-foreground">{title}</h1>
            {summary && <p className="type-lead mt-6 max-w-2xl text-muted-foreground">{summary}</p>}
            {links.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {links.map((link) => (
                  <Button key={link.href} asChild size="lg" variant={link.primary ? 'default' : 'outline'}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer">
                      {!link.primary && <link.icon aria-hidden="true" />}
                      {link.label}
                      {link.primary && <link.icon aria-hidden="true" />}
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </Reveal>

          <Reveal immediate delay={0.08}>
            <dl className="divide-y divide-hairline border-y border-foreground/80">
              {dates && (
                <div className="py-4">
                  <dt className="type-data text-tertiary-foreground">{t('dates')}</dt>
                  <dd className="type-callout mt-1.5 text-foreground tabular-nums">{dates}</dd>
                </div>
              )}
              <div className="py-4">
                <dt className="type-data text-tertiary-foreground">{stripColon(t('statusLabel'))}</dt>
                <dd className="mt-1.5">
                  <Badge variant={statusVariants[project.status] ?? 'secondary'}>{statusLabel}</Badge>
                </dd>
              </div>
              {techs.length > 0 && (
                <div className="py-4">
                  <dt className="type-data text-tertiary-foreground">{t('technologiesUsed')}</dt>
                  <dd className="type-callout mt-1.5 text-foreground">{techs.join(' · ')}</dd>
                </div>
              )}
              <div className="py-4">
                <dt className="type-data text-tertiary-foreground">{stripColon(t('updatedOn'))}</dt>
                <dd className="type-callout mt-1.5 text-foreground tabular-nums">{formatDate(project.updatedAt, undefined, locale)}</dd>
              </div>
            </dl>
          </Reveal>
        </header>

        {/* Image principale */}
        {project.image && (
          <Reveal delay={0.06} className="mt-14 sm:mt-20">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[calc(var(--radius)+0.5rem)] bg-muted ring-1 ring-hairline">
              <Image
                src={project.image}
                alt={title}
                fill
                priority
                sizes="(min-width: 1280px) 1240px, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        )}

        {/* Colonne de lecture */}
        <div className="mx-auto mt-16 max-w-3xl space-y-16 sm:mt-24">
          {project.description && (
            <Reveal as="section">
              <h2 className="type-title2 text-foreground">{t('projectDescription')}</h2>
              <p className="type-body mt-5 whitespace-pre-wrap text-foreground/85">
                {pickLocalized(project.description, project.descriptionFr, locale)}
              </p>
            </Reveal>
          )}

          {project.content && (
            <Reveal as="section">
              <h2 className="type-title2 text-foreground">{t('technicalDetails')}</h2>
              <div
                className={`mt-6 ${RICH_TEXT}`}
                dangerouslySetInnerHTML={{ __html: pickLocalized(project.content, project.contentFr, locale) }}
              />
            </Reveal>
          )}
        </div>

        {/* Galerie d'images */}
        {galleryImages.length > 0 && (
          <Reveal as="section" className="mt-16 sm:mt-24">
            <h2 className="type-title2 mx-auto max-w-3xl text-foreground">
              {t('gallery', { count: galleryImages.length })}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {galleryImages.map((imageUrl, index) => (
                <div
                  key={index}
                  className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius)] bg-muted ring-1 ring-hairline"
                >
                  <Image
                    src={imageUrl}
                    alt={`${title} - Image ${index + 1}`}
                    fill
                    sizes="(min-width: 1280px) 610px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {/* Suite */}
        <section className="mx-auto mt-20 flex max-w-3xl flex-wrap items-center gap-3 border-t border-hairline pt-8">
          <h2 className="sr-only">{t('actions')}</h2>
          <Button asChild variant="outline">
            <Link href="/projects">
              <ArrowLeft aria-hidden="true" />
              {t('allProjects')}
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/contact">{t('talkAboutIt')}</Link>
          </Button>
        </section>
      </div>
    </article>
  );
}
