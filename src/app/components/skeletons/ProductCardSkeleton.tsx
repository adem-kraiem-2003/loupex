// src/app/components/skeletons/ProductCardSkeleton.tsx
import { Skeleton } from "../Skeleton";

export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <div className="mt-4 space-y-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-4 w-4 rounded-full" count={4} />
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}