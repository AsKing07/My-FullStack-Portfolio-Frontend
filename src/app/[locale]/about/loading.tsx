/** Chargement de « À propos » : même disposition que la page (en-tête et portrait, récit, fiche). */
export default function Loading() {
  return (
    <div className="flex w-full flex-col" aria-busy="true">
      <div className="container pb-12 pt-14 sm:pb-16 sm:pt-20" aria-hidden="true">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <div className="skeleton h-14 w-2/3 max-w-md" />
            <div className="skeleton mt-6 h-5 w-1/2 max-w-sm" />
            <div className="mt-8 flex gap-3">
              <div className="skeleton h-12 w-40 rounded-full" />
              <div className="skeleton h-12 w-48 rounded-full" />
            </div>
          </div>
          <div className="skeleton aspect-[4/5] w-44 sm:w-56" />
        </div>
      </div>

      <div className="border-t border-hairline py-20 sm:py-24" aria-hidden="true">
        <div className="container grid gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="skeleton h-9 w-48" />
          <div className="space-y-4">
            <div className="skeleton h-7 w-11/12" />
            <div className="skeleton h-7 w-4/5" />
            <div className="skeleton mt-8 h-5" />
            <div className="skeleton h-5 w-5/6" />
            <div className="skeleton h-5 w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );
}
