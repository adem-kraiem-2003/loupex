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
import { Document, ObjectId, WithId } from 'mongodb';
import { unstable_cache } from 'next/cache';

/**
 * Interface unifiée pour les produits
 * À maintenir synchronisée avec src/app/hooks/useHomeData.ts si nécessaire
 */
export interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  updatedAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
  brand?: string;
  description?: string;
  category?: string;
  tags?: string[];
}

/**
 * Normalise un produit MongoDB pour qu'il soit sérialisable JSON
 */
export function normalizeProduct(doc: WithId<Document>): Product {
  return {
    ...doc,
    _id: doc._id.toString(),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  } as unknown as Product;
}

/**
 * Récupère les données de la page d'accueil directement depuis MongoDB
 * Évite les appels HTTP internes et améliore la performance (LCP/TBT)
 * ⚡ Utilisé par HomePage (Server Component)
 */
export async function getHomeDataServer() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer VRVente (Top Ventes)
    const settings = await db.collection("settings").findOne({ key: "vrVenteProducts" }) as { productIds?: string[] } | null;
    let vrVente: Product[] = [];
    
    if (settings?.productIds && settings.productIds.length > 0) {
      const objectIds = settings.productIds
        .filter(id => ObjectId.isValid(id))
        .map(id => new ObjectId(id));

      const vrVenteDocs = await db.collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintenir l'ordre original
      vrVente = settings.productIds
        .map(id => vrVenteDocs.find(p => p._id.toString() === id))
        .filter((p): p is WithId<Document> => !!p)
        .map(normalizeProduct);
    }

    // 2. Récupérer tous les produits pour nouveautés et promotions (limité pour performance)
    const allProductsDocs = await db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const allProducts = allProductsDocs.map(normalizeProduct);

    // 3. Filtrer nouveautés (10 derniers)
    const nouveautes = allProducts.slice(0, 10);

    // 4. Filtrer promotions (originalPrice > price)
    const promotions = allProducts.filter(p => p.originalPrice && p.originalPrice > p.price);

    // Fallback VRVente si vide
    if (vrVente.length === 0) {
      vrVente = allProducts.slice(0, 6);
    }

    return {
      nouveautes,
      promotions,
      vrVente,
      error: null
    };
  } catch (error) {
    logger.error('Failed to fetch home data from DB', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
      error: 'Erreur lors du chargement des données'
    };
  }
}

/**
 * Récupère TOUS les produits du serveur via accès direct DB
 * ⚡ Caching via unstable_cache (60s)
 */
export const getProducts = unstable_cache(
  async (limit: number = 50): Promise<Product[]> => {
    try {
      const client = await clientPromise;
      const db = client.db("loupex");

      const products = await db.collection("products")
        .find({})
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();

      return products.map(normalizeProduct);
    } catch (error) {
      logger.error('Failed to fetch products from DB', error, '[getProducts]');
      return [];
    }
  },
  ['products-list'],
  { revalidate: 60, tags: ['products'] }
);

/**
 * Récupère les produits par catégorie via accès direct DB
 * ⚡ Caching via unstable_cache (60s)
 */
export const getProductsByCategory = unstable_cache(
  async (category: string, limit: number = 6): Promise<Product[]> => {
    try {
      const client = await clientPromise;
      const db = client.db("loupex");

      const products = await db.collection("products")
        .find({ category })
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();

      return products.map(normalizeProduct);
    } catch (error) {
      logger.error('Failed to fetch products by category from DB', error, '[getProductsByCategory]');
      return [];
    }
  },
  ['products-by-category'],
  { revalidate: 60, tags: ['products'] }
);

/**
 * Récupère un produit unique par ID via accès direct DB
 * ⚡ Caching via unstable_cache (120s)
 */
export const getProductById = unstable_cache(
  async (productId: string): Promise<Product | null> => {
    try {
      if (!ObjectId.isValid(productId)) return null;

      const client = await clientPromise;
      const db = client.db("loupex");

      const product = await db.collection("products").findOne({ _id: new ObjectId(productId) });

      if (!product) return null;
      return normalizeProduct(product);
    } catch (error) {
      logger.error('Failed to fetch product by ID from DB', error, '[getProductById]');
      return null;
    }
  },
  ['product-detail'],
  { revalidate: 120, tags: ['products'] }
);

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
