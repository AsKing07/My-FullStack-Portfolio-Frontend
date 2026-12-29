'use client';

import { useEffect, useState } from 'react';
import { Switch } from '@radix-ui/themes';
import { Coins, Database, MessageSquare, MessagesSquare, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';
import { ChatbotAdminService, ChatbotUsageStats } from '@/services/chatbot.service';

const formatCost = (value: number) => `$${value.toFixed(4)}`;
const formatTokens = (value: number) => value.toLocaleString('en-US');

export default function ChatbotDashboardPage() {
  const [enabled, setEnabled] = useState(false);
  const [stats, setStats] = useState<ChatbotUsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [statusRes, usageRes] = await Promise.all([
          ChatbotAdminService.getStatus(),
          ChatbotAdminService.getUsage(),
        ]);
        setEnabled(statusRes.data.items.enabled);
        setStats(usageRes.data.items);
      } catch (err) {
        toast.error('Erreur lors du chargement des données du chatbot');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleToggle = async (checked: boolean) => {
    setUpdating(true);
    try {
      const res = await ChatbotAdminService.setEnabled(checked);
      setEnabled(res.data.items.enabled);
      toast.success(checked ? 'Chatbot activé' : 'Chatbot désactivé');
    } catch (err) {
      toast.error(`Erreur : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="space-y-2">
          <div className="skeleton h-9 w-56" />
          <div className="skeleton h-4 w-80" />
        </div>
        <div className="skeleton h-[4.5rem] w-full rounded-2xl" />
        <div className="skeleton h-28 w-full rounded-2xl" />
        <div className="skeleton h-64 w-full rounded-2xl" />
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }

  const statItems = [
    { label: 'Messages échangés', value: String(stats?.totalMessages ?? 0), icon: MessageSquare },
    { label: 'Coût total estimé', value: formatCost(stats?.totalCost ?? 0), icon: Wallet },
    { label: 'Coût (30 derniers jours)', value: formatCost(stats?.last30DaysCost ?? 0), icon: Coins },
    {
      label: 'Tokens (entrée / sortie)',
      value: `${formatTokens(stats?.totalInputTokens ?? 0)} / ${formatTokens(stats?.totalOutputTokens ?? 0)}`,
      icon: Database,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="type-title1">Chatbot</h1>
        <p className="type-callout text-muted-foreground">
          Assistant du portfolio public : disponibilité et consommation de l&apos;API.
        </p>
      </div>

      {/* Statut */}
      <section aria-labelledby="chatbot-status-title" className="space-y-2">
        <h2 id="chatbot-status-title" className="px-1 type-footnote font-medium text-muted-foreground">
          Statut
        </h2>
        <div className="surface-card divide-y divide-hairline">
          <div className="flex items-center justify-between gap-6 px-5 py-3.5">
            <div className="min-w-0">
              <p id="chatbot-toggle-label" className="type-body">Afficher le chatbot sur le portfolio</p>
              <p id="chatbot-toggle-hint" className="type-footnote text-muted-foreground">
                {enabled ? 'Activé' : 'Désactivé'} · Quand désactivé, la bulle de chat disparaît du portfolio public.
              </p>
            </div>
            <Switch
              checked={enabled}
              onCheckedChange={handleToggle}
              disabled={updating}
              size="2"
              aria-labelledby="chatbot-toggle-label"
              aria-describedby="chatbot-toggle-hint"
            />
          </div>
        </div>
      </section>

      {/* Consommation */}
      <section aria-labelledby="chatbot-usage-title" className="space-y-2">
        <h2 id="chatbot-usage-title" className="px-1 type-footnote font-medium text-muted-foreground">
          Consommation
        </h2>
        <dl className="surface-card grid grid-cols-1 divide-y divide-hairline sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {statItems.map(({ label, value, icon: Icon }, index) => (
            <div
              key={label}
              className={[
                'flex flex-col gap-2 px-5 py-4',
                index % 2 === 1 ? 'sm:border-l sm:border-hairline' : '',
                index >= 2 ? 'sm:border-t sm:border-hairline lg:border-t-0' : '',
                index === 2 ? 'lg:border-l lg:border-hairline' : '',
              ].join(' ')}
            >
              <dt className="flex items-center gap-1.5 type-footnote text-muted-foreground">
                <Icon className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                {label}
              </dt>
              <dd className="type-title3 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Échanges récents */}
      <section aria-labelledby="chatbot-recent-title" className="space-y-2">
        <h2 id="chatbot-recent-title" className="px-1 type-footnote font-medium text-muted-foreground">
          Échanges récents
        </h2>
        {!stats?.recent.length ? (
          <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
              <MessagesSquare className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-4 type-headline">Aucun échange</p>
            <p className="mt-1 type-callout text-muted-foreground">Aucun échange enregistré pour le moment.</p>
          </div>
        ) : (
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full type-callout tabular-nums">
                <thead>
                  <tr className="border-b border-hairline text-left type-footnote text-muted-foreground">
                    <th scope="col" className="px-5 py-2.5 font-medium">Date</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">Tokens entrée</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">Tokens sortie</th>
                    <th scope="col" className="px-3 py-2.5 text-right font-medium">Cache (lu / écrit)</th>
                    <th scope="col" className="px-5 py-2.5 text-right font-medium">Coût</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {stats.recent.map((entry) => (
                    <tr key={entry.id} className="transition-colors duration-150 hover:bg-foreground/[0.03]">
                      <td className="whitespace-nowrap px-5 py-3">{formatDate(entry.createdAt)}</td>
                      <td className="px-3 py-3 text-right">{formatTokens(entry.inputTokens)}</td>
                      <td className="px-3 py-3 text-right">{formatTokens(entry.outputTokens)}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-right text-muted-foreground">
                        {formatTokens(entry.cacheReadTokens)} / {formatTokens(entry.cacheCreationTokens)}
                      </td>
                      <td className="px-5 py-3 text-right font-medium">{formatCost(entry.estimatedCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
