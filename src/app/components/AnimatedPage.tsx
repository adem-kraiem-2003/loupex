"use client";

import { ReactNode } from "react";
import { prefersReducedMotion } from "../lib/performance-hints";

// Animation CSS native - beaucoup plus performante que framer-motion
// Pas de JavaScript bloquant, utilise le GPU via will-change
export default function AnimatedPage({ children }: { children: ReactNode }) {
  const shouldSkipAnimation = prefersReducedMotion();

  return (
    <div
      className="min-h-screen"
      style={
        shouldSkipAnimation
          ? undefined
          : {
              animation: 'fadeIn 1s ease-out forwards',
              willChange: 'opacity',
            }
      }
    >
      {children}
    </div>
  );
}
