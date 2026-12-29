'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useExperiences } from '@/hooks/useExperience';
import { ExperienceType } from '@/types/Experience/Experience';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { Select, Switch } from '@radix-ui/themes';
import { useToast } from '@/hooks/useToast';

import { FormSection, Field } from '@/components/ui/form_section';
const formSchema = z.object({
  title: z.string().min(2, 'Titre requis'),
  titleFr: z.string().optional(),
  company: z.string().min(2, 'Entreprise requise'),
  location: z.string().optional(),
  description: z.string().optional(),
  descriptionFr: z.string().optional(),
  technologies: z.string().optional(),
  type: z.nativeEnum(ExperienceType),
  startDate: z.date(),
  endDate: z.date().optional(),
  current: z.boolean().optional(),
}).refine((data) => {
  // Si c'est un emploi actuel, la date de fin n'est pas requise
  if (data.current) {
    return true;
  }
  // Si ce n'est pas un emploi actuel, la date de fin est requise
  return data.endDate !== undefined;
}, {
  message: "La date de fin est requise si ce n'est pas un emploi actuel",
  path: ["endDate"],
});

type FormValues = z.infer<typeof formSchema>;



export default function EditExperiencePage() {
    const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const { getExperienceById, updateExperience, loading } = useExperiences();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      titleFr: '',
      company: '',
      location: '',
      description: '',
      descriptionFr: '',
      technologies: '',
      type: ExperienceType.FULLTIME,
      startDate: undefined,
      endDate: undefined,
      current: false,
    },
  });

  useEffect(() => {
    async function fetchData() {
      const exp = await getExperienceById(params.id as string);
      if (exp) {
        form.reset({
          title: exp.title,
          titleFr: exp.titleFr || '',
          company: exp.company,
          location: exp.location || '',
          description: exp.description || '',
          descriptionFr: exp.descriptionFr || '',
          technologies: exp.technologies || '',
          type: exp.type,
          startDate: exp.startDate ? new Date(exp.startDate) : undefined,
          endDate: exp.endDate ? new Date(exp.endDate) : undefined,
          current: exp.current,
        });
      }
    }
    fetchData();
    // eslint-disable-next-line
  }, [params.id]);

  const onSubmit = async (values: FormValues) => {
    try {
      // Si c'est un emploi actuel, on supprime la date de fin
      const experienceData: any = {
        ...values,
      };
      
      // Si c'est un emploi actuel, on supprime complètement endDate
      if (values.current) {
        delete experienceData.endDate;
      }

      await updateExperience(params.id as string, experienceData);
      toast.success('Expérience modifiée avec succès');
      router.push('/dashboard/experiences');
    } catch {
      toast.error('Erreur lors de la modification');
    }
  };

  const errors = form.formState.errors;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Modifier l’expérience</h1>
        <p className="type-callout mt-2 text-muted-foreground">Mettez à jour les informations de ce poste.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormSection title="Poste" description="Intitulé, entreprise et type de contrat.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="title" label="Titre du poste (EN)" required error={errors.title?.message}>
              <Input
                id="title"
                {...form.register('title')}
                placeholder="Software Engineer"
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'title-error' : undefined}
              />
            </Field>
            <Field id="titleFr" label="Titre du poste (FR)">
              <Input id="titleFr" {...form.register('titleFr')} placeholder="Ingénieur logiciel" />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="company" label="Entreprise" required error={errors.company?.message}>
              <Input
                id="company"
                {...form.register('company')}
                placeholder="Nom de l’entreprise"
                aria-invalid={!!errors.company}
                aria-describedby={errors.company ? 'company-error' : undefined}
              />
            </Field>
            <Field id="location" label="Lieu">
              <Input id="location" {...form.register('location')} placeholder="Paris, à distance…" />
            </Field>
          </div>

          <Field id="type" label="Type de contrat">
            <Select.Root size="3" value={form.watch('type')} onValueChange={val => form.setValue('type', val as ExperienceType)}>
              <Select.Trigger id="type" placeholder='Type de contrat' className="w-full" />
              <Select.Content>
                <Select.Item value={ExperienceType.FULLTIME}>CDI</Select.Item>
                <Select.Item value={ExperienceType.PARTTIME}>Temps partiel</Select.Item>
                <Select.Item value={ExperienceType.FREELANCE}>Freelance</Select.Item>
                <Select.Item value={ExperienceType.INTERNSHIP}>Stage</Select.Item>
                <Select.Item value={ExperienceType.CONTRACT}>Contrat</Select.Item>
                <Select.Item value={ExperienceType.APPRENTICESHIP}>Apprentissage</Select.Item>
                <Select.Item value={ExperienceType.VOLUNTEER}>Bénévolat</Select.Item>
              </Select.Content>
            </Select.Root>
          </Field>
        </FormSection>

        <FormSection title="Période" description="La date de fin n’est pas demandée pour un poste actuel.">
          <div className="flex items-center justify-between gap-4">
            <div>
              <label htmlFor="current" className="type-callout font-medium">Poste actuel</label>
              <p className="type-footnote text-muted-foreground">J’occupe toujours ce poste.</p>
            </div>
            <Switch
              id="current"
              checked={form.watch('current')}
              onCheckedChange={val => {
                form.setValue('current', !!val);
                // Effacer la date de fin si emploi actuel
                if (val) {
                  form.setValue('endDate', undefined);
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="startDate" label="Date de début" required error={errors.startDate?.message}>
              <Input
                id="startDate"
                type="date"
                {...form.register('startDate', { valueAsDate: true })}
                aria-invalid={!!errors.startDate}
                aria-describedby={errors.startDate ? 'startDate-error' : undefined}
              />
            </Field>

            {!form.watch('current') && (
              <Field id="endDate" label="Date de fin" required error={errors.endDate?.message}>
                <Input
                  id="endDate"
                  type="date"
                  {...form.register('endDate', { valueAsDate: true })}
                  aria-invalid={!!errors.endDate}
                  aria-describedby={errors.endDate ? 'endDate-error' : undefined}
                />
              </Field>
            )}
          </div>
        </FormSection>

        <FormSection title="Description" description="Missions, réalisations et outils utilisés.">
          <Field id="description" label="Description (EN)">
            <Textarea id="description" {...form.register('description')} placeholder="What you built and achieved…" rows={4} />
          </Field>
          <Field id="descriptionFr" label="Description (FR)">
            <Textarea id="descriptionFr" {...form.register('descriptionFr')} placeholder="Vos missions et réalisations…" rows={4} />
          </Field>
          <Field id="technologies" label="Technologies" hint="Séparées par des virgules.">
            <Input
              id="technologies"
              {...form.register('technologies')}
              placeholder="React, Node.js, PostgreSQL"
              aria-describedby="technologies-hint"
            />
          </Field>
        </FormSection>

        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-hairline p-3 pl-5 material-chrome shadow-[var(--shadow-card)]">
          <p className="type-footnote hidden text-muted-foreground sm:block">* Champs obligatoires</p>
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="secondary" onClick={() => router.push('/dashboard/experiences')}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              Enregistrer
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
