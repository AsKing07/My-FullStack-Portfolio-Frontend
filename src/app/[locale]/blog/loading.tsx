/** Squelette de la liste d'articles : en-tête, filtres et recherche, lignes d'articles. */
export default function Loading() {
  return (
    <div className="w-full pb-24" aria-busy="true">
      <span className="sr-only" role="status">Chargement…</span>
      <div className="container pb-12 pt-14 sm:pb-16 sm:pt-20" aria-hidden="true">
        <div className="skeleton h-14 w-40" />
        <div className="skeleton mt-6 h-5 w-full max-w-xl" />
      </div>
      <div className="container" aria-hidden="true">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
          <div className="flex gap-2">
            {[64, 88, 72].map((w) => (
              <div key={w} className="skeleton h-9 rounded-full" style={{ width: w }} />
            ))}
          </div>
          <div className="skeleton h-11 w-full rounded-full md:max-w-xs" />
        </div>
        <div className="divide-y divide-hairline">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="grid gap-4 py-10 md:grid-cols-[10rem_minmax(0,1fr)_14rem] md:gap-8 lg:grid-cols-[12rem_minmax(0,1fr)_16rem]">
              <div className="skeleton h-4 w-28" />
              <div className="space-y-3">
                <div className="skeleton h-8 w-3/4" />
                <div className="skeleton h-5" />
                <div className="skeleton h-5 w-2/3" />
              </div>
              <div className="skeleton hidden aspect-[16/10] md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
