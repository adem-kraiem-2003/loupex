import { useEffect, useRef, useState } from 'react';

interface IntersectionOptions {
  threshold?: number | number[];
  rootMargin?: string;
}

/**
 * Hook pour détecter quand un élément devient visible dans le viewport
 * Utile pour le lazy loading de contenu et images
 */
export function useIntersectionObserver(
  options: IntersectionOptions = { threshold: 0.1, rootMargin: '50px' }
) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Stabilize options to prevent observer churn
  const { threshold, rootMargin } = options;
  const thresholdKey = Array.isArray(threshold) ? threshold.join(',') : threshold;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        // Optionnel: cesser d'observer une fois visible
        observer.unobserve(entry.target);
      }
    }, { threshold, rootMargin });

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [thresholdKey, rootMargin, threshold]);

  return { ref, isVisible };
}
