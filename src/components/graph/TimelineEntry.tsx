import { MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { RailItem } from "./BranchRail";
import { readable, type Lane } from "./parcours";

interface TimelineEntryProps {
  id: string;
  lane: Lane;
  open: boolean;
  /** « sept. 2025 – aujourd'hui » */
  dates: string;
  /** « 1 an 3 mois » */
  duration?: string;
  title: string;
  org: string;
  place?: string;
  /** Étiquettes de référence (type de contrat, mention, « en cours »). */
  tags?: { label: string; solid?: boolean }[];
  description?: string;
  /** Technologies, déjà découpées. */
  stack?: string[];
  stackLabel?: string;
  index?: number;
}

/** Une entrée du parcours sur le rail vertical : dates, intitulé, organisation, détail. */
export function TimelineEntry({
  id,
  lane,
  open,
  dates,
  duration,
  title,
  org,
  place,
  tags = [],
  description,
  stack = [],
  stackLabel,
  index = 0,
}: TimelineEntryProps) {
  return (
    <RailItem id={id} lane={lane} open={open}>
      <Reveal delay={Math.min(index, 4) * 0.05}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="type-data text-[var(--lane)]">
            {dates}
            {duration ? <span className="text-tertiary-foreground"> · {duration}</span> : null}
          </p>
          {tags.map((tag) => (
            <span key={tag.label} className={tag.solid ? "ref-tag ref-tag-solid" : "ref-tag"}>
              {tag.label}
            </span>
          ))}
        </div>
        <h3 className="type-title3 mt-3 max-w-3xl whitespace-pre-line text-foreground">{readable(title)}</h3>
        <p className="type-callout mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
          <span className="font-semibold text-foreground">{org}</span>
          {place && (
            <span className="inline-flex items-center gap-1 text-tertiary-foreground">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {place}
            </span>
          )}
        </p>
        {description && description.trim().length > 0 && (
          <p className="type-body mt-5 max-w-[68ch] whitespace-pre-line text-muted-foreground">{description.trim()}</p>
        )}
        {stack.length > 0 && (
          <p className="type-callout mt-5 max-w-3xl">
            {stackLabel && <span className="type-data mr-2 text-tertiary-foreground">{stackLabel}</span>}
            <span className="text-foreground">{stack.join(" · ")}</span>
          </p>
        )}
      </Reveal>
    </RailItem>
  );
}

/** Libellé de durée localisé à partir des années et mois. */
export function durationLabel(parts: { years: number; months: number }, format: (key: "years" | "months", count: number) => string) {
  const out: string[] = [];
  if (parts.years > 0) out.push(format("years", parts.years));
  if (parts.months > 0) out.push(format("months", parts.months));
  return out.join(" ");
}
