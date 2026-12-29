"use client";

import { AlertTriangle } from "lucide-react";

interface ErrorRetryCardProps {
  title: string;
  message: string;
  error?: string | null;
  retryLabel: string;
}

export function ErrorRetryCard({ title, message, error, retryLabel }: ErrorRetryCardProps) {
  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center px-5 py-16" role="alert">
      <div className="flex max-w-md flex-col items-center text-center">
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="type-title2 text-foreground">{title}</h2>
        <p className="type-callout mt-3 text-muted-foreground">{message}</p>
        {error && (
          <p className="mt-3 max-w-full rounded-lg bg-foreground/[0.04] px-3 py-2 font-mono text-xs break-all text-muted-foreground">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-7 inline-flex h-10 items-center rounded-full bg-primary-fill px-5 text-[0.9375rem] font-medium text-primary-foreground transition-transform duration-100 active:scale-[0.97] cursor-pointer"
        >
          {retryLabel}
        </button>
      </div>
    </div>
  );
}
