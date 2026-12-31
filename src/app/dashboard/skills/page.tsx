'use client';

import { useState, useMemo, useId } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { LoadingSpinner } from '@/components/ui/loading_spinner';
import { springs } from '@/components/ui/motion';
import { useSkills } from '@/hooks/useSkills';
import { useCategory } from '@/hooks/useCategory';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';
import { Skill, SkillLevel } from '@/types/Skill/Skill';
import { ArrowDown, ArrowUp, ChevronDown, LayoutGrid, List, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';


import { SegmentedControl } from '@/components/ui/segmented_control';
const chipClassName = (active: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 type-footnote font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.97]',
    active
      ? 'bg-primary/10 text-primary dark:bg-primary/15'
      : 'bg-foreground/[0.05] text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground'
  );


type SortField = 'name' | 'level' | 'yearsExp' | 'category';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

export default function SkillsPage() {
  const router = useRouter();
  const { skills, loading, deleteSkill } = useSkills({limit: 100});
  const { categories } = useCategory();
  const { toast } = useToast();
  
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Tri et filtrage des compétences
  const sortedAndFilteredSkills = useMemo(() => {
    let filtered = [...skills];

    // Filtrage par catégorie
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(skill => 
        skill.category?.id=== selectedCategory
      );
    }

    // Filtrage par niveau
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(skill => 
        skill.level === selectedLevel
      );
    }

    // Tri
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'level': {
          const levelOrder = {
            [SkillLevel.BEGINNER]: 1,
            [SkillLevel.INTERMEDIATE]: 2,
            [SkillLevel.ADVANCED]: 3,
            [SkillLevel.EXPERT]: 4,
          };
          aValue = levelOrder[a.level];
          bValue = levelOrder[b.level];
          break;
        }
        case 'yearsExp':
          aValue = a.yearsExp || 0;
          bValue = b.yearsExp || 0;
          break;
        case 'category': {
          const aCategoryName = categories.find(cat => cat.id === a.category?.id)?.name || '';
          const bCategoryName = categories.find(cat => cat.id === b.category?.id)?.name || '';
          aValue = aCategoryName.toLowerCase();
          bValue = bCategoryName.toLowerCase();
          break;
        }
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

    return filtered;
  }, [skills, categories, selectedCategory, selectedLevel, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la compétence "${name}" ?`)) {
      return;
    }

    setDeletingId(id);
    try {
      await deleteSkill(id);
      toast.success('Compétence supprimée avec succès');
    } catch (error) {
      toast.error('Erreur lors de la suppression de la compétence');
    } finally {
      setDeletingId(null);
    }
  };


  const getSkillLevelBadge = (level: SkillLevel) => {
    const levelConfig = {
      [SkillLevel.BEGINNER]: { label: 'Débutant', variant: 'outline' as const },
      [SkillLevel.INTERMEDIATE]: { label: 'Intermédiaire', variant: 'secondary' as const },
      [SkillLevel.ADVANCED]: { label: 'Avancé', variant: 'default' as const },
      [SkillLevel.EXPERT]: { label: 'Expert', variant: 'solid' as const },
    };

    const config = levelConfig[level];
    return (
      <Badge variant={config.variant}>
        {config.label}
      </Badge>
    );
  };

  const getCategoryName = (categoryId?: string) => {
    if (!categoryId) return 'Sans catégorie';
    return categories.find(cat => cat.id === categoryId)?.name || 'Catégorie inconnue';
  };

  const sortOptions: { field: SortField; label: string }[] = [
    { field: 'name', label: 'Nom' },
    { field: 'level', label: 'Niveau' },
    { field: 'yearsExp', label: 'Expérience' },
    { field: 'category', label: 'Catégorie' },
  ];

  const renderSkillIcon = (skill: Skill) => (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
      {skill.icon ? (
        <i className={`${skill.icon} text-base`} aria-hidden="true" />
      ) : (
        <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </span>
  );

  const renderActions = (skill: Skill) => (
    <div className="flex shrink-0 items-center">
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Modifier ${skill.name}`}
        onClick={() => router.push(`/dashboard/skills/${skill.id}`)}
      >
        <Pencil aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Supprimer ${skill.name}`}
        onClick={() => handleDelete(skill.id, skill.name)}
        disabled={deletingId === skill.id}
        className="text-destructive hover:bg-destructive/10"
      >
        {deletingId === skill.id ? (
          <LoadingSpinner size="sm" />
        ) : (
          <Trash2 aria-hidden="true" />
        )}
      </Button>
    </div>
  );

  const isFiltered = selectedCategory !== 'all' || selectedLevel !== 'all';

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Compétences</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Gérez vos compétences techniques et leur niveau de maîtrise
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/skills/new')} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouvelle compétence
        </Button>
      </div>

      {/* Filtres et options de tri */}
      <div className="mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {/* Filtre par catégorie */}
            <div className="relative">
              <select
                aria-label="Filtrer par catégorie"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={cn(chipClassName(selectedCategory !== 'all'), 'appearance-none pr-8 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40')}
              >
                <option value="all">Toutes les catégories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-current opacity-60" aria-hidden="true" />
            </div>

            {/* Filtre par niveau */}
            <div className="max-w-full overflow-x-auto">
              <SegmentedControl
                label="Filtrer par niveau"
                value={selectedLevel}
                onChange={setSelectedLevel}
                options={[
                  { value: 'all', label: 'Tous' },
                  { value: SkillLevel.BEGINNER, label: 'Débutant' },
                  { value: SkillLevel.INTERMEDIATE, label: 'Intermédiaire' },
                  { value: SkillLevel.ADVANCED, label: 'Avancé' },
                  { value: SkillLevel.EXPERT, label: 'Expert' },
                ]}
              />
            </div>
          </div>

          {/* Bascule vue grille/liste */}
          <SegmentedControl<ViewMode>
            label="Affichage"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'grid', label: <LayoutGrid className="h-4 w-4" aria-hidden="true" />, ariaLabel: 'Grille' },
              { value: 'list', label: <List className="h-4 w-4" aria-hidden="true" />, ariaLabel: 'Liste' },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Options de tri */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Trier par">
            <span className="type-footnote mr-1 text-muted-foreground">Trier par</span>
            {sortOptions.map(({ field, label }) => {
              const active = sortField === field;
              return (
                <button
                  key={field}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSort(field)}
                  className={chipClassName(active)}
                >
                  {label}
                  {active && (
                    sortDirection === 'asc'
                      ? <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      : <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {active && <span className="sr-only">{sortDirection === 'asc' ? '(croissant)' : '(décroissant)'}</span>}
                </button>
              );
            })}
          </div>

          {/* Compteur de résultats */}
          {!loading && (
            <p className="type-footnote tabular-nums text-muted-foreground" aria-live="polite">
              {sortedAndFilteredSkills.length} compétence{sortedAndFilteredSkills.length > 1 ? 's' : ''}
              {isFiltered ? ' (filtrée)' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Liste des compétences */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Chargement des compétences">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="surface-card p-5">
              <div className="flex items-center gap-3">
                <div className="skeleton h-9 w-9 rounded-full" />
                <div className="skeleton h-4 w-32" />
              </div>
              <div className="mt-4 flex gap-2">
                <div className="skeleton h-5 w-20 rounded-full" />
                <div className="skeleton h-5 w-24 rounded-full" />
              </div>
              <div className="skeleton mt-4 h-3 w-full" />
            </div>
          ))}
          <span className="sr-only">Chargement…</span>
        </div>
      ) : sortedAndFilteredSkills.length === 0 ? (
        <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="type-headline">
            {skills.length === 0 ? 'Aucune compétence' : 'Aucun résultat'}
          </p>
          <p className="type-callout mt-1 text-muted-foreground">
            {skills.length === 0
              ? 'Commencez par créer votre première compétence'
              : 'Essayez de modifier vos filtres'
            }
          </p>
          {skills.length === 0 && (
            <Button className="mt-5" onClick={() => router.push('/dashboard/skills/new')}>
              <Plus aria-hidden="true" />
              Créer une compétence
            </Button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {sortedAndFilteredSkills.map((skill) => (
            <li key={skill.id} className="surface-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {renderSkillIcon(skill)}
                  <h3 className="type-headline truncate">{skill.name}</h3>
                </div>
                <div className="-mr-2 -mt-1">{renderActions(skill)}</div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {getSkillLevelBadge(skill.level)}
                <Badge variant="outline">
                  {getCategoryName(skill.category?.id)}
                </Badge>
              </div>

              {skill.description && (
                <p className="type-callout mt-3 line-clamp-2 text-muted-foreground">
                  {skill.description}
                </p>
              )}

              {skill.yearsExp && (
                <p className="type-footnote mt-auto pt-3 tabular-nums text-tertiary-foreground">
                  {skill.yearsExp} année{skill.yearsExp > 1 ? 's' : ''} d&apos;expérience
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="surface-card divide-y divide-hairline overflow-hidden">
          {sortedAndFilteredSkills.map((skill) => (
            <li key={skill.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                {renderSkillIcon(skill)}
                <div className="min-w-0">
                  <p className="type-headline truncate">{skill.name}</p>
                  <p className="type-footnote truncate text-muted-foreground">
                    {getCategoryName(skill.category?.id)}
                    {skill.yearsExp ? <span className="tabular-nums"> · {skill.yearsExp} an{skill.yearsExp > 1 ? 's' : ''}</span> : null}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {getSkillLevelBadge(skill.level)}
                {renderActions(skill)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
