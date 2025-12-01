/**
 * Performance Hints & Optimizations pour réduire TBT
 * Target: Total Blocking Time < 200ms (actuellement 330ms)
 */

/**
 * Exécute une callback avec une priorité basse
 * Utilise requestIdleCallback ou setTimeout fallback
 */
export function scheduleIdleTask(callback: () => void, timeout = 2000) {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    window.requestIdleCallback(callback, { timeout });
  } else {
    setTimeout(callback, 0);
  }
}

/**
 * Retarde l'exécution d'une tâche pour ne pas bloquer le render
 */
export function deferredExecution(callback: () => void, delay = 50) {
  return new Promise<void>((resolve) => {
    const timeoutId = setTimeout(() => {
      callback();
      resolve();
    }, delay);
    return () => clearTimeout(timeoutId);
  });
}

/**
 * Batch d'updates pour éviter les re-renders multiples
 */
export function batchUpdates<T>(updates: (() => T)[]): T[] {
  interface WindowWithBatch extends Window {
    unstable_batchedUpdates?: <U>(callback: () => U) => U;
  }
  const win = window as WindowWithBatch;
  if (win.unstable_batchedUpdates) {
    const results: T[] = [];
    win.unstable_batchedUpdates(() => {
      results.push(...updates.map(update => update()));
    });
    return results;
  }
  
  return updates.map(update => update());
}

/**
 * Optimisation pour les event listeners avec debounce
 */
export function createDebouncedListener(
  callback: (e: Event) => void,
  delay = 150
): (e: Event) => void {
  let timeoutId: NodeJS.Timeout;
  let lastArgs: Event;

  return (e: Event) => {
    lastArgs = e;
    clearTimeout(timeoutId);
    
    timeoutId = setTimeout(() => {
      callback(lastArgs);
    }, delay);
  };
}

/**
 * Optimisation pour les animations - reduce motion
 */
export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Observer les tâches longues (Long Tasks API)
 */
export function observeLongTasks(onLongTask: (task: PerformanceEntryList) => void) {
  if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        onLongTask(list.getEntries());
      });
      
      observer.observe({ entryTypes: ['longtask'] });
      return observer;
    } catch {
      console.log('Long Tasks API not available');
    }
  }
  return null;
}

/**
 * Mesurer les Core Web Vitals en temps réel
 */
export function measureCoreWebVitals() {
  if (typeof window === 'undefined') return;

  // Measure CLS
  let clsValue = 0;
  interface LayoutShiftEntry extends PerformanceEntry {
    hadRecentInput?: boolean;
    value?: number;
  }
  const clsObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as LayoutShiftEntry[]) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value || 0;
      }
    }
  });

  try {
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  } catch {
    console.log('CLS measurement failed');
  }

  return {
    getCLS: () => clsValue,
    observer: clsObserver,
  };
}
