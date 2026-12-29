'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Switch } from '@radix-ui/themes';
import { Badge } from '@/components/ui/badge_component';
import { Button } from '@/components/ui/button_component';
import { Bot, Coins, Database, Sparkles, RefreshCw, ChevronRight, CalendarClock, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';
import { BlogAgentService, BlogDraftListItem, BlogAgentUsageStats } from '@/services/blogAgent.service';

const formatCost = (value: number) => `$${value.toFixed(4)}`;
const formatTokens = (value: number) => value.toLocaleString('en-US');

const statusLabel: Record<string, string> = {
  PROPOSED: 'Proposé',
  ACCEPTED: 'Accepté',
  REJECTED: 'Rejeté',
};

const statusVariant: Record<string, 'default' | 'success' | 'destructive'> = {
  PROPOSED: 'default',
  ACCEPTED: 'success',
  REJECTED: 'destructive',
};

export default function BlogAgentDashboardPage() {
  const [drafts, setDrafts] = useState<BlogDraftListItem[]>([]);
  const [stats, setStats] = useState<BlogAgentUsageStats | null>(null);
  const [cronEnabled, setCronEnabled] = useState(true);
  const [updatingCron, setUpdatingCron] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = async () => {
    try {
      const [draftsRes, usageRes, statusRes] = await Promise.all([
        BlogAgentService.getDrafts(),
        BlogAgentService.getUsage(),
        BlogAgentService.getStatus(),
      ]);
      setDrafts(draftsRes.data.items);
      setStats(usageRes.data.items);
      setCronEnabled(statusRes.data.items.enabled);
    } catch (err) {
      toast.error('Erreur lors du chargement des données de l\'agent');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCron = async (checked: boolean) => {
    setUpdatingCron(true);
    try {
      const res = await BlogAgentService.setEnabled(checked);
      setCronEnabled(res.data.items.enabled);
      toast.success(checked ? 'Génération automatique activée' : 'Génération automatique désactivée');
    } catch (err) {
      toast.error(`Erreur : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    } finally {
      setUpdatingCron(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await BlogAgentService.generate();
      toast.success(`Nouveau brouillon proposé : "${res.data.items.title}"`);
      await load();
    } catch (err) {
      toast.error(`Erreur : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-label="Chargement de l'agent">
        <div className="space-y-3">
          <div className="skeleton h-10 w-80 max-w-full" />
          <div className="skeleton h-5 w-96 max-w-full" />
        </div>
        <div className="surface-card h-20" />
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="surface-card space-y-3 p-5">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="skeleton h-6 w-20" />
            </div>
          ))}
        </div>
        <span className="sr-only">Chargement...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="type-title1">Agent de rédaction du blog</h1>
          <p className="type-callout mt-2 text-muted-foreground">
            Brouillons d&apos;articles proposés par l&apos;agent IA, à relire avant publication.
          </p>
        </div>
        <Button onClick={handleGenerate} disabled={generating} className="self-start sm:self-auto">
          {generating ? (
            <>
              <RefreshCw className="animate-spin" aria-hidden="true" />
              Génération en cours...
            </>
          ) : (
            <>
              <Sparkles aria-hidden="true" />
              Générer maintenant
            </>
          )}
        </Button>
      </div>

      {/* Réglage : génération automatique */}
      <div className="surface-card">
        <label
          htmlFor="cron-switch"
          className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4"
        >
          <span className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="type-headline block">
                Génération automatique {cronEnabled ? 'activée' : 'désactivée'}
              </span>
              <span className="type-footnote block text-muted-foreground">
                Quand activée, un nouveau brouillon est proposé automatiquement toutes les deux semaines.
              </span>
            </span>
          </span>
          <Switch
            id="cron-switch"
            checked={cronEnabled}
            onCheckedChange={handleToggleCron}
            disabled={updatingCron}
            size="3"
          />
        </label>
      </div>

      {/* Usage */}
      <section aria-label="Consommation" className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <StatTile icon={Coins} label="Coût total estimé" value={formatCost(stats?.totalCost ?? 0)} />
        <StatTile icon={Coins} label="Coût (30 derniers jours)" value={formatCost(stats?.last30DaysCost ?? 0)} />
        <StatTile
          icon={Database}
          label="Tokens (in / out)"
          value={`${formatTokens(stats?.totalInputTokens ?? 0)} / ${formatTokens(stats?.totalOutputTokens ?? 0)}`}
          small
        />
        <StatTile icon={Bot} label="Appels enregistrés" value={String(stats?.totalMessages ?? 0)} />
      </section>

      {/* Brouillons */}
      <section aria-labelledby="drafts-title">
        <h2 id="drafts-title" className="type-headline mb-2 px-1">Brouillons proposés</h2>
        <div className="surface-card overflow-hidden">
          {!drafts.length ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                <Bot className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="type-headline">Aucun brouillon pour le moment</p>
              <p className="type-callout mt-1 max-w-md text-muted-foreground">
                L&apos;agent en génère un automatiquement toutes les deux semaines,
                ou cliquez sur &quot;Générer maintenant&quot;.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {drafts.map((draft) => (
                <li key={draft.id}>
                  <Link
                    href={`/dashboard/blog-agent/${draft.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-foreground/[0.03] active:bg-foreground/[0.06] focus-visible:bg-foreground/[0.05] focus-visible:outline-none"
                  >
                    <div className="min-w-0">
                      <p className="type-headline truncate">{draft.title}</p>
                      {draft.excerpt && (
                        <p className="type-callout line-clamp-1 text-muted-foreground">{draft.excerpt}</p>
                      )}
                      <p className="type-footnote mt-0.5 tabular-nums text-tertiary-foreground">
                        {formatDate(draft.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant={statusVariant[draft.status] ?? 'secondary'}>
                        {statusLabel[draft.status]}
                      </Badge>
                      <ChevronRight className="h-4 w-4 text-tertiary-foreground" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function StatTile({ icon: Icon, label, value, small }: { icon: LucideIcon; label: string; value: string; small?: boolean }) {
  return (
    <div className="surface-card flex flex-col gap-3 p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={`${small ? 'type-headline' : 'type-title2'} truncate tabular-nums`}>{value}</p>
        <p className="type-footnote mt-0.5 text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
