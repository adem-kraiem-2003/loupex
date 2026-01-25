"use client";

import { ReactNode, memo } from "react";
import { prefersReducedMotion } from "../lib/performance-hints";

// ✅ Animation CSS native ultra-légère
// - Pas de JavaScript bloquant
// - Utilise le GPU via transform/opacity
// - Durée réduite pour meilleur FCP
const AnimatedPage = memo(function AnimatedPage({ children }: { children: ReactNode }) {
  const shouldSkipAnimation = prefersReducedMotion();

  // ✅ Si motion réduite, pas de wrapper supplémentaire
  if (shouldSkipAnimation) {
    return <>{children}</>;
  }

  return (
    <div
      className="min-h-screen animate-fadeIn"
      style={{
        // ✅ will-change seulement pour l'animation, pas permanent
        willChange: 'auto',
      }}
    >
      {children}
    </div>
  );
});

AnimatedPage.displayName = 'AnimatedPage';

export default AnimatedPage;
