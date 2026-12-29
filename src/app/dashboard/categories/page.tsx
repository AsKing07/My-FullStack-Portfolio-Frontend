'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCategory } from '@/hooks/useCategory';
import { Button } from '@/components/ui/button_component';
import { Plus, Pencil, Trash2, Folder, ArrowUp, ArrowDown, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { cn, formatDate } from '@/lib/utils';
import { Category } from '@/types/Category/Category';

type SortField = 'name' | 'slug' | 'createdAt' | 'updatedAt';
type SortDirection = 'asc' | 'desc';

const chipClassName = (active: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 type-footnote font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.97]',
    active
      ? 'bg-primary/10 text-primary dark:bg-primary/15'
      : 'bg-foreground/[0.05] text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground'
  );


export default function CategoriesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { categories, loading, error, deleteCategory } = useCategory();
  
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedCategories = useMemo(() => {
    if (!categories.length) return [];

    return [...categories].sort((a, b) => {
      let aValue: string | Date;
      let bValue: string | Date;

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'slug':
          aValue = a.slug.toLowerCase();
          bValue = b.slug.toLowerCase();
          break;
        case 'createdAt':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'updatedAt':
          aValue = a.updatedAt ? new Date(a.updatedAt) : new Date(a.createdAt);
          bValue = b.updatedAt ? new Date(b.updatedAt) : new Date(b.createdAt);
          break;
        default:
          return 0;
      }

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [categories, sortField, sortDirection]);

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cette catégorie ?')) {
      try {
        await deleteCategory(id);
        toast.success('Catégorie supprimée avec succès');
      } catch (err) {
        toast.error(`Erreur lors de la suppression : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
      }
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return null;
    }
    return sortDirection === 'asc' ?
      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" /> :
      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />;
  };

  const sortOptions: { field: SortField; label: string }[] = [
    { field: 'name', label: 'Nom' },
    { field: 'slug', label: 'Slug' },
    { field: 'createdAt', label: 'Date création' },
    { field: 'updatedAt', label: 'Dernière modification' },
  ];

  const renderCategoryIcon = (category: Category) => (
    <span
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
        !category.color && 'bg-foreground/[0.05] text-muted-foreground'
      )}
      style={category.color ? { backgroundColor: `color-mix(in srgb, ${category.color} 14%, transparent)`, color: category.color } : undefined}
    >
      {category.icon ? (
        <i className={`${category.icon} text-sm`} aria-hidden="true" />
      ) : (
        <Folder className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </span>
  );

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Catégories</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Regroupez vos projets et vos compétences par thème.
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/categories/new')} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouvelle catégorie
        </Button>
      </div>

      {!loading && !error && categories.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Trier par">
          <span className="type-footnote mr-1 text-muted-foreground">Trier par</span>
          {sortOptions.map(({ field, label }) => (
            <button
              key={field}
              type="button"
              aria-pressed={sortField === field}
              onClick={() => handleSort(field)}
              className={chipClassName(sortField === field)}
            >
              {label}
              {getSortIcon(field)}
              {sortField === field && <span className="sr-only">{sortDirection === 'asc' ? '(croissant)' : '(décroissant)'}</span>}
            </button>
          ))}
        </div>
      )}

      <section aria-labelledby="categories-heading">
        <div className="mb-2 flex items-baseline justify-between px-1">
          <h2 id="categories-heading" className="type-headline">Liste des catégories</h2>
          {!loading && !error && (
            <span className="type-footnote tabular-nums text-muted-foreground">{categories.length}</span>
          )}
        </div>

        {loading ? (
          <div className="surface-card divide-y divide-hairline overflow-hidden" role="status" aria-label="Chargement des catégories">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                <div className="skeleton h-9 w-9 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-48 max-w-full" />
                  <div className="skeleton h-3 w-32 max-w-full" />
                </div>
              </div>
            ))}
            <span className="sr-only">Chargement…</span>
          </div>
        ) : error ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center" role="alert">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Impossible de charger les catégories</p>
            <p className="type-callout mt-1 text-muted-foreground">{error}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
              <Folder className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Aucune catégorie</p>
            <p className="type-callout mt-1 text-muted-foreground">Aucune catégorie créée pour le moment.</p>
            <Button className="mt-5" onClick={() => router.push('/dashboard/categories/new')}>
              <Plus aria-hidden="true" />
              Nouvelle catégorie
            </Button>
          </div>
        ) : (
          /* Liste des catégories triées */
          <ul className="surface-card divide-y divide-hairline overflow-hidden">
            {sortedCategories.map((category) => (
              <li key={category.id} className="flex flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div className="mt-0.5">{renderCategoryIcon(category)}</div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <p className="type-headline">{category.name}</p>
                      <span className="type-footnote font-mono text-tertiary-foreground">{category.slug}</span>
                    </div>

                    {category.description && (
                      <p className="type-callout mt-0.5 line-clamp-2 text-muted-foreground">{category.description}</p>
                    )}

                    <p className="type-footnote mt-1 tabular-nums text-tertiary-foreground">
                      Créé le {formatDate(category.createdAt)}
                      {category.updatedAt && category.updatedAt !== category.createdAt && (
                        <> · Modifié le {formatDate(category.updatedAt)}</>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center pl-12 md:pl-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.push(`/dashboard/categories/${category.slug}`)}
                    aria-label={`Modifier ${category.name}`}
                    title="Modifier"
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(category.id)}
                    aria-label={`Supprimer ${category.name}`}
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
      </section>
    </div>
  );
}
