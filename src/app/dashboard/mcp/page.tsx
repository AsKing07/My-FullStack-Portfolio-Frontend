'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, AppWindow, Check, ChevronDown, Copy, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { Input } from '@/components/ui/form/input_component';
import { cn } from '@/lib/utils';
import {
  McpService,
  McpApiToken,
  McpCreatedToken,
  McpGrant,
  McpAccess,
  getApiErrorMessage,
} from '@/services/mcp.service';

const formatDateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
    : '—';

const accessLabel = (access: McpAccess) => (access === 'READ_WRITE' ? 'Lecture + écriture' : 'Lecture seule');

const EXPIRY_OPTIONS: { label: string; value: number | null }[] = [
  { label: '30 jours', value: 30 },
  { label: '90 jours', value: 90 },
  { label: '1 an', value: 365 },
  { label: 'Sans expiration', value: null },
];

/** Même aspect que le champ `Input`, pour les listes déroulantes natives. */
const selectClassName =
  'h-10 w-full appearance-none rounded-[0.625rem] border border-input bg-card pl-3.5 pr-9 text-[0.9375rem] tracking-[-0.006em] text-foreground shadow-[inset_0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 cursor-pointer dark:bg-white/[0.04]';

function CopyButton({ value, label = 'Copier' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Impossible de copier dans le presse-papiers');
    }
  };
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        aria-label={label}
        title={copied ? 'Copié' : label}
        className={cn('shrink-0', copied ? 'text-success hover:text-success' : 'text-muted-foreground hover:text-foreground')}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
      <span className="sr-only" aria-live="polite">{copied ? 'Copié dans le presse-papiers' : ''}</span>
    </>
  );
}

/** Valeur technique (adresse, commande, jeton) : champ monospacé en lecture seule, avec copie. */
function CodeField({ value, copyLabel, className }: { value: string; copyLabel: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex items-start gap-1 rounded-[0.625rem] border border-hairline bg-foreground/[0.04] py-0.5 pl-3.5 pr-0.5 dark:bg-white/[0.05]',
        className
      )}
    >
      <code className="min-w-0 flex-1 break-all py-2 font-mono text-[0.8125rem] leading-[1.45]">{value}</code>
      <CopyButton value={value} label={copyLabel} />
    </div>
  );
}

function StatusBadge({ revokedAt, expiresAt }: { revokedAt: string | null; expiresAt?: string | null }) {
  if (revokedAt) return <Badge variant="destructive">Révoqué</Badge>;
  if (expiresAt && new Date(expiresAt) <= new Date()) return <Badge variant="secondary">Expiré</Badge>;
  return <Badge variant="success">Actif</Badge>;
}

function SectionHeader({ id, title, description }: { id: string; title: string; description?: string }) {
  return (
    <div className="px-1">
      <h2 id={id} className="type-headline">{title}</h2>
      {description && <p className="mt-0.5 type-footnote text-muted-foreground">{description}</p>}
    </div>
  );
}

