// src/app/components/skeletons/ProductScrollSectionSkeleton.tsx
import { Skeleton } from "../Skeleton";
import { ProductCardSkeleton } from "./ProductCardSkeleton";

export function ProductScrollSectionSkeleton() {
  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </section>
  );
}