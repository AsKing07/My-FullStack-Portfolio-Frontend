/** Chargement de « À propos » : même disposition que la page (profil, parcours, centres d'intérêt). */
export default function Loading() {
  return (
    <div className="flex w-full flex-col" aria-busy="true">
      <div className="container pb-12 pt-16 sm:pt-24" aria-hidden="true">
        <div className="skeleton h-10 w-1/2 max-w-sm" />
      </div>

      <div className="container pb-20 sm:pb-24" aria-hidden="true">
        <div className="grid gap-5 lg:grid-cols-[22rem_1fr]">
          <div className="surface-card flex flex-col items-center p-8">
            <div className="h-28 w-28 overflow-hidden rounded-full"><div className="skeleton h-full w-full rounded-none" /></div>
            <div className="skeleton mt-6 h-5 w-40" />
            <div className="skeleton mt-3 h-3 w-28" />
            <div className="mt-6 w-full space-y-4 border-t border-hairline pt-4">
              <div className="skeleton h-3 w-2/3" />
              <div className="skeleton h-3 w-4/5" />
            </div>
          </div>
          <div className="surface-card p-8 sm:p-10">
            <div className="skeleton h-3 w-24" />
            <div className="mt-6 space-y-3">
              <div className="skeleton h-5" />
              <div className="skeleton h-5 w-11/12" />
              <div className="skeleton h-5 w-4/5" />
              <div className="skeleton h-5 w-2/3" />
            </div>
          </div>
        </div>
      </div>

      <div className="surface-grouped py-20 sm:py-24" aria-hidden="true">
        <div className="container">
          <div className="skeleton mb-10 h-9 w-64 sm:mb-12" />
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="surface-card p-6">
                <div className="h-10 w-10 overflow-hidden rounded-full"><div className="skeleton h-full w-full rounded-none" /></div>
                <div className="skeleton mt-5 h-4 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
