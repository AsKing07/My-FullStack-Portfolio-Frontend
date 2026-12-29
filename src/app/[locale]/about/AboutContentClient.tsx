'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Card } from '@/components/ui/card_component';
import { Reveal } from '@/components/ui/motion';
import { Calendar, MapPin, Music, Gamepad, Book } from 'lucide-react';
import { soccerBall } from '@lucide/lab';
import { createLucideIcon } from 'lucide-react';
import Image from 'next/image';
import { pickLocalized } from '@/lib/utils';
import { User } from '@/types/User/User';

const Football = createLucideIcon('Football', soccerBall);

interface AboutContentClientProps {
  user: User | null;
}

export function AboutContentClient({ user }: AboutContentClientProps) {
  const t = useTranslations('About');
  const locale = useLocale();

  const interests = [
    { icon: Football, name: t('interests.football') },
    { icon: Music, name: t('interests.music') },
    { icon: Gamepad, name: t('interests.videoGames') },
    { icon: Book, name: t('interests.reading') },
  ];

  const name = user?.name || "Charbel SONON";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <>
      {/* En-tête de page */}
      <header className="container pb-12 pt-16 sm:pt-24">
        <Reveal>
          <h1 className="type-title1 text-foreground">{t('pageTitle')}</h1>
        </Reveal>
      </header>

      {/* Profil et parcours */}
      <section className="container pb-20 sm:pb-24">
        <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
          <Reveal className="h-full">
            <Card className="flex h-full flex-col items-center p-8 text-center">
              <div className="relative h-28 w-28 overflow-hidden rounded-full bg-muted ring-1 ring-hairline">
                {user?.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt={user.name || "Avatar"}
                    width={240}
                    height={240}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="type-title2 flex h-full w-full items-center justify-center text-muted-foreground"
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                )}
              </div>
              <h2 className="type-title3 mt-6 text-foreground">{name}</h2>
              {user?.title && (
                <p className="type-callout mt-1 text-muted-foreground">{user.title}</p>
              )}
              {user?.subtitle && (
                <p className="type-footnote mt-1 text-tertiary-foreground">{user.subtitle}</p>
              )}

              <ul className="mt-6 flex w-full flex-col divide-y divide-hairline border-t border-hairline text-left">
                {user?.location && (
                  <li className="type-callout flex items-center gap-3 py-3 text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
                    {user.location}
                  </li>
                )}
                <li className="type-callout flex items-center gap-3 py-3 text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
                    {t('availableForProjects')}
                  </span>
                </li>
              </ul>
            </Card>
          </Reveal>

          <Reveal delay={0.06} className="h-full">
            <Card className="h-full p-8 sm:p-10">
              <p className="type-eyebrow">{t('myStory')}</p>
              <p className="type-lead mt-4 whitespace-pre-line text-foreground">
                {pickLocalized(user?.bio, user?.bioFr, locale) || t('bioFallback')}
              </p>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* Centres d'intérêt */}
      <section className="surface-grouped py-20 sm:py-24">
        <div className="container">
          <Reveal className="mb-10 sm:mb-12">
            <h2 className="type-title1 text-foreground">{t('interestsTitle')}</h2>
          </Reveal>
          <ul className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {interests.map((interest, index) => (
              <Reveal as="li" key={interest.name} delay={index * 0.06}>
                <Card className="flex flex-col items-start gap-5 p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <interest.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="type-headline text-foreground">{interest.name}</p>
                </Card>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
