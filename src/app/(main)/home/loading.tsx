// src/app/(main)/home/loading.tsx
import { HeroSectionSkeleton } from "@/app/components/skeletons/HeroSectionSkeleton";
import { ProductScrollSectionSkeleton } from "@/app/components/skeletons/ProductScrollSectionSkeleton";

export default function HomeLoading() {
  return (
    <div>
      <HeroSectionSkeleton />
      <ProductScrollSectionSkeleton />
      <ProductScrollSectionSkeleton />
      <ProductScrollSectionSkeleton />
    </div>
  );
}