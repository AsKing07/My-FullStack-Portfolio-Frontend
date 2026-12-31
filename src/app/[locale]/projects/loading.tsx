/** Chargement de « Projets » : même disposition que l'index (en-tête, filtres, lignes). */
export default function Loading() {
  return (
    <div className="w-full pb-24 sm:pb-32" aria-busy="true">
      <div className="container pb-12 pt-14 sm:pb-16 sm:pt-20" aria-hidden="true">
        <div className="skeleton h-14 w-72 max-w-full" />
        <div className="mt-6 max-w-2xl space-y-2.5">
          <div className="skeleton h-5" />
          <div className="skeleton h-5 w-2/3" />
        </div>
      </div>

      <div className="container" aria-hidden="true">
        <div className="mb-8 flex flex-wrap gap-2 border-b border-hairline pb-6">
          {[72, 96, 80, 112, 72].map((w) => (
            <div key={w} className="skeleton h-9 rounded-full" style={{ width: w }} />
          ))}
        </div>

        <div className="divide-y divide-hairline">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="grid gap-5 py-8 sm:grid-cols-[5rem_minmax(0,1fr)] md:grid-cols-[5rem_minmax(0,1fr)_14rem] lg:grid-cols-[6rem_minmax(0,1fr)_18rem]">
              <div className="skeleton h-4 w-12" />
              <div className="space-y-3">
                <div className="skeleton h-5 w-24 rounded-full" />
                <div className="skeleton h-8 w-2/3" />
                <div className="skeleton h-4" />
                <div className="skeleton h-4 w-5/6" />
              </div>
              <div className="skeleton hidden aspect-[16/10] md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
