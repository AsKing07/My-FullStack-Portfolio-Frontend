'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plug, ShieldAlert, Eye, PencilLine } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card_component';
import { Button } from '@/components/ui/button_component';
import { McpService, McpConsentRequest, getApiErrorMessage } from '@/services/mcp.service';

const WRITE_SCOPE = 'portfolio:write';

function ConsentContent() {
  const searchParams = useSearchParams();
  const request = searchParams.get('request');

  const [details, setDetails] = useState<McpConsentRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [allowWrite, setAllowWrite] = useState(true);
  const [submitting, setSubmitting] = useState<'approve' | 'deny' | null>(null);

  useEffect(() => {
    if (!request) {
      setError('Aucune demande d\'autorisation. Lancez la connexion depuis votre client MCP.');
      return;
    }
    McpService.getConsentRequest(request)
      .then(setDetails)
      .catch(err => setError(getApiErrorMessage(err, 'Demande d\'autorisation invalide ou expirée.')));
  }, [request]);

  const decide = async (approve: boolean) => {
    if (!request) return;
    setSubmitting(approve ? 'approve' : 'deny');
    try {
      const redirectUrl = await McpService.submitDecision({ request, approve, allowWrite });
      // Retour vers l'application cliente avec le code d'autorisation (ou le refus)
      window.location.href = redirectUrl;
    } catch (err) {
      setError(getApiErrorMessage(err, 'Erreur lors de l\'enregistrement de votre décision.'));
      setSubmitting(null);
    }
  };

  if (error) {
    return (
      <Card className="max-w-xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-destructive" />
            Autorisation impossible
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!details) {
    return <div className="p-8 text-muted-foreground">Chargement de la demande...</div>;
  }

  const writeRequested = details.scopes.includes(WRITE_SCOPE);

  return (
    <Card className="max-w-xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plug className="w-5 h-5" />
          Autoriser l&apos;accès à votre portfolio ?
        </CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground">{details.clientName}</span> demande à accéder à l&apos;espace
          admin via MCP.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-md border p-4 space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Retour vers : </span>
            <span className="font-medium break-all">{details.redirectHost}</span>
          </p>
          {details.clientUri && (
            <p>
              <span className="text-muted-foreground">Site de l&apos;application : </span>
              <span className="break-all">{details.clientUri}</span>
            </p>
          )}
          <p className="text-muted-foreground pt-1">
            N&apos;autorisez que si vous venez vous-même de lancer cette connexion et que l&apos;adresse de retour
            correspond bien à votre application (ex: claude.ai).
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Droits accordés</p>
          <div className="flex items-start gap-3 text-sm">
            <Eye className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Lire le contenu du portfolio (projets, certifications, articles, messages...)</span>
          </div>
          {writeRequested && (
            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={allowWrite}
                onChange={e => setAllowWrite(e.target.checked)}
                className="mt-1"
              />
              <span className="flex items-start gap-2">
                <PencilLine className="w-4 h-4 mt-0.5 shrink-0" />
                Créer et modifier du contenu (jamais de suppression ni d&apos;envoi d&apos;email)
              </span>
            </label>
          )}
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" disabled={submitting !== null} onClick={() => decide(false)}>
            {submitting === 'deny' ? 'Refus...' : 'Refuser'}
          </Button>
          <Button disabled={submitting !== null} onClick={() => decide(true)}>
            {submitting === 'approve' ? 'Autorisation...' : 'Autoriser'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function McpAuthorizePage() {
  return (
    <Suspense fallback={<div className="p-8 text-muted-foreground">Chargement...</div>}>
      <ConsentContent />
    </Suspense>
  );
}
