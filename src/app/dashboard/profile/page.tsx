'use client';

import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { LoadingSpinner } from '@/components/ui/loading_spinner';
import { useUser } from '@/hooks/useUser';
import { useToast } from '@/hooks/useToast';
import { UserRequest } from '@/types/User/UserRequest';
import {
  ChevronRight,
  FileText,
  Github,
  Globe,
  Linkedin,
  Twitter,
  Upload,
  User,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import Image from 'next/image';

/** Groupe de réglages : titre et description au-dessus d'une carte groupée. */
function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="px-1">
        <h2 id={id} className="type-headline">{title}</h2>
        {description && <p className="mt-0.5 type-footnote text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

/** Champ avec libellé au-dessus et message d'erreur dessous. */
function Field({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block type-footnote font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 type-footnote text-destructive">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 type-footnote text-tertiary-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/** Ligne de réglage : libellé à gauche, champ à droite (empilés sur mobile). */
function SettingsRow({
  id,
  label,
  icon: Icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-x-4 gap-y-1.5 px-5 py-3.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-center">
      <label htmlFor={id} className="flex items-center gap-2 type-callout font-medium">
        <Icon className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
        {label}
      </label>
      <div>
        {children}
        {error && <p id={`${id}-error`} className="mt-1.5 type-footnote text-destructive">{error}</p>}
      </div>
    </div>
  );
}

const errorProps = (id: string, error?: { message?: string }) =>
  error ? { 'aria-invalid': true as const, 'aria-describedby': `${id}-error` } : {};

const profileSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide'),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  bio: z.string().optional(),
  bioFr: z.string().optional(),
  location: z.string().optional(),
  website: z.string().url('URL invalide').optional().or(z.literal('')),
  linkedin: z.string().url('URL LinkedIn invalide').optional().or(z.literal('')),
  github: z.string().url('URL GitHub invalide').optional().or(z.literal('')),
  twitter: z.string().url('URL Twitter invalide').optional().or(z.literal('')),
  phone: z.string().optional(),
  password: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, loading, updateUser, updateAvatar, updateResume } = useUser();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [selectedResume, setSelectedResume] = useState<File | null>(null);
  const [selectedResumeFr, setSelectedResumeFr] = useState<File | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const resumeFrInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  // Charger les données utilisateur dans le formulaire
  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        title: user.title || '',
        subtitle: user.subtitle || '',
        bio: user.bio || '',
        bioFr: user.bioFr || '',
        location: user.location || '',
        website: user.website || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        twitter: user.twitter || '',
        phone: user.phone || '',
      });
      setAvatarPreview(user.avatarUrl || '');
    }
  }, [user, reset]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

      setSelectedAvatar(file);
      
      // Créer une URL de prévisualisation
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validation du type de fichier
      if (file.type !== 'application/pdf') {
        toast.error('Veuillez sélectionner un fichier PDF');
        return;
      }
      
      // Validation de la taille (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Le CV ne doit pas dépasser 10MB');
        return;
      }

      setSelectedResume(file);
    }
  };

  const handleResumeFrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Veuillez sélectionner un fichier PDF');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('Le CV ne doit pas dépasser 10MB');
        return;
      }

      setSelectedResumeFr(file);
    }
  };

  const handleRemoveAvatar = () => {
    setSelectedAvatar(null);
    setAvatarPreview(user?.avatarUrl || '');
    if (avatarInputRef.current) {
      avatarInputRef.current.value = '';
    }
  };

  const handleRemoveResume = () => {
    setSelectedResume(null);
    if (resumeInputRef.current) {
      resumeInputRef.current.value = '';
    }
  };

  const handleRemoveResumeFr = () => {
    setSelectedResumeFr(null);
    if (resumeFrInputRef.current) {
      resumeFrInputRef.current.value = '';
    }
  };

  // Fonction pour filtrer les données vides
  const filterEmptyFields = (data: ProfileFormData): Partial<UserRequest> => {
    const filteredData: Partial<UserRequest> = {};


    filteredData.name = data.name;
    filteredData.email = data.email;

    // Inclure uniquement les champs non vides
    Object.keys(data).forEach((key) => {
      const value = data[key as keyof ProfileFormData];
      
      // Exclure name et email car déjà ajoutés
      if (key === 'name' || key === 'email') return;
      
      // Inclure seulement les valeurs non nulles, non undefined et non chaînes vides
      if (value && value.toString().trim() !== '') {
        (filteredData as any)[key] = value;
      }
    });

    return filteredData;
  };

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true);
    try {
      // Filtrer les données pour ne garder que les champs non vides
      const filteredData = filterEmptyFields(data);
      
      console.log('Données filtrées à envoyer:', filteredData);

      await updateUser(filteredData as UserRequest);

      // Upload de l'avatar si modifié
      if (selectedAvatar) {
        await updateAvatar(selectedAvatar);
      }

      // Upload du CV si modifié
      if (selectedResume) {
        await updateResume(selectedResume, 'en');
      }
      if (selectedResumeFr) {
        await updateResume(selectedResumeFr, 'fr');
      }

      toast.success('Profil mis à jour avec succès');
      setSelectedAvatar(null);
      setSelectedResume(null);
      setSelectedResumeFr(null);
    } catch (error) {
      toast.error('Erreur lors de la mise à jour du profil');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const isAdmin = user?.role?.toString() === 'ADMIN';

  const resumeRows = [
    {
      key: 'en',
      label: 'CV en anglais',
      currentUrl: user?.resumeUrl,
      selected: selectedResume,
      inputRef: resumeInputRef,
      onChange: handleResumeChange,
      onRemove: handleRemoveResume,
      uploadLabel: 'Uploader le CV (EN)',
    },
    {
      key: 'fr',
      label: 'CV en français',
      currentUrl: user?.resumeUrlFr,
      selected: selectedResumeFr,
      inputRef: resumeFrInputRef,
      onChange: handleResumeFrChange,
      onRemove: handleRemoveResumeFr,
      uploadLabel: 'Uploader le CV (FR)',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="type-title1">Profil</h1>
          <p className="type-callout text-muted-foreground">
            Gérez vos informations personnelles et professionnelles.
          </p>
        </div>
        <Badge variant={isAdmin ? 'default' : 'secondary'} className="mt-2">
          {isAdmin ? 'Administrateur' : 'Utilisateur'}
        </Badge>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Identité : photo de profil */}
        <div className="surface-card flex flex-col items-center gap-5 p-5 text-center sm:flex-row sm:text-left">
          <div className="relative shrink-0">
            {avatarPreview ? (
              <Image
                width={88}
                height={88}
                src={avatarPreview}
                alt="Photo de profil"
                className="h-22 w-22 rounded-full object-cover shadow-[0_0_0_1px_var(--hairline)]"
              />
            ) : (
              <div className="flex h-22 w-22 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <User className="h-9 w-9" aria-hidden="true" />
              </div>
            )}
            {selectedAvatar && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                aria-label="Annuler la nouvelle photo"
                className="absolute -right-1 -top-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow-[0_0_0_2px_var(--card)] transition-transform duration-100 active:scale-95"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate type-title3">{user?.name}</p>
            <p className="truncate type-callout text-muted-foreground">{user?.email}</p>
            <p className="mt-1 type-footnote text-tertiary-foreground">
              {selectedAvatar ? 'Nouvelle photo sélectionnée, enregistrée à la sauvegarde.' : 'JPG, PNG (max 5MB)'}
            </p>
          </div>

          <Input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
            aria-label="Photo de profil"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => avatarInputRef.current?.click()}
            className="shrink-0"
          >
            <Upload aria-hidden="true" />
            {avatarPreview ? 'Changer la photo' : 'Ajouter une photo'}
          </Button>
        </div>

        {/* Informations personnelles */}
        <SettingsSection
          id="profile-personal"
          title="Informations personnelles"
          description="Affichées sur la page d'accueil et la page À propos du portfolio."
        >
          <div className="surface-card grid gap-5 p-5 sm:grid-cols-2">
            <Field id="name" label="Nom complet" error={errors.name?.message}>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                aria-required="true"
                {...errorProps('name', errors.name)}
                {...register('name')}
                placeholder="Votre nom complet"
              />
            </Field>
            <Field id="email" label="Email" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                aria-required="true"
                {...errorProps('email', errors.email)}
                {...register('email')}
                placeholder="votre@email.com"
              />
            </Field>
            <Field id="title" label="Titre professionnel">
              <Input id="title" type="text" {...register('title')} placeholder="Ex: Développeur Full Stack" />
            </Field>
            <Field id="subtitle" label="Sous-titre">
              <Input
                id="subtitle"
                type="text"
                {...register('subtitle')}
                placeholder="Ex: Passionné par les nouvelles technologies"
              />
            </Field>
            <Field id="phone" label="Téléphone">
              <Input id="phone" type="tel" autoComplete="tel" {...register('phone')} placeholder="+33 6 12 34 56 78" />
            </Field>
            <Field id="location" label="Localisation">
              <Input id="location" type="text" {...register('location')} placeholder="Paris, France" />
            </Field>
            <Field id="bio" label="Biographie (anglais)" className="sm:col-span-2">
              <Textarea id="bio" {...register('bio')} rows={4} placeholder="Parlez-nous de vous..." />
            </Field>
            <Field id="bioFr" label="Biographie (français)" className="sm:col-span-2">
              <Textarea id="bioFr" {...register('bioFr')} rows={4} placeholder="Parlez de vous en français..." />
            </Field>
          </div>
        </SettingsSection>

        {/* Réseaux sociaux */}
        <SettingsSection id="profile-social" title="Réseaux et liens" description="Liens publics affichés dans l'en-tête et le pied de page.">
          <div className="surface-card divide-y divide-hairline">
            <SettingsRow id="website" label="Site web" icon={Globe} error={errors.website?.message}>
              <Input id="website" type="url" autoComplete="url" {...errorProps('website', errors.website)} {...register('website')} placeholder="https://monsite.com" />
            </SettingsRow>
            <SettingsRow id="linkedin" label="LinkedIn" icon={Linkedin} error={errors.linkedin?.message}>
              <Input id="linkedin" type="url" {...errorProps('linkedin', errors.linkedin)} {...register('linkedin')} placeholder="https://linkedin.com/in/monprofil" />
            </SettingsRow>
            <SettingsRow id="github" label="GitHub" icon={Github} error={errors.github?.message}>
              <Input id="github" type="url" {...errorProps('github', errors.github)} {...register('github')} placeholder="https://github.com/monprofil" />
            </SettingsRow>
            <SettingsRow id="twitter" label="Twitter" icon={Twitter} error={errors.twitter?.message}>
              <Input id="twitter" type="url" {...errorProps('twitter', errors.twitter)} {...register('twitter')} placeholder="https://twitter.com/monprofil" />
            </SettingsRow>
          </div>
        </SettingsSection>

        {/* CV */}
        <SettingsSection id="profile-resume" title="CV" description="PDF uniquement (max 10MB par fichier). Téléchargeable depuis le portfolio.">
          <div className="surface-card divide-y divide-hairline">
            {resumeRows.map((row) => (
              <div key={row.key} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.625rem] bg-destructive/10 text-destructive dark:bg-destructive/15">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="type-callout font-medium">{row.label}</p>
                    {row.selected ? (
                      <p className="flex min-w-0 items-center gap-1 type-footnote text-primary">
                        <span className="truncate">{row.selected.name}</span>
                        <button
                          type="button"
                          onClick={row.onRemove}
                          aria-label={`Retirer ${row.selected.name}`}
                          className="-my-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </p>
                    ) : row.currentUrl ? (
                      <button
                        type="button"
                        onClick={() => window.open(row.currentUrl, '_blank')}
                        className="link-chevron cursor-pointer type-footnote"
                      >
                        Voir le CV actuel
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <p className="type-footnote text-tertiary-foreground">Aucun fichier</p>
                    )}
                  </div>
                </div>
                <Input
                  ref={row.inputRef}
                  type="file"
                  accept=".pdf"
                  onChange={row.onChange}
                  className="hidden"
                  aria-label={row.label}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => row.inputRef.current?.click()}
                  className="shrink-0 self-start sm:self-auto"
                >
                  <Upload aria-hidden="true" />
                  {row.selected ? 'CV sélectionné' : row.uploadLabel}
                </Button>
              </div>
            ))}
          </div>
        </SettingsSection>

        {/* Sécurité */}
        <SettingsSection id="profile-security" title="Sécurité">
          <div className="surface-card p-5">
            <Field
              id="password"
              label="Nouveau mot de passe"
              error={errors.password?.message}
              hint="Facultatif : laissez vide pour conserver le mot de passe actuel."
              className="sm:max-w-sm"
            >
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                {...errorProps('password', errors.password)}
                {...register('password')}
                placeholder="Laissez vide pour conserver l'actuel"
              />
            </Field>
          </div>
        </SettingsSection>

        {/* Enregistrement */}
        <div className="flex justify-end border-t border-hairline pt-5">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="border-primary-foreground/30 border-t-primary-foreground" />
                Sauvegarde…
              </>
            ) : (
              'Enregistrer les modifications'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
