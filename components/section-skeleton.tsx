export function SectionSkeleton() {
  return <div className="py-8" aria-busy="true" aria-label="Sahifa yuklanmoqda">
    <div className="skeleton h-14 w-2/3 max-w-lg" />
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-56" />)}</div>
  </div>;
}
