'use client';

import { useRouter } from 'next/navigation';
import { useEducations } from '@/hooks/useEducations';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { Plus, Pencil, Trash2, GraduationCap, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { formatDate } from '@/lib/utils';

export default function EducationPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { educations, loading, error, deleteEducation } = useEducations();

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cette formation ?')) {
      try {
        await deleteEducation(id);
        toast.success('Formation supprimée avec succès');
      } catch (err) {
        toast.error(`Erreur lors de la suppression : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Formations</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Diplômes et cursus affichés dans votre parcours.
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/education/new')} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouvelle formation
        </Button>
      </div>

      <section aria-labelledby="education-heading">
        <div className="mb-2 flex items-baseline justify-between px-1">
          <h2 id="education-heading" className="type-headline">Liste des formations</h2>
          {!loading && !error && educations.length > 0 && (
            <span className="type-footnote tabular-nums text-muted-foreground">{educations.length}</span>
          )}
        </div>

        {loading ? (
          <div className="surface-card divide-y divide-hairline overflow-hidden" role="status" aria-label="Chargement des formations">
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
        ) : error ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center" role="alert">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Impossible de charger les formations</p>
            <p className="type-callout mt-1 text-muted-foreground">{error}</p>
          </div>
        ) : educations.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">Aucune formation</p>
            <p className="type-callout mt-1 text-muted-foreground">Ajoutez votre premier diplôme pour l’afficher sur le portfolio.</p>
            <Button className="mt-5" onClick={() => router.push('/dashboard/education/new')}>
              <Plus aria-hidden="true" />
              Nouvelle formation
            </Button>
          </div>
        ) : (
          <ul className="surface-card divide-y divide-hairline overflow-hidden">
            {educations.map((edu) => (
              <li key={edu.id} className="flex flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                    <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="type-headline">{edu.degree}</p>
                    <p className="type-footnote text-muted-foreground">
                      {edu.school}
                      {edu.field && <> · {edu.field}</>}
                      {edu.location && <> · {edu.location}</>}
                    </p>
                    <p className="type-footnote tabular-nums text-tertiary-foreground">
                      {edu.startDate && formatDate(edu.startDate)}
                      {edu.endDate ? ` – ${formatDate(edu.endDate)}` : edu.current ? " – En cours" : ""}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 pl-12 md:pl-0">
                  {edu.current && <Badge variant="default">En cours</Badge>}
                  {edu.grade && <Badge variant="secondary">{edu.grade}</Badge>}
                  <div className="ml-1 flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Modifier ${edu.degree}`}
                      onClick={() => router.push(`/dashboard/education/${edu.id}`)}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Supprimer ${edu.degree}`}
                      className="text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(edu.id)}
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
