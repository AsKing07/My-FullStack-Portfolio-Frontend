import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { ArrowRight, Book, Gamepad, Music, createLucideIcon } from 'lucide-react';
import { soccerBall } from '@lucide/lab';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button_component';
import { Reveal } from '@/components/ui/motion';
import { ErrorRetryCard } from '@/components/ui/error_retry_card';
import { ResumeDownloadButton } from '@/components/ui/resume_download_button';
import { PageHeader } from '@/components/layout/page_header';
import { ParcoursGraph } from '@/components/graph/ParcoursGraph';
import { buildBranches, ongoing } from '@/components/graph/parcours';
import { pickLocalized } from '@/lib/utils';
import { UserService } from '@/services/user.service';
import { ExperienceService } from '@/services/experience.service';
import { EducationService } from '@/services/education.service';
import { CertificationService } from '@/services/certification.service';
import { User } from '@/types/User/User';
import { Experience } from '@/types/Experience/Experience';
import { Education } from '@/types/Education/Education';
import { Certification } from '@/types/Certification/Certification';

const Football = createLucideIcon('Football', soccerBall);

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'About' });
  const tg = await getTranslations({ locale, namespace: 'Graph' });
  const tCommon = await getTranslations({ locale, namespace: 'Common' });

  let user: User | null = null;
  let experiences: Experience[] = [];
  let educations: Education[] = [];
  let certifications: Certification[] = [];
  let error: string | null = null;

  try {
    const [userRes, expRes, eduRes, certRes] = await Promise.all([
      UserService.getUserPublic(),
      ExperienceService.getExperiences({ limit: 100 }).catch(() => null),
      EducationService.getEducations({ limit: 100 }).catch(() => null),
      CertificationService.getCertifications({ limit: 200 }).catch(() => null),
    ]);
    user = userRes.data.items;
    experiences = expRes?.data.items ?? [];
    educations = eduRes?.data.items ?? [];
    certifications = certRes?.data.items ?? [];
  } catch (err) {
    error = err instanceof Error ? err.message : 'Unknown error';
  }

  if (error) {
    return (
      <ErrorRetryCard
        title={tCommon('errorTitle')}
        message={t('errorPrefix')}
        error={error}
        retryLabel={tCommon('tryAgain')}
      />
    );
  }

  const name = user?.name || 'Charbel SONON';
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);
  const bio = pickLocalized(user?.bio, user?.bioFr, locale) || t('bioFallback');
  // La première phrase sert d'accroche ; le reste se lit en texte courant.
  const trimmedBio = bio.trim();
  const firstSentence = trimmedBio.match(/^[\s\S]*?[.!?](?=\s|$)/)?.[0] ?? trimmedBio;
  const restOfBio = trimmedBio.slice(firstSentence.length).trim();
  const paragraphs = [firstSentence, ...restOfBio.split(/\n\s*\n/)].map((p) => p.trim()).filter(Boolean);
  // Les emoji du titre de profil se lisent mal dans une fiche.
  const plainTitle = user?.title
    ?.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/gu, '')
    .replace(/\u200d|\ufe0f/g, '').replace(/\s+/g, ' ').trim();
  const branches = buildBranches({ experiences, educations, certifications, locale });
  const current = ongoing(branches);

  const interests = [
    { icon: Football, name: t('interests.football') },
    { icon: Music, name: t('interests.music') },
    { icon: Gamepad, name: t('interests.videoGames') },
    { icon: Book, name: t('interests.reading') },
  ];

  const facts: { label: string; value: React.ReactNode }[] = [];
  if (plainTitle) facts.push({ label: t('facts.role'), value: plainTitle });
  if (user?.location) facts.push({ label: t('facts.location'), value: user.location.replace(/\s*\|\s*/g, ', ') });
  if (current.length > 0)
    facts.push({
      label: t('facts.now'),
      value: (
        <ul className="space-y-1">
          {current.map((b) => (
            <li key={b.id} className={b.lane === 'edu' ? 'lane-edu' : 'lane-work'}>
              <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-full bg-[var(--lane)] align-middle" />
              {b.title} · {b.org}
            </li>
          ))}
        </ul>
      ),
    });
  facts.push({
    label: t('facts.status'),
    value: (
      <span className="inline-flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
        {t('availableForProjects')}
      </span>
    ),
  });

  const portrait = (
    <div className="relative w-44 sm:w-56">
      <div className="aspect-[4/5] overflow-hidden rounded-[calc(var(--radius)+0.5rem)] bg-muted ring-1 ring-hairline">
        {user?.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt={name}
            width={448}
            height={560}
            priority
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="type-title1 flex h-full w-full items-center justify-center text-muted-foreground" aria-hidden="true">
            {initials}
          </div>
        )}
      </div>
      <span className="ref-tag ref-tag-solid absolute -bottom-3 left-4">{tg('head')}</span>
    </div>
  );

  return (
    <div className="flex w-full flex-col">
      <PageHeader title={t('pageTitle')} lead={t('lead')} aside={portrait}>
        <Button asChild size="lg">
          <Link href="/contact">
            {t('contact')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <ResumeDownloadButton
          resumeUrl={user?.resumeUrl}
          resumeUrlFr={user?.resumeUrlFr}
          name={user?.name}
          label={t('resume')}
          size="lg"
          variant="outline"
          align="start"
        />
      </PageHeader>

      {/* Le récit, puis la fiche */}
      <section aria-labelledby="story-title" className="border-t border-hairline py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Reveal>
            <h2 id="story-title" className="type-title2 hyphens-auto text-foreground">{t('myStory')}</h2>
          </Reveal>
          <div className="grid gap-14 xl:grid-cols-[minmax(0,1fr)_18rem]">
            <Reveal as="div" className="space-y-6">
              {paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={i === 0 ? 'type-title3 max-w-[34ch] whitespace-pre-line font-[600] text-foreground' : 'type-lead max-w-[62ch] whitespace-pre-line text-muted-foreground'}
                >
                  {p}
                </p>
              ))}
            </Reveal>
            <Reveal as="div" delay={0.06}>
              <dl className="divide-y divide-hairline border-y border-hairline">
                {facts.map((fact) => (
                  <div key={fact.label} className="py-4">
                    <dt className="type-data text-tertiary-foreground">{fact.label}</dt>
                    <dd className="type-callout mt-1.5 text-foreground">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Tout le graphe */}
      {branches.length > 0 && (
        <section aria-labelledby="graph-title" className="surface-grouped border-t border-hairline py-20 sm:py-24">
          <div className="container">
            <Reveal className="mb-10 max-w-2xl">
              <h2 id="graph-title" className="type-title2 text-foreground">{t('graphTitle')}</h2>
              <p className="type-lead mt-3 text-muted-foreground">{t('graphLead')}</p>
            </Reveal>
            <ParcoursGraph
              branches={branches}
              locale={locale}
              avatarUrl={user?.avatarUrl}
              labels={{
                title: tg('title', { name }),
                present: tg('present'),
                head: tg('head'),
                lanes: { work: tg('lanes.work'), edu: tg('lanes.edu'), cert: tg('lanes.cert') },
                hint: tg('hint'),
              }}
            />
          </div>
        </section>
      )}

      {/* Hors du terminal */}
      <section aria-labelledby="interests-title" className="border-t border-hairline py-20 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <Reveal>
            <h2 id="interests-title" className="type-title2 hyphens-auto text-foreground">{t('interestsTitle')}</h2>
          </Reveal>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
            {interests.map((interest, index) => (
              <Reveal as="li" key={interest.name} delay={index * 0.05} className="border-t border-foreground pt-4">
                <interest.icon className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                <p className="mt-6 font-[family-name:var(--font-display)] text-[clamp(1.25rem,2vw,1.625rem)] font-[700] leading-none tracking-[-0.02em] text-foreground [font-stretch:112%]">
                  {interest.name}
                </p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
