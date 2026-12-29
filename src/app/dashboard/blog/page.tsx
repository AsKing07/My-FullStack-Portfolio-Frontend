'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBlog } from '@/hooks/useBlogPost';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { Input } from '@/components/ui/form/input_component';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Clock,
  Search,
  Star,
  Globe,
  FileText,
  Archive,
  type LucideIcon,
} from 'lucide-react';
import { springs } from '@/components/ui/motion';
import { useToast } from '@/hooks/useToast';
import { cn, formatDate } from '@/lib/utils';
import { PostStatus } from '@/types/BlogPost/BlogPost';

import { SegmentedControl } from '@/components/ui/segmented_control';
export default function BlogPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { posts, loading, error, deleteBlogPost, publishBlogPost } = useBlog();
  
  // États pour les filtres
  const [statusFilter, setStatusFilter] = useState<PostStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState<'ALL' | 'FEATURED' | 'NORMAL'>('ALL');

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cet article ? Cette action est irréversible.')) {
      try {
        await deleteBlogPost(id);
        toast.success('Article supprimé avec succès');
      } catch (err) {
        toast.error(`Erreur lors de la suppression : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
      }
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await publishBlogPost(id);
      toast.success('Article publié avec succès');
    } catch (err) {
      toast.error(`Erreur lors de la publication : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  const getStatusBadge = (status: PostStatus) => {
    switch (status) {
      case PostStatus.PUBLISHED:
        return <Badge variant="success"><Globe className="h-3 w-3" aria-hidden="true" />Publié</Badge>;
      case PostStatus.DRAFT:
        return <Badge variant="secondary"><FileText className="h-3 w-3" aria-hidden="true" />Brouillon</Badge>;
      case PostStatus.ARCHIVED:
        return <Badge variant="outline"><Archive className="h-3 w-3" aria-hidden="true" />Archivé</Badge>;
      default:
        return <Badge variant="secondary">Inconnu</Badge>;
    }
  };

  // Fonction de filtrage des articles
  const filteredPosts = posts.filter(post => {
    // Filtre par statut
    const matchesStatus = statusFilter === 'ALL' || post.status === statusFilter;
    
    // Filtre par featured
    const matchesFeatured = featuredFilter === 'ALL' || 
      (featuredFilter === 'FEATURED' && post.featured) ||
      (featuredFilter === 'NORMAL' && !post.featured);
    
    // Filtre par recherche (titre, excerpt, contenu)
    const matchesSearch = searchQuery === '' || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.excerpt && post.excerpt.toLowerCase().includes(searchQuery.toLowerCase())) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.metaTitle && post.metaTitle.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesStatus && matchesFeatured && matchesSearch;
  });

  const publishedCount = posts.filter(post => post.status === PostStatus.PUBLISHED).length;
  const draftCount = posts.filter(post => post.status === PostStatus.DRAFT).length;
  const featuredCount = posts.filter(post => post.featured).length;

  const hasFilters = !!searchQuery || statusFilter !== 'ALL' || featuredFilter !== 'ALL';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Gestion du Blog</h1>
          <p className="type-callout mt-2 text-muted-foreground tabular-nums">
            {posts.length} article{posts.length > 1 ? 's' : ''} au total
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/blog/new')} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouvel article
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <StatTile icon={Globe} label="Publiés" value={publishedCount} />
        <StatTile icon={FileText} label="Brouillons" value={draftCount} />
        <StatTile icon={Star} label="En vedette" value={featuredCount} />
        <StatTile icon={Clock} label="Total" value={posts.length} />
      </div>

      {/* Filtres */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            aria-label="Rechercher des articles"
            placeholder="Rechercher par titre, excerpt, contenu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-full pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <SegmentedControl showLabel
            label="Statut"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as PostStatus | 'ALL')}
            options={[
              { value: 'ALL', label: 'Tous' },
              { value: PostStatus.PUBLISHED, label: 'Publiés' },
              { value: PostStatus.DRAFT, label: 'Brouillons' },
              { value: PostStatus.ARCHIVED, label: 'Archivés' },
            ]}
          />
          <SegmentedControl showLabel
            label="Type"
            value={featuredFilter}
            onChange={(v) => setFeaturedFilter(v as 'ALL' | 'FEATURED' | 'NORMAL')}
            options={[
              { value: 'ALL', label: 'Tous' },
              { value: 'FEATURED', label: 'En vedette' },
              { value: 'NORMAL', label: 'Normaux' },
            ]}
          />
        </div>
      </div>

      {/* Liste des articles */}
      <section aria-labelledby="blog-list-title">
        <h2 id="blog-list-title" className="type-headline mb-2 px-1 tabular-nums">
          Articles ({filteredPosts.length})
        </h2>
        <div className="surface-card overflow-hidden">
          {loading ? (
            <div className="divide-y divide-hairline" role="status" aria-label="Chargement des articles">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2 px-5 py-4">
                  <div className="skeleton h-5 w-1/2" />
                  <div className="skeleton h-4 w-5/6" />
                  <div className="skeleton h-3 w-1/3" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="px-5 py-12 text-center" role="alert">
              <p className="type-callout text-destructive">{error}</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="type-headline">
                {hasFilters ? 'Aucun résultat' : 'Aucun article'}
              </p>
              <p className="type-callout mt-1 text-muted-foreground">
                {hasFilters
                  ? 'Aucun article ne correspond aux filtres.'
                  : 'Aucun article créé pour le moment.'}
              </p>
              {!searchQuery && statusFilter === 'ALL' && featuredFilter === 'ALL' && (
                <Button
                  variant="tinted"
                  size="sm"
                  className="mt-5"
                  onClick={() => router.push('/dashboard/blog/new')}
                >
                  <Plus aria-hidden="true" />
                  Créer le premier article
                </Button>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {filteredPosts
                .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
                .map((post) => (
                <li
                  key={post.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-foreground/[0.03] lg:flex-row lg:items-center lg:justify-between lg:gap-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className="type-headline min-w-0 truncate">
                        <button
                          type="button"
                          onClick={() => router.push(`/dashboard/blog/${post.slug}`)}
                          className="cursor-pointer text-left hover:text-primary focus-visible:outline-none focus-visible:underline"
                        >
                          {post.title}
                        </button>
                      </h3>
                      {post.featured && (
                        <Star className="h-3.5 w-3.5 shrink-0 fill-current text-warning" aria-label="En vedette" />
                      )}
                      {getStatusBadge(post.status)}
                    </div>

                    {post.excerpt && (
                      <p className="type-callout mb-2 line-clamp-2 text-muted-foreground">
                        {post.excerpt}
                      </p>
                    )}

                    <div className="type-footnote flex flex-wrap gap-x-4 gap-y-1 text-tertiary-foreground tabular-nums">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {post.publishedAt ? formatDate(post.publishedAt) : 'Non publié'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {post.readingTime} min de lecture
                      </span>
                      <span>Modifié le {formatDate(post.updatedAt)}</span>
                    </div>

                    {post.tags && post.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {post.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                        {post.tags.length > 3 && (
                          <Badge variant="outline" className="tabular-nums">
                            +{post.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {post.status === PostStatus.DRAFT && (
                      <Button
                        variant="tinted"
                        size="sm"
                        onClick={() => handlePublish(post.id)}
                        className="mr-1"
                      >
                        <Globe aria-hidden="true" />
                        Publier
                      </Button>
                    )}

                    {post.status === PostStatus.PUBLISHED && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                        aria-label={`Voir l'article ${post.title}`}
                        title="Voir l'article"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <Eye aria-hidden="true" />
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => router.push(`/dashboard/blog/${post.slug}`)}
                      aria-label={`Modifier ${post.title}`}
                      title="Modifier"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Edit aria-hidden="true" />
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(post.id)}
                      aria-label={`Supprimer ${post.title}`}
                      title="Supprimer"
                      className="text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function StatTile({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="surface-card flex flex-col gap-3 p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div>
        <p className="type-title2 tabular-nums">{value}</p>
        <p className="type-footnote mt-0.5 text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

