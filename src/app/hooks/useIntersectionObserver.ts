import { useEffect, useRef, useState } from 'react';

interface IntersectionOptions {
  threshold?: number | number[];
  rootMargin?: string;
  root?: Element | Document | null;
}

const DEFAULT_OPTIONS: IntersectionOptions = {
  threshold: 0.1,
  rootMargin: '50px',
  root: null
};

/**
 * Hook pour détecter quand un élément devient visible dans le viewport
 * Utile pour le lazy loading de contenu et images
 *
 * OPTIMISATION BOLT: Utilisation de valeurs primitives dans les dépendances
 * pour éviter de recréer l'observeur si un objet littéral est passé en options.
 */
export function useIntersectionObserver(
  options: IntersectionOptions = DEFAULT_OPTIONS
) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Extraire les propriétés pour stabiliser les dépendances du useEffect
  const { threshold, rootMargin, root } = options;

  // Créer une clé stable pour le threshold s'il s'agit d'un tableau
  const thresholdKey = Array.isArray(threshold) ? threshold.join(',') : threshold;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        // Optionnel: cesser d'observer une fois visible
        observer.unobserve(entry.target);
      }
    }, { threshold, rootMargin, root });

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [thresholdKey, rootMargin, root]);

  return { ref, isVisible };
}
