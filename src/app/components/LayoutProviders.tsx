"use client";

import { ReactNode } from 'react';
import dynamic from 'next/dynamic';

// Lazy load RoutePrefetcher to avoid hydration issues
const RoutePrefetcher = dynamic(() => import('./RoutePrefetcher'), {
  loading: () => null,
  ssr: false, // Disable SSR for this client component
});

export function LayoutProviders({ children }: { children: ReactNode }) {
  return (
    <>
      <RoutePrefetcher />
      {children}
    </>
  );
}
