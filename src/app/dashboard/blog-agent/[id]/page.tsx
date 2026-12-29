'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge_component';
import { Input } from '@/components/ui/form/input_component';
import { Button } from '@/components/ui/button_component';
import { ArrowLeft, Check, X, ArrowUp, Loader2, Wrench, FileQuestion, Lightbulb, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';
import {
  BlogAgentService,
  BlogDraftDetail,
  streamConsultMessage,
  ConsultMessage,
} from '@/services/blogAgent.service';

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

const readerClass =
  'whitespace-pre-wrap rounded-[0.625rem] border border-input bg-card px-4 py-3 text-[0.9375rem] leading-[1.6] text-foreground dark:bg-white/[0.04]';

export default function BlogAgentDraftPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [draft, setDraft] = useState<BlogDraftDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [messages, setMessages] = useState<ConsultMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    BlogAgentService.getDraft(id)
      .then((res) => setDraft(res.data.items))
      .catch(() => toast.error('Erreur lors du chargement du brouillon'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleAccept = async () => {
    setUpdating(true);
    try {
      await BlogAgentService.updateDraftStatus(id, 'ACCEPTED');
      const params = new URLSearchParams({
        draftId: id,
        title: draft?.title || '',
        titleFr: draft?.titleFr || '',
        excerpt: draft?.excerpt || '',
        excerptFr: draft?.excerptFr || '',
        content: draft?.content || '',
        contentFr: draft?.contentFr || '',
      });
      router.push(`/dashboard/blog/new?${params.toString()}`);
    } catch (err) {
      toast.error('Erreur lors de l\'acceptation du brouillon');
      setUpdating(false);
    }
  };

  const handleReject = async () => {
    setUpdating(true);
    try {
      const res = await BlogAgentService.updateDraftStatus(id, 'REJECTED');
      setDraft(res.data.items);
      toast.success('Brouillon rejeté');
    } catch (err) {
      toast.error('Erreur lors du rejet du brouillon');
    } finally {
      setUpdating(false);
    }
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    const nextMessages: ConsultMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages([...nextMessages, { role: 'assistant', content: '' }]);
    setInput('');
    setIsStreaming(true);

    try {
      await streamConsultMessage(nextMessages, (delta) => {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            content: updated[updated.length - 1].content + delta,
          };
          return updated;
        });
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la consultation de l\'agent');
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsStreaming(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6" role="status" aria-label="Chargement du brouillon">
        <div className="skeleton h-8 w-24 rounded-full" />
        <div className="space-y-3">
          <div className="skeleton h-9 w-2/3" />
          <div className="skeleton h-4 w-40" />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="surface-card space-y-3 p-6 lg:col-span-2">
            <div className="skeleton h-5 w-32" />
            <div className="skeleton h-72 w-full" />
          </div>
          <div className="surface-card h-[600px]" />
        </div>
        <span className="sr-only">Chargement...</span>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="surface-card mx-auto flex max-w-lg flex-col items-center px-6 py-14 text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="type-headline">Brouillon introuvable.</p>
        <Button variant="tinted" size="sm" className="mt-5" onClick={() => router.push('/dashboard/blog-agent')}>
          <ArrowLeft aria-hidden="true" />
          Retour
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/dashboard/blog-agent')}
          className="-ml-2 mb-3 text-primary hover:bg-primary/[0.08]"
        >
          <ArrowLeft aria-hidden="true" />
          Retour
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant={statusVariant[draft.status] ?? 'secondary'}>{statusLabel[draft.status]}</Badge>
              <span className="type-footnote tabular-nums text-tertiary-foreground">{formatDate(draft.createdAt)}</span>
            </div>
            <h1 className="type-title2">{draft.title}</h1>
            {draft.titleFr && <p className="type-callout mt-1 text-muted-foreground">{draft.titleFr}</p>}
          </div>
          {draft.status === 'PROPOSED' && (
            <div className="flex shrink-0 gap-2">
              <Button variant="secondary" onClick={handleReject} disabled={updating}>
                <X aria-hidden="true" />
                Rejeter
              </Button>
              <Button onClick={handleAccept} disabled={updating}>
                <Check aria-hidden="true" />
                Accepter et éditer
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="surface-card space-y-6 p-5 sm:p-6">
            {draft.sourcesSummary && (
              <div className="flex gap-3 rounded-xl bg-primary/[0.06] p-4">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="type-footnote mb-1 font-semibold">Pourquoi ce sujet ?</p>
                  <p className="type-callout text-muted-foreground">{draft.sourcesSummary}</p>
                </div>
              </div>
            )}

            <div>
              <h2 className="type-headline mb-2">Contenu (EN)</h2>
              <div className={readerClass}>
                {draft.content}
              </div>
            </div>

            {draft.contentFr && (
              <div>
                <h2 className="type-headline mb-2">Contenu (FR)</h2>
                <div className={readerClass}>
                  {draft.contentFr}
                </div>
              </div>
            )}
          </section>

          <section className="surface-card p-5 sm:p-6">
            <h2 className="type-headline mb-4 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              Trace des outils utilisés
            </h2>
            {!draft.toolTrace.length ? (
              <p className="type-callout text-muted-foreground">Aucune trace disponible.</p>
            ) : (
              <ol className="divide-y divide-hairline">
                {draft.toolTrace.map((entry, index) => (
                  <li key={index} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="type-caption mt-0.5 w-5 shrink-0 text-right tabular-nums text-tertiary-foreground">
                      {index + 1}
                    </span>
                    <span className="shrink-0 rounded-md bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-xs">{entry.tool}</span>
                    <span className="type-callout min-w-0 text-muted-foreground">{entry.summary}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div>
          <section className="surface-card flex h-[600px] flex-col overflow-hidden lg:sticky lg:top-20" aria-labelledby="consult-title">
            <div className="border-b border-hairline px-5 py-4">
              <h2 id="consult-title" className="type-headline">Consulter l&apos;agent</h2>
              <p className="type-footnote mt-0.5 text-muted-foreground">
                Demandez-lui pourquoi il a proposé ce sujet, ou de réviser le contenu.
              </p>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4" aria-live="polite">
                {messages.length === 0 && (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="type-callout text-muted-foreground">Aucun message pour l&apos;instant.</p>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`type-callout max-w-[88%] whitespace-pre-wrap rounded-[1.125rem] px-3.5 py-2 ${
                      message.role === 'user'
                        ? 'ml-auto rounded-br-md bg-primary-fill text-primary-foreground'
                        : 'mr-auto rounded-bl-md bg-foreground/[0.06] text-foreground'
                    }`}
                  >
                    {message.content || (isStreaming && index === messages.length - 1 ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" aria-label="L'agent rédige sa réponse" />
                    ) : '')}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="flex items-center gap-2 border-t border-hairline px-3 py-3">
                <Input
                  type="text"
                  aria-label="Message à l'agent"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Votre message..."
                  disabled={isStreaming}
                  className="flex-1 rounded-full"
                />
                <Button
                  size="icon"
                  className="shrink-0"
                  onClick={handleSend}
                  disabled={isStreaming || !input.trim()}
                  aria-label="Envoyer"
                >
                  <ArrowUp aria-hidden="true" />
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
