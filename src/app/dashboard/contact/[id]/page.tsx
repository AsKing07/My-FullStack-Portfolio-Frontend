'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useContacts } from '@/hooks/useContact';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { TextArea } from '@radix-ui/themes';
import {
  ArrowLeft,
  Building2,
  Globe,
  Info,
  Phone,
  Reply,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';
import { ContactStatus } from '@/types/Contact/Contact';
import { LoadingSpinner } from '@/components/ui/loading_spinner';

const replySchema = z.object({
  reply: z.string().min(10, 'La réponse doit contenir au moins 10 caractères'),
});

type ReplyFormValues = z.infer<typeof replySchema>;

export default function ContactDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { getContactById, replyToContact, markAsRead, loading } = useContacts();
  const [contact, setContact] = useState<any>(null);
  const [loadingContact, setLoadingContact] = useState(true);

  const form = useForm<ReplyFormValues>({
    resolver: zodResolver(replySchema),
    defaultValues: {
      reply: '',
    },
  });

  // Charger les données du contact
  useEffect(() => {
    async function fetchContact() {
      try {
        const contactData = await getContactById(params.id as string);
        if (contactData) {
          const contact = contactData;
          setContact(contact);
          
          // Marquer comme lu automatiquement si non lu
          if (contact.status === ContactStatus.UNREAD) {
            await markAsRead(contact.id);
            setContact((prev: typeof contact) => ({ ...prev, status: ContactStatus.READ }));
          }
        } else {
          toast.error('Message introuvable');
          router.push('/dashboard/contact');
        }
      } catch (err) {
        toast.error('Erreur lors du chargement du message');
        router.push('/dashboard/contact');
      } finally {
        setLoadingContact(false);
      }
    }
    
    if (params.id) {
      fetchContact();
    }
    // eslint-disable-next-line
  }, [params.id]);

  const onSubmitReply = async (values: ReplyFormValues) => {
    try {
      await replyToContact(contact.id, values.reply);
      toast.success('Réponse envoyée avec succès');
      form.reset();
      // Recharger le message pour récupérer l'historique des réponses à jour
      const refreshed = await getContactById(contact.id);
      if (refreshed) {
        setContact(refreshed);
      }
    } catch (err) {
      toast.error(`Erreur lors de l'envoi : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  const getStatusBadge = (status: ContactStatus) => {
    switch (status) {
      case ContactStatus.UNREAD:
        return <Badge variant="default">Non lu</Badge>;
      case ContactStatus.READ:
        return <Badge variant="secondary">Lu</Badge>;
      case ContactStatus.REPLIED:
        return <Badge variant="success">Répondu</Badge>;
      case ContactStatus.ARCHIVED:
        return <Badge variant="outline">Archivé</Badge>;
      default:
        return <Badge variant="secondary">Inconnu</Badge>;
    }
  };

  if (loadingContact) {
    return (
      <div className="flex min-h-[50vh] w-full flex-1 flex-col items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="surface-card mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="type-headline">Message introuvable</h1>
        <p className="mt-1 type-callout text-muted-foreground">Ce message a peut-être été supprimé.</p>
        <Button variant="secondary" className="mt-5" onClick={() => router.push('/dashboard/contact')}>
          Retour aux messages
        </Button>
      </div>
    );
  }

  const replyError = form.formState.errors.reply;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 text-primary hover:text-primary"
        onClick={() => router.push('/dashboard/contact')}
      >
        <ArrowLeft aria-hidden="true" />
        Messages
      </Button>

      {/* Volet de lecture */}
      <article className="surface-card overflow-hidden">
        <header className="border-b border-hairline px-6 pb-5 pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="min-w-0 type-title2 break-words">
              {contact.subject || `Message de ${contact.name}`}
            </h1>
            {getStatusBadge(contact.status)}
          </div>

          <div className="mt-5 flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary type-headline text-secondary-foreground"
            >
              {contact.name?.charAt(0)?.toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <p className="truncate type-headline">{contact.name}</p>
                <time
                  dateTime={new Date(contact.createdAt).toISOString()}
                  className="shrink-0 type-footnote text-tertiary-foreground tabular-nums"
                >
                  {formatDate(contact.createdAt, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, 'fr')}
                </time>
              </div>
              <a
                href={`mailto:${contact.email}`}
                className="block truncate type-callout text-primary hover:underline underline-offset-2"
              >
                {contact.email}
              </a>

              {(contact.phone || contact.company || contact.website) && (
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 type-footnote text-muted-foreground">
                  {contact.phone && (
                    <li className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                      <span className="sr-only">Téléphone : </span>
                      <a href={`tel:${contact.phone}`} className="hover:text-foreground hover:underline underline-offset-2 tabular-nums">
                        {contact.phone}
                      </a>
                    </li>
                  )}
                  {contact.company && (
                    <li className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                      <span className="sr-only">Entreprise : </span>
                      {contact.company}
                    </li>
                  )}
                  {contact.website && (
                    <li className="flex min-w-0 items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 shrink-0 text-tertiary-foreground" aria-hidden="true" />
                      <span className="sr-only">Site web : </span>
                      <a
                        href={contact.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate text-primary hover:underline underline-offset-2"
                      >
                        {contact.website}
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </header>

        <div className="whitespace-pre-wrap break-words px-6 py-6 type-body">
          {contact.message}
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-hairline px-6 py-4">
          <Button variant="secondary" onClick={() => router.push('/dashboard/contact')}>
            Fermer
          </Button>
          <Button variant="tinted" asChild>
            <a href="#reply-form">
              <Reply aria-hidden="true" />
              Répondre
            </a>
          </Button>
        </footer>
      </article>

      {/* Historique des réponses */}
      {contact.replies && contact.replies.length > 0 && (
        <section aria-labelledby="replies-title">
          <h2 id="replies-title" className="mb-2 px-1 type-footnote font-medium text-muted-foreground">
            Réponses envoyées <span className="tabular-nums">({contact.replies.length})</span>
          </h2>
          <ol className="surface-card divide-y divide-hairline overflow-hidden">
            {contact.replies.map((reply: { id: string; message: string; createdAt: string | Date }) => (
              <li key={reply.id} className="px-5 py-4">
                <p className="flex items-center gap-1.5 type-footnote text-tertiary-foreground tabular-nums">
                  <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                  Répondu le {formatDate(reply.createdAt)}
                </p>
                <p className="mt-1.5 whitespace-pre-wrap break-words type-callout">{reply.message}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Formulaire de réponse */}
      <section id="reply-form" aria-labelledby="reply-title" className="surface-card scroll-mt-20 p-6">
        <h2 id="reply-title" className="type-headline">Répondre à {contact.name}</h2>
        <p className="mt-0.5 type-footnote text-muted-foreground">
          La réponse sera envoyée à {contact.email}.
        </p>

        <form onSubmit={form.handleSubmit(onSubmitReply)} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reply" className="mb-1.5 block type-footnote font-medium">
              Votre réponse
            </label>
            <TextArea
              id="reply"
              {...form.register('reply')}
              rows={6}
              size="3"
              placeholder="Écrivez votre réponse…"
              aria-invalid={replyError ? true : undefined}
              aria-describedby={replyError ? 'reply-error reply-hint' : 'reply-hint'}
            />
            {replyError && (
              <p id="reply-error" className="mt-1.5 type-footnote text-destructive">
                {replyError.message}
              </p>
            )}
            <p id="reply-hint" className="mt-2 flex items-start gap-1.5 type-footnote text-muted-foreground">
              <Info className="mt-px h-3.5 w-3.5 shrink-0 text-tertiary-foreground" aria-hidden="true" />
              Assurez-vous d&apos;avoir configuré votre service d&apos;email pour l&apos;envoi automatique.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push('/dashboard/contact')}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              <Send aria-hidden="true" />
              {loading ? 'Envoi…' : 'Envoyer la réponse'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
