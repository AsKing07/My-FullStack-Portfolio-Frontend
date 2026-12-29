'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { LoadingSpinner } from '@/components/ui/loading_spinner';
import { useCategory } from '@/hooks/useCategory';
import { useToast } from '@/hooks/useToast';

import { FormSection, Field } from '@/components/ui/form_section';
const categorySchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  slug: z.string()
    .min(2, 'Le slug doit contenir au moins 2 caractères')
    .regex(/^[a-z0-9-]+$/, 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets'),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

type CategoryFormData = z.infer<typeof categorySchema>;



export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const { getCategoryBySlug, updateCategory } = useCategory();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [categoryId, setCategoryId] = useState<string>('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
  });

  const nameValue = watch('name');


useEffect(() => {
  if (!slug) return;
  
  const loadCategory = async () => {
    setIsLoading(true);
    try {
      const response = await getCategoryBySlug(slug);
      if (response) {
        setCategoryId(response.id);
        reset({
          name: response.name,
          slug: response.slug,
          description: response.description || '',
          color: response.color || '',
          icon: response.icon || '',
        });
      } else {
        toast.error('Catégorie non trouvée');
        router.push('/dashboard/categories');
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      toast.error('Erreur lors du chargement de la catégorie');
      router.push('/dashboard/categories');
    } finally {
      setIsLoading(false);
    }
  };

  loadCategory();
}, [slug]); 

  // Génération automatique du slug basé sur le nom
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[àáâäã]/g, 'a')
      .replace(/[èéêë]/g, 'e')
      .replace(/[ìíîï]/g, 'i')
      .replace(/[òóôöõ]/g, 'o')
      .replace(/[ùúûü]/g, 'u')
      .replace(/[ç]/g, 'c')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  // Mettre à jour le slug quand le nom change
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setValue('slug', generateSlug(name));
  };

  const onSubmit = async (data: CategoryFormData) => {
    if (!categoryId) return;
    
    setIsSubmitting(true);
    
    try {
      await updateCategory(categoryId, data);
      toast.success('Catégorie modifiée avec succès');
      router.push('/dashboard/categories');
    } catch (error) {
      toast.error('Erreur lors de la modification de la catégorie');
    } finally {
      setIsSubmitting(false);
    }
  };

  const commonColors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
    '#EC4899', '#6B7280', '#14B8A6', '#F97316', '#84CC16'
  ];

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl" role="status" aria-label="Chargement de la catégorie">
        <div className="mb-8 space-y-3">
          <div className="skeleton h-10 w-80 max-w-full" />
          <div className="skeleton h-5 w-96 max-w-full" />
        </div>
        <div className="space-y-5">
          {[0, 1].map((i) => (
            <div key={i} className="surface-card space-y-4 p-5 sm:p-6">
              <div className="skeleton h-5 w-32" />
              <div className="skeleton h-10 w-full" />
              <div className="skeleton h-10 w-full" />
            </div>
          ))}
        </div>
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }

  const colorValue = watch('color');

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Modifier la catégorie</h1>
        <p className="type-callout mt-2 text-muted-foreground">Modifier les informations de la catégorie</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormSection title="Identité" description="Nom affiché et adresse utilisée dans les liens.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Nom */}
            <Field id="name" label="Nom de la catégorie" required error={errors.name?.message}>
              <Input
                id="name"
                type="text"
                {...register('name')}
                onChange={(e) => {
                  register('name').onChange(e);
                  handleNameChange(e);
                }}
                placeholder="Ex: Développement Web"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
            </Field>

            {/* Slug */}
            <Field
              id="slug"
              label="Slug"
              required
              error={errors.slug?.message}
              hint="Généré automatiquement à partir du nom. Peut être modifié."
            >
              <Input
                id="slug"
                type="text"
                {...register('slug')}
                className="font-mono"
                placeholder="Ex: developpement-web"
                aria-invalid={!!errors.slug}
                aria-describedby={errors.slug ? 'slug-error' : 'slug-hint'}
              />
            </Field>
          </div>

          {/* Description */}
          <Field id="description" label="Description" error={errors.description?.message}>
            <Textarea
              id="description"
              {...register('description')}
              rows={3}
              placeholder="Description de la catégorie..."
              aria-invalid={!!errors.description}
            />
          </Field>
        </FormSection>

        <FormSection title="Apparence" description="Couleur et icône utilisées pour repérer la catégorie.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Couleur */}
            <Field id="color" label="Couleur">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    id="color"
                    type="color"
                    {...register('color')}
                    className="h-10 w-14 shrink-0 cursor-pointer rounded-[0.625rem] border border-input bg-card p-1 dark:bg-foreground/[0.04]"
                  />
                  <span className="type-footnote font-mono uppercase tabular-nums text-muted-foreground">
                    {colorValue || 'Aucune'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Couleurs suggérées">
                  {commonColors.map((color) => {
                    const selected = colorValue?.toLowerCase() === color.toLowerCase();
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setValue('color', color)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 active:scale-90"
                        title={color}
                        aria-label={`Sélectionner la couleur ${color}`}
                        aria-pressed={selected}
                      >
                        <span
                          className={`h-7 w-7 rounded-full shadow-[inset_0_0_0_1px_var(--hairline)] ${selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-card' : ''}`}
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </Field>

            {/* Icône */}
            <Field
              id="icon"
              label="Icône FontAwesome"
              error={errors.icon?.message}
              hint="Classe FontAwesome (ex: fas fa-code, far fa-folder, etc.)"
            >
              <Input
                id="icon"
                type="text"
                {...register('icon')}
                placeholder="Ex: fas fa-code"
                aria-invalid={!!errors.icon}
                aria-describedby={errors.icon ? 'icon-error' : 'icon-hint'}
              />
            </Field>
          </div>
        </FormSection>

        {/* Actions */}
        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-hairline p-3 pl-5 material-chrome shadow-[var(--shadow-card)]">
          <p className="type-footnote hidden text-muted-foreground sm:block">* Champs obligatoires</p>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard/categories')}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" className="border-primary-foreground/30 border-t-primary-foreground" />
                  Modification...
                </>
              ) : (
                'Modifier la catégorie'
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
