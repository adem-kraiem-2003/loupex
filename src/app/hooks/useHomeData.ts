'use client';

import { useState, useEffect } from 'react';

export interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
  category?: string;
  inStock?: boolean;
  tags?: string[];
}

export interface HomeDataInitial {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
}

export interface HomeData extends HomeDataInitial {
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook personnalisé pour récupérer les données de la page d'accueil
 * ✅ Supporte l'hydratation (initialData) pour le SSR
 * ✅ Fallback sur fetch client si pas de données initiales
 */
export function useHomeData(initialData?: HomeDataInitial): HomeData {
  const [data, setData] = useState<HomeData>(() => {
    if (initialData) {
      return {
        ...initialData,
        isLoading: false,
        error: null,
      };
    }
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
      isLoading: true,
      error: null,
    };
  });

  useEffect(() => {
    // ⚡ OPTIMIZATION: Si on a déjà les données via SSR, on saute le fetch client
    if (initialData) {
      console.log('⚡ [useHomeData] Hydrated from SSR data');
      return;
    }

    let isMounted = true;

    async function fetchHomeData() {
      try {
        console.log('🌐 [useHomeData] Client-side fetch starting...');
        const [vrVenteRes, productsRes] = await Promise.all([
          fetch('/api/vrvente'),
          fetch('/api/products?limit=50&sort=createdAt&order=desc'),
        ]);

        if (!isMounted) return;

        let vrVenteProducts: Product[] = [];
        if (vrVenteRes.ok) {
          const vrVenteData = await vrVenteRes.json();
          vrVenteProducts = vrVenteData.data || [];
        }

        let allProducts: Product[] = [];
        if (productsRes.ok) {
          const productsData = await productsRes.json();
          allProducts = productsData.data || [];
        }

        const nouveautes = allProducts.slice(0, 10);
        const promotions = allProducts.filter(
          (p) => p.originalPrice && p.originalPrice > p.price
        );
        const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

        if (isMounted) {
          setData({
            nouveautes,
            promotions,
            vrVente,
            isLoading: false,
            error: null,
          });
          console.log('✅ [useHomeData] Client-side fetch complete');
        }
      } catch (error) {
        console.error('Error fetching home data:', error);
        if (isMounted) {
          setData(prev => ({
            ...prev,
            isLoading: false,
            error: 'Erreur lors du chargement des données',
          }));
        }
      }
    }

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, [initialData]);

  return data;
}
