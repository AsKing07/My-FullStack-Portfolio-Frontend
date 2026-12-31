
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useCategory } from '@/hooks/useCategory';
import Image from 'next/image';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from "@/components/ui/form/textarea_component";
import { Button } from '@/components/ui/button_component';
import { Select } from '@radix-ui/themes';
import { Checkbox } from '@radix-ui/themes';
import { Save, Image as ImageIcon, Link as LinkIcon, X } from "lucide-react";
import { useProjects } from '@/hooks/useProjects';
import { ProjectRequest } from '@/types/Project/ProjectRequest';
import "@radix-ui/themes/styles.css";
import "react-datepicker/dist/react-datepicker.css";
import "radix-themes-datepicker-styles";
import { toast } from 'sonner';
import DatePicker from 'react-datepicker';
import { Project } from '@/types/Project/Project';

const formSchema = z.object({
  title: z.string().min(3, 'Le titre doit contenir au moins 3 caractères'),
  titleFr: z.string().optional(),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères'),
  descriptionFr: z.string().optional(),
  content: z.string().optional(),
  contentFr: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED', 'IN_PROGRESS', 'PLANNED', 'COMPLETED']),
  featured: z.boolean().optional(),
  liveUrl: z.string().url('URL du site invalide').optional().or(z.literal('')),
  githubUrl: z.string().url('URL GitHub invalide').optional().or(z.literal('')),
  figmaUrl: z.string().url('URL Figma invalide').optional().or(z.literal('')),
  image: z.string().min(1, "L'image principale est requise"),
  gallery: z.array(z.string()).optional(),
  technologies: z.string().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  categoryId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function ProjectEditPage() {
  const { categories, loading: loadingCategory } = useCategory();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const { getProjectBySlug, updateProject, saveProjectImages, loading, error } = useProjects();
  const [project, setProject] = useState<Project | null>(null);

  const [mainImageUrl, setMainImageUrl] = useState<string>('');
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [loadingProject, setLoadingProject] = useState(true);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      titleFr: '',
      description: '',
      descriptionFr: '',
      content: '',
      contentFr: '',
      status: 'COMPLETED',
      featured: false,
      liveUrl: '',
      githubUrl: '',
      figmaUrl: '',
      image: '',
      gallery: [],
      technologies: '',
      startDate: undefined,
      endDate: undefined,
      categoryId: '',
    },
  });

  // Charger le projet à éditer
  useEffect(() => {
    async function fetchProject() {
      setLoadingProject(true);
      try {
        const project = await getProjectBySlug(slug);
        setProject(project);
        if (!project) {
          toast.error('Projet introuvable');
          router.push('/dashboard/projects');
          return;
        }
        form.reset({
          title: project.title,
          titleFr: project.titleFr || '',
          description: project.description,
          descriptionFr: project.descriptionFr || '',
          content: project.content || '',
          contentFr: project.contentFr || '',
          status: project.status || 'COMPLETED',
          featured: !!project.featured,
          liveUrl: project.liveUrl || '',
          githubUrl: project.githubUrl || '',
          figmaUrl: project.figmaUrl || '',
          image: project.image || '',
          gallery: project.gallery ? project.gallery.split(',').filter(Boolean) : [],
          technologies: project.technologies || '',
          startDate: project.startDate ? new Date(project.startDate) : undefined,
          endDate: project.endDate ? new Date(project.endDate) : undefined,
          categoryId: project.category?.id || '',
        });
        setMainImageUrl(project.image || '');
        setGalleryUrls(project.gallery ? project.gallery.split(',').filter(Boolean) : []);
      } catch (err) {
        toast.error('Erreur lors du chargement du projet');
      } finally {
        setLoadingProject(false);
      }
    }
    fetchProject();
    // eslint-disable-next-line
  }, [slug]);

  // Upload image principale
  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        try {
      const file = e.target.files?.[0];
      if (!file) return;

      // Upload vers API
      const urls = await saveProjectImages(file);

      if (urls) {
        if (Array.isArray(urls)) {
          setMainImageUrl(urls[0]);
          form.setValue("image", urls[0]);
        } else {
          setMainImageUrl(urls);
          form.setValue("image", urls);
        }
      }
      toast.success("Image principale téléchargée avec succès");
    } catch (error) {
      toast.error(
        `Erreur lors du téléchargement de l'image principale ` +
          (error instanceof Error ? error.message : "")
      );
    }
  };

  // Upload galerie
  const handleGalleryChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const urls = await saveProjectImages(files);
      if (urls && urls.length > 0) {
        setGalleryUrls(prev => [...prev, ...urls]);
        form.setValue('gallery', [...(form.getValues('gallery') || []), ...urls]);
      }
    } catch (error) {
      toast.error(`Erreur lors du téléchargement de la galerie`);
    }
  };

  // Suppression image galerie
  const handleRemoveGalleryImage = (index: number) => {
    const newUrls = [...galleryUrls];
    newUrls.splice(index, 1);
    setGalleryUrls(newUrls);
    form.setValue('gallery', newUrls);
  };

  // Mapping de status pour correspondre à ProjectStatus
  const statusMap: Record<string, string> = {
    DRAFT: 'DRAFT',
    PUBLISHED: 'PUBLISHED',
    ARCHIVED: 'ARCHIVED',
    IN_PROGRESS: 'IN_PROGRESS',
    PLANNED: 'PLANNED',
    COMPLETED: 'COMPLETED',
  };

  // Soumission du formulaire
  const onSubmit = async (values: FormValues) => {
    if (!project) {
      toast.error('Projet introuvable');
      return;
    }
    try {
      const payload: ProjectRequest = {
        ...values,
        status: statusMap[values.status] as ProjectRequest['status'],
        gallery: (values.gallery || []).join(','),
        technologies: values.technologies,
      };
      await updateProject(project.id, payload);
      if (!error) {
        toast.success('Projet modifié avec succès');
        router.push('/dashboard/projects');
      } else {
        toast.error('Erreur lors de la modification du projet');
      }
    } catch (err: any) {
      toast.error('Erreur lors de la modification du projet');
    }
  };

  if (loadingCategory || loadingProject) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5" role="status" aria-label="Chargement du formulaire">
        <div className="space-y-3">
          <div className="skeleton h-10 w-64 max-w-full" />
          <div className="skeleton h-5 w-80 max-w-full" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="surface-card space-y-4 p-6">
            <div className="skeleton h-5 w-40" />
            <div className="skeleton h-10 w-full" />
            <div className="skeleton h-10 w-full" />
          </div>
        ))}
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }

  const errors = form.formState.errors;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-8">
        <h1 className="type-title1">Modifier le projet</h1>
        <p className="type-callout mt-2 text-muted-foreground">
          Mettez à jour les informations du projet, puis enregistrez.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Général */}
        <FormSection title="Informations générales" description="Titre, résumé et classement du projet.">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Titre (EN)" htmlFor="title" error={errors.title?.message} hint={undefined}>
              <Input
                id="title"
                aria-invalid={!!errors.title}
                {...form.register("title")}
                placeholder="Titre du projet"
              />
            </Field>
            <Field label="Titre (FR)" htmlFor="titleFr" error={errors.titleFr?.message}>
              <Input
                id="titleFr"
                {...form.register("titleFr")}
                placeholder="Titre du projet en français"
              />
            </Field>
          </div>
          <Field label="Description courte (EN)" htmlFor="description" error={errors.description?.message}>
            <Textarea
              id="description"
              aria-invalid={!!errors.description}
              {...form.register("description")}
              rows={3}
              placeholder="Brève description"
            />
          </Field>
          <Field label="Description courte (FR)" htmlFor="descriptionFr" error={errors.descriptionFr?.message}>
            <Textarea
              id="descriptionFr"
              {...form.register("descriptionFr")}
              rows={3}
              placeholder="Brève description en français"
            />
          </Field>
          <Field label="Catégorie" htmlFor="categoryId">
            <Select.Root
              size="3"
              value={form.watch("categoryId")}
              onValueChange={(val: string) => form.setValue("categoryId", val)}
            >
              <Select.Trigger
                id="categoryId"
                className="w-full"
                placeholder={form.getValues("categoryId") || "Sélectionner une catégorie"}
              />
              <Select.Content>
                {categories &&
                  categories.map((category) => (
                    <Select.Item key={category.id} value={category.id}>
                      {category.name}
                    </Select.Item>
                  ))}
              </Select.Content>
            </Select.Root>
          </Field>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-foreground/[0.03] px-4 py-3">
            <span>
              <span className="type-callout block font-medium">Mettre en avant</span>
              <span className="type-footnote block text-muted-foreground">Affiche le projet en priorité sur le site.</span>
            </span>
            <Checkbox
              size="2"
              checked={form.watch("featured")}
              onCheckedChange={(val: boolean | "indeterminate") => form.setValue("featured", !!val)}
            />
          </label>
        </FormSection>

        {/* Détails */}
        <FormSection title="Détails du projet" description="Contenu détaillé, technologies, dates et statut.">
          <Field label="Description détaillée (EN)" htmlFor="content" error={errors.content?.message}>
            <Textarea
              id="content"
              {...form.register("content")}
              rows={6}
              placeholder="Description détaillée"
            />
          </Field>
          <Field label="Description détaillée (FR)" htmlFor="contentFr" error={errors.contentFr?.message}>
            <Textarea
              id="contentFr"
              {...form.register("contentFr")}
              rows={6}
              placeholder="Description détaillée en français"
            />
          </Field>
          <Field
            label="Technologies"
            htmlFor="technologies"
            hint="Séparées par des virgules."
            error={errors.technologies?.message}
          >
            <Input
              id="technologies"
              {...form.register("technologies")}
              placeholder="ex: React, Node.js, Tailwind"
            />
          </Field>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="Date de début" htmlFor="startDate">
              <DatePicker
                id="startDate"
                selected={form.watch('startDate')}
                onChange={(date: Date | null) => form.setValue("startDate", date || undefined)}
                showPopperArrow={true}
                popperPlacement="bottom-start"
                customInput={<Input />}
                wrapperClassName="w-full"
                placeholderText="Sélectionner une date"
              />
            </Field>
            <Field label="Date de fin" htmlFor="endDate">
              <DatePicker
                id="endDate"
                selected={form.watch('endDate')}
                onChange={(date: Date | null) => form.setValue("endDate", date || undefined)}
                showPopperArrow={true}
                popperPlacement="bottom-start"
                customInput={<Input />}
                wrapperClassName="w-full"
                placeholderText="Sélectionner une date"
              />
            </Field>
          </div>
          <Field label="Statut" htmlFor="status">
            <Select.Root
              size="3"
              value={form.watch("status")}
              onValueChange={(val: string) => form.setValue("status", val as any)}
            >
              <Select.Trigger
                id="status"
                className="w-full"
                placeholder={form.getValues("status") || "Sélectionner un statut"}
              />
              <Select.Content>
                <Select.Item value="COMPLETED">Terminé</Select.Item>
                <Select.Item value="IN_PROGRESS">En cours</Select.Item>
                <Select.Item value="PLANNED">Planifié</Select.Item>
                <Select.Item value="ARCHIVED">Archivé</Select.Item>
                <Select.Item value="DRAFT">Brouillon</Select.Item>
                <Select.Item value="PUBLISHED">Publié</Select.Item>
              </Select.Content>
            </Select.Root>
          </Field>
        </FormSection>

        {/* Media */}
        <FormSection title="Images" description="Image principale et galerie affichées sur la page du projet.">
          <div className="space-y-1.5">
            <p className="type-footnote font-medium" id="mainImage-label">Image principale</p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              {mainImageUrl && (
                <div className="overflow-hidden rounded-xl border border-hairline">
                  <Image
                    src={mainImageUrl}
                    alt={mainImageUrl}
                    className="max-h-48"
                    width={320}
                    height={192}
                    style={{ objectFit: "cover", maxHeight: "12rem", width: "auto" }}
                  />
                </div>
              )}
              <FileDrop
                id="mainImage"
                labelledBy="mainImage-label"
                label={mainImageUrl ? "Remplacer l’image" : "Choisir une image"}
                onChange={handleMainImageChange}
              />
            </div>
            {errors.image?.message && (
              <p className="type-footnote text-destructive" role="alert">{errors.image.message}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <p className="type-footnote font-medium" id="gallery-label">Galerie d&apos;images</p>
            {galleryUrls.length > 0 && (
              <ul className="mb-3 flex flex-wrap gap-3">
                {galleryUrls.map((url, i) => (
                  <li key={url} className="relative">
                    <Image
                      width={320}
                      height={192}
                      src={url}
                      alt={`Galerie ${i + 1}`}
                      className="h-20 w-32 rounded-xl border border-hairline object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Retirer l’image ${i + 1} de la galerie`}
                      className="absolute -right-2 -top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow-[var(--shadow-card)] transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                      onClick={() => handleRemoveGalleryImage(i)}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <FileDrop
              id="gallery"
              labelledBy="gallery-label"
              label="Ajouter des images"
              multiple
              onChange={handleGalleryChange}
            />
          </div>
        </FormSection>

        {/* Liens */}
        <FormSection title="Liens" description="Site en ligne, dépôt et maquettes.">
          <Field label="Lien du site en ligne" htmlFor="liveUrl" icon error={errors.liveUrl?.message}>
            <Input
              id="liveUrl"
              type="url"
              aria-invalid={!!errors.liveUrl}
              {...form.register("liveUrl")}
              placeholder="https://exemple.com"
            />
          </Field>
          <Field label="Lien GitHub" htmlFor="githubUrl" icon error={errors.githubUrl?.message}>
            <Input
              id="githubUrl"
              type="url"
              aria-invalid={!!errors.githubUrl}
              {...form.register("githubUrl")}
              placeholder="https://github.com/..."
            />
          </Field>
          <Field label="Lien Figma" htmlFor="figmaUrl" icon error={errors.figmaUrl?.message}>
            <Input
              id="figmaUrl"
              type="url"
              aria-invalid={!!errors.figmaUrl}
              {...form.register("figmaUrl")}
              placeholder="https://figma.com/..."
            />
          </Field>
        </FormSection>

        {/* Barre d'actions */}
        <div className="material-chrome sticky bottom-4 z-10 flex items-center justify-end gap-2 rounded-2xl border border-hairline px-4 py-3 shadow-[var(--shadow-raised)]">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push("/dashboard/projects")}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={loading}>
            <Save aria-hidden="true" />
            {loading ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="type-headline">{title}</h2>
        {description && (
          <p className="type-footnote mt-0.5 text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  icon,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  icon?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="type-footnote flex items-center gap-1.5 font-medium">
        {icon && <LinkIcon className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />}
        {label}
      </label>
      {children}
      {error ? (
        <p className="type-footnote text-destructive" role="alert">{error}</p>
      ) : hint ? (
        <p className="type-footnote text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

function FileDrop({
  id,
  labelledBy,
  label,
  multiple,
  onChange,
}: {
  id: string;
  labelledBy: string;
  label: string;
  multiple?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex-1">
      <input
        id={id}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={onChange}
        aria-labelledby={labelledBy}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-input px-4 py-5 text-center transition-colors hover:bg-foreground/[0.03] peer-focus-visible:border-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-primary/20"
      >
        <ImageIcon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        <span className="type-callout font-medium text-primary">{label}</span>
        <span className="type-footnote text-muted-foreground">PNG, JPG ou WebP</span>
      </label>
    </div>
  );
}
