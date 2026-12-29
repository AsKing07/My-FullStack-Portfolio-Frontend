export default function Loading() {
  return (
    <div className="w-full pb-24 sm:pb-32" aria-busy="true">
      <div className="container pt-8 sm:pt-10" aria-hidden="true">
        <div className="skeleton h-8 w-24 rounded-full" />

        <div className="mx-auto max-w-3xl pt-10 sm:pt-14">
          <div className="skeleton mb-4 h-3.5 w-28" />
          <div className="skeleton h-11 w-4/5" />
          <div className="mt-5 space-y-2.5">
            <div className="skeleton h-5" />
            <div className="skeleton h-5 w-2/3" />
          </div>
          <div className="mt-6 flex gap-3">
            <div className="skeleton h-6 w-20 rounded-full" />
            <div className="skeleton h-6 w-40" />
          </div>
          <div className="mt-8 flex gap-3">
            <div className="skeleton h-10 w-40 rounded-full" />
            <div className="skeleton h-10 w-28 rounded-full" />
          </div>
        </div>

        <div className="skeleton mx-auto mt-12 aspect-[16/9] max-w-5xl rounded-[1.75rem] sm:mt-16" />

        <div className="mx-auto mt-16 max-w-3xl space-y-3 sm:mt-20">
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