export default function McpAccessPage() {
  const [mcpUrl, setMcpUrl] = useState('');
  const [tokens, setTokens] = useState<McpApiToken[]>([]);
  const [grants, setGrants] = useState<McpGrant[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [access, setAccess] = useState<McpAccess>('READ_WRITE');
  const [expiresInDays, setExpiresInDays] = useState<number | null>(90);
  const [creating, setCreating] = useState(false);
  const [createdToken, setCreatedToken] = useState<McpCreatedToken | null>(null);

  // Confirmation en ligne avant révocation (id de l'élément concerné)
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [info, tokenList, grantList] = await Promise.all([
        McpService.getInfo(),
        McpService.listTokens(),
        McpService.listGrants(),
      ]);
      setMcpUrl(info.mcpUrl);
      setTokens(tokenList);
      setGrants(grantList);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors du chargement des accès MCP'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Donnez un nom au jeton (ex: Claude Code - PC perso)');
      return;
    }
    setCreating(true);
    try {
      const created = await McpService.createToken({ name: name.trim(), access, expiresInDays });
      setCreatedToken(created);
      setName('');
      await load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la création du jeton'));
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (kind: 'token' | 'grant', id: string) => {
    setRevokingId(id);
    try {
      if (kind === 'token') await McpService.revokeToken(id);
      else await McpService.revokeGrant(id);
      toast.success(kind === 'token' ? 'Jeton révoqué' : 'Accès de l\'application révoqué');
      setConfirmingId(null);
      // Inutile de continuer à afficher un jeton qui vient d'être révoqué
      if (createdToken?.id === id) setCreatedToken(null);
      await load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Erreur lors de la révocation'));
    } finally {
      setRevokingId(null);
    }
  };

  const RevokeControl = ({ kind, id, name }: { kind: 'token' | 'grant'; id: string; name: string }) =>
    confirmingId === id ? (
      <div className="flex items-center gap-1.5">
        <span className="type-footnote text-muted-foreground">Confirmer ?</span>
        <Button size="sm" variant="destructive" disabled={revokingId === id} onClick={() => handleRevoke(kind, id)}>
          {revokingId === id ? 'Révocation…' : 'Révoquer'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirmingId(null)}>
          Annuler
        </Button>
      </div>
    ) : (
      <Button size="sm" variant="secondary" onClick={() => setConfirmingId(id)} aria-label={`Révoquer ${name}`}>
        Révoquer
      </Button>
    );

  if (loading) {
    return (
      <div className="space-y-8" aria-busy="true">
        <div className="space-y-2">
          <div className="skeleton h-9 w-48" />
          <div className="skeleton h-4 w-full max-w-xl" />
        </div>
        <div className="skeleton h-56 w-full rounded-2xl" />
        <div className="skeleton h-72 w-full rounded-2xl" />
        <span className="sr-only">Chargement…</span>
      </div>
    );
  }

  const claudeCodeCommand = `claude mcp add --transport http portfolio ${mcpUrl} --header "Authorization: Bearer ${createdToken?.token ?? '<VOTRE_JETON>'}"`;

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-1">
        <h1 className="type-title1">Accès MCP</h1>
        <p className="max-w-2xl type-callout text-muted-foreground">
          Permet à un assistant IA (Claude Code, Claude.ai, Claude Desktop…) de lire et de modifier le contenu de
          votre portfolio. Aucun outil de suppression ni d&apos;envoi d&apos;email n&apos;est exposé.
        </p>
      </div>

      {/* Connexion */}
      <section aria-labelledby="mcp-connect-title" className="space-y-3">
        <SectionHeader id="mcp-connect-title" title="Se connecter" description="Adresse du serveur MCP et marche à suivre selon l'outil." />
        <div className="surface-card divide-y divide-hairline">
          <div className="space-y-2 px-5 py-4">
            <p className="type-footnote font-medium">Adresse du serveur</p>
            <CodeField value={mcpUrl} copyLabel="Copier l'adresse du serveur" />
          </div>

          <div className="px-5 py-4">
            <p className="type-headline">Claude.ai / Claude Desktop</p>
            <p className="type-footnote text-tertiary-foreground">Connexion OAuth</p>
            <ol className="mt-3 space-y-1.5 type-callout text-muted-foreground">
              {[
                'Paramètres → Connecteurs → Ajouter un connecteur personnalisé.',
                "Collez l'adresse ci-dessus.",
                "Une page de ce tableau de bord s'ouvre : vérifiez l'application, puis autorisez (en lecture seule ou en lecture + écriture).",
              ].map((step, index) => (
                <li key={index} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-[0.6875rem] font-semibold text-foreground tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-3 px-5 py-4">
            <div>
              <p className="type-headline">Claude Code</p>
              <p className="type-footnote text-tertiary-foreground">Jeton d&apos;API : créez-en un ci-dessous, puis exécutez</p>
            </div>
            <CodeField value={claudeCodeCommand} copyLabel="Copier la commande Claude Code" />
          </div>
        </div>
      </section>

      {/* Jetons d'API */}
      <section aria-labelledby="mcp-tokens-title" className="space-y-3">
        <SectionHeader
          id="mcp-tokens-title"
          title="Jetons d'API"
          description="Un jeton par appareil ou outil : vous pourrez ainsi en révoquer un sans couper les autres."
        />

        {createdToken && (
          <div role="status" className="space-y-3 rounded-2xl border border-warning/30 bg-warning/10 p-5 dark:bg-warning/15">
            <p className="flex items-center gap-2 type-callout font-medium text-warning">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Copiez ce jeton maintenant : il ne sera plus jamais affiché.
            </p>
            <CodeField value={createdToken.token} copyLabel="Copier le jeton" className="bg-card dark:bg-card" />
            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setCreatedToken(null)}>
                J&apos;ai copié le jeton
              </Button>
            </div>
          </div>
        )}

        <div className="surface-card divide-y divide-hairline">
          <form onSubmit={handleCreate} className="space-y-4 px-5 py-5">
            <p className="type-headline">Nouveau jeton</p>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_12rem_11rem]">
              <div>
                <label htmlFor="mcp-token-name" className="mb-1.5 block type-footnote font-medium">Nom</label>
                <Input
                  id="mcp-token-name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  maxLength={100}
                  placeholder="Claude Code - PC perso"
                  autoComplete="off"
                />
              </div>
              <div>
                <label htmlFor="mcp-token-access" className="mb-1.5 block type-footnote font-medium">Droits</label>
                <div className="relative">
                  <select
                    id="mcp-token-access"
                    value={access}
                    onChange={e => setAccess(e.target.value as McpAccess)}
                    className={selectClassName}
                  >
                    <option value="READ_WRITE">Lecture + écriture</option>
                    <option value="READ">Lecture seule</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground" aria-hidden="true" />
                </div>
              </div>
              <div>
                <label htmlFor="mcp-token-expiry" className="mb-1.5 block type-footnote font-medium">Expiration</label>
                <div className="relative">
                  <select
                    id="mcp-token-expiry"
                    value={expiresInDays === null ? 'never' : String(expiresInDays)}
                    onChange={e => setExpiresInDays(e.target.value === 'never' ? null : Number(e.target.value))}
                    className={selectClassName}
                  >
                    {EXPIRY_OPTIONS.map(option => (
                      <option key={option.label} value={option.value === null ? 'never' : String(option.value)}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground" aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" disabled={creating}>
                {creating ? 'Création…' : 'Créer un jeton'}
              </Button>
            </div>
          </form>

          {tokens.length === 0 ? (
            <div className="flex items-center gap-3 px-5 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="type-callout text-muted-foreground">Aucun jeton pour le moment.</p>
            </div>
          ) : (
            <ul aria-label="Jetons existants" className="divide-y divide-hairline">
              {tokens.map(token => (
                <li
                  key={token.id}
                  className={cn(
                    'flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between',
                    token.revokedAt && 'bg-foreground/[0.02]'
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/15">
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate type-headline">{token.name}</p>
                        <StatusBadge revokedAt={token.revokedAt} expiresAt={token.expiresAt} />
                      </div>
                      <p className="type-footnote text-muted-foreground">
                        <code className="font-mono">{token.tokenPrefix}…</code> · {accessLabel(token.access)}
                      </p>
                      <p className="type-footnote text-tertiary-foreground tabular-nums">
                        Créé le {formatDateTime(token.createdAt)} · Dernière utilisation : {formatDateTime(token.lastUsedAt)} ·
                        Expire : {token.expiresAt ? formatDateTime(token.expiresAt) : 'Jamais'}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 justify-end">
                    {!token.revokedAt && <RevokeControl kind="token" id={token.id} name={token.name} />}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Applications connectées en OAuth */}
      <section aria-labelledby="mcp-grants-title" className="space-y-3">
        <SectionHeader
          id="mcp-grants-title"
          title="Applications connectées"
          description="Applications autorisées en OAuth depuis la page de consentement. Révoquer coupe immédiatement leur accès."
        />
        <div className="surface-card">
          {grants.length === 0 ? (
            <div className="flex items-center gap-3 px-5 py-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                <AppWindow className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="type-callout text-muted-foreground">Aucune application connectée.</p>
            </div>
          ) : (
            <ul aria-label="Applications autorisées" className="divide-y divide-hairline">
              {grants.map(grant => (
                <li
                  key={grant.id}
                  className={cn(
                    'flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between',
                    grant.revokedAt && 'bg-foreground/[0.02]'
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.625rem] bg-secondary text-secondary-foreground">
                      <AppWindow className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate type-headline">{grant.clientName || grant.clientId}</p>
                        <StatusBadge revokedAt={grant.revokedAt} />
                      </div>
                      <p className="type-footnote text-muted-foreground">{accessLabel(grant.access)}</p>
                      <p className="type-footnote text-tertiary-foreground tabular-nums">
                        Autorisée le {formatDateTime(grant.createdAt)} · Dernière utilisation : {formatDateTime(grant.lastUsedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 justify-end">
                    {!grant.revokedAt && (
                      <RevokeControl kind="grant" id={grant.id} name={grant.clientName || grant.clientId} />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
