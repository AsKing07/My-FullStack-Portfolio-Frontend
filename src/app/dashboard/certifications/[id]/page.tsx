'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCertifications } from '@/hooks/useCertifications';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { Check, ChevronDown, Image as ImageIcon, Linkedin } from 'lucide-react';
import { toast } from 'sonner';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import Image from 'next/image';
import { formatDate } from '@/lib/utils';
import { buildLinkedInAddCertificationUrl } from '@/lib/linkedin';
import { Certification } from '@/types/Certification/Certification';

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

export default function EditCertificationPage() {
  const router = useRouter();
  const params = useParams();
  // limit relevé : le select "certification parente" doit voir toutes les
  // certifications, pas seulement les 10 les plus récentes (défaut backend).
  const { certifications, getCertificationById, updateCertification, saveCertificationImage, loading } = useCertifications({ limit: 200 });
  const [imageUrl, setImageUrl] = useState<string>('');
  const [current, setCurrent] = useState<Certification | null>(null);
  const [confirmingLinkedIn, setConfirmingLinkedIn] = useState(false);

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

  const parentCandidates = certifications.filter((c) => !c.parentId && c.id !== params.id);

  const handleAddToLinkedIn = () => {
    if (!current) return;
    window.open(buildLinkedInAddCertificationUrl(current), '_blank', 'noopener,noreferrer');
    // Pas de window.confirm() ici : ouvert juste après window.open(), il apparaît
    // souvent dans l'onglet resté en arrière-plan et passe inaperçu. On affiche
    // plutôt une confirmation dans la page elle-même, qui reste visible au retour.
    setConfirmingLinkedIn(true);
  };

  const handleConfirmLinkedInAdded = async (added: boolean) => {
    setConfirmingLinkedIn(false);
    if (!added || !current) return;
    try {
      const now = new Date();
      await updateCertification(current.id, { ...form.getValues(), linkedinAddedAt: now });
      setCurrent({ ...current, linkedinAddedAt: now });
      toast.success('Marqué comme ajouté à LinkedIn');
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  // Charger les données de la certification
  useEffect(() => {
    async function fetchData() {
      try {
        const certification = await getCertificationById(params.id as string);
        if (certification) {
          const certData = certification.items || certification;
          form.reset({
            name: certData.name,
            nameFr: certData.nameFr || '',
            issuer: certData.issuer,
            description: certData.description || '',
            descriptionFr: certData.descriptionFr || '',
            credentialId: certData.credentialId || '',
            credentialUrl: certData.credentialUrl || '',
            image: certData.image || '',
            issueDate: certData.issueDate ? new Date(certData.issueDate) : undefined,
            expiryDate: certData.expiryDate ? new Date(certData.expiryDate) : undefined,
            parentId: certData.parentId || '',
          });
          setImageUrl(certData.image || '');
          setCurrent(certData);
        } else {
          toast.error('Certification introuvable');
          router.push('/dashboard/certifications');
        }
      } catch (err) {
        toast.error('Erreur lors du chargement de la certification');
        router.push('/dashboard/certifications');
      }
    }
    if (params.id) {
      fetchData();
    }
    // eslint-disable-next-line
  }, [params.id]);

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
        c.id !== params.id &&
        c.name.trim().toLowerCase() === values.name.trim().toLowerCase() &&
        c.issuer.trim().toLowerCase() === values.issuer.trim().toLowerCase()
    );
    if (duplicate) {
      const proceed = confirm(
        `Une autre certification "${duplicate.name}" de "${duplicate.issuer}" existe déjà. Voulez-vous quand même enregistrer ?`
      );
      if (!proceed) return;
    }

    try {
      await updateCertification(params.id as string, values);
      toast.success('Certification modifiée avec succès');
      router.push('/dashboard/certifications');
    } catch (err) {
      toast.error(`Erreur lors de la modification : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  const errors = form.formState.errors;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Modifier la certification</h1>
        <p className="type-callout mt-2 text-muted-foreground">Mettez à jour les informations de cette certification.</p>
      </div>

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
            hint={current?.children && current.children.length > 0
              ? `${current.children.length} sous-certification(s) rattachée(s) : ${current.children.map((c) => c.name).join(', ')}`
              : undefined}
          >
            <div className="relative">
              <select
                id="parentId"
                {...form.register('parentId')}
                className={selectClassName}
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

        <FormSection title="LinkedIn" description="Ajoutez cette certification à votre profil LinkedIn.">
          {confirmingLinkedIn ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary/[0.06] px-4 py-3" role="status">
              <span className="type-callout min-w-0 flex-1">As-tu bien ajouté cette certification sur LinkedIn ?</span>
              <Button type="button" variant="tinted" size="sm" onClick={() => handleConfirmLinkedInAdded(true)}>
                <Check aria-hidden="true" />
                Oui
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => handleConfirmLinkedInAdded(false)}>
                Annuler
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="secondary" onClick={handleAddToLinkedIn}>
                <Linkedin aria-hidden="true" />
                {current?.linkedinAddedAt ? 'Ajouter quand même' : 'Ajouter à LinkedIn'}
              </Button>
              {current?.linkedinAddedAt && (
                <span className="type-footnote inline-flex items-center gap-1 tabular-nums text-success">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Ajouté le {formatDate(current.linkedinAddedAt)}
                </span>
              )}
            </div>
          )}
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
