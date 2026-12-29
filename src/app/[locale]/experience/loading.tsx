/** Chargement : en-tête de page puis chronologie (filet vertical et cartes), comme la page. */
export default function Loading() {
  return (
    <div className="flex w-full flex-col" aria-busy="true">
      <div className="container pb-12 pt-16 sm:pt-24" aria-hidden="true">
        <div className="skeleton h-10 w-2/3 max-w-md" />
        <div className="mt-5 max-w-2xl space-y-2.5">
          <div className="skeleton h-4" />
          <div className="skeleton h-4 w-3/4" />
        </div>
        <div className="mt-8 h-12 w-48 overflow-hidden rounded-full"><div className="skeleton h-full w-full rounded-none" /></div>
      </div>

      <div className="surface-grouped py-20 sm:py-24" aria-hidden="true">
        <div className="container">
          <div className="mb-10 max-w-2xl sm:mb-12">
            <div className="h-8 w-8 overflow-hidden rounded-full"><div className="skeleton h-full w-full rounded-none" /></div>
            <div className="skeleton mt-3 h-9 w-72 max-w-full" />
            <div className="skeleton mt-4 h-4 w-full max-w-lg" />
          </div>

          <div className="flex flex-col">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="group grid md:grid-cols-[10rem_1fr] md:gap-8">
                <div className="hidden pt-7 md:flex md:justify-end">
                  <div className="skeleton h-3 w-28" />
                </div>
                <div className="relative pb-6 pl-8 group-last:pb-0 sm:pl-10">
                  <span className="absolute bottom-0 left-[3px] top-0 w-px bg-hairline group-first:top-8 group-last:bottom-auto group-last:h-8" />
                  <span className="absolute left-0 top-[1.875rem] h-[7px] w-[7px] rounded-full bg-foreground/10 ring-4 ring-muted" />
                  <div className="surface-card space-y-4 p-6 sm:p-7">
                    <div className="skeleton h-3 w-28 md:hidden" />
                    <div className="skeleton h-5 w-3/5" />
                    <div className="skeleton h-3 w-2/5" />
                    <div className="space-y-2 pt-2">
                      <div className="skeleton h-3" />
                      <div className="skeleton h-3 w-11/12" />
                      <div className="skeleton h-3 w-2/3" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
