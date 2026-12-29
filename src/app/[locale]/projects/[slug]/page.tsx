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
  Calendar,
  ArrowLeft,
  Clock,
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

  return (
    <article className="w-full pb-24 sm:pb-32">
      <ProjectSchema
        name={pickLocalized(project.title, project.titleFr, locale)}
        description={pickLocalized(project.shortDesc, project.shortDescFr, locale) || pickLocalized(project.description, project.descriptionFr, locale)}
        url={`${baseUrl}/projects/${project.slug}`}
        author="Charbel SONON"
        programmingLanguage={project.technologies ? project.technologies.split(',').map(t => t.trim()) : []}
        dateCreated={project.createdAt?.toString()}
        dateModified={project.updatedAt?.toString()}
      />

      <div className="container pt-8 sm:pt-10">
        <BackButton label={t('back')} />

        {/* En-tête : catégorie, titre, chapeau, métadonnées, actions */}
        <Reveal as="header" className="mx-auto max-w-3xl pt-10 sm:pt-14">
          {project.category && <p className="type-eyebrow mb-3">{project.category.name}</p>}
          <h1 className="type-title1 text-foreground">{title}</h1>
          {project.shortDesc && (
            <p className="type-lead mt-4 text-muted-foreground">
              {pickLocalized(project.shortDesc, project.shortDescFr, locale)}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 type-footnote text-muted-foreground tabular-nums">
            <Badge variant={statusVariants[project.status] ?? 'secondary'}>{statusLabel}</Badge>
            {project.featured && <Badge variant="default">{t('featured')}</Badge>}
            {(project.startDate || project.endDate) && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                {project.startDate && formatDate(project.startDate, undefined, locale)}
                {project.endDate && <> – {formatDate(project.endDate, undefined, locale)}</>}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
              {stripColon(t('updatedOn'))} {formatDate(project.updatedAt, undefined, locale)}
            </span>
          </div>

          {(project.liveUrl || project.githubUrl || project.figmaUrl) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveUrl && (
                <Button asChild>
                  <Link href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                    {t('viewProject')}
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
              {project.githubUrl && (
                <Button asChild variant="secondary">
                  <Link href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Github aria-hidden="true" />
                    GitHub
                  </Link>
                </Button>
              )}
              {project.figmaUrl && (
                <Button asChild variant="secondary">
                  <Link href={project.figmaUrl} target="_blank" rel="noopener noreferrer">
                    <Figma aria-hidden="true" />
                    Figma
                  </Link>
                </Button>
              )}
            </div>
          )}
        </Reveal>

        {/* Image principale : grand cadre arrondi */}
        {project.image && (
          <Reveal delay={0.06} className="mx-auto mt-12 max-w-5xl sm:mt-16">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[1.75rem] bg-muted shadow-[var(--shadow-raised)] ring-1 ring-hairline">
              <Image
                src={project.image}
                alt={title}
                fill
                priority
                sizes="(min-width: 1120px) 1024px, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        )}

        {/* Colonne de lecture */}
        <div className="mx-auto mt-16 max-w-3xl space-y-14 sm:mt-20">
          {project.description && (
            <Reveal as="section">
              <h2 className="type-title2 text-foreground">{t('projectDescription')}</h2>
              <p className="type-body mt-5 whitespace-pre-wrap text-foreground/85">
                {pickLocalized(project.description, project.descriptionFr, locale)}
              </p>
            </Reveal>
          )}

          {techs.length > 0 && (
            <Reveal as="section">
              <h2 className="type-headline text-foreground">{t('technologiesUsed')}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {techs.map((tech) => (
                  <Badge key={tech} variant="secondary" className="px-3 py-1 text-[0.8125rem]">
                    {tech}
                  </Badge>
                ))}
              </div>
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
          <Reveal as="section" className="mx-auto mt-16 max-w-5xl sm:mt-20">
            <h2 className="type-title2 mx-auto max-w-3xl text-foreground">
              {t('gallery', { count: galleryImages.length })}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {galleryImages.map((imageUrl, index) => (
                <div
                  key={index}
                  className="relative aspect-[16/10] overflow-hidden rounded-[1.375rem] bg-muted ring-1 ring-hairline"
                >
                  <Image
                    src={imageUrl}
                    alt={`${title} - Image ${index + 1}`}
                    fill
                    sizes="(min-width: 1120px) 500px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        )}

        <div className="mx-auto mt-16 max-w-3xl space-y-10 sm:mt-20">
          {/* Informations complémentaires : liste groupée */}
          <Reveal as="section">
            <h2 className="type-headline mb-3 text-foreground">{t('informations')}</h2>
            <dl className="surface-card divide-y divide-hairline type-callout">
              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <dt className="text-muted-foreground">{stripColon(t('statusLabel'))}</dt>
                <dd>
                  <Badge variant={statusVariants[project.status] ?? 'secondary'}>{statusLabel}</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <dt className="text-muted-foreground">{stripColon(t('createdOn'))}</dt>
                <dd className="text-foreground tabular-nums">{formatDate(project.createdAt, undefined, locale)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <dt className="text-muted-foreground">{stripColon(t('updatedOn'))}</dt>
                <dd className="text-foreground tabular-nums">{formatDate(project.updatedAt, undefined, locale)}</dd>
              </div>
            </dl>
          </Reveal>

          {/* Actions */}
          <section className="flex flex-wrap items-center gap-3 border-t border-hairline pt-8">
            <h2 className="sr-only">{t('actions')}</h2>
            <Button asChild variant="secondary">
              <Link href="/projects">
                <ArrowLeft aria-hidden="true" />
                {t('allProjects')}
              </Link>
            </Button>
            {project.liveUrl && (
              <Button asChild>
                <Link href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  {t('viewOnline')}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </Button>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
