/** Squelette d'un article : colonne de lecture, titre, métadonnées, image, paragraphes. */
export default function Loading() {
  return (
    <div className="container pt-10 pb-24 sm:pt-14" aria-busy="true">
      <span className="sr-only" role="status">Chargement…</span>
      <div className="mx-auto max-w-[42rem]" aria-hidden="true">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton mt-10 h-3 w-20" />
        <div className="skeleton mt-4 h-10 w-full sm:h-12" />
        <div className="skeleton mt-3 h-10 w-3/4 sm:h-12" />
        <div className="skeleton mt-6 h-3 w-56" />
      </div>
      <div className="skeleton mx-auto mt-10 aspect-[16/9] max-w-[56rem] rounded-[1.5rem]" aria-hidden="true" />
      <div className="mx-auto mt-12 max-w-[42rem] space-y-3" aria-hidden="true">
        {["w-full", "w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-2/3"].map((w, i) => (
          <div key={i} className={`skeleton h-4 ${w}`} />
        ))}
      </div>
    </div>
  );
}
