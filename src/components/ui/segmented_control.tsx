"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { springs } from "@/components/ui/motion";

interface SegmentedControlProps<T extends string> {
  /** Nom du groupe (lu par les lecteurs d'écran ; affiché si `showLabel`). */
  label: string;
  showLabel?: boolean;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: React.ReactNode; ariaLabel?: string }[];
  className?: string;
}

/** Contrôle segmenté : la pastille glisse d'une option à l'autre avec un ressort sans rebond. */
export function SegmentedControl<T extends string>({
  label,
  showLabel = false,
  value,
  onChange,
  options,
  className,
}: SegmentedControlProps<T>) {
  const id = useId();
  const group = (
    <div
      role="group"
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? `${id}-label` : undefined}
      className={cn(
        "relative inline-flex max-w-full shrink-0 items-center overflow-x-auto rounded-full bg-foreground/[0.06] p-0.5",
        !showLabel && className
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.ariaLabel}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex h-8 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-3.5 text-[0.8125rem] font-medium transition-colors duration-200",
              "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={`segment-thumb-${id}`}
                className="absolute inset-0 rounded-full bg-segment-thumb shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.04)]"
                transition={springs.snappy}
              />
            )}
            <span className="relative flex items-center gap-1.5 whitespace-nowrap">{option.label}</span>
          </button>
        );
      })}
    </div>
  );

  if (!showLabel) return group;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span id={`${id}-label`} className="type-footnote font-medium text-muted-foreground">
        {label}
      </span>
      {group}
    </div>
  );
}
