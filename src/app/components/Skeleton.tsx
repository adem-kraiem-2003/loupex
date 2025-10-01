// src/app/components/ui/Skeleton.tsx
"use client";

import { cn } from "../lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number;
}

export function Skeleton({ className, count = 1, ...props }: SkeletonProps) {
  return (
    <>
      {Array(count).fill(0).map((_, i) => (
        <div
          key={i}
          className={cn(
            "animate-pulse rounded-md bg-gray-200 dark:bg-gray-800",
            className
          )}
          {...props}
          role="status"
          aria-label="Chargement"
        />
      ))}
    </>
  );
}