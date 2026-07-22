import { ProductGridSkeleton } from "@/components/product/product-card-skeleton";

function Bone({ className }: { className?: string }) {
  return <div className={`bg-surface rounded animate-pulse ${className ?? ""}`} />;
}

export function ProductDetailSkeleton() {
  return (
    <section className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        <div>
          <Bone className="aspect-square w-full rounded-xl border border-border" />
          <div className="flex gap-2 mt-3 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bone key={i} className="h-16 w-16 flex-shrink-0 rounded-lg" />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Bone className="h-8 w-4/5 rounded-md" />
          <Bone className="h-8 w-1/3 rounded-md" />

          <div className="space-y-3">
            <Bone className="h-4 w-16 rounded" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Bone key={i} className="h-9 w-24 rounded-full" />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Bone className="h-4 w-10 rounded" />
            <Bone className="h-10 w-32 rounded-lg" />
          </div>

          <div className="flex flex-wrap gap-3">
            <Bone className="h-12 w-40 rounded-lg" />
            <Bone className="h-12 w-40 rounded-lg" />
          </div>

          <div className="pt-8 border-t border-border space-y-3">
            <Bone className="h-5 w-24 rounded" />
            <Bone className="h-3 w-full rounded" />
            <Bone className="h-3 w-full rounded" />
            <Bone className="h-3 w-3/4 rounded" />
          </div>
        </div>
      </div>

      <div>
        <Bone className="h-7 w-40 rounded mb-6" />
        <ProductGridSkeleton count={4} />
      </div>
    </section>
  );
}
