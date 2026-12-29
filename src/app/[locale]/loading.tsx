/** Chargement générique d'une page publique : en-tête puis grille de cartes. */
export default function Loading() {
  return (
    <div className="flex w-full flex-col" aria-busy="true">
      <div className="container pb-12 pt-16 sm:pt-24" aria-hidden="true">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton mt-4 h-10 w-2/3 max-w-md" />
        <div className="mt-5 max-w-2xl space-y-2.5">
          <div className="skeleton h-4" />
          <div className="skeleton h-4 w-4/5" />
        </div>
      </div>

      <div className="container pb-20 sm:pb-24" aria-hidden="true">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="surface-card h-56 space-y-4 p-6">
              <div className="skeleton h-3 w-1/3" />
              <div className="skeleton h-5 w-4/5" />
              <div className="space-y-2 pt-2">
                <div className="skeleton h-3" />
                <div className="skeleton h-3 w-5/6" />
                <div className="skeleton h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
