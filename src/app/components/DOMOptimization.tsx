'use client';

import { ReactNode, useMemo, useState, useCallback } from 'react';

/**
 * Composant pour virtualiser les listes longues
 * Réduit le DOM size en ne renderant que les éléments visibles
 */

interface VirtualListProps<T = unknown> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

export function VirtualList({
  items,
  renderItem,
  itemHeight,
  containerHeight,
  overscan = 3,
}: VirtualListProps) {
  const [scrollOffset, setScrollOffset] = useState(0);

  // Calculer les items visibles
  const visibleRange = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollOffset / itemHeight) - overscan);
    const end = Math.min(
      items.length,
      Math.ceil((scrollOffset + containerHeight) / itemHeight) + overscan
    );
    return { start, end };
  }, [scrollOffset, itemHeight, containerHeight, items.length, overscan]);

  // Calculer les offsets
  const offsetY = visibleRange.start * itemHeight;
  const visibleItems = items.slice(visibleRange.start, visibleRange.end);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollOffset(e.currentTarget.scrollTop);
  }, []);

  return (
    <div
      style={{
        height: containerHeight,
        overflow: 'auto',
      }}
      onScroll={handleScroll}
    >
      <div
        style={{
          height: items.length * itemHeight,
          position: 'relative',
        }}
      >
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            transition: 'transform 0.1s ease-out',
          }}
        >
          {visibleItems.map((item, i) =>
            renderItem(item, visibleRange.start + i)
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Lazy load pour les éléments en dehors du viewport
 */
interface LazyElementProps {
  children: ReactNode;
  threshold?: number;
  fallback?: ReactNode;
}

export function LazyElement({
  children,
  threshold = 0.1,
  fallback = <div className="h-96 bg-gray-100 animate-pulse" />,
}: LazyElementProps) {
  const [isVisible, setIsVisible] = useState(false);

  // Utiliser IntersectionObserver
  const ref = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(node);
          }
        },
        { threshold }
      );

      observer.observe(node);
      return () => observer.disconnect();
    },
    [threshold]
  );

  return (
    <div ref={ref}>
      {isVisible ? children : fallback}
    </div>
  );
}

/**
 * Déduplicate DOM elements pour réduire la taille du DOM
 */
export interface DOMOptimizationConfig {
  maxDepth?: number;
  maxWidth?: number;
  minifyAttributes?: boolean;
  removeEmptyElements?: boolean;
}

export function optimizeDOMSize() {
  if (typeof document === 'undefined') return;

  // Supprimer les éléments vides
  document.querySelectorAll('*').forEach((el) => {
    if (el.innerHTML.trim() === '' && !el.children.length) {
      const style = window.getComputedStyle(el);
      const htmlEl = el as HTMLElement;
      if (
        !htmlEl.style.cssText &&
        style.height === '0px' &&
        style.width === '0px'
      ) {
        el.remove();
      }
    }
  });

  // Consolider les styles inline
  const stylesheets = new Map<string, Element[]>();
  document.querySelectorAll('[style]').forEach((el) => {
    const key = el.getAttribute('style') || '';
    if (!stylesheets.has(key)) {
      stylesheets.set(key, []);
    }
    stylesheets.get(key)!.push(el);
  });
}
