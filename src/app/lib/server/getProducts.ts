/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Pas de "use client"
 * ✅ Pas de useState, useEffect, etc.
 * ✅ Pas d'envoi au client (sauf les données)
 */

import { logger } from '@/app/lib/logger';
import clientPromise from '../mongodb';
import { ObjectId, WithId, Document } from 'mongodb';
import { unstable_cache } from 'next/cache';

export interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
  brand?: string;
  description?: string;
  category?: string;
}

/**
 * Normalise un produit MongoDB pour le client (serializable)
 */
export function normalizeProduct(doc: WithId<Document>): Product {
  const { _id, createdAt, updatedAt, ...rest } = doc;
  return {
    ...rest,
    _id: _id.toString(),
    createdAt: createdAt instanceof Date ? createdAt.toISOString() : (createdAt as string | undefined),
    updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : (updatedAt as string | undefined),
  } as unknown as Product;
}

/**
 * Récupère TOUS les produits du serveur
 * Appelée côté serveur, avant l'envoi au client
 */
export async function getProducts(limit: number = 50): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    
    // ✅ ISR 60 secondes - Évite le conflit cache: 'no-store' + revalidate
    const res = await fetch(`${baseUrl}/api/products?limit=${limit}`, {
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 60 } // ISR: Revalide toutes les 60 secondes
    });

    if (!res.ok) {
      throw new Error(`API Error: ${res.status}`);
    }

    const data = await res.json();
    return data.data || [];
  } catch (error) {
    logger.error('Failed to fetch products', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les produits avec filtres (ex: category, search)
 */
export async function getProductsByCategory(
  category: string,
  limit: number = 6
): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    
    // ✅ ISR 60 secondes pour les produits par catégorie
    const res = await fetch(
      `${baseUrl}/api/products?category=${encodeURIComponent(category)}&limit=${limit}`,
      {
        headers: { 'Content-Type': 'application/json' },
        next: { revalidate: 60 } // ISR: Revalide toutes les 60 secondes
      }
    );

    if (!res.ok) throw new Error(`API Error: ${res.status}`);

    const data = await res.json();
    return data.data || [];
  } catch (error) {
    logger.error('Failed to fetch products by category', error, '[getProductsByCategory]');
    return [];
  }
}

/**
 * Récupère un produit unique par ID
 */
export async function getProductById(productId: string): Promise<Product | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    
    // ✅ ISR 2 minutes pour les détails d'un produit
    const res = await fetch(`${baseUrl}/api/products/${productId}`, {
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 120 } // ISR: Revalide toutes les 2 minutes
    });

    if (!res.ok) return null;

    const data = await res.json();
    return data.data || null;
  } catch (error) {
    logger.error('Failed to fetch product by ID', error, '[getProductById]');
    return null;
  }
}

/**
 * Traite les données des produits (filtres, tri)
 */
export function processProducts(products: Product[]) {
  const nouveautes = products
    .filter((p) => p.createdAt)
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 10);

  const promotions = products.filter(
    (p) => p.originalPrice && p.originalPrice > p.price
  );

  const tendances = products.slice(0, 6);

  return { nouveautes, promotions, tendances };
}

/**
 * Récupère toutes les données nécessaires pour la page d'accueil en un seul appel DB
 * Optimisé avec unstable_cache
 */
export const getHomeDataServer = unstable_cache(
  async () => {
    try {
      const client = await clientPromise;
      const db = client.db("loupex");

      // 1. Récupérer les réglages pour VRVente
      const settings = await db
        .collection("settings")
        .findOne({ key: "vrVenteProducts" }) as { productIds?: string[] } | null;

      const vrVenteIds = settings?.productIds || [];

      // 2. Récupérer les produits (VRVente + Nouveautés + Promotions)
      // On récupère les 50 derniers produits pour couvrir nouveautés et promotions
      const allProductsDocs = await db.collection("products")
        .find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();

      const allProducts = allProductsDocs.map(normalizeProduct);

      // 3. Récupérer les produits VRVente spécifiques s'ils ne sont pas dans les 50 premiers
      let vrVenteProducts: Product[] = [];
      if (vrVenteIds.length > 0) {
        const missingIds = vrVenteIds.filter(
          id => !allProducts.some(p => p._id === id)
        );

        if (missingIds.length > 0) {
          const missingDocs = await db.collection("products")
            .find({ _id: { $in: missingIds.map(id => new ObjectId(id)) } })
            .toArray();

          const missingProducts = missingDocs.map(normalizeProduct);

          // Combiner et ordonner selon les IDs de réglage
          vrVenteProducts = vrVenteIds
            .map(id => {
              return allProducts.find(p => p._id === id) || missingProducts.find(p => p._id === id);
            })
            .filter((p): p is Product => !!p);
        } else {
          vrVenteProducts = vrVenteIds
            .map(id => allProducts.find(p => p._id === id))
            .filter((p): p is Product => !!p);
        }
      }

      // 4. Filtrer nouveautés (10 derniers produits)
      const nouveautes = allProducts.slice(0, 10);

      // 5. Filtrer promotions (produits avec originalPrice > price)
      const promotions = allProducts.filter(
        (p) => p.originalPrice && p.originalPrice > p.price
      );

      // 6. VRVente fallback si vide
      const finalVrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

      return {
        nouveautes,
        promotions,
        vrVente: finalVrVente,
      };
    } catch (error) {
      logger.error('Failed to fetch home data server-side', error, '[getHomeDataServer]');
      return {
        nouveautes: [],
        promotions: [],
        vrVente: [],
      };
    }
  },
  ['home-data'],
  { revalidate: 3600, tags: ['products', 'settings'] }
);
