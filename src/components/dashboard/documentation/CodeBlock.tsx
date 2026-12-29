'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button_component';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  code: string;
  /** Langage affiché au-dessus du bloc (ex. « PowerShell »). */
  label?: string;
}

/** Bloc de commande avec bouton de copie, pour les procédures de la documentation. */
export default function CodeBlock({ code, label }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Impossible de copier dans le presse-papiers');
    }
  };

  return (
    <figure className="relative overflow-hidden rounded-xl border border-hairline bg-foreground/[0.04] dark:bg-white/[0.05]">
      <figcaption className="px-4 pt-2.5 type-caption font-medium text-muted-foreground">
        {label ?? 'Commande'}
      </figcaption>
      <pre className="overflow-x-auto px-4 pb-3 pr-14 pt-1 font-mono text-[0.8125rem] leading-[1.6] text-foreground">
        <code>{code}</code>
      </pre>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        className={cn(
          'absolute right-1.5 top-1.5',
          copied ? 'text-success hover:text-success' : 'text-muted-foreground hover:text-foreground'
        )}
        aria-label={copied ? 'Commande copiée' : 'Copier la commande'}
        title={copied ? 'Copié' : 'Copier'}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      </Button>
      <span className="sr-only" aria-live="polite">{copied ? 'Commande copiée' : ''}</span>
    </figure>
  );
}
