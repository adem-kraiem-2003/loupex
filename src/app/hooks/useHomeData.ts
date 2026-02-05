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
 * - VRVente : GET /api/vrvente
 * - Nouveautés & Promotions : GET /api/products (filtré côté client)
 * ✅ Supporte initialData pour le Server Side Rendering
 */
export function useHomeData(initialData?: {
  nouveautes: Product[],
  promotions: Product[],
  vrVente: Product[]
}): HomeData {
  const [data, setData] = useState<HomeData>({
    nouveautes: initialData?.nouveautes || [],
    promotions: initialData?.promotions || [],
    vrVente: initialData?.vrVente || [],
    isLoading: !initialData,
    error: null,
  });

  useEffect(() => {
    // ✅ Éviter le fetch si les données sont déjà fournies par le serveur
    if (initialData) return;

    let isMounted = true;

    async function fetchHomeData() {
      try {
        // Fetch en parallèle pour optimiser les performances
        const [vrVenteRes, productsRes] = await Promise.all([
          fetch('/api/vrvente', { cache: 'no-store' }),
          fetch('/api/products?limit=50&sort=createdAt&order=desc', { cache: 'no-store' }),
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
