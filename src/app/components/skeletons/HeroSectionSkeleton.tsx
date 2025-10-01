// src/app/components/skeletons/HeroSectionSkeleton.tsx
import { Skeleton } from "../Skeleton";

export function HeroSectionSkeleton() {
  return (
    <div className="relative min-h-[600px] w-full bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-20">
        <div className="flex flex-col items-center space-y-8">
          <Skeleton className="h-12 w-3/4 max-w-xl" />
          <Skeleton className="h-6 w-2/3 max-w-lg" />
          <div className="flex gap-4 pt-8">
            <Skeleton className="h-12 w-40" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
      </div>
    </div>
  );
}