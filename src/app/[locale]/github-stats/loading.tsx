export default function Loading() {
  return (
    <div className="w-full pb-24 sm:pb-32" aria-busy="true">
      <div className="container pb-12 pt-16 sm:pt-24" aria-hidden="true">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="w-full max-w-2xl">
            <div className="skeleton mb-3 h-8 w-8 rounded-full" />
            <div className="skeleton h-11 w-4/5" />
            <div className="mt-4 space-y-2.5">
              <div className="skeleton h-5" />
              <div className="skeleton h-5 w-2/3" />
            </div>
          </div>
          <div className="skeleton h-10 w-48 shrink-0 rounded-full" />
        </div>
      </div>

      <div className="container space-y-16 sm:space-y-20" aria-hidden="true">
        <div>
          <div className="mb-6 flex items-center gap-3">
            <div className="skeleton h-9 w-9 rounded-full" />
            <div className="skeleton h-7 w-56" />
          </div>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="surface-card p-6">
                <div className="skeleton h-8 w-8 rounded-full" />
                <div className="skeleton mt-6 h-10 w-20" />
                <div className="skeleton mt-2 h-3 w-24" />
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-6 sm:p-8">
          <div className="skeleton h-5 w-64 max-w-full" />
          <div className="skeleton mt-6 h-72 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
