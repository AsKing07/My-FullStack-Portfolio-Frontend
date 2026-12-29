'use client';

import { useState, useId } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCertifications } from '@/hooks/useCertifications';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { Input } from '@/components/ui/form/input_component';
import { springs } from '@/components/ui/motion';
import { Plus, Pencil, Trash2, Linkedin, Check, X, Search, Layers, Award, CornerDownRight, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { cn, formatDate } from '@/lib/utils';
import { buildLinkedInAddCertificationUrl } from '@/lib/linkedin';
import { Certification } from '@/types/Certification/Certification';


import { SegmentedControl } from '@/components/ui/segmented_control';
const chipClassName = (active: boolean) =>
  cn(
    'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 type-footnote font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.97]',
    active
      ? 'bg-primary/10 text-primary dark:bg-primary/15'
      : 'bg-foreground/[0.05] text-muted-foreground hover:bg-foreground/[0.08] hover:text-foreground'
  );

type TypeFilter = 'all' | 'standalone' | 'parent' | 'child';

export default function CertificationsPage() {
  const router = useRouter();
  const { toast } = useToast();
  // limit relevé pour ne pas perdre de certifications hors de la première page
  // (pas de pagination UI ici pour l'instant) — pertinent surtout depuis l'ajout
  // des sous-certifications qui font grossir la liste.
  const { certifications, loading, error, deleteCertification, updateCertification } = useCertifications({ limit: 200 });

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [groupByParent, setGroupByParent] = useState(false);
  // Suivi de la certif pour laquelle on affiche la confirmation LinkedIn en ligne
  // (un window.confirm() juste après window.open() apparaît souvent dans l'onglet
  // resté en arrière-plan, donc invisible pour l'utilisateur qui vient de basculer
  // sur le nouvel onglet LinkedIn — on utilise à la place un état affiché dans la page).
  const [confirmingLinkedInId, setConfirmingLinkedInId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cette certification ?')) {
      try {
        await deleteCertification(id);
        toast.success('Certification supprimée avec succès');
      } catch (err) {
        toast.error(`Erreur lors de la suppression : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
      }
    }
  };

  const handleAddToLinkedIn = (cert: Certification) => {
    window.open(buildLinkedInAddCertificationUrl(cert), '_blank', 'noopener,noreferrer');
    setConfirmingLinkedInId(cert.id);
  };

  const handleConfirmLinkedInAdded = async (cert: Certification, added: boolean) => {
    setConfirmingLinkedInId(null);
    if (!added) return;
    try {
      await updateCertification(cert.id, { ...cert, linkedinAddedAt: new Date() });
      toast.success('Marqué comme ajouté à LinkedIn');
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement");
    }
  };

  const matchesSearch = (cert: Certification) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return cert.name.toLowerCase().includes(q) || cert.issuer.toLowerCase().includes(q);
  };

  const matchesType = (cert: Certification) => {
    const isParent = !!(cert.children && cert.children.length > 0);
    const isChild = !!cert.parentId;
    switch (typeFilter) {
      case 'parent': return isParent;
      case 'child': return isChild;
      case 'standalone': return !isParent && !isChild;
      default: return true;
    }
  };

  const filtered = certifications.filter((c) => matchesSearch(c) && matchesType(c));
  const topLevelFiltered = filtered.filter((c) => !c.parentId);

  const renderRow = (cert: Certification, isChildRow = false) => {
    const isExpired = cert.expiryDate ? new Date(cert.expiryDate) < new Date() : false;
    const isConfirming = confirmingLinkedInId === cert.id;

    return (
      <div
        key={cert.id}
        className={cn(
          'flex flex-col gap-3 px-5 py-3.5 md:flex-row md:items-center md:justify-between',
          isChildRow && 'pl-10 sm:pl-12'
        )}
      >
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              'mt-0.5 flex shrink-0 items-center justify-center rounded-full',
              isChildRow ? 'h-7 w-7 text-tertiary-foreground' : 'h-9 w-9 bg-foreground/[0.05] text-muted-foreground'
            )}
          >
            {isChildRow ? (
              <CornerDownRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Award className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="type-headline">{cert.name}</p>
            <p className="type-footnote text-muted-foreground">
              {cert.issuer}
              <span className="tabular-nums"> · Obtenue le {formatDate(cert.issueDate)}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {cert.expiryDate ? (
                <Badge variant={isExpired ? 'destructive' : 'secondary'}>
                  {isExpired ? 'Expirée' : `Expire le ${formatDate(cert.expiryDate)}`}
                </Badge>
              ) : (
                <Badge variant="outline">Sans expiration</Badge>
              )}
              {cert.children && cert.children.length > 0 && (
                <Badge variant="default">
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  {cert.children.length} sous-certification(s)
                </Badge>
              )}
              {cert.parent && (
                <Badge variant="secondary">Sous-certif de : {cert.parent.name}</Badge>
              )}
              {cert.linkedinAddedAt && (
                <Badge variant="success">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  LinkedIn ({formatDate(cert.linkedinAddedAt)})
                </Badge>
              )}
            </div>
          </div>
        </div>

        {isConfirming ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-full bg-primary/[0.06] py-1 pl-4 pr-1" role="status">
            <span className="type-footnote text-foreground">Ajoutée sur LinkedIn ?</span>
            <Button variant="tinted" size="sm" onClick={() => handleConfirmLinkedInAdded(cert, true)}>
              <Check aria-hidden="true" /> Oui
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleConfirmLinkedInAdded(cert, false)}>
              <X aria-hidden="true" /> Annuler
            </Button>
          </div>
        ) : (
          <div className={cn('flex shrink-0 items-center', isChildRow ? 'pl-10 md:pl-0' : 'pl-12 md:pl-0')}>
            <Button
              variant="ghost"
              size="icon"
              title={cert.linkedinAddedAt ? 'Ajouter quand même à LinkedIn' : 'Ajouter à LinkedIn'}
              aria-label={cert.linkedinAddedAt ? `Ajouter quand même ${cert.name} à LinkedIn` : `Ajouter ${cert.name} à LinkedIn`}
              onClick={() => handleAddToLinkedIn(cert)}
            >
              <Linkedin aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Modifier ${cert.name}`}
              onClick={() => router.push(`/dashboard/certifications/${cert.id}`)}
            >
              <Pencil aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Supprimer ${cert.name}`}
              className="text-destructive hover:bg-destructive/10"
              onClick={() => handleDelete(cert.id)}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Certifications</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Certificats, badges et leur publication sur LinkedIn.
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/certifications/new')} className="self-start sm:self-auto">
          <Plus aria-hidden="true" />
          Nouvelle certification
        </Button>
      </div>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Rechercher par nom ou organisme"
            placeholder="Rechercher par nom ou organisme..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-full pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="max-w-full overflow-x-auto">
            <SegmentedControl<TypeFilter>
              label="Type de certification"
              value={typeFilter}
              onChange={setTypeFilter}
              options={[
                { value: 'all', label: 'Toutes' },
                { value: 'standalone', label: 'Indépendantes' },
                { value: 'parent', label: 'Globales' },
                { value: 'child', label: 'Sous-certifications' },
              ]}
            />
          </div>
          <button
            type="button"
            aria-pressed={groupByParent}
            onClick={() => setGroupByParent((v) => !v)}
            className={chipClassName(groupByParent)}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Grouper par parent
          </button>
        </div>
      </div>

      <section aria-labelledby="certifications-heading">
        <div className="mb-2 flex items-baseline justify-between px-1">
          <h2 id="certifications-heading" className="type-headline">Liste des certifications</h2>
          {!loading && !error && (
            <span className="type-footnote tabular-nums text-muted-foreground" aria-live="polite">
              {filtered.length !== certifications.length ? `${filtered.length}/${certifications.length}` : certifications.length}
            </span>
          )}
        </div>

        {loading ? (
          <div className="surface-card divide-y divide-hairline overflow-hidden" role="status" aria-label="Chargement des certifications">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3.5">
                <div className="skeleton h-9 w-9 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-64 max-w-full" />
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
            <p className="type-headline">Impossible de charger les certifications</p>
            <p className="type-callout mt-1 text-muted-foreground">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
              <Award className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="type-headline">{certifications.length === 0 ? 'Aucune certification' : 'Aucun résultat'}</p>
            <p className="type-callout mt-1 text-muted-foreground">
              {certifications.length === 0
                ? 'Ajoutez votre première certification pour l’afficher sur le portfolio.'
                : 'Aucune certification ne correspond aux filtres.'}
            </p>
            {certifications.length === 0 && (
              <Button className="mt-5" onClick={() => router.push('/dashboard/certifications/new')}>
                <Plus aria-hidden="true" />
                Nouvelle certification
              </Button>
            )}
          </div>
        ) : groupByParent ? (
          topLevelFiltered.length === 0 ? (
            <div className="surface-card px-5 py-6">
              <p className="type-callout text-muted-foreground">Aucune certification globale ne correspond aux filtres.</p>
            </div>
          ) : (
            <ul className="surface-card divide-y divide-hairline overflow-hidden">
              {topLevelFiltered.map((parent) => (
                <li key={parent.id}>
                  {renderRow(parent)}
                  {parent.children && parent.children.length > 0 && (
                    <div className="divide-y divide-hairline border-t border-hairline bg-foreground/[0.015]">
                      {parent.children.map((child) => renderRow(child, true))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )
        ) : (
          <div className="surface-card divide-y divide-hairline overflow-hidden">
            {filtered.map((cert) => renderRow(cert))}
          </div>
        )}
      </section>
    </div>
  );
}
