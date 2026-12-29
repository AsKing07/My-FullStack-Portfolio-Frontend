'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useContacts } from '@/hooks/useContact';
import { Button } from '@/components/ui/button_component';
import { Badge } from '@/components/ui/badge_component';
import { Input } from '@/components/ui/form/input_component';
import { ErrorRetryCard } from '@/components/ui/error_retry_card';
import { springs } from '@/components/ui/motion';
import { Inbox, MailOpen, Search, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { cn, formatDate } from '@/lib/utils';
import { ContactStatus } from '@/types/Contact/Contact';

type StatusFilter = ContactStatus | 'ALL';

const filterOptions: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Tous' },
  { value: ContactStatus.UNREAD, label: 'Non lus' },
  { value: ContactStatus.READ, label: 'Lus' },
  { value: ContactStatus.REPLIED, label: 'Répondus' },
  { value: ContactStatus.ARCHIVED, label: 'Archivés' },
];

/** Date courte façon Mail : heure si aujourd'hui, sinon jour et mois (année si différente). */
function formatInboxDate(date: string | Date) {
  const value = new Date(date);
  const now = new Date();
  if (value.toDateString() === now.toDateString()) {
    return formatDate(value, { hour: '2-digit', minute: '2-digit' }, 'fr');
  }
  return formatDate(
    value,
    value.getFullYear() === now.getFullYear()
      ? { day: 'numeric', month: 'short' }
      : { day: 'numeric', month: 'short', year: 'numeric' },
    'fr'
  );
}

