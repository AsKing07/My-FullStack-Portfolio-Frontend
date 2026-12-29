'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEducations } from '@/hooks/useEducations';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { Switch } from '@radix-ui/themes';
import { toast } from 'sonner';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

import { FormSection, Field } from '@/components/ui/form_section';
const formSchema = z.object({
  degree: z.string().min(2, 'Diplôme requis'),
  degreeFr: z.string().optional(),
  school: z.string().min(2, 'École requise'),
  field: z.string().optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  descriptionFr: z.string().optional(),
  grade: z.string().optional(),
  startDate: z.date(),
  endDate: z.date().optional(),
  current: z.boolean().optional(),
});

type FormValues = z.infer<typeof formSchema>;



export default function NewEducationPage() {
  const router = useRouter();
  const { createEducation, loading } = useEducations();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      degree: '',
      degreeFr: '',
      school: '',
      field: '',
      location: '',
      description: '',
      descriptionFr: '',
      grade: '',
      startDate: undefined,
      endDate: undefined,
      current: false,
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await createEducation(values);
      toast.success('Formation créée avec succès');
      router.push('/dashboard/education');
    } catch (err) {
      toast.error(`Erreur lors de la création : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  const errors = form.formState.errors;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Nouvelle formation</h1>
        <p className="type-callout mt-2 text-muted-foreground">Ajoutez un diplôme ou un cursus à votre parcours.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormSection title="Informations de la formation" description="Diplôme, établissement et résultat obtenu.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="degree" label="Diplôme (EN)" required error={errors.degree?.message}>
              <Input
                id="degree"
                {...form.register('degree')}
                placeholder="Master en Informatique, Licence..."
                aria-invalid={!!errors.degree}
                aria-describedby={errors.degree ? 'degree-error' : undefined}
              />
            </Field>

            <Field id="degreeFr" label="Diplôme (FR)">
              <Input
                id="degreeFr"
                {...form.register('degreeFr')}
                placeholder="Master en Informatique, Licence... (français)"
              />
            </Field>
          </div>

          <Field id="school" label="École/Université" required error={errors.school?.message}>
            <Input
              id="school"
              {...form.register('school')}
              placeholder="Nom de l'établissement"
              aria-invalid={!!errors.school}
              aria-describedby={errors.school ? 'school-error' : undefined}
            />
          </Field>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="field" label="Domaine d'études">
              <Input
                id="field"
                {...form.register('field')}
                placeholder="Informatique, Marketing, Sciences..."
              />
            </Field>

            <Field id="location" label="Lieu">
              <Input
                id="location"
                {...form.register('location')}
                placeholder="Paris, Lyon, Marseille..."
              />
            </Field>
          </div>

          <Field id="grade" label="Note/Mention">
            <Input
              id="grade"
              {...form.register('grade')}
              placeholder="Mention Très Bien, 15/20..."
            />
          </Field>
        </FormSection>

        <FormSection title="Période" description="La date de fin est désactivée pour une formation en cours.">
          <div className="flex items-center justify-between gap-4">
            <div>
              <label htmlFor="current" className="type-callout font-medium">Formation en cours</label>
              <p className="type-footnote text-muted-foreground">Je suis toujours inscrit dans ce cursus.</p>
            </div>
            <Switch
              id="current"
              checked={form.watch('current')}
              onCheckedChange={(val: boolean) => {
                const isChecked = !!val;
                form.setValue('current', isChecked);
                if (isChecked) {
                  form.setValue('endDate', undefined);
                }
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="startDate" label="Date de début" required error={errors.startDate?.message}>
              <DatePicker
                id="startDate"
                selected={form.watch('startDate')}
                onChange={(date: Date | null) => form.setValue('startDate', date as Date)}
                showPopperArrow={true}
                popperPlacement="bottom-start"
                customInput={<Input aria-invalid={!!errors.startDate} />}
                wrapperClassName="w-full"
                placeholderText="Sélectionner une date"
                dateFormat="dd/MM/yyyy"
              />
            </Field>

            <Field id="endDate" label="Date de fin">
              <DatePicker
                id="endDate"
                selected={form.watch('endDate')}
                onChange={(date: Date | null) => form.setValue('endDate', date || undefined)}
                showPopperArrow={true}
                popperPlacement="bottom-start"
                customInput={<Input />}
                wrapperClassName="w-full"
                placeholderText="Sélectionner une date"
                dateFormat="dd/MM/yyyy"
                disabled={form.watch('current')}
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Description" description="Spécialisations, projets et cours marquants.">
          <Field id="description" label="Description (EN)">
            <Textarea
              id="description"
              {...form.register('description')}
              rows={4}
              placeholder="Description de la formation, spécialisations..."
            />
          </Field>

          <Field id="descriptionFr" label="Description (FR)">
            <Textarea
              id="descriptionFr"
              {...form.register('descriptionFr')}
              rows={4}
              placeholder="Description de la formation en français..."
            />
          </Field>
        </FormSection>

        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-hairline p-3 pl-5 material-chrome shadow-[var(--shadow-card)]">
          <p className="type-footnote hidden text-muted-foreground sm:block">* Champs obligatoires</p>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard/education')}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
            >
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
