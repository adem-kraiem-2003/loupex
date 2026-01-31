'use client';

import { useState, useEffect } from 'react';
import type { Product, HomeData } from '@/app/lib/server/getProducts';

export type { Product, HomeData };

/**
 * Hook personnalisé pour récupérer les données de la page d'accueil
 * - VRVente : GET /api/vrvente
 * - Nouveautés & Promotions : GET /api/products (filtré côté client)
 *
 * @param initialData - Données initiales provenant du serveur (évite le fetch client)
 */
export function useHomeData(initialData?: HomeData): HomeData {
  const [data, setData] = useState<HomeData>(initialData || {
    nouveautes: [],
    promotions: [],
    vrVente: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    // ✅ Si on a des données initiales, on ne fait pas de fetch client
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
