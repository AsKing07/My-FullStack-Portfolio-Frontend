export default function Loading() {
  return (
    <div className="w-full" aria-busy="true">
      <div className="container pb-12 pt-16 sm:pt-24" aria-hidden="true">
        <div className="skeleton mb-3 h-8 w-8 rounded-full" />
        <div className="skeleton h-11 w-64 max-w-full" />
        <div className="mt-4 max-w-2xl space-y-2.5">
          <div className="skeleton h-5" />
          <div className="skeleton h-5 w-3/4" />
        </div>
      </div>

      <div className="container pb-24 sm:pb-32" aria-hidden="true">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="skeleton h-10 w-full rounded-full lg:max-w-xs" />
          <div className="flex gap-2">
            {[64, 88, 72, 96].map((w) => (
              <div key={w} className="skeleton h-9 rounded-full" style={{ width: w }} />
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="surface-card flex h-72 flex-col p-6">
              <div className="flex items-start gap-4">
                <div className="skeleton h-20 w-20 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="skeleton h-3 w-1/3" />
                  <div className="skeleton h-4 w-4/5" />
                </div>
              </div>
              <div className="mt-5 space-y-2">
                <div className="skeleton h-3" />
                <div className="skeleton h-3 w-5/6" />
              </div>
              <div className="mt-auto space-y-2">
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-3 w-2/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
