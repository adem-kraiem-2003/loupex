/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Pas de "use client"
 * ✅ Pas de useState, useEffect, etc.
 * ✅ Pas d'envoi au client (sauf les données)
 */

import { logger } from '@/app/lib/logger';
import clientPromise from '@/app/lib/mongodb';
import { ObjectId } from 'mongodb';
import { unstable_cache } from 'next/cache';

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
}

/**
 * Normalise un produit MongoDB pour le rendre JSON-serializable
 */
function normalizeProduct(doc: any): Product {
  if (!doc) return doc;
  return {
    ...doc,
    _id: doc._id.toString(),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  };
}

/**
 * Récupère TOUS les produits du serveur via MongoDB
 * ✅ Utilisé par d'autres composants serveur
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
  ['all-products-list'],
  { revalidate: 60, tags: ['products'] }
);

/**
 * Récupère les produits sélectionnés pour VRVente
 */
export const getVRVenteProducts = unstable_cache(
  async (): Promise<Product[]> => {
    try {
      const client = await clientPromise;
      const db = client.db("loupex");

      const settings = await db.collection("settings").findOne({ key: "vrVenteProducts" });

      if (!settings || !settings.productIds || settings.productIds.length === 0) {
        return [];
      }

      const objectIds = settings.productIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      const products = await db.collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintenir l'ordre
      const orderedProducts = settings.productIds
        .map((id: string) => products.find((p) => p._id.toString() === id))
        .filter(Boolean);

      return orderedProducts.map(normalizeProduct);
    } catch (error) {
      logger.error('Failed to fetch VRVente products from DB', error, '[getVRVenteProducts]');
      return [];
    }
  },
  ['vrvente-products'],
  { revalidate: 300, tags: ['vrvente'] }
);

/**
 * Récupère toutes les données nécessaires pour la page d'accueil en une fois
 * ✅ Évite les cascades (waterfalls) de requêtes
 */
export async function getHomeDataServer() {
  try {
    // On utilise les versions cachées pour plus de performance
    const [allProducts, vrVenteProducts] = await Promise.all([
      getProducts(50),
      getVRVenteProducts()
    ]);
    
    // 1. Filtrer nouveautés (10 derniers produits)
    const nouveautes = allProducts.slice(0, 10);

    // 2. Filtrer promotions (produits avec originalPrice > price)
    const promotions = allProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );

    // 3. VRVente: si aucun configuré, fallback sur les 6 premiers produits
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

    return {
      nouveautes,
      promotions,
      vrVente,
    };
  } catch (error) {
    logger.error('Failed to aggregate home data', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
    };
  }
}

/**
 * Récupère les produits avec filtres (ex: category)
 * Non mis en cache ici car les paramètres varient trop
 */
export async function getProductsByCategory(
  category: string,
  limit: number = 6
): Promise<Product[]> {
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
}

/**
 * Récupère un produit unique par ID
 */
export async function getProductById(productId: string): Promise<Product | null> {
  try {
    if (!ObjectId.isValid(productId)) return null;

    const client = await clientPromise;
    const db = client.db("loupex");

    const product = await db.collection("products").findOne({ _id: new ObjectId(productId) });

    return product ? normalizeProduct(product) : null;
  } catch (error) {
    logger.error('Failed to fetch product by ID from DB', error, '[getProductById]');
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
