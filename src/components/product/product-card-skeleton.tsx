export function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-white p-2 animate-pulse">
      <div className="aspect-square w-full rounded-lg bg-surface" />
      <div className="p-2 pt-3 space-y-2">
        <div className="h-3.5 bg-surface rounded w-full" />
        <div className="h-3.5 bg-surface rounded w-4/5" />
        <div className="h-5 bg-surface rounded w-1/2 mt-3" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
