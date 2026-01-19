"use client";

import { useRouter } from 'next/navigation';
import React, { useRef, useEffect, useState, useCallback, useMemo, startTransition } from "react";
import ProductCard from "./ProductCard";
import { generateProductTags } from '../../utils/productUtils';

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: { color: string; image: string; }[];
  quantity?: number;
  colors?: string[];
  createdAt?: string;
  category?: string;
}

interface ProductScrollSectionProps {
  id?: string;
  title: string;
  products: Product[];
  className?: string;
  autoScrollInterval?: number;
  autoScrollEnabled?: boolean;
}

export default function ProductScrollSection({
  id,
  title,
  products,
  className = "",
  autoScrollInterval = 5000,
  autoScrollEnabled = true
}: ProductScrollSectionProps) {
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrollPosition, setScrollPosition] = useState(0);
  // Assume desktop par défaut pour éviter le layout shift
  const [isDesktop, setIsDesktop] = useState(true);
  const autoScrollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ✅ Détecter la position de scroll réelle - démarrage différé
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Retarder l'ajout de listener pour ne pas bloquer le render initial
    const timeoutId = setTimeout(() => {
      const handleScroll = () => {
        const scrollLeft = container.scrollLeft;
        const cardWidth = 300 + 24;
        const visibleIndex = Math.round(scrollLeft / cardWidth);
        startTransition(() => setScrollPosition(visibleIndex));
      };

      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }, 100);

    return () => clearTimeout(timeoutId);
  }, []);

  // ✅ Détecter si on est sur desktop - démarrage différé
  useEffect(() => {
    // Utiliser requestIdleCallback ou setTimeout pour ne pas bloquer
    const timeoutId = setTimeout(() => {
      const checkIsDesktop = () => {
        startTransition(() => setIsDesktop(window.innerWidth >= 768));
      };
      
      checkIsDesktop();
      window.addEventListener('resize', checkIsDesktop, { passive: true });
      
      return () => window.removeEventListener('resize', checkIsDesktop);
    }, 50);

    return () => clearTimeout(timeoutId);
  }, []);

  // ✅ Mémoriser les produits avec leurs tags
  const productsWithTags = useMemo(() => {
    return products.map((product) => ({
      ...product,
      tags: generateProductTags({
        createdAt: product.createdAt,
        isPromotion: Boolean(product.originalPrice)
      }),
      processedColors: product.colors?.map(color => {
        const [, colorCode] = color.split(':');
        return colorCode || color;
      })
    }));
  }, [products]);

  // ✅ useCallback pour éviter la recréation de fonction
  const handleViewProduct = useCallback((productId: string) => {
    router.push(`/product?id=${productId}`);
  }, [router]);

  // ✅ Fonction de scroll optimisée avec useCallback
  const scrollToNext = useCallback(() => {
    if (!scrollContainerRef.current) return;
    
    const container = scrollContainerRef.current;
    const cardWidth = 300 + 24;
    const nextIndex = (currentIndex + 1) % products.length;

    container.scrollTo({
      left: nextIndex * cardWidth,
      behavior: 'smooth'
    });

    setCurrentIndex(nextIndex);
  }, [currentIndex, products.length]);

  // ✅ Gestion optimisée du pause/resume (uniquement pour desktop)
  const handleMouseEnter = useCallback(() => {
    if (isDesktop) {
      setIsPaused(true);
    }
  }, [isDesktop]);

  const handleMouseLeave = useCallback(() => {
    if (isDesktop) {
      setIsPaused(false);
    }
  }, [isDesktop]);

  // ✅ Auto-scroll optimisé - UNIQUEMENT SUR DESKTOP
  useEffect(() => {
    // Nettoyage de l'ancien timer
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }

    // ⚡ Ne démarre QUE sur desktop
    if (!isDesktop || !autoScrollEnabled || isPaused || products.length <= 1) {
      return;
    }

    autoScrollTimerRef.current = setInterval(scrollToNext, autoScrollInterval);

    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
        autoScrollTimerRef.current = null;
      }
    };
  }, [isPaused, products.length, autoScrollEnabled, autoScrollInterval, scrollToNext, isDesktop]);

  // Early return si pas de produits
  if (!products?.length) return null;

  return (
    <section id={id} className={`w-full py-12 ${className}`}>
      {/* En-tête */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {title}
            </h2>
            <div className="h-1 w-20 bg-gradient-to-r from-black via-gray-700 to-black rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Zone de défilement */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4">
          {/* Flèche gauche - UNIQUEMENT POUR DESKTOP */}
          {products.length > 1 && isDesktop && (
            <button
              onClick={() => {
                const newIndex = currentIndex === 0 ? products.length - 1 : currentIndex - 1;
                setCurrentIndex(newIndex);
                scrollContainerRef.current?.scrollTo({
                  left: newIndex * (300 + 24),
                  behavior: 'smooth'
                });
              }}
              className="flex-shrink-0 bg-white border border-black hover:bg-black hover:text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all shadow-lg"
              aria-label="Produit précédent"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
          )}

          {/* Conteneur de défilement */}
          <div className="flex-1 overflow-hidden">
            <div
              ref={scrollContainerRef}
              className="overflow-x-auto pb-4 -mb-4 scrollbar-none scroll-smooth snap-x snap-mandatory"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              style={{
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
            >
              <div className="flex gap-6 w-fit">
                {productsWithTags.map((product) => (
                  <div
                    key={product._id}
                    className="w-[300px] flex-none snap-start"
                  >
                    <ProductCard
                      id={product._id}
                      title={product.name}
                      price={product.price}
                      originalPrice={product.originalPrice}
                      images={product.images}
                      tags={product.tags}
                      stockStatus={product.quantity && product.quantity > 0 ? 'in-stock' : 'out-of-stock'}
                      availableColors={product.processedColors}
                      category={product.category}
                      context="home"
                      onViewMore={() => handleViewProduct(product._id)}
                      className="transform transition-all duration-300 hover:scale-[1.02]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Flèche droite - UNIQUEMENT POUR DESKTOP */}
          {products.length > 1 && isDesktop && (
            <button
              onClick={scrollToNext}
              className="flex-shrink-0 bg-white border border-black hover:bg-black hover:text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all shadow-lg"
              aria-label="Produit suivant"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Indicateurs de navigation - Basés sur la position réelle du scroll */}
      {products.length > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          {products.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                scrollContainerRef.current?.scrollTo({
                  left: index * (300 + 24),
                  behavior: 'smooth'
                });
              }}
              className={`transition-all duration-300 rounded-full ${
                index === scrollPosition 
                  ? 'w-8 h-2 bg-gradient-to-r from-gray-800 via-black to-gray-800 shadow-md' 
                  : 'w-2 h-2 bg-gray-300 hover:bg-gray-600 hover:w-4 hover:shadow-sm'
              }`}
              aria-label={`Aller au produit ${index + 1}`}
              aria-current={index === scrollPosition ? 'true' : 'false'}
            />
          ))}
        </div>
      )}
    </section>
  );
}