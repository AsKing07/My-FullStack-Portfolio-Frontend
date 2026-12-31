/** Chargement d'un projet : même disposition que la page (promesse à gauche, fiche à droite, image, lecture). */
export default function Loading() {
  return (
    <div className="w-full pb-24 sm:pb-32" aria-busy="true">
      <div className="container pt-8 sm:pt-10" aria-hidden="true">
        <div className="skeleton h-8 w-24 rounded-full" />

        <div className="grid gap-12 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <div className="skeleton h-6 w-24 rounded-full" />
            <div className="skeleton mt-5 h-16 w-4/5" />
            <div className="skeleton mt-3 h-16 w-3/5" />
            <div className="mt-6 space-y-2.5">
              <div className="skeleton h-5 max-w-2xl" />
              <div className="skeleton h-5 w-2/3 max-w-xl" />
            </div>
            <div className="mt-8 flex gap-3">
              <div className="skeleton h-12 w-44 rounded-full" />
              <div className="skeleton h-12 w-32 rounded-full" />
            </div>
          </div>
          <div className="space-y-5 border-y border-hairline py-5">
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-4 w-4/5" />
          </div>
        </div>

        <div className="skeleton mt-14 aspect-[16/9] sm:mt-20" />

        <div className="mx-auto mt-16 max-w-3xl space-y-3 sm:mt-24">
          <div className="skeleton mb-6 h-8 w-64" />
          <div className="skeleton h-4" />
          <div className="skeleton h-4" />
          <div className="skeleton h-4 w-11/12" />
          <div className="skeleton h-4 w-3/4" />
        </div>
      </div>
    </div>
  );
}
