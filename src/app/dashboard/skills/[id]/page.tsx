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
import { useSkills } from '@/hooks/useSkills';
import { useCategory } from '@/hooks/useCategory';
import { useToast } from '@/hooks/useToast';
import { SkillLevel } from '@/types/Skill/Skill';
import { ChevronDown } from 'lucide-react';

import { FormSection, Field } from '@/components/ui/form_section';
const skillSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  level: z.nativeEnum(SkillLevel, {
    errorMap: () => ({ message: 'Veuillez sélectionner un niveau de compétence' }),
  }),
  yearsExp: z.number()
    .min(0, 'Le nombre d\'années d\'expérience doit être positif')
    .max(50, 'Le nombre d\'années d\'expérience ne peut pas dépasser 50')
    .optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
  categoryId: z.string().optional(),
});

type SkillFormData = z.infer<typeof skillSchema>;



const selectClassName =
  'h-10 w-full cursor-pointer appearance-none rounded-[0.625rem] border border-input bg-card pl-3.5 pr-10 text-[0.9375rem] text-foreground shadow-[inset_0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20 aria-[invalid=true]:border-destructive dark:bg-foreground/[0.04]';

function SelectChevron() {
  return <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />;
}

export default function EditSkillPage() {
  const router = useRouter();
  const params = useParams();
  const skillId = params.id as string;
  const { getSkillById, updateSkill } = useSkills();
  const { categories } = useCategory();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SkillFormData>({
    resolver: zodResolver(skillSchema),
  });

  useEffect(() => {
    const loadSkill = async () => {
      if (!skillId) return;
      
      setIsLoading(true);
      try {
        const skill = await getSkillById(skillId);
        if (skill) {
          reset({
            name: skill.name,
            level: skill.level,
            yearsExp: skill.yearsExp || undefined,
            description: skill.description || '',
            icon: skill.icon || '',
            categoryId: skill.category?.id || '',
          });
        } else {
          toast.error('Compétence non trouvée');
          router.push('/dashboard/skills');
        }
      } catch (error) {
        toast.error('Erreur lors du chargement de la compétence');
        router.push('/dashboard/skills');
      } finally {
        setIsLoading(false);
      }
    };

    loadSkill();
  }, [skillId,router]);

  const onSubmit = async (data: SkillFormData) => {
    if (!skillId) return;
    
    setIsSubmitting(true);
    
    try {
      // Convertir yearsExp en nombre si fourni
      const skillData = {
        ...data,
        yearsExp: data.yearsExp ? Number(data.yearsExp) : undefined,
      };
      
      await updateSkill(skillId, skillData);
      toast.success('Compétence modifiée avec succès');
      router.push('/dashboard/skills');
    } catch (error) {
      toast.error('Erreur lors de la modification de la compétence');
    } finally {
      setIsSubmitting(false);
    }
  };

  const skillLevels = [
    { value: SkillLevel.BEGINNER, label: 'Débutant' },
    { value: SkillLevel.INTERMEDIATE, label: 'Intermédiaire' },
    { value: SkillLevel.ADVANCED, label: 'Avancé' },
    { value: SkillLevel.EXPERT, label: 'Expert' },
  ];

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl" role="status" aria-label="Chargement de la compétence">
        <div className="mb-8 space-y-3">
          <div className="skeleton h-10 w-80 max-w-full" />
          <div className="skeleton h-5 w-96 max-w-full" />
        </div>
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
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

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Modifier la compétence</h1>
        <p className="type-callout mt-2 text-muted-foreground">Modifier les informations de la compétence</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormSection title="Compétence" description="Nom affiché sur le portfolio et niveau de maîtrise.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Nom */}
            <Field id="name" label="Nom de la compétence" required error={errors.name?.message}>
              <Input
                id="name"
                type="text"
                {...register('name')}
                placeholder="Ex: React, TypeScript, Python..."
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
            </Field>

            {/* Niveau */}
            <Field id="level" label="Niveau de maîtrise" required error={errors.level?.message}>
              <div className="relative">
                <select
                  id="level"
                  {...register('level')}
                  className={selectClassName}
                  aria-invalid={!!errors.level}
                  aria-describedby={errors.level ? 'level-error' : undefined}
                >
                  <option value="">Sélectionner un niveau</option>
                  {skillLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </Field>
          </div>
        </FormSection>

        <FormSection title="Détails" description="Expérience, rattachement et contexte d’utilisation.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Années d'expérience */}
            <Field id="yearsExp" label="Années d'expérience" error={errors.yearsExp?.message}>
              <Input
                id="yearsExp"
                type="number"
                min="0"
                max="50"
                {...register('yearsExp', { valueAsNumber: true })}
                className="tabular-nums"
                placeholder="0"
                aria-invalid={!!errors.yearsExp}
                aria-describedby={errors.yearsExp ? 'yearsExp-error' : undefined}
              />
            </Field>

            {/* Catégorie */}
            <Field id="categoryId" label="Catégorie">
              <div className="relative">
                <select
                  id="categoryId"
                  {...register('categoryId')}
                  className={selectClassName}
                >
                  <option value="">Sélectionner une catégorie (optionnel)</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </Field>
          </div>

          {/* Description */}
          <Field id="description" label="Description" error={errors.description?.message}>
            <Textarea
              id="description"
              {...register('description')}
              rows={3}
              placeholder="Description de votre expérience avec cette compétence..."
              aria-invalid={!!errors.description}
            />
          </Field>
        </FormSection>

        <FormSection title="Apparence">
          {/* Icône */}
          <Field
            id="icon"
            label="Icône FontAwesome"
            error={errors.icon?.message}
            hint="Classe FontAwesome (ex: fab fa-react, fas fa-code, etc.)"
          >
            <Input
              id="icon"
              type="text"
              {...register('icon')}
              placeholder="Ex: fab fa-react, fab fa-js-square, fab fa-python..."
              aria-invalid={!!errors.icon}
              aria-describedby={errors.icon ? 'icon-error' : 'icon-hint'}
            />
          </Field>
        </FormSection>

        {/* Actions */}
        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-hairline p-3 pl-5 material-chrome shadow-[var(--shadow-card)]">
          <p className="type-footnote hidden text-muted-foreground sm:block">* Champs obligatoires</p>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard/skills')}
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
                'Modifier la compétence'
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
