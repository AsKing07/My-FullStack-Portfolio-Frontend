/** Blocs de formulaire du tableau de bord : section en carte, champ avec libellé au-dessus et aide ou erreur dessous. */

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="type-headline">{title}</h2>
        {description && <p className="type-footnote mt-0.5 text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  /** Identifiant du champ : relie le libellé, et l'aide ou l'erreur (`${id}-hint`, `${id}-error`). */
  id: string;
  label: React.ReactNode;
  required?: boolean;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="type-footnote block font-medium">
        {label}
        {required && <span className="text-muted-foreground" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="type-footnote text-destructive">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="type-footnote text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
