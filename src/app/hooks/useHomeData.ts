'use client';

import { useState, useEffect } from 'react';
import { Product, HomeData, HomeState } from '../types/home';

/**
 * Hook personnalisé pour récupérer les données de la page d'accueil
 * - VRVente : GET /api/vrvente
 * - Nouveautés & Promotions : GET /api/products (filtré côté client)
 *
 * @param initialData - Données optionnelles provenant du serveur pour éviter le waterfall
 */
export function useHomeData(initialData?: Partial<HomeData>): HomeState {
  const [data, setData] = useState<HomeState>({
    nouveautes: initialData?.nouveautes || [],
    promotions: initialData?.promotions || [],
    vrVente: initialData?.vrVente || [],
    isLoading: !initialData?.nouveautes, // Si on a des nouveautés, on n'est plus en chargement
    error: null,
  });

  useEffect(() => {
    // Si on a déjà les données initiales, on ne refait pas le fetch client-side
    // sauf si on veut implémenter un rafraîchissement au montage
    if (initialData?.nouveautes && initialData.nouveautes.length > 0) {
      return;
    }

    let isMounted = true;

    async function fetchHomeData() {
      try {
        // Fetch en parallèle pour optimiser les performances
        // Note: On retire 'cache: no-store' pour laisser le navigateur gérer le cache
        // via les headers Cache-Control définis par le serveur
        const [vrVenteRes, productsRes] = await Promise.all([
          fetch('/api/vrvente'),
          fetch('/api/products?limit=50&sort=createdAt&order=desc'),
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
  }, [initialData?.nouveautes]);

  return data;
}
