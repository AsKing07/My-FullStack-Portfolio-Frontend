'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppWindow, ArrowLeftRight, Check, Eye, Info, PencilLine, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button_component';
import { McpService, McpConsentRequest, getApiErrorMessage } from '@/services/mcp.service';

const WRITE_SCOPE = 'portfolio:write';

/** Cadre de la page de consentement : carte étroite centrée dans la zone de contenu. */
function ConsentFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center py-6">
      <div className="surface-card w-full max-w-md p-7 sm:p-8">{children}</div>
    </div>
  );
}

function ConsentSkeleton() {
  return (
    <ConsentFrame>
      <div className="flex flex-col items-center gap-4" aria-busy="true">
        <div className="skeleton h-14 w-40 rounded-2xl" />
        <div className="skeleton h-6 w-64" />
        <div className="skeleton h-4 w-52" />
        <div className="skeleton mt-4 h-24 w-full rounded-xl" />
        <div className="skeleton h-24 w-full rounded-xl" />
        <span className="sr-only">Chargement de la demande…</span>
      </div>
    </ConsentFrame>
  );
}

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
      <ConsentFrame>
        <div className="flex flex-col items-center text-center" role="alert">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive dark:bg-destructive/15">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 type-title3">Autorisation impossible</h1>
          <p className="mt-1.5 type-callout text-muted-foreground">{error}</p>
        </div>
      </ConsentFrame>
    );
  }

  if (!details) {
    return <ConsentSkeleton />;
  }

  const writeRequested = details.scopes.includes(WRITE_SCOPE);

  return (
    <ConsentFrame>
      {/* Identité : application cliente ↔ portfolio */}
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="flex h-14 w-14 items-center justify-center rounded-[1rem] bg-secondary text-secondary-foreground">
            <AppWindow className="h-7 w-7" />
          </span>
          <ArrowLeftRight className="h-4 w-4 text-tertiary-foreground" />
          <span className="flex h-14 w-14 items-center justify-center rounded-[1rem] bg-foreground text-[1.125rem] font-semibold tracking-[-0.01em] text-background">
            CS
          </span>
        </div>
        <h1 className="mt-5 type-title3">
          <span className="break-words">{details.clientName}</span> souhaite accéder à votre portfolio
        </h1>
        <p className="mt-1.5 type-callout text-muted-foreground">
          Cette application demande à accéder à l&apos;espace admin via MCP.
        </p>
      </div>

      {/* Provenance de la demande */}
      <dl className="mt-6 divide-y divide-hairline rounded-xl bg-foreground/[0.03] type-footnote dark:bg-white/[0.04]">
        <div className="flex items-baseline justify-between gap-4 px-4 py-2.5">
          <dt className="shrink-0 text-muted-foreground">Retour vers</dt>
          <dd className="min-w-0 break-all text-right font-medium">{details.redirectHost}</dd>
        </div>
        {details.clientUri && (
          <div className="flex items-baseline justify-between gap-4 px-4 py-2.5">
            <dt className="shrink-0 text-muted-foreground">Site de l&apos;application</dt>
            <dd className="min-w-0 break-all text-right">{details.clientUri}</dd>
          </div>
        )}
      </dl>
      <p className="mt-2.5 flex items-start gap-1.5 type-footnote text-muted-foreground">
        <Info className="mt-px h-3.5 w-3.5 shrink-0 text-tertiary-foreground" aria-hidden="true" />
        <span>
          N&apos;autorisez que si vous venez vous-même de lancer cette connexion et que l&apos;adresse de retour
          correspond bien à votre application (ex : claude.ai).
        </span>
      </p>

      {/* Droits */}
      <div className="mt-6">
        <h2 className="mb-2 type-footnote font-medium text-muted-foreground">Droits accordés</h2>
        <ul className="divide-y divide-hairline rounded-xl border border-hairline">
          <li className="flex items-start gap-3 px-4 py-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-fill text-primary-foreground">
              <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 type-callout font-medium">
                <Eye className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                Lecture
              </span>
              <span className="block type-footnote text-muted-foreground">
                Lire le contenu du portfolio (projets, certifications, articles, messages…)
              </span>
            </span>
          </li>
          {writeRequested && (
            <li>
              <label className="flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors duration-150 hover:bg-foreground/[0.03]">
                <input
                  type="checkbox"
                  checked={allowWrite}
                  onChange={e => setAllowWrite(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--primary)]"
                  aria-describedby="mcp-write-scope-hint"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 type-callout font-medium">
                    <PencilLine className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                    Écriture
                  </span>
                  <span id="mcp-write-scope-hint" className="block type-footnote text-muted-foreground">
                    Créer et modifier du contenu (jamais de suppression ni d&apos;envoi d&apos;email)
                  </span>
                </span>
              </label>
            </li>
          )}
        </ul>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3">
        <Button variant="secondary" size="lg" disabled={submitting !== null} onClick={() => decide(false)}>
          {submitting === 'deny' ? 'Refus…' : 'Refuser'}
        </Button>
        <Button size="lg" disabled={submitting !== null} onClick={() => decide(true)}>
          {submitting === 'approve' ? 'Autorisation…' : 'Autoriser'}
        </Button>
      </div>
    </ConsentFrame>
  );
}

export default function McpAuthorizePage() {
  return (
    <Suspense fallback={<ConsentSkeleton />}>
      <ConsentContent />
    </Suspense>
  );
}
