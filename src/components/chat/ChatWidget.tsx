'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'framer-motion';
import { MessageCircle, X, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button_component';
import { springs } from '@/components/ui/motion';
import { cn } from '@/lib/utils';
import { streamChatMessage, ChatbotAdminService, ChatMessage } from '@/services/chatbot.service';

// Le modèle répond parfois avec une mise en forme Markdown (**gras**, # titres, listes à
// tirets) malgré la consigne du prompt système. La bulle de chat affiche du texte brut
// (pas de rendu Markdown), donc on nettoie ces marqueurs plutôt que de dépendre du modèle.
const stripBasicMarkdown = (text: string): string =>
  text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^[-*]\s+/gm, '');

/** Projection d'élan (fonction de décélération d'Apple) : où le geste s'arrêterait si on le laissait filer. */
function projectMomentum(velocity: number, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Petit écran : le panneau devient une feuille qui monte du bas et se ferme d'un geste vers le bas. */
function useIsSmallScreen() {
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setSmall(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return small;
}

/** Indicateur « en train d'écrire » : trois points qui s'estompent tour à tour, seulement pendant la réponse. */
function TypingDots() {
  return (
    <span className="flex h-5 items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-foreground/40"
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
        />
      ))}
    </span>
  );
}

export function ChatWidget() {
  const t = useTranslations('Chatbot');
  const [isEnabled, setIsEnabled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isSmall = useIsSmallScreen();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragControls = useDragControls();

  useEffect(() => {
    ChatbotAdminService.getStatus()
      .then((res) => setIsEnabled(res.data.items.enabled))
      .catch(() => setIsEnabled(false));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const openChat = useCallback(() => setIsOpen(true), []);
  const closeChat = useCallback(() => {
    setIsOpen(false);
    launcherRef.current?.focus({ preventScroll: true });
  }, []);

  // Ouverture : Échap ferme, le focus entre dans le panneau ; feuille plein écran sur mobile → défilement de la page bloqué
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeChat();
    };
    document.addEventListener('keydown', onKeyDown);
    // Sur mobile, on évite d'ouvrir le clavier pendant l'animation : le focus va sur le panneau
    if (isSmall) panelRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    if (isSmall) document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, isSmall, closeChat]);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages([...nextMessages, { role: 'assistant', content: '' }]);
    setInput('');
    setIsStreaming(true);
    setError(null);

    try {
      await streamChatMessage(nextMessages, (delta) => {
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
      setError(err instanceof Error ? err.message : t('error'));
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsStreaming(false);
    }
  }, [input, isStreaming, messages, t]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Fin du geste : on ferme si l'élan projeté emmène la feuille au-delà de 40 % de sa hauteur
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const height = panelRef.current?.offsetHeight ?? 600;
    const projected = info.offset.y + projectMomentum(info.velocity.y);
    if (projected > height * 0.4) closeChat();
  };

  if (!isEnabled) return null;

  const panelMotion = isSmall
    ? {
        initial: { y: '110%' },
        animate: { y: 0 },
        exit: { y: '110%' },
      }
    : {
        initial: { opacity: 0, scale: 0.4, y: 12 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.4, y: 12 },
      };

  return (
    <>
      <AnimatePresence>
        {isOpen && isSmall && (
          <motion.div
            key="chat-scrim"
            className="fixed inset-0 z-[60] bg-[var(--scrim)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.28, 0.11, 0.32, 1] }}
            onClick={closeChat}
            aria-hidden="true"
          />
        )}
        {isOpen && (
          <motion.div
            key="chat-panel"
            ref={panelRef}
            id="chat-panel"
            role="dialog"
            aria-modal={isSmall || undefined}
            aria-labelledby="chat-panel-title"
            aria-describedby="chat-panel-subtitle"
            tabIndex={-1}
            className={cn(
              'fixed z-[60] flex flex-col overflow-hidden rounded-[1.5rem] material-sheet text-foreground outline-none',
              isSmall
                ? 'inset-x-2 bottom-2 h-[min(82dvh,40rem)]'
                : 'bottom-[6.25rem] right-6 h-[min(70vh,34rem)] w-[23.75rem]'
            )}
            style={{ transformOrigin: 'bottom right' }}
            {...panelMotion}
            transition={springs.default}
            drag={isSmall ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.9 }}
            dragTransition={{ bounceStiffness: 400, bounceDamping: 40 }}
            onDragEnd={handleDragEnd}
          >
            {/* En-tête (poignée de la feuille sur mobile) */}
            <div
              className={cn('shrink-0 border-b border-hairline px-5 pb-3', isSmall ? 'touch-none pt-2' : 'pt-4')}
              onPointerDown={isSmall ? (event) => dragControls.start(event) : undefined}
            >
              {isSmall && <div className="mx-auto mb-2.5 h-[5px] w-9 rounded-full bg-foreground/20" aria-hidden="true" />}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 id="chat-panel-title" className="type-headline text-foreground">
                    {t('title')}
                  </h2>
                  <p id="chat-panel-subtitle" className="type-footnote mt-0.5 text-muted-foreground">
                    {t('subtitle')}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={closeChat}
                  onPointerDown={(event) => event.stopPropagation()}
                  aria-label={t('close')}
                >
                  <X className="!size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Conversation */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain px-4 py-4"
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
            >
              <div className="flex flex-col gap-1.5">
                {messages.length === 0 && (
                  <p className="mr-auto max-w-[85%] rounded-[1.25rem] rounded-bl-md bg-secondary px-3.5 py-2 type-callout text-secondary-foreground">
                    {t('welcome')}
                  </p>
                )}
                {messages.map((message, index) => {
                  const isUser = message.role === 'user';
                  const nextIsSameRole = messages[index + 1]?.role === message.role;
                  const isPending = !message.content && isStreaming && index === messages.length - 1;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={springs.snappy}
                      style={{ transformOrigin: isUser ? 'bottom right' : 'bottom left' }}
                      className={cn(
                        'max-w-[85%] whitespace-pre-wrap break-words rounded-[1.25rem] px-3.5 py-2 type-callout',
                        isUser
                          ? 'ml-auto bg-primary-fill text-primary-foreground'
                          : 'mr-auto bg-secondary text-secondary-foreground',
                        // Queue de bulle : coin resserré sur le dernier message d'un groupe
                        !nextIsSameRole && (isUser ? 'rounded-br-md' : 'rounded-bl-md'),
                        !nextIsSameRole && index < messages.length - 1 && 'mb-2'
                      )}
                    >
                      {message.content ? stripBasicMarkdown(message.content) : isPending ? <TypingDots /> : ''}
                    </motion.div>
                  );
                })}
                {error && (
                  <p className="mt-2 type-footnote text-destructive" role="alert">
                    {error}
                  </p>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Saisie */}
            <div className="shrink-0 border-t border-hairline px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('inputPlaceholder')}
                  aria-label={t('inputPlaceholder')}
                  disabled={isStreaming}
                  maxLength={800}
                  className="h-10 min-w-0 flex-1 rounded-full border border-hairline bg-card px-4 text-[1rem] tracking-[-0.01em] text-foreground transition-[border-color,box-shadow] duration-150 placeholder:text-tertiary-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/20 disabled:opacity-50 dark:bg-white/[0.06] sm:text-[0.9375rem]"
                />
                <Button
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={handleSend}
                  disabled={isStreaming || !input.trim()}
                  aria-label={t('send')}
                >
                  <ArrowUp className="!size-[1.125rem]" strokeWidth={2.5} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bouton flottant */}
      <motion.button
        ref={launcherRef}
        type="button"
        onClick={() => (isOpen ? closeChat() : openChat())}
        aria-label={isOpen ? t('close') : t('open')}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'chat-panel' : undefined}
        whileTap={{ scale: 0.9 }}
        transition={springs.snappy}
        className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-primary-fill text-primary-foreground shadow-[var(--shadow-raised)] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--primary-fill)_88%,black)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={isOpen ? 'close' : 'open'}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={springs.snappy}
            className="flex"
          >
            {isOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <MessageCircle className="h-6 w-6" aria-hidden="true" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  );
}
