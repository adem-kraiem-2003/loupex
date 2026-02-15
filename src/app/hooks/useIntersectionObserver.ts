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

  // ✅ Optimisation: utiliser des valeurs primitives pour éviter la recréation de l'observer
  // si un objet littéral est passé en options.
  const threshold = Array.isArray(options.threshold)
    ? options.threshold.join(',')
    : options.threshold;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        // Optionnel: cesser d'observer une fois visible
        observer.unobserve(entry.target);
      }
    }, {
      threshold: typeof threshold === 'string'
        ? threshold.split(',').map(Number)
        : threshold,
      rootMargin: options.rootMargin
    });

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [threshold, options.rootMargin]);

  return { ref, isVisible };
}
