'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCertifications } from '@/hooks/useCertifications';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { ChevronDown, Image as ImageIcon, FileJson } from 'lucide-react';
import { toast } from 'sonner';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Image from 'next/image';
import { parseCredentialJson } from '@/lib/credentialImport';

import { FormSection, Field } from '@/components/ui/form_section';
const formSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  nameFr: z.string().optional(),
  issuer: z.string().min(2, 'Organisme émetteur requis'),
  description: z.string().optional(),
  descriptionFr: z.string().optional(),
  credentialId: z.string().optional(),
  credentialUrl: z.string().url('URL invalide').optional().or(z.literal('')),
  image: z.string().optional(),
  issueDate: z.date(),
  expiryDate: z.date().optional(),
  parentId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;



const selectClassName =
  'h-10 w-full cursor-pointer appearance-none rounded-[0.625rem] border border-input bg-card pl-3.5 pr-10 text-[0.9375rem] text-foreground shadow-[inset_0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20 aria-[invalid=true]:border-destructive dark:bg-foreground/[0.04]';

function SelectChevron() {
  return <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />;
}

export default function NewCertificationPage() {
  const router = useRouter();
  // limit relevé : le select "certification parente" doit voir toutes les
  // certifications, pas seulement les 10 les plus récentes (défaut backend).
  const { certifications, createCertification, saveCertificationImage, loading } = useCertifications({ limit: 200 });
  const [imageUrl, setImageUrl] = useState<string>('');

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      nameFr: '',
      issuer: '',
      description: '',
      descriptionFr: '',
      credentialId: '',
      credentialUrl: '',
      image: '',
      issueDate: undefined,
      expiryDate: undefined,
      parentId: '',
    },
  });

  // Seules les certifications "de premier niveau" (sans parent elles-mêmes) peuvent
  // être choisies comme parente — un seul niveau de hiérarchie est supporté.
  const parentCandidates = certifications.filter((c) => !c.parentId);

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseCredentialJson(JSON.parse(text));

      if (!parsed.name && !parsed.issuer && !parsed.description) {
        toast.error("Ce fichier ne ressemble pas à un badge Open Badges / Verifiable Credential reconnu");
        return;
      }

      if (parsed.name) form.setValue('name', parsed.name);
      if (parsed.issuer) form.setValue('issuer', parsed.issuer);
      if (parsed.description) form.setValue('description', parsed.description);
      if (parsed.credentialUrl) form.setValue('credentialUrl', parsed.credentialUrl);
      if (parsed.issueDate) form.setValue('issueDate', parsed.issueDate);

      toast.success("Badge importé : relis les champs avant d'enregistrer (l'image reste à uploader manuellement)");
    } catch (error) {
      toast.error('Fichier JSON invalide ou illisible');
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = await saveCertificationImage(file);
      if (url) {
        setImageUrl(url);
        form.setValue('image', url);
      }
      toast.success('Image téléchargée avec succès');
    } catch (error) {
      toast.error(`Erreur lors du téléchargement de l'image ` + (error instanceof Error ? error.message : ''));
    }
  };

  const onSubmit = async (values: FormValues) => {
    const duplicate = certifications.find(
      (c) =>
        c.name.trim().toLowerCase() === values.name.trim().toLowerCase() &&
        c.issuer.trim().toLowerCase() === values.issuer.trim().toLowerCase()
    );
    if (duplicate) {
      const proceed = confirm(
        `Une certification "${duplicate.name}" de "${duplicate.issuer}" existe déjà. Voulez-vous quand même en créer une nouvelle ?`
      );
      if (!proceed) return;
    }

    try {
      await createCertification(values);
      toast.success('Certification créée avec succès');
      router.push('/dashboard/certifications');
    } catch (err) {
      toast.error(`Erreur lors de la création : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  const errors = form.formState.errors;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Nouvelle certification</h1>
        <p className="type-callout mt-2 text-muted-foreground">Ajoutez une certification ou un badge à votre portfolio.</p>
      </div>

      <section className="surface-card mb-5 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FileJson className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <label htmlFor="importJson" className="type-headline block">Importer un badge (JSON)</label>
            <p id="importJson-hint" className="type-footnote mt-0.5 text-muted-foreground">
              Certaines plateformes (Coursera/Columbia+ via Accredible, Credly, Badgr...) fournissent le certificat en
              JSON Open Badges / Verifiable Credential. Dépose-le ici pour préremplir nom, émetteur, description, lien
              de vérification et date — l&apos;image reste à uploader à la main plus bas.
            </p>
            <Input
              id="importJson"
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="mt-3"
              aria-describedby="importJson-hint"
            />
          </div>
        </div>
      </section>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormSection title="Informations de la certification" description="Intitulé, organisme et rattachement éventuel.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="name" label="Nom (EN)" required error={errors.name?.message}>
              <Input
                id="name"
                {...form.register('name')}
                placeholder="AWS Certified Developer, Google IT Support..."
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
            </Field>

            <Field id="nameFr" label="Nom (FR)">
              <Input
                id="nameFr"
                {...form.register('nameFr')}
                placeholder="Nom de la certification en français"
              />
            </Field>
          </div>

          <Field id="issuer" label="Organisme émetteur" required error={errors.issuer?.message}>
            <Input
              id="issuer"
              {...form.register('issuer')}
              placeholder="AWS, Google, Coursera..."
              aria-invalid={!!errors.issuer}
              aria-describedby={errors.issuer ? 'issuer-error' : undefined}
            />
          </Field>

          <Field
            id="parentId"
            label="Certification parente"
            hint={<>À utiliser pour les sous-certifications d&apos;un certificat global (ex: les cours individuels d&apos;un Professional Certificate Coursera).</>}
          >
            <div className="relative">
              <select
                id="parentId"
                {...form.register('parentId')}
                className={selectClassName}
                aria-describedby="parentId-hint"
              >
                <option value="">Aucune (certification indépendante)</option>
                {parentCandidates.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </Field>
        </FormSection>

        <FormSection title="Attestation" description="Références permettant de vérifier la certification.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="credentialId" label="Identifiant de l'attestation">
              <Input
                id="credentialId"
                {...form.register('credentialId')}
                placeholder="Numéro ou identifiant de l'attestation"
              />
            </Field>

            <Field id="credentialUrl" label="Lien de vérification" error={errors.credentialUrl?.message}>
              <Input
                id="credentialUrl"
                {...form.register('credentialUrl')}
                placeholder="https://credential-verify.example.com/..."
                aria-invalid={!!errors.credentialUrl}
                aria-describedby={errors.credentialUrl ? 'credentialUrl-error' : undefined}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field id="issueDate" label="Date d'obtention" required error={errors.issueDate?.message}>
              <DatePicker
                id="issueDate"
                selected={form.watch('issueDate')}
                onChange={(date: Date | null) => form.setValue('issueDate', date as Date)}
                showPopperArrow={true}
                popperPlacement="bottom-start"
                customInput={<Input aria-invalid={!!errors.issueDate} />}
                wrapperClassName="w-full"
                placeholderText="Sélectionner une date"
                dateFormat="dd/MM/yyyy"
              />
            </Field>

            <Field id="expiryDate" label="Date d'expiration" hint="Laisser vide si la certification n’expire pas.">
              <DatePicker
                id="expiryDate"
                selected={form.watch('expiryDate')}
                onChange={(date: Date | null) => form.setValue('expiryDate', date || undefined)}
                showPopperArrow={true}
                popperPlacement="bottom-start"
                customInput={<Input aria-describedby="expiryDate-hint" />}
                wrapperClassName="w-full"
                placeholderText="Sans expiration"
                dateFormat="dd/MM/yyyy"
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Image du badge" description="Visuel affiché à côté de la certification sur le portfolio.">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-foreground/[0.03]">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt="Badge"
                  width={96}
                  height={96}
                  className="h-full w-full object-contain p-1.5"
                />
              ) : (
                <ImageIcon className="h-7 w-7 text-tertiary-foreground" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Field id="image" label="Fichier image" hint="PNG, JPG ou SVG.">
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  aria-describedby="image-hint"
                />
              </Field>
            </div>
          </div>
        </FormSection>

        <FormSection title="Description" description="Compétences validées et contenu de la formation.">
          <Field id="description" label="Description (EN)">
            <Textarea
              id="description"
              {...form.register('description')}
              rows={4}
              placeholder="Description de la certification..."
            />
          </Field>

          <Field id="descriptionFr" label="Description (FR)">
            <Textarea
              id="descriptionFr"
              {...form.register('descriptionFr')}
              rows={4}
              placeholder="Description de la certification en français..."
            />
          </Field>
        </FormSection>

        <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-2xl border border-hairline p-3 pl-5 material-chrome shadow-[var(--shadow-card)]">
          <p className="type-footnote hidden text-muted-foreground sm:block">* Champs obligatoires</p>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard/certifications')}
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
