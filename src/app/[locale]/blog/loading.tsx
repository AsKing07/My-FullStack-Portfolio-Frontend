/** Squelette de la liste d'articles : en-tête, champ de recherche, pastilles, grille de cartes. */
export default function Loading() {
  return (
    <div className="container pb-24" aria-busy="true">
      <span className="sr-only" role="status">Chargement…</span>
      <div className="pt-16 pb-12 sm:pt-24" aria-hidden="true">
        <div className="skeleton h-10 w-40 sm:h-12" />
        <div className="skeleton mt-5 h-5 w-full max-w-xl" />
      </div>
      <div className="space-y-4" aria-hidden="true">
        <div className="skeleton h-11 w-full max-w-md rounded-full" />
        <div className="flex gap-2">
          {[64, 88, 72, 96].map((w) => (
            <div key={w} className="skeleton h-8 rounded-full" style={{ width: w }} />
          ))}
        </div>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="surface-card overflow-hidden">
            <div className="skeleton aspect-[16/10] rounded-none" />
            <div className="space-y-3 p-6">
              <div className="skeleton h-3 w-1/3" />
              <div className="skeleton h-5 w-4/5" />
              <div className="skeleton h-3" />
              <div className="skeleton h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
