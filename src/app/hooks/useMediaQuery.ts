import { useSyncExternalStore } from 'react';

// Optimisé pour SSR - évite le flash mobile→desktop
export function useMediaQuery(query: string) {
  // Utiliser useSyncExternalStore pour une meilleure hydratation
  const getSnapshot = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  };

  const getServerSnapshot = () => {
    // Assume desktop pour SSR (évite le layout shift)
    if (query.includes('min-width: 768px')) return true;
    return false;
  };

  const subscribe = (callback: () => void) => {
    if (typeof window === 'undefined') return () => {};
    const mediaQuery = window.matchMedia(query);
    mediaQuery.addEventListener('change', callback);
    return () => mediaQuery.removeEventListener('change', callback);
  };

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}