'use client';

import { useState, useEffect } from 'react';

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
}

interface HomeData {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook personnalisé pour récupérer les données de la page d'accueil
 * ✅ Supporte les données initiales (SSR) pour éviter les fetchs inutiles côté client
 */
export function useHomeData(initialData?: Partial<HomeData>): HomeData {
  const [data, setData] = useState<HomeData>({
    nouveautes: initialData?.nouveautes || [],
    promotions: initialData?.promotions || [],
    vrVente: initialData?.vrVente || [],
    isLoading: initialData ? false : true,
    error: null,
  });

  useEffect(() => {
    // 🚀 OPTIMISATION : Si les données sont déjà fournies par le serveur,
    // on évite le fetch client-side au montage
    if (initialData && initialData.nouveautes?.length) {
      return;
    }

    let isMounted = true;

    async function fetchHomeData() {
      try {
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
        }
      } catch (error) {
        console.error('Error fetching home data:', error);
        if (isMounted) {
          setData({
            nouveautes: [],
            promotions: [],
            vrVente: [],
            isLoading: false,
            error: 'Erreur lors du chargement des données',
          });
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
