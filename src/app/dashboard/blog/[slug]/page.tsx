'use client';

import { useState, useEffect, useCallback, useRef, useId } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button_component';
import { LoadingSpinner } from '@/components/ui/loading_spinner';
import { useBlog } from '@/hooks/useBlogPost';
import { useToast } from '@/hooks/useToast';
import { PostStatus } from '@/types/BlogPost/BlogPost';
import {
  Save,
  Globe,
  Eye,
  Calendar,
  Clock,
  Hash,
  Star,
  ArrowLeft,
  Upload,
  X,
  ChevronDown,
  ExternalLink,
  Pencil,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { springs } from '@/components/ui/motion';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { cn, generateSlug } from '@/lib/utils';
import { BlogPostRequest } from '@/types/BlogPost/BlogPostRequest';
import Image from 'next/image';

const blogPostSchema = z.object({
  title: z.string().min(2, 'Le titre doit contenir au moins 2 caractères'),
  titleFr: z.string().optional(),
  slug: z.string()
    .min(2, 'Le slug doit contenir au moins 2 caractères')
    .regex(/^[a-z0-9-]+$/, 'Le slug ne peut contenir que des lettres minuscules, chiffres et tirets'),
  excerpt: z.string().optional(),
  excerptFr: z.string().optional(),
  content: z.string().min(10, 'Le contenu doit contenir au moins 10 caractères'),
  contentFr: z.string().optional(),
  status: z.nativeEnum(PostStatus).optional(),
  featured: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaTitleFr: z.string().optional(),
  metaDesc: z.string().optional(),
  metaDescFr: z.string().optional(),
  image: z.instanceof(File).optional(),
  readingTime: z.number().min(1).optional(),
  publishedAt: z.date().optional(),
});

type BlogPostFormData = z.infer<typeof blogPostSchema>;

export default function EditBlogPostPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const { getBlogPostBySlug, updateBlogPost, publishBlogPost } = useBlog();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [postId, setPostId] = useState<string>('');
  const [previewMode, setPreviewMode] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BlogPostFormData>({
    resolver: zodResolver(blogPostSchema),
  });

  // Fonction de chargement mémorisée
  const loadBlogPost = useCallback(async () => {
    if (!slug) return;
    
    setIsLoading(true);
    try {
      const post = await getBlogPostBySlug(slug);
      if (post) {
        setPostId(post.id);
        setCurrentImageUrl(post.image || '');
        setImagePreview(post.image || '');
        
        reset({
          title: post.title,
          titleFr: post.titleFr || '',
          slug: post.slug,
          excerpt: post.excerpt || '',
          excerptFr: post.excerptFr || '',
          content: post.content,
          contentFr: post.contentFr || '',
          status: post.status,
          featured: post.featured,
          metaTitle: post.metaTitle || '',
          metaTitleFr: post.metaTitleFr || '',
          metaDesc: post.metaDesc || '',
          metaDescFr: post.metaDescFr || '',
          image: undefined, // Pour les fichiers, on commence toujours par undefined
          readingTime: post.readingTime,
          publishedAt: post.publishedAt ? new Date(post.publishedAt) : undefined,
        });
      } else {
        toast.error('Article non trouvé');
        router.push('/dashboard/blog');
      }
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      toast.error('Erreur lors du chargement de l\'article');
      router.push('/dashboard/blog');
    } finally {
      setIsLoading(false);
    }
  }, [slug, router]);

  useEffect(() => {
    loadBlogPost();
  }, [loadBlogPost]);

  const titleValue = watch('title');
  const contentValue = watch('content');
  const statusValue = watch('status');
  const imageFile = watch('image');


  // Estimation du temps de lecture
  const estimateReadingTime = (content: string) => {
    const words = content.split(' ').length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setValue('slug', generateSlug(title));
    if (!watch('metaTitle')) {
      setValue('metaTitle', title);
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const content = e.target.value;
    setValue('readingTime', estimateReadingTime(content));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validation du type de fichier
      if (!file.type.startsWith('image/')) {
        toast.error('Veuillez sélectionner un fichier image');
        return;
      }
      
      // Validation de la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('L\'image ne doit pas dépasser 5MB');
        return;
      }

      setValue('image', file);
      
      // Créer une URL de prévisualisation
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setValue('image', undefined);
    setImagePreview(currentImageUrl); // Revenir à l'image originale
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveCurrentImage = () => {
    setCurrentImageUrl('');
    setImagePreview('');
    setValue('image', undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = async (data: BlogPostFormData) => {
    if (!postId) return;
    
    setIsSubmitting(true);
    
    try {
      // Préparer les données à envoyer
      const 
      
      formData: BlogPostRequest  = {
        ...data,
       
      
      };
      if (data.image) {
        formData.image = data.image; 
      }

      console.log('Données à envoyer:', formData);
      await updateBlogPost(postId, formData);
      toast.success('Article modifié avec succès');
      router.push('/dashboard/blog');
    } catch (error) {
      console.error('Erreur lors de la modification:', error);
      toast.error('Erreur lors de la modification de l\'article');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePublish = async () => {
    if (!postId) return;
    
    try {
      await publishBlogPost(postId);
      toast.success('Article publié avec succès');
      router.push('/dashboard/blog');
    } catch (error) {
      toast.error('Erreur lors de la publication');
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6" role="status" aria-label="Chargement de l'article">
        <div className="space-y-3">
          <div className="skeleton h-10 w-72 max-w-full" />
          <div className="skeleton h-5 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="surface-card space-y-4 p-6 lg:col-span-2">
            <div className="skeleton h-5 w-32" />
            <div className="skeleton h-11 w-full" />
            <div className="skeleton h-11 w-full" />
            <div className="skeleton h-64 w-full" />
          </div>
          <div className="surface-card space-y-3 p-5">
            <div className="skeleton h-5 w-24" />
            <div className="skeleton h-10 w-full rounded-full" />
            <div className="skeleton h-10 w-full rounded-full" />
          </div>
        </div>
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="type-title1">Modifier l&apos;Article</h1>
          <p className="type-callout mt-2 truncate text-muted-foreground">Modifier &laquo;&nbsp;{titleValue || 'Sans titre'}&nbsp;&raquo;</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {statusValue === PostStatus.PUBLISHED && (
            <Button
              variant="secondary"
              onClick={() => window.open(`/blog/${watch('slug')}`, '_blank')}
            >
              <ExternalLink aria-hidden="true" />
              Voir l&apos;article
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => router.push('/dashboard/blog')}
          >
            <ArrowLeft aria-hidden="true" />
            Retour
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Contenu principal */}
          <div className="space-y-5 lg:col-span-2">
            <FormSection title="Article" description="Titres, adresse et résumé.">
              {/* Titre */}
              <Field label="Titre de l'article (EN)" htmlFor="title" required error={errors.title?.message}>
                <Input
                  id="title"
                  type="text"
                  aria-invalid={!!errors.title}
                  {...register('title')}
                  onChange={(e) => {
                    register('title').onChange(e);
                    handleTitleChange(e);
                  }}
                  className="h-11 text-[1.0625rem]"
                  placeholder="Titre de votre article"
                />
              </Field>

              <Field label="Titre de l'article (FR)" htmlFor="titleFr">
                <Input
                  id="titleFr"
                  type="text"
                  {...register('titleFr')}
                  className="h-11 text-[1.0625rem]"
                  placeholder="Titre de votre article en français"
                />
              </Field>

              {/* Slug */}
              <Field
                label="Slug"
                htmlFor="slug"
                required
                error={errors.slug?.message}
                hint={<>URL de l&apos;article : <span className="font-mono">/blog/{watch('slug') || 'votre-slug'}</span></>}
              >
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground" aria-hidden="true" />
                  <Input
                    id="slug"
                    type="text"
                    aria-invalid={!!errors.slug}
                    {...register('slug')}
                    className="pl-9 font-mono text-sm"
                    placeholder="slug-de-votre-article"
                  />
                </div>
              </Field>

              {/* Excerpt */}
              <Field label="Résumé (EN)" htmlFor="excerpt">
                <Textarea
                  id="excerpt"
                  {...register('excerpt')}
                  rows={3}
                  placeholder="Résumé de l'article (optionnel)"
                />
              </Field>

              <Field label="Résumé (FR)" htmlFor="excerptFr">
                <Textarea
                  id="excerptFr"
                  {...register('excerptFr')}
                  rows={3}
                  placeholder="Résumé de l'article en français (optionnel)"
                />
              </Field>
            </FormSection>

            <FormSection title="Contenu" description="Markdown ou HTML.">
              {/* Contenu */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="content" className="type-footnote font-medium">
                    Contenu (EN) <span className="text-destructive" aria-hidden="true">*</span>
                  </label>
                  <ModeSwitch preview={previewMode} onChange={setPreviewMode} />
                </div>
                {previewMode ? (
                  <div
                    className="min-h-[400px] rounded-[0.625rem] border border-input bg-card px-4 py-3 dark:bg-white/[0.04]"
                    aria-label="Aperçu du contenu"
                  >
                    <div className="max-w-none text-[0.9375rem] leading-[1.6] text-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-foreground/[0.06] [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em]">
                      {contentValue ? (
                        <div dangerouslySetInnerHTML={{ __html: contentValue.replace(/\n/g, '<br/>') }} />
                      ) : (
                        <p className="italic text-muted-foreground">Aperçu du contenu...</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <Textarea
                    id="content"
                    aria-invalid={!!errors.content}
                    {...register('content')}
                    onChange={(e) => {
                      register('content').onChange(e);
                      handleContentChange(e);
                    }}
                    rows={20}
                    className="font-mono text-sm leading-[1.6]"
                    placeholder="Contenu de votre article en Markdown ou HTML..."
                  />
                )}
                {errors.content && (
                  <p className="type-footnote text-destructive" role="alert">{errors.content.message}</p>
                )}
              </div>

              <Field label="Contenu (FR)" htmlFor="contentFr">
                <Textarea
                  id="contentFr"
                  {...register('contentFr')}
                  rows={20}
                  className="font-mono text-sm leading-[1.6]"
                  placeholder="Contenu de votre article en français (Markdown ou HTML)..."
                />
              </Field>
            </FormSection>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Actions */}
            <section className="surface-card p-5 lg:sticky lg:top-20 lg:z-10">
              <h2 className="type-headline mb-4">Actions</h2>
              <div className="space-y-2.5">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? (
                    <>
                      <LoadingSpinner size="sm" className="border-primary-foreground/30 border-t-primary-foreground" />
                      Sauvegarde...
                    </>
                  ) : (
                    <>
                      <Save aria-hidden="true" />
                      Sauvegarder les modifications
                    </>
                  )}
                </Button>

                {statusValue === PostStatus.DRAFT && (
                  <Button
                    type="button"
                    variant="tinted"
                    onClick={handlePublish}
                    disabled={isSubmitting}
                    className="w-full"
                  >
                    <Globe aria-hidden="true" />
                    Publier l&apos;article
                  </Button>
                )}
              </div>
            </section>

            {/* Paramètres */}
            <FormSection title="Paramètres">
              {/* Statut */}
              <Field label="Statut" htmlFor="status">
                <div className="relative">
                  <select
                    id="status"
                    {...register('status')}
                    className={selectClass}
                  >
                    <option value={PostStatus.DRAFT}>Brouillon</option>
                    <option value={PostStatus.PUBLISHED}>Publié</option>
                    <option value={PostStatus.ARCHIVED}>Archivé</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                </div>
              </Field>

              {/* Featured */}
              <label
                htmlFor="featured"
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-foreground/[0.03] px-4 py-3"
              >
                <span className="type-callout flex items-center gap-2 font-medium">
                  <Star className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  Article en vedette
                </span>
                <input
                  type="checkbox"
                  id="featured"
                  {...register('featured')}
                  className="h-[18px] w-[18px] cursor-pointer rounded accent-primary"
                />
              </label>

              {/* Temps de lecture */}
              <div className="space-y-1.5">
                <label htmlFor="readingTime" className="type-footnote flex items-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  Temps de lecture (minutes)
                </label>
                <Input
                  id="readingTime"
                  type="number"
                  {...register('readingTime', { valueAsNumber: true })}
                  min="1"
                  className="tabular-nums"
                />
              </div>

              {/* Date de publication */}
              {statusValue === PostStatus.PUBLISHED && (
                <div className="space-y-1.5">
                  <label htmlFor="publishedAt" className="type-footnote flex items-center gap-1.5 font-medium">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                    Date de publication
                  </label>
                  <Input
                    id="publishedAt"
                    type="datetime-local"
                    {...register('publishedAt', { valueAsDate: true })}
                    className="tabular-nums"
                  />
                </div>
              )}
            </FormSection>

            {/* Image de couverture */}
            <FormSection title="Image de couverture">
              <div className="space-y-3">
                {/* Aperçu de l'image */}
                {imagePreview && (
                  <div className="relative">
                    <Image
                      width={400}
                      height={200}
                      src={imagePreview}
                      alt="Aperçu"
                      className="h-36 w-full rounded-xl border border-hairline object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <button
                      type="button"
                      aria-label="Retirer l'image"
                      className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-foreground/80 text-background transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                      onClick={imageFile ? handleRemoveImage : handleRemoveCurrentImage}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="type-caption absolute bottom-2 left-2 rounded-full bg-foreground/75 px-2 py-0.5 font-medium text-background">
                      {imageFile ? 'Nouvelle image' : 'Image actuelle'}
                    </span>
                  </div>
                )}

                {/* Upload de fichier */}
                <div className="space-y-1.5">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload aria-hidden="true" />
                    {imagePreview ? 'Changer l\'image' : 'Ajouter une image'}
                  </Button>
                  <p className="type-footnote text-muted-foreground">
                    Formats acceptés: JPG, PNG, GIF (max 5MB)
                  </p>
                </div>

                {/* Affichage du nom du fichier sélectionné */}
                {imageFile && (
                  <p className="type-footnote truncate text-muted-foreground">
                    Fichier sélectionné: {imageFile.name}
                  </p>
                )}
              </div>
            </FormSection>

            {/* SEO */}
            <FormSection title="SEO" description="Titre et description pour les moteurs de recherche.">
              <Field
                label="Meta Title (EN)"
                htmlFor="metaTitle"
                hint={<span className="tabular-nums">{watch('metaTitle')?.length || 0}/60 caractères</span>}
              >
                <Input
                  id="metaTitle"
                  type="text"
                  {...register('metaTitle')}
                  placeholder="Titre pour les moteurs de recherche"
                />
              </Field>

              <Field
                label="Meta Title (FR)"
                htmlFor="metaTitleFr"
                hint={<span className="tabular-nums">{watch('metaTitleFr')?.length || 0}/60 caractères</span>}
              >
                <Input
                  id="metaTitleFr"
                  type="text"
                  {...register('metaTitleFr')}
                  placeholder="Titre pour les moteurs de recherche (français)"
                />
              </Field>

              <Field
                label="Meta Description (EN)"
                htmlFor="metaDesc"
                hint={<span className="tabular-nums">{watch('metaDesc')?.length || 0}/160 caractères</span>}
              >
                <Textarea
                  id="metaDesc"
                  {...register('metaDesc')}
                  rows={3}
                  placeholder="Description pour les moteurs de recherche"
                />
              </Field>

              <Field
                label="Meta Description (FR)"
                htmlFor="metaDescFr"
                hint={<span className="tabular-nums">{watch('metaDescFr')?.length || 0}/160 caractères</span>}
              >
                <Textarea
                  id="metaDescFr"
                  {...register('metaDescFr')}
                  rows={3}
                  placeholder="Description pour les moteurs de recherche (français)"
                />
              </Field>
            </FormSection>
          </div>
        </div>
      </form>
    </div>
  );
}

const selectClass =
  "h-10 w-full cursor-pointer appearance-none rounded-[0.625rem] border border-input bg-card pl-3.5 pr-9 text-[0.9375rem] text-foreground shadow-[inset_0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 dark:bg-white/[0.04]";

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
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: React.ReactNode;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="type-footnote block font-medium">
        {label}
        {required && <span className="text-destructive" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p className="type-footnote text-destructive" role="alert">{error}</p>
      ) : null}
      {hint ? <p className="type-footnote text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Bascule Édition / Aperçu en contrôle segmenté (pastille glissante). */
function ModeSwitch({ preview, onChange }: { preview: boolean; onChange: (preview: boolean) => void }) {
  const id = useId();
  const options = [
    { value: false, label: 'Édition', icon: Pencil },
    { value: true, label: 'Aperçu', icon: Eye },
  ];
  return (
    <div role="group" aria-label="Mode d'affichage du contenu" className="relative flex items-center rounded-full bg-foreground/[0.06] p-0.5">
      {options.map(({ value, label, icon: Icon }) => {
        const active = preview === value;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(value)}
            className={cn(
              'relative flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors duration-200',
              'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {active && (
              <motion.span
                layoutId={`mode-thumb-${id}`}
                className="absolute inset-0 rounded-full bg-card shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)] dark:bg-[#48484a]"
                transition={springs.snappy}
              />
            )}
            <Icon className="relative h-3.5 w-3.5" aria-hidden="true" />
            <span className="relative">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
