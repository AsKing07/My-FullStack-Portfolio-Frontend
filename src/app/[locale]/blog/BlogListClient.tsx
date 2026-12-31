'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Input } from '@/components/ui/form/input_component';
import { Button } from '@/components/ui/button_component';
import { Reveal, springs } from '@/components/ui/motion';
import { PageHeader } from '@/components/layout/page_header';
import { BlogPost } from '@/types/BlogPost/BlogPost';
import { cn, formatDate, pickLocalized } from '@/lib/utils';

interface BlogListClientProps {
  posts: BlogPost[];
}

/** Pastille de filtre : l'encre glisse d'une pastille à l'autre (layoutId partagé). */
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
        'relative inline-flex h-9 cursor-pointer select-none items-center rounded-full px-4 type-footnote font-semibold',
        'transition-[color,border-color,transform] duration-200 active:scale-[0.97] active:duration-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        selected ? 'text-primary-foreground' : 'border border-hairline text-foreground hover:border-foreground/30'
      )}
    >
      {selected && (
        <motion.span
          layoutId="blog-tag-pill"
          className="absolute inset-0 rounded-full bg-primary-fill"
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

  const filteredPosts = posts
    .filter((post: BlogPost) => {
      const title = pickLocalized(post.title, post.titleFr, locale);
      const excerpt = pickLocalized(post.excerpt, post.excerptFr, locale);
      const q = searchQuery.toLowerCase();
      const matchesSearch = title.toLowerCase().includes(q) || excerpt.toLowerCase().includes(q);
      const matchesTag = !selectedTag || (post.tags && post.tags.includes(selectedTag));
      return matchesSearch && matchesTag;
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const hasFilters = searchQuery !== '' || selectedTag !== null;

  return (
    <div className="w-full pb-24 sm:pb-32">
      <PageHeader title={t('pageTitle')} lead={t('pageSubtitle')} />

      <div className="container">
        {/* Recherche et filtres */}
        <div className="mb-4 flex flex-col gap-4 border-b border-hairline pb-6 md:flex-row md:items-center md:justify-between">
          {allTags.length > 0 ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('filterLabel')}>
              <FilterChip label={t('allTags')} selected={selectedTag === null} onSelect={() => setSelectedTag(null)} />
              {allTags.map((tag) => (
                <FilterChip key={tag} label={tag} selected={selectedTag === tag} onSelect={() => setSelectedTag(tag)} />
              ))}
            </div>
          ) : (
            <span />
          )}
          <div className="relative w-full md:max-w-xs">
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
              className="h-11 rounded-full pl-10 pr-4"
            />
          </div>
        </div>

        {/* Articles : une ligne par texte, la date en marge */}
        {filteredPosts.length > 0 && (
          <ol className="divide-y divide-hairline">
            {filteredPosts.map((post: BlogPost, index: number) => {
              const tags = post.tags || [];
              const title = pickLocalized(post.title, post.titleFr, locale);
              return (
                <Reveal as="li" key={post.id} delay={Math.min(index, 4) * 0.05}>
                  <article className="group relative grid gap-4 py-10 md:grid-cols-[10rem_minmax(0,1fr)_14rem] md:gap-8 lg:grid-cols-[12rem_minmax(0,1fr)_16rem]">
                    <p className="type-data text-muted-foreground tabular-nums">
                      <time dateTime={new Date(post.publishedAt).toISOString()}>
                        {formatDate(post.publishedAt, undefined, locale)}
                      </time>
                      <span className="mt-1 block text-tertiary-foreground">{t('minRead', { minutes: post.readingTime })}</span>
                    </p>
                    <div className="min-w-0">
                      <h2 className="type-title2 text-foreground">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="decoration-[var(--head)] decoration-2 underline-offset-[0.18em] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-[var(--radius)] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring group-hover:underline"
                        >
                          {title}
                        </Link>
                      </h2>
                      <p className="type-lead mt-3 line-clamp-3 max-w-[60ch] text-muted-foreground">
                        {pickLocalized(post.excerpt, post.excerptFr, locale)}
                      </p>
                      {tags.length > 0 && (
                        <p className="mt-4 flex flex-wrap gap-2">
                          {tags.map((tag: string) => (
                            <span key={tag} className="ref-tag">
                              {tag}
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                    {post.image ? (
                      <div className="relative hidden aspect-[16/10] overflow-hidden rounded-[var(--radius)] bg-muted ring-1 ring-hairline md:block">
                        <Image
                          fill
                          src={post.image}
                          alt=""
                          sizes="(min-width: 1024px) 256px, 224px"
                          className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.04]"
                        />
                      </div>
                    ) : (
                      <span className="hidden md:block" />
                    )}
                  </article>
                </Reveal>
              );
            })}
          </ol>
        )}

        {/* État vide */}
        {filteredPosts.length === 0 && (
          <div className="py-20" role="status">
            <p className="type-title3 text-foreground">{hasFilters ? t('noItemsFound') : t('empty')}</p>
            {hasFilters && (
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag(null);
                }}
              >
                {t('clearFilters')}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
