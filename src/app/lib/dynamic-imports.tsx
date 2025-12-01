'use client';

import dynamic from 'next/dynamic';

// Dynamic imports for performance optimization
// These components load on demand to reduce initial bundle size

export const DynamicHeroSection = dynamic(
  () => import('@/app/components/herosection'),
  {
    loading: () => (
      <div className="h-96 bg-gradient-to-r from-gray-200 to-gray-300 animate-pulse" />
    ),
    ssr: true,
  }
);

export const DynamicProductScrollSection = dynamic(
  () => import('@/app/components/shared/ProductScrollSection'),
  {
    loading: () => (
      <div className="h-64 bg-gray-200 animate-pulse rounded" />
    ),
    ssr: true,
  }
);

export const DynamicProductCarousel = dynamic(
  () => import('@/app/components/shared/productcasserool'),
  {
    loading: () => (
      <div className="h-80 bg-gray-200 animate-pulse rounded" />
    ),
    ssr: true,
  }
);

// Loading skeleton components for better UX
export const LoadingProductSection = () => (
  <div className="h-64 bg-gray-200 animate-pulse rounded" />
);

export const LoadingCarousel = () => (
  <div className="h-80 bg-gray-200 animate-pulse rounded" />
);

export const LoadingProductList = () => (
  <div className="space-y-4">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="h-32 bg-gray-200 animate-pulse rounded" />
    ))}
  </div>
);
