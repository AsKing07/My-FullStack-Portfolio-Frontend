/** Chargement des certifications : en-tête, filtres, une année et ses lignes. */
export default function Loading() {
  return (
    <div className="w-full" aria-busy="true">
      <div className="container pb-12 pt-14 sm:pb-16 sm:pt-20" aria-hidden="true">
        <div className="skeleton h-14 w-72 max-w-full" />
        <div className="skeleton mt-6 h-5 w-full max-w-xl" />
      </div>
      <div className="container pb-24" aria-hidden="true">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
          <div className="flex gap-2">
            {[72, 96, 120].map((w) => (
              <div key={w} className="skeleton h-9 rounded-full" style={{ width: w }} />
            ))}
          </div>
          <div className="skeleton h-11 w-full rounded-full lg:max-w-xs" />
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-[8rem_minmax(0,1fr)]">
          <div className="skeleton h-12 w-24" />
          <div className="divide-y divide-hairline">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex items-center gap-4 py-6">
                <div className="skeleton h-16 w-16 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-5 w-2/3" />
                  <div className="skeleton h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
