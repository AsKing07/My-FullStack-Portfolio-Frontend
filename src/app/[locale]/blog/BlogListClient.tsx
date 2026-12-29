'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { Input } from '@/components/ui/form/input_component';
import { Badge } from '@/components/ui/badge_component';
import { Button } from '@/components/ui/button_component';
import { Reveal, springs } from '@/components/ui/motion';
import { Search, ChevronRight, BookOpen } from 'lucide-react';
import { BlogPost } from '@/types/BlogPost/BlogPost';
import { cn, formatDate, pickLocalized } from '@/lib/utils';
import Image from 'next/image';

interface BlogListClientProps {
  posts: BlogPost[];
}

/** Pastille de filtre : l'indicateur bleu glisse d'une pastille à l'autre (layoutId partagé). */
function FilterChip({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'relative inline-flex h-8 cursor-pointer select-none items-center rounded-full px-3.5 type-footnote font-medium',
        'transition-[color,background-color,transform] duration-200 active:scale-[0.96] active:duration-100',
        selected
          ? 'text-primary-foreground'
          : 'bg-secondary text-secondary-foreground hover:bg-foreground/[0.08]'
      )}
    >
      {selected && (
        <motion.span
          layoutId="blog-tag-pill"
          className="absolute inset-0 rounded-full bg-primary"
          transition={springs.snappy}
          aria-hidden="true"
        />
      )}
      <span className="relative">{label}</span>
    </button>
  );
}

export function BlogListClient({ posts }: BlogListClientProps) {
  const t = useTranslations('BlogList');
  const locale = useLocale();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const allTags = [...new Set(posts.flatMap((post: BlogPost) => post.tags || []))];

  const filteredPosts = posts.filter((post: BlogPost) => {
    const title = pickLocalized(post.title, post.titleFr, locale);
    const excerpt = pickLocalized(post.excerpt, post.excerptFr, locale);
    const matchesSearch =
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || (post.tags && post.tags.includes(selectedTag));
    return matchesSearch && matchesTag;
  });

  const hasFilters = searchQuery !== '' || selectedTag !== null;

  return (
    <div className="container pb-24 sm:pb-32">
      {/* En-tête de page */}
      <header className="pt-16 pb-12 sm:pt-24">
        <Reveal>
          <h1 className="type-title1 text-foreground">{t('pageTitle')}</h1>
          <p className="type-lead mt-4 max-w-2xl text-muted-foreground">{t('pageSubtitle')}</p>
        </Reveal>
      </header>

      {/* Recherche et filtres */}
      <Reveal delay={0.06} className="mb-10 flex flex-col gap-4">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 rounded-full border-transparent bg-foreground/[0.05] pl-10 pr-4 shadow-none focus-visible:bg-card dark:bg-foreground/[0.08]"
          />
        </div>
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <FilterChip label={t('allTags')} selected={selectedTag === null} onSelect={() => setSelectedTag(null)} />
            {allTags.map((tag) => (
              <FilterChip key={tag} label={tag} selected={selectedTag === tag} onSelect={() => setSelectedTag(tag)} />
            ))}
          </div>
        )}
      </Reveal>

      {/* Articles */}
      {filteredPosts.length > 0 && (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post: BlogPost, index: number) => {
            const tags = post.tags || [];
            return (
              <Reveal as="li" key={post.id} delay={Math.min(index, 5) * 0.06} className="h-full">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group surface-card surface-interactive flex h-full flex-col overflow-hidden"
                >
                  {post.image && (
                    <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                      <Image
                        fill
                        src={post.image}
                        alt=""
                        sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="type-footnote text-tertiary-foreground tabular-nums">
                      <time dateTime={new Date(post.publishedAt).toISOString()}>
                        {formatDate(post.publishedAt, undefined, locale)}
                      </time>
                      <span aria-hidden="true"> · </span>
                      {t('minRead', { minutes: post.readingTime })}
                    </p>
                    <h2 className="type-title3 mt-2 line-clamp-2 text-foreground">
                      {pickLocalized(post.title, post.titleFr, locale)}
                    </h2>
                    <p className="type-callout mt-2 line-clamp-3 text-muted-foreground">
                      {pickLocalized(post.excerpt, post.excerptFr, locale)}
                    </p>
                    {tags.length > 0 && (
                      <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                        {tags.slice(0, 3).map((tag: string) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                        {tags.length > 3 && <Badge variant="outline">+{tags.length - 3}</Badge>}
                      </div>
                    )}
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      )}

      {/* État vide */}
      {filteredPosts.length === 0 && (
        <div className="flex flex-col items-center py-20 text-center" role="status">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="type-headline text-foreground">{t('noItemsFound')}</p>
          {hasFilters && (
            <Button
              variant="tinted"
              className="mt-6"
              onClick={() => {
                setSearchQuery('');
                setSelectedTag(null);
              }}
            >
              {t('allTags')}
              <ChevronRight aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
