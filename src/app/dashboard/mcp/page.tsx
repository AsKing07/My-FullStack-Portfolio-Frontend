'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plug, KeyRound, Copy, Check, ShieldCheck, AppWindow, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card_component';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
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
    <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="shrink-0">
      {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
      {copied ? 'Copié' : label}
    </Button>
  );
}

function StatusBadge({ revokedAt, expiresAt }: { revokedAt: string | null; expiresAt?: string | null }) {
  if (revokedAt) return <Badge variant="destructive">Révoqué</Badge>;
  if (expiresAt && new Date(expiresAt) <= new Date()) return <Badge variant="secondary">Expiré</Badge>;
  return <Badge className="bg-green-600 hover:bg-green-600/80">Actif</Badge>;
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

  const RevokeControl = ({ kind, id }: { kind: 'token' | 'grant'; id: string }) =>
    confirmingId === id ? (
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Confirmer ?</span>
        <Button size="sm" variant="destructive" disabled={revokingId === id} onClick={() => handleRevoke(kind, id)}>
          {revokingId === id ? 'Révocation...' : 'Révoquer'}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setConfirmingId(null)}>
          Annuler
        </Button>
      </div>
    ) : (
      <Button size="sm" variant="outline" onClick={() => setConfirmingId(id)}>
        Révoquer
      </Button>
    );

  if (loading) {
    return <div className="p-8 text-muted-foreground">Chargement...</div>;
  }

  const claudeCodeCommand = `claude mcp add --transport http portfolio ${mcpUrl} --header "Authorization: Bearer ${createdToken?.token ?? '<VOTRE_JETON>'}"`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Plug className="w-6 h-6" />
          Accès MCP
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Permet à un assistant IA (Claude Code, Claude.ai, Claude Desktop...) de lire et de modifier le contenu de
          votre portfolio. Aucun outil de suppression ni d&apos;envoi d&apos;email n&apos;est exposé.
        </p>
      </div>

      {/* Connexion */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" />
            Se connecter
          </CardTitle>
          <CardDescription>Adresse du serveur MCP</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-md bg-muted px-3 py-2 text-sm break-all">{mcpUrl}</code>
            <CopyButton value={mcpUrl} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border p-4 space-y-2">
              <p className="font-medium">Claude.ai / Claude Desktop (OAuth)</p>
              <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-1">
                <li>Paramètres → Connecteurs → Ajouter un connecteur personnalisé.</li>
                <li>Collez l&apos;adresse ci-dessus.</li>
                <li>
                  Une page de ce dashboard s&apos;ouvre : vérifiez l&apos;application, puis autorisez (en lecture seule
                  ou en lecture + écriture).
                </li>
              </ol>
            </div>
            <div className="rounded-md border p-4 space-y-2">
              <p className="font-medium">Claude Code (jeton d&apos;API)</p>
              <p className="text-sm text-muted-foreground">Créez un jeton ci-dessous, puis exécutez :</p>
              <div className="flex items-start gap-2">
                <code className="flex-1 rounded-md bg-muted px-3 py-2 text-xs break-all">{claudeCodeCommand}</code>
                <CopyButton value={claudeCodeCommand} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jetons d'API */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="w-5 h-5" />
            Jetons d&apos;API
          </CardTitle>
          <CardDescription>
            Un jeton par appareil ou outil : vous pourrez ainsi en révoquer un sans couper les autres.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {createdToken && (
            <div className="rounded-md border border-amber-500/50 bg-amber-500/10 p-4 space-y-3">
              <p className="flex items-center gap-2 font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                Copiez ce jeton maintenant : il ne sera plus jamais affiché.
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded-md bg-background px-3 py-2 text-sm break-all">{createdToken.token}</code>
                <CopyButton value={createdToken.token} />
              </div>
              <Button variant="ghost" size="sm" onClick={() => setCreatedToken(null)}>
                J&apos;ai copié le jeton
              </Button>
            </div>
          )}

          <form onSubmit={handleCreate} className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
            <div className="space-y-1">
              <label htmlFor="mcp-token-name" className="text-sm font-medium">Nom</label>
              <input
                id="mcp-token-name"
                value={name}
                onChange={e => setName(e.target.value)}
                maxLength={100}
                placeholder="Claude Code - PC perso"
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="mcp-token-access" className="text-sm font-medium">Droits</label>
              <select
                id="mcp-token-access"
                value={access}
                onChange={e => setAccess(e.target.value as McpAccess)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="READ_WRITE">Lecture + écriture</option>
                <option value="READ">Lecture seule</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="mcp-token-expiry" className="text-sm font-medium">Expiration</label>
              <select
                id="mcp-token-expiry"
                value={expiresInDays === null ? 'never' : String(expiresInDays)}
                onChange={e => setExpiresInDays(e.target.value === 'never' ? null : Number(e.target.value))}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                {EXPIRY_OPTIONS.map(option => (
                  <option key={option.label} value={option.value === null ? 'never' : String(option.value)}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" disabled={creating}>
              {creating ? 'Création...' : 'Créer un jeton'}
            </Button>
          </form>

          {tokens.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun jeton pour le moment.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Nom</th>
                    <th className="py-2 pr-4 font-medium">Droits</th>
                    <th className="py-2 pr-4 font-medium">Créé le</th>
                    <th className="py-2 pr-4 font-medium">Dernière utilisation</th>
                    <th className="py-2 pr-4 font-medium">Expire le</th>
                    <th className="py-2 pr-4 font-medium">Statut</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {tokens.map(token => (
                    <tr key={token.id} className="border-b last:border-0">
                      <td className="py-2 pr-4">
                        <div className="font-medium">{token.name}</div>
                        <code className="text-xs text-muted-foreground">{token.tokenPrefix}…</code>
                      </td>
                      <td className="py-2 pr-4">{accessLabel(token.access)}</td>
                      <td className="py-2 pr-4">{formatDateTime(token.createdAt)}</td>
                      <td className="py-2 pr-4">{formatDateTime(token.lastUsedAt)}</td>
                      <td className="py-2 pr-4">{token.expiresAt ? formatDateTime(token.expiresAt) : 'Jamais'}</td>
                      <td className="py-2 pr-4">
                        <StatusBadge revokedAt={token.revokedAt} expiresAt={token.expiresAt} />
                      </td>
                      <td className="py-2 text-right">
                        {!token.revokedAt && <RevokeControl kind="token" id={token.id} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Applications connectées en OAuth */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AppWindow className="w-5 h-5" />
            Applications connectées (OAuth)
          </CardTitle>
          <CardDescription>
            Applications que vous avez autorisées depuis la page de consentement. Révoquer coupe immédiatement leur accès.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {grants.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune application connectée.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-2 pr-4 font-medium">Application</th>
                    <th className="py-2 pr-4 font-medium">Droits</th>
                    <th className="py-2 pr-4 font-medium">Autorisée le</th>
                    <th className="py-2 pr-4 font-medium">Dernière utilisation</th>
                    <th className="py-2 pr-4 font-medium">Statut</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {grants.map(grant => (
                    <tr key={grant.id} className="border-b last:border-0">
                      <td className="py-2 pr-4 font-medium">{grant.clientName || grant.clientId}</td>
                      <td className="py-2 pr-4">{accessLabel(grant.access)}</td>
                      <td className="py-2 pr-4">{formatDateTime(grant.createdAt)}</td>
                      <td className="py-2 pr-4">{formatDateTime(grant.lastUsedAt)}</td>
                      <td className="py-2 pr-4">
                        <StatusBadge revokedAt={grant.revokedAt} />
                      </td>
                      <td className="py-2 text-right">
                        {!grant.revokedAt && <RevokeControl kind="grant" id={grant.id} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
