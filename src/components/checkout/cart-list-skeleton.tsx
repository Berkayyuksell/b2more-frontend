export function CartListSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
      <div className="lg:col-span-2 space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="flex gap-4 rounded-2xl border border-border p-4">
            <div className="w-28 h-28 bg-surface rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-5 bg-surface rounded w-3/4" />
              <div className="h-4 bg-surface rounded w-1/3" />
              <div className="h-8 bg-surface rounded-full w-24" />
            </div>
            <div className="h-5 bg-surface rounded w-16" />
          </div>
        ))}
      </div>
      <div className="space-y-4">
        <div className="h-20 bg-surface rounded-2xl border border-border" />
        <div className="h-48 bg-surface rounded-xl border border-border" />
      </div>
    </div>
  );
}
