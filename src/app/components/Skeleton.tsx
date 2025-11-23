// components/Skeleton.tsx
'use client';

import { memo } from 'react';

export const SkeletonStyles = memo(() => (
  <style jsx global>{`
    @keyframes shimmer-wave {
      0% {
        background-position: -1000px 0;
      }
      100% {
        background-position: 1000px 0;
      }
    }

    @keyframes float-up {
      0% {
        opacity: 0;
        transform: translateY(10px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .skeleton {
      background: linear-gradient(to right, #f2f2f2 8%, #ddd 18%, #f2f2f2 33%);
      background-size: 1000px 100%;
      animation: shimmer-wave 1.5s infinite;
      position: relative;
      overflow: hidden;
    }

    .fade-in {
      animation: float-up 0.5s ease-out forwards;
      opacity: 0;
    }
  `}</style>
));

SkeletonStyles.displayName = 'SkeletonStyles';

export const Skeleton = memo(
  ({ 
    className = "",
    delay = 0,
    children = null
  }: { 
    className?: string
    delay?: number
    children?: React.ReactNode
  }) => {
    return (
      <div
        className={`skeleton rounded-lg fade-in ${className}`}
        style={{ 
          animationDelay: `${delay}s`,
          background: 'linear-gradient(to right, #f2f2f2 8%, #ddd 18%, #f2f2f2 33%)',
          backgroundSize: '1000px 100%',
        }}
      >
        {children}
      </div>
    );
  }
);

Skeleton.displayName = 'Skeleton';