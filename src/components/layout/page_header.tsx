import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

/**
 * En-tête des pages publiques : grand titre élargi, chapeau, actions.
 * `aside` se place à droite sur grand écran (compteurs, voie de la page).
 */
export function PageHeader({
  title,
  lead,
  children,
  aside,
  className,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("container pb-12 pt-14 sm:pb-16 sm:pt-20", className)}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <Reveal immediate>
          <h1 className="type-title1 max-w-[18ch] text-foreground">{title}</h1>
          {lead && <p className="type-lead mt-5 max-w-2xl text-muted-foreground">{lead}</p>}
          {children && <div className="mt-8 flex flex-wrap items-start gap-3">{children}</div>}
        </Reveal>
        {aside && (
          <Reveal immediate delay={0.08} className="lg:pb-2">
            {aside}
          </Reveal>
        )}
      </div>
    </header>
  );
}
