'use client';

import { useState, useEffect } from 'react';

/**
 * Type local pour Product pour éviter les imports circulaires
 * Doit rester synchronisé avec src/app/lib/server/getProducts.ts
 */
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
 * ⚡ OPTIMISATION: Supporte l'hydratation SSR via initialData
 * Si initialData est fourni, le fetch côté client est ignoré.
 */
export function useHomeData(initialData?: {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
}): HomeData {
  const [data, setData] = useState<HomeData>({
    nouveautes: initialData?.nouveautes || [],
    promotions: initialData?.promotions || [],
    vrVente: initialData?.vrVente || [],
    isLoading: !initialData,
    error: null,
  });

  useEffect(() => {
    // 🚀 Bolt: Si on a déjà les données du serveur (SSR), on ne fait rien côté client
    // Cela évite un second fetch inutile et améliore le TBT (Total Blocking Time)
    if (initialData) {
      return;
    }

    let isMounted = true;

    async function fetchHomeData() {
      try {
        // 🔧 FIX: Respecter les Cache-Control headers de l'API (1h cache)
        const [vrVenteRes, productsRes] = await Promise.all([
          fetch('/api/vrvente'), // Respecte Cache-Control: 5min
          fetch('/api/products?limit=50&sort=createdAt&order=desc'), // Respecte Cache-Control: 1h
        ]);

        if (!isMounted) return;

        // 1. Récupérer VRVente
        let vrVenteProducts: Product[] = [];
        if (vrVenteRes.ok) {
          const vrVenteData = await vrVenteRes.json();
          vrVenteProducts = vrVenteData.data || [];
        }

        // 2. Récupérer tous les produits pour nouveautés et promotions
        let allProducts: Product[] = [];
        if (productsRes.ok) {
          const productsData = await productsRes.json();
          allProducts = productsData.data || [];
        }

        // 3. Filtrer nouveautés (10 derniers produits)
        const nouveautes = allProducts.slice(0, 10);

        // 4. Filtrer promotions (produits avec originalPrice > price)
        const promotions = allProducts.filter(
          (p) => p.originalPrice && p.originalPrice > p.price
        );

        // 5. VRVente: si aucun configuré, fallback sur les 6 premiers produits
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
