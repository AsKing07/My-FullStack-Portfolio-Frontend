import { getTranslations } from 'next-intl/server';
import { BookOpen, ChevronLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge_component';
import { Button } from '@/components/ui/button_component';
import { Link } from '@/i18n/navigation';
import { formatDate, pickLocalized } from '@/lib/utils';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { BlogPostSchema } from '@/components/seo/StructuredData';
import { BlogService } from '@/services/blog.service';

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

/**
 * Mise en forme du contenu HTML de l'article (colonne de lecture façon Newsroom).
 * Sélecteurs descendants Tailwind : pas de plugin typography.
 */
const articleBody = [
  // Texte courant
  'text-[1.0625rem] sm:text-[1.1875rem] leading-[1.6] tracking-[-0.012em] text-foreground',
  '[&>*+*]:mt-6 [&>:first-child]:mt-0',
  '[&_p]:text-pretty [&_strong]:font-semibold [&_em]:italic',
  // Titres
  '[&_h1]:mt-14 [&_h1]:text-[2rem] [&_h1]:font-bold [&_h1]:leading-[1.12] [&_h1]:tracking-[-0.026em]',
  '[&_h2]:mt-14 [&_h2]:text-[1.625rem] sm:[&_h2]:text-[1.875rem] [&_h2]:font-bold [&_h2]:leading-[1.15] [&_h2]:tracking-[-0.024em]',
  '[&_h3]:mt-10 [&_h3]:text-[1.3125rem] sm:[&_h3]:text-[1.5rem] [&_h3]:font-semibold [&_h3]:leading-[1.22] [&_h3]:tracking-[-0.018em]',
  '[&_h4]:mt-8 [&_h4]:text-[1.125rem] [&_h4]:font-semibold [&_h4]:leading-[1.3] [&_h4]:tracking-[-0.012em]',
  '[&_:is(h1,h2,h3,h4)]:scroll-mt-24 [&_:is(h1,h2,h3,h4)]:text-balance [&_:is(h1,h2,h3,h4)+*]:mt-4',
  // Liens : bleu, soulignement discret qui se renforce au survol
  '[&_a]:text-primary [&_a]:underline [&_a]:decoration-primary/30 [&_a]:underline-offset-[3px] [&_a]:transition-colors [&_a:hover]:decoration-primary',
  // Listes
  '[&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-6 [&_li]:pl-1 [&_li+li]:mt-2 [&_li::marker]:text-tertiary-foreground',
  // Citations : filet vertical fin
  '[&_blockquote]:border-l-2 [&_blockquote]:border-foreground/15 [&_blockquote]:pl-5 [&_blockquote]:text-muted-foreground',
  // Code
  '[&_code]:rounded-md [&_code]:bg-foreground/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]',
  '[&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-hairline [&_pre]:bg-foreground/[0.04] [&_pre]:p-5 [&_pre]:text-[0.875rem] [&_pre]:leading-[1.65] [&_pre]:tracking-normal',
  '[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[inherit]',
  // Médias
  '[&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl',
  '[&_figcaption]:mt-3 [&_figcaption]:text-center [&_figcaption]:type-footnote [&_figcaption]:text-tertiary-foreground',
  // Séparateurs et tableaux
  '[&_hr]:my-12 [&_hr]:border-hairline',
  '[&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:text-[0.9375rem] [&_table]:leading-[1.45]',
  '[&_th]:border-b [&_th]:border-hairline [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold',
  '[&_td]:border-b [&_td]:border-hairline [&_td]:py-2 [&_td]:pr-4 [&_td]:align-top',
].join(' ');

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: 'BlogDetail' });

  const post = await BlogService.getBlogPostBySlug(slug)
    .then((res) => res.data.items)
    .catch(() => null);

  if (!post) {
    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center px-5 py-16">
        <div className="flex max-w-md flex-col items-center text-center">
          <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="type-title2 text-foreground">{t('notFound')}</h1>
          <p className="type-callout mt-3 text-muted-foreground">{t('errorPrefix')}</p>
          <Button asChild className="mt-7">
            <Link href="/blog">{t('backToBlog')}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://charbelsnn.com';
  const title = pickLocalized(post.title, post.titleFr, locale);
  const excerpt = pickLocalized(post.excerpt, post.excerptFr, locale);
  const tags = post.tags || [];
  const content = pickLocalized(post.content, post.contentFr, locale);
  // Contenu saisi en texte brut (sans balises) : les lignes vides séparent les paragraphes
  const isPlainText = !/<[a-z][\s\S]*>/i.test(content);

  return (
    <article className="w-full pb-24 sm:pb-32">
      <BlogPostSchema
        title={title}
        description={excerpt || pickLocalized(post.metaDesc, post.metaDescFr, locale)}
        url={`${baseUrl}/blog/${post.slug}`}
        datePublished={post.publishedAt.toString()}
        dateModified={post.updatedAt?.toString()}
        author={post.user?.name || 'Charbel SONON'}
        image={post.image}
      />

      <div className="container">
        {/* En-tête de l'article */}
        <header className="mx-auto max-w-[42rem] pt-10 sm:pt-14">
          <Link href="/blog" className="link-chevron type-callout -ml-1">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {t('backToBlog')}
          </Link>

          <div className="pt-10 sm:pt-14">
            {tags.length > 0 && <p className="type-eyebrow mb-3">{tags[0]}</p>}
            <h1 className="type-title1 text-foreground">{title}</h1>
            {excerpt && <p className="type-lead mt-5 text-muted-foreground">{excerpt}</p>}
            <p className="type-footnote mt-6 text-tertiary-foreground tabular-nums">
              {post.user?.name && (
                <>
                  <span className="font-medium text-muted-foreground">{post.user.name}</span>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              <time dateTime={new Date(post.publishedAt).toISOString()}>
                {formatDate(post.publishedAt, undefined, locale)}
              </time>
              <span aria-hidden="true"> · </span>
              {t('minRead', { minutes: post.readingTime })}
            </p>
          </div>
        </header>

        {/* Image de couverture, un peu plus large que la colonne de texte */}
        {post.image && (
          <div className="mx-auto mt-10 max-w-[56rem] sm:mt-12">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] bg-muted ring-1 ring-hairline">
              <Image
                fill
                priority
                src={post.image}
                alt={title}
                sizes="(min-width: 960px) 896px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        )}

        {/* Corps de l'article */}
        {isPlainText ? (
          // Texte sans balises HTML : rédigé en Markdown (gras, listes, titres), rendu sans HTML brut.
          <div className={`mx-auto mt-10 max-w-[42rem] sm:mt-14 ${articleBody}`}>
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <div
            className={`mx-auto mt-10 max-w-[42rem] sm:mt-14 ${articleBody}`}
            dangerouslySetInnerHTML={{ __html: content }}
          />
        )}

        {/* Pied de l'article */}
        <footer className="mx-auto mt-16 max-w-[42rem] border-t border-hairline pt-8">
          {tags.length > 0 && (
            <ul className="mb-8 flex flex-wrap gap-1.5">
              {tags.map((tag: string) => (
                <li key={tag}>
                  <Badge variant="secondary">{tag}</Badge>
                </li>
              ))}
            </ul>
          )}
          <Link href="/blog" className="link-chevron type-callout -ml-1">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {t('backToBlog')}
          </Link>
        </footer>
      </div>
    </article>
  );
}
