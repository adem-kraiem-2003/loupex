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
  tags?: string[];
  stockStatus?: 'in-stock' | 'out-of-stock';
}

/**
 * Normalise un document MongoDB pour le frontend (ObjectId -> string, Date -> string)
 */
export function normalizeProduct(doc: any): Product {
  const { _id, createdAt, updatedAt, quantity, stockStatus, ...rest } = doc;

  return {
    ...rest,
    _id: _id?.toString(),
    createdAt: createdAt instanceof Date ? createdAt.toISOString() : createdAt,
    updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : updatedAt,
    quantity: quantity || 0,
    stockStatus: stockStatus || ((quantity || 0) > 0 ? 'in-stock' : 'out-of-stock')
  } as Product;
}

/**
 * Récupère TOUS les produits du serveur
 * Appelée côté serveur, avant l'envoi au client
 */
export async function getProducts(limit: number = 50): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const docs = await db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return docs.map(normalizeProduct);
  } catch (error) {
    logger.error('Failed to fetch products', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les données consolidées pour la page d'accueil avec cache
 */
export async function getHomeDataServer() {
  return unstable_cache(
    async () => {
      try {
        const client = await clientPromise;
        const db = client.db("loupex");

        // 1. Récupérer les produits VRVente
        const settings = await db.collection("settings").findOne({ key: "vrVenteProducts" }) as { productIds?: string[] } | null;
        let vrVente: Product[] = [];

        if (settings?.productIds?.length) {
          const objectIds = settings.productIds
            .filter(id => ObjectId.isValid(id))
            .map(id => new ObjectId(id));

          const vrVenteDocs = await db.collection("products")
            .find({ _id: { $in: objectIds } })
            .toArray();

          const unordered = vrVenteDocs.map(normalizeProduct);
          vrVente = settings.productIds
            .map(id => unordered.find(p => p._id === id))
            .filter((p): p is Product => !!p);
        }

        // 2. Récupérer les derniers produits pour nouveautés et promotions
        const allDocs = await db.collection("products")
          .find({})
          .sort({ createdAt: -1 })
          .limit(50)
          .toArray();

        const allProducts = allDocs.map(normalizeProduct);

        const nouveautes = allProducts.slice(0, 10);
        const promotions = allProducts.filter(p => p.originalPrice && p.originalPrice > p.price);

        // Fallback pour VRVente si vide
        if (vrVente.length === 0) {
          vrVente = allProducts.slice(0, 6);
        }

        return { nouveautes, promotions, vrVente };
      } catch (error) {
        logger.error('Error in getHomeDataServer', error);
        return { nouveautes: [], promotions: [], vrVente: [] };
      }
    },
    ['home-data'],
    {
      revalidate: 3600,
      tags: ['products', 'settings']
    }
  )();
}

/**
 * Récupère les produits avec filtres (ex: category, search)
 */
export async function getProductsByCategory(
  category: string,
  limit: number = 6
): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const docs = await db.collection("products")
      .find({ category })
      .limit(limit)
      .toArray();

    return docs.map(normalizeProduct);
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
    if (!ObjectId.isValid(productId)) return null;
    
    const client = await clientPromise;
    const db = client.db("loupex");

    const doc = await db.collection("products").findOne({ _id: new ObjectId(productId) });

    if (!doc) return null;
    return normalizeProduct(doc);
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
