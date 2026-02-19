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

export interface HomeData {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook personnalisé pour récupérer les données de la page d'accueil
 * ⚡ OPTIMISATION : Supporte l'hydratation SSR via initialData
 * - Si initialData est fourni, le hook évite le fetch côté client.
 *
 * @param initialData - Données pré-chargées côté serveur (optionnel)
 */
export function useHomeData(initialData?: HomeData): HomeData {
  // Initialisation immédiate avec initialData pour éviter le "flicker" de chargement
  const [data, setData] = useState<HomeData>(() => {
    if (initialData) {
      return {
        ...initialData,
        isLoading: false,
        error: null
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
    // ⚡ Bolt: Éviter le double-fetch si les données sont déjà là
    if (initialData && initialData.nouveautes.length > 0) {
      return;
    }

    let isMounted = true;

    async function fetchHomeData() {
      try {
        // Fallback fetch si pas de données initiales (ex: navigation directe ou erreur SSR)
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