export default function ContactPage() {
  const { toast } = useToast();
  const { contacts, loading, error, deleteContact, markAsRead } = useContacts();
  const segmentId = useId();

  // États pour les filtres
  const [statusFilter, setStatusFilter] = useState<ContactStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer ce message ?')) {
      try {
        await deleteContact(id);
        toast.success('Message supprimé avec succès');
      } catch (err) {
        toast.error(`Erreur lors de la suppression : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
      }
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
      toast.success('Message marqué comme lu');
    } catch (err) {
      toast.error(`Erreur lors du marquage : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  const getStatusBadge = (status: ContactStatus) => {
    switch (status) {
      case ContactStatus.REPLIED:
        return <Badge variant="success">Répondu</Badge>;
      case ContactStatus.ARCHIVED:
        return <Badge variant="outline">Archivé</Badge>;
      default:
        // Non lu / lu : indiqués par la pastille et la graisse, pas par une étiquette
        return null;
    }
  };

  // Fonction de filtrage des contacts
  const filteredContacts = contacts.filter(contact => {
    // Filtre par statut
    const matchesStatus = statusFilter === 'ALL' || contact.status === statusFilter;

    // Filtre par recherche (nom, email, sujet, message)
    const matchesSearch = searchQuery === '' ||
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contact.subject && contact.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
      contact.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contact.company && contact.company.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  const unreadCount = contacts.filter(contact => contact.status === ContactStatus.UNREAD).length;
  const countFor = (value: StatusFilter) =>
    value === 'ALL' ? contacts.length : contacts.filter(c => c.status === value).length;
  const hasFilters = searchQuery !== '' || statusFilter !== 'ALL';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="type-title1">Messages</h1>
        <p className="type-callout text-muted-foreground tabular-nums">
          {unreadCount > 0
            ? `${unreadCount} message${unreadCount > 1 ? 's' : ''} non lu${unreadCount > 1 ? 's' : ''} sur ${contacts.length}`
            : contacts.length > 0
              ? `${contacts.length} message${contacts.length > 1 ? 's' : ''}, tous lus`
              : 'Messages reçus par le formulaire de contact du site.'}
        </p>
      </div>

      {/* Recherche et filtre par statut */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tertiary-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Rechercher dans les messages"
            placeholder="Rechercher"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="-mx-1 overflow-x-auto px-1">
          <div
            role="group"
            aria-label="Filtrer par statut"
            className="relative inline-flex items-center rounded-full bg-foreground/[0.06] p-0.5"
          >
            {filterOptions.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatusFilter(option.value)}
                  aria-pressed={active}
                  className={cn(
                    'relative h-8 whitespace-nowrap rounded-full px-3.5 text-[0.8125rem] font-medium cursor-pointer transition-colors duration-200',
                    active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`contact-filter-${segmentId}`}
                      className="absolute inset-0 rounded-full bg-card shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)] dark:bg-[#48484a]"
                      transition={springs.snappy}
                    />
                  )}
                  <span className="relative">
                    {option.label}{' '}
                    <span className="tabular-nums opacity-70">{countFor(option.value)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="surface-card divide-y divide-hairline overflow-hidden" aria-busy="true">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-start gap-3 px-5 py-4">
              <span className="mt-2 h-2 w-2 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="flex justify-between gap-4">
                  <div className="skeleton h-4 w-40" />
                  <div className="skeleton h-3.5 w-14" />
                </div>
                <div className="skeleton h-3.5 w-3/4" />
              </div>
            </div>
          ))}
          <span className="sr-only">Chargement…</span>
        </div>
      ) : error ? (
        <ErrorRetryCard
          title="Impossible de charger les messages"
          message="Vérifiez la connexion à l'API puis réessayez."
          error={error}
          retryLabel="Réessayer"
        />
      ) : filteredContacts.length === 0 ? (
        <div className="surface-card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-foreground/[0.05] text-muted-foreground">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 type-headline">{hasFilters ? 'Aucun résultat' : 'Aucun message'}</h2>
          <p className="mt-1 type-callout text-muted-foreground">
            {hasFilters
              ? 'Aucun message ne correspond aux critères de recherche.'
              : 'Aucun message reçu pour le moment.'}
          </p>
          {hasFilters && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('ALL');
              }}
              className="mt-5"
            >
              Effacer les filtres
            </Button>
          )}
        </div>
      ) : (
        <ul className="surface-card divide-y divide-hairline overflow-hidden" aria-label={`${filteredContacts.length} message${filteredContacts.length > 1 ? 's' : ''}`}>
          {filteredContacts
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((contact) => {
              const unread = contact.status === ContactStatus.UNREAD;
              return (
                <li
                  key={contact.id}
                  className="group relative flex items-start gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-foreground/[0.03] has-[a:active]:bg-foreground/[0.06]"
                >
                  <span
                    className={cn('mt-[0.5625rem] h-2 w-2 shrink-0 rounded-full', unread ? 'bg-primary' : 'bg-transparent')}
                    aria-hidden="true"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <Link
                        href={`/dashboard/contact/${contact.id}`}
                        className={cn(
                          'min-w-0 truncate after:absolute after:inset-0 focus-visible:outline-none',
                          'focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring',
                          unread ? 'type-headline' : 'type-body'
                        )}
                      >
                        {unread && <span className="sr-only">Non lu : </span>}
                        {contact.name}
                        {contact.company && (
                          <span className="font-normal text-muted-foreground"> · {contact.company}</span>
                        )}
                      </Link>
                      <time
                        dateTime={new Date(contact.createdAt).toISOString()}
                        className="shrink-0 type-footnote text-tertiary-foreground tabular-nums"
                      >
                        {formatInboxDate(contact.createdAt)}
                      </time>
                    </div>

                    {(contact.subject || getStatusBadge(contact.status)) && (
                      <div className="mt-0.5 flex min-w-0 items-center gap-2">
                        {contact.subject && (
                          <p className={cn('truncate type-callout', unread ? 'font-medium text-foreground' : 'text-foreground/90')}>
                            {contact.subject}
                          </p>
                        )}
                        {getStatusBadge(contact.status)}
                      </div>
                    )}

                    <p className="mt-0.5 line-clamp-1 type-callout text-muted-foreground">{contact.message}</p>
                  </div>

                  <div className="relative z-10 -mr-2 flex shrink-0 items-center gap-0.5 self-center">
                    {unread && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleMarkAsRead(contact.id)}
                        aria-label={`Marquer le message de ${contact.name} comme lu`}
                        title="Marquer comme lu"
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <MailOpen aria-hidden="true" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(contact.id)}
                      aria-label={`Supprimer le message de ${contact.name}`}
                      title="Supprimer"
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              );
            })}
        </ul>
      )}
    </div>
  );
}
