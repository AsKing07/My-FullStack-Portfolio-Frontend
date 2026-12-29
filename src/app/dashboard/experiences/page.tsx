'use client';

import { useRouter } from 'next/navigation';
import { useExperiences } from '@/hooks/useExperience';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { Plus, Pencil, Trash2, Download, Upload, Briefcase, FileText, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth_store';
import { useRef } from 'react';

/** Libellés lisibles des types de contrat (repli sur la valeur brute). */
const experienceTypeLabels: Record<string, string> = {
  FULLTIME: 'CDI',
  PARTTIME: 'Temps partiel',
  FREELANCE: 'Freelance',
  INTERNSHIP: 'Stage',
  CONTRACT: 'Contrat',
  APPRENTICESHIP: 'Apprentissage',
  VOLUNTEER: 'Bénévolat',
};

export default function ExperiencesPage() {
  const router = useRouter();
  const {toast} = useToast();
  const { experiences, loading, error, deleteExperience, updateResume } = useExperiences();
  const { user, refetchUser } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputFrRef = useRef<HTMLInputElement>(null);


const handleDelete = async (id: string) => {
  if (confirm('Supprimer cette expérience ?')) {
    try {
      await deleteExperience(id);
      toast.success('Expérience supprimée avec succès');
    } catch (err) {
        toast.error(`Erreur lors de la suppression : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  }
};

const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.type !== 'application/pdf') {
    toast.error('Seuls les fichiers PDF sont acceptés');
    return;
  }

  try {
    await updateResume(file, 'en');
    await refetchUser();
    toast.success('CV (EN) mis à jour avec succès');
  } catch (err) {
    toast.error(`Erreur lors de la mise à jour du CV : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
  }
};

const handleFileUploadFr = async (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.type !== 'application/pdf') {
    toast.error('Seuls les fichiers PDF sont acceptés');
    return;
  }

  try {
    await updateResume(file, 'fr');
    await refetchUser();
    toast.success('CV (FR) mis à jour avec succès');
  } catch (err) {
    toast.error(`Erreur lors de la mise à jour du CV : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
  }
};

const handleDownloadCV = () => {
  if (user?.resumeUrl) {
    window.open(user.resumeUrl, '_blank');
  } else {
    toast.error('Aucun CV (EN) disponible');
  }
};

const handleDownloadCVFr = () => {
  if (user?.resumeUrlFr) {
    window.open(user.resumeUrlFr, '_blank');
  } else {
    toast.error('Aucun CV (FR) disponible');
  }
};

  const resumeRows = [
    {
      key: 'en',
      label: 'CV en anglais',
      available: !!user?.resumeUrl,
      onDownload: handleDownloadCV,
      onPick: () => fileInputRef.current?.click(),
    },
    {
      key: 'fr',
      label: 'CV en français',
      available: !!user?.resumeUrlFr,
      onDownload: handleDownloadCVFr,
      onPick: () => fileInputFrRef.current?.click(),
    },
  ];

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Expériences</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Votre parcours professionnel et les CV téléchargeables depuis le site.
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/experiences/new')} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouvelle expérience
        </Button>
      </div>

      {/* Section CV */}
      <section aria-labelledby="resume-heading" className="mb-8">
        <div className="mb-2 px-1">
          <h2 id="resume-heading" className="type-headline">Mon CV</h2>
          <p className="type-footnote text-muted-foreground">Fichiers PDF proposés au téléchargement sur le portfolio.</p>
        </div>
        <ul className="surface-card divide-y divide-hairline overflow-hidden">
          {resumeRows.map((row) => (
            <li key={row.key} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="type-headline">{row.label}</p>
                  <p className="type-footnote text-muted-foreground">
                    {row.available ? 'Disponible' : 'Aucun CV téléversé'}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                {row.available && (
                  <Button variant="ghost" size="sm" onClick={row.onDownload}>
                    <Download aria-hidden="true" />
                    Télécharger
                  </Button>
                )}
                <Button variant="tinted" size="sm" onClick={row.onPick}>
                  <Upload aria-hidden="true" />
                  {row.available ? 'Remplacer' : 'Téléverser'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileUpload}
          className="hidden"
          aria-label="Sélectionner un fichier CV (EN)"
        />
        <input
          ref={fileInputFrRef}
          type="file"
          accept=".pdf"
          onChange={handleFileUploadFr}
          className="hidden"
          aria-label="Sélectionner un fichier CV (FR)"
        />
      </section>

      <section aria-labelledby="experiences-heading">
        <div className="mb-2 flex items-baseline justify-between px-1">
          <h2 id="experiences-heading" className="type-headline">Toutes les expériences</h2>
          {!loading && !error && experiences.length > 0 && (
            <span className="type-footnote tabular-nums text-muted-foreground">{experiences.length}</span>
          )}
        </div>

        {loading && (
          <div className="surface-card divide-y divide-hairline overflow-hidden" role="status" aria-label="Chargement des expériences">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                <div className="skeleton h-9 w-9 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-56 max-w-full" />
                  <div className="skeleton h-3 w-40 max-w-full" />
                </div>
              </div>
            ))}
            <span className="sr-only">Chargement…</span>
          </div>
        )}

        {error && (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center" role="alert">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Impossible de charger les expériences</p>
            <p className="type-callout mt-1 text-muted-foreground">{error}</p>
          </div>
        )}

        {!loading && !error && experiences.length === 0 && (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
              <Briefcase className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Aucune expérience</p>
            <p className="type-callout mt-1 text-muted-foreground">Ajoutez votre premier poste pour l’afficher sur le portfolio.</p>
            <Button className="mt-5" onClick={() => router.push('/dashboard/experiences/new')}>
              <Plus aria-hidden="true" />
              Nouvelle expérience
            </Button>
          </div>
        )}

        {!loading && !error && experiences.length > 0 && (
          <ul className="surface-card divide-y divide-hairline overflow-hidden">
            {experiences.map((exp) => (
              <li key={exp.id} className="flex flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                    <Briefcase className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="type-headline">{exp.title}</p>
                    <p className="type-footnote text-muted-foreground">
                      {exp.company}
                      {exp.location && <> · {exp.location}</>}
                    </p>
                    <p className="type-footnote tabular-nums text-tertiary-foreground">
                      {exp.startDate && formatDate(exp.startDate)}
                      { exp.current?   " – En cours" : ` – ${formatDate(exp.endDate!)}`}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 pl-12 md:pl-0">
                  <Badge variant="secondary">{experienceTypeLabels[exp.type] ?? exp.type}</Badge>
                  {exp.current && <Badge variant="default">En poste</Badge>}
                  <div className="ml-1 flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Modifier ${exp.title}`}
                      onClick={() => router.push(`/dashboard/experiences/${exp.id}`)}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Supprimer ${exp.title}`}
                      className="text-destructive hover:bg-destructive/10"
                      onClick={()=>handleDelete(exp.id)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
