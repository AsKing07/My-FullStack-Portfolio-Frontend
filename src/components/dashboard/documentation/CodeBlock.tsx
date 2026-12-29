'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button_component';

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
    <div className="rounded-md border bg-muted/50">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">{label ?? 'Commande'}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2"
          aria-label={copied ? 'Commande copiée' : 'Copier la commande'}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span className="ml-1 text-xs">{copied ? 'Copié' : 'Copier'}</span>
        </Button>
      </div>
      <pre className="overflow-x-auto px-3 py-2 text-sm">
        <code>{code}</code>
      </pre>
    </div>
  );
}
