import { cn } from "@/lib/utils";

interface AnimatePulseProps {
  className?: string;
  children?: React.ReactNode;
}

/** Bloc squelette pendant un chargement (la pulsation s'arrête si « Réduire les animations » est actif). */
export default function AnimatePulse({ className, children }: AnimatePulseProps) {
  return (
    <div className={cn("skeleton", className)} aria-hidden="true">
      {children}
    </div>
  );
}
