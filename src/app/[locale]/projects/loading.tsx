export default function Loading() {
  return (
    <div className="w-full pb-24 sm:pb-32" aria-busy="true">
      <div className="container pb-12 pt-16 sm:pt-24" aria-hidden="true">
        <div className="skeleton mb-3 h-8 w-8 rounded-full" />
        <div className="skeleton h-11 w-72 max-w-full" />
        <div className="mt-4 max-w-2xl space-y-2.5">
          <div className="skeleton h-5" />
          <div className="skeleton h-5 w-2/3" />
        </div>
      </div>

      <div className="container" aria-hidden="true">
        <div className="mb-10 flex flex-wrap gap-2">
          {[60, 96, 80, 112, 72].map((w) => (
            <div key={w} className="skeleton h-9 rounded-full" style={{ width: w }} />
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="surface-card flex flex-col overflow-hidden">
              <div className="skeleton aspect-[16/10] rounded-none" />
              <div className="space-y-3 p-6">
                <div className="skeleton h-3 w-1/3" />
                <div className="skeleton h-5 w-4/5" />
                <div className="space-y-2 pt-1">
                  <div className="skeleton h-3" />
                  <div className="skeleton h-3 w-5/6" />
                </div>
                <div className="flex gap-1.5 pt-2">
                  <div className="skeleton h-6 w-16 rounded-full" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                  <div className="skeleton h-6 w-14 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
