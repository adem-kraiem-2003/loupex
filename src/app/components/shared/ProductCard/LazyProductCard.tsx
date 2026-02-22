'use client';

import React, { memo } from 'react';
import ProductCard from '../ProductCard';
import { useIntersectionObserver } from '@/app/hooks/useIntersectionObserver';

interface ProductImage {
  color: string;
  image: string;
}

interface LazyProductCardProps {
  id: string;
  title: string;
  price: number;
  originalPrice?: number;
  images: ProductImage[];
  stockStatus: 'in-stock' | 'out-of-stock';
  tags: string[];
  availableColors: string[];
  context?: 'home' | 'category' | 'product';
  onViewMore?: () => void;
  onCardClick?: () => void;
}

// OPTIMISATION BOLT: Définir les options à l'extérieur pour une référence stable
const INTERSECTION_OPTIONS = {
  threshold: 0.1,
  rootMargin: '100px' // Commencer le chargement 100px avant que l'élément soit visible
};

/**
 * ProductCard avec lazy loading via Intersection Observer
 * Charge le composant seulement quand il devient visible dans le viewport
 *
 * OPTIMISATION BOLT: React.memo pour éviter les re-renders inutiles
 */
function LazyProductCard(props: LazyProductCardProps) {
  const { ref, isVisible } = useIntersectionObserver(INTERSECTION_OPTIONS);

  if (!isVisible) {
    // Placeholder léger pendant que le composant n'est pas visible
    return (
      <div 
        ref={ref}
        className="w-full h-64 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg animate-pulse"
      />
    );
  }

  return (
    <div ref={ref}>
      <ProductCard {...props} />
    </div>
  );
}

export default memo(LazyProductCard);
