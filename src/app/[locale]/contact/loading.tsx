/** Squelette de la page contact : en-tête, liste groupée à gauche, formulaire à droite. */
export default function Loading() {
  return (
    <div className="container pb-24" aria-busy="true">
      <span className="sr-only" role="status">Chargement…</span>
      <div className="pt-16 pb-12 sm:pt-24" aria-hidden="true">
        <div className="skeleton h-10 w-44 sm:h-12" />
        <div className="skeleton mt-5 h-5 w-full max-w-xl" />
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14" aria-hidden="true">
        <div className="space-y-8">
          {[3, 2].map((rows, g) => (
            <div key={g} className="surface-card overflow-hidden">
              {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="skeleton h-8 w-8 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-2.5 w-16" />
                    <div className="skeleton h-3.5 w-40" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="surface-card space-y-5 p-6 sm:p-8">
          <div className="skeleton h-6 w-56" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-3 w-20" />
              <div className="skeleton h-11" />
            </div>
          ))}
          <div className="skeleton h-12 w-48 rounded-full" />
        </div>
      </div>
    </div>
  );
}
