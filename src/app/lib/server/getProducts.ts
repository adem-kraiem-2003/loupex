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
 * Normalise un produit pour le rendre JSON-serializable (convertit ObjectId en string)
 */
export function normalizeProduct(product: any): Product {
  if (!product) return product;

  const normalized = { ...product };

  if (normalized._id) {
    normalized._id = normalized._id.toString();
  }

  if (normalized.createdAt instanceof Date) {
    normalized.createdAt = normalized.createdAt.toISOString();
  }

  if (normalized.updatedAt instanceof Date) {
    normalized.updatedAt = normalized.updatedAt.toISOString();
  }

  return normalized as Product;
}

export function normalizeProducts(products: any[]): Product[] {
  return products.map(normalizeProduct);
}

/**
 * Récupère TOUS les produits du serveur via MongoDB direct
 * ✅ Plus rapide qu'un fetch interne (pas de overhead HTTP)
 */
export async function getProducts(limit: number = 50): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    const products = await db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return normalizeProducts(products);
  } catch (error) {
    logger.error('Failed to fetch products from DB', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère toutes les données nécessaires pour la page d'accueil en un seul appel serveur
 */
export async function getHomeDataServer() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les 50 derniers produits pour Nouveautés et Promotions
    const allProductsRaw = await db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    
    const allProducts = normalizeProducts(allProductsRaw);

    // 2. Récupérer VRVente
    const settings = await db.collection("settings").findOne({ key: "vrVenteProducts" });
    let vrVente: Product[] = [];

    if (settings && Array.isArray(settings.productIds) && settings.productIds.length > 0) {
      const productIds = settings.productIds as string[];
      const objectIds = productIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      const vrProductsRaw = await db.collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      const vrProducts = normalizeProducts(vrProductsRaw);

      // Maintenir l'ordre
      vrVente = productIds
        .map((id: string) => vrProducts.find((p) => p._id === id))
        .filter((p): p is Product => !!p);
    }

    // 3. Traiter les données (comme dans useHomeData)
    const nouveautes = allProducts.slice(0, 10);
    const promotions = allProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );

    // Fallback VRVente
    const finalVrVente = vrVente.length > 0 ? vrVente : allProducts.slice(0, 6);

    return {
      nouveautes,
      promotions,
      vrVente: finalVrVente,
      timestamp: Date.now()
    };
  } catch (error) {
    logger.error('Failed to fetch home data from DB', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
      error: 'Erreur lors de la récupération des données'
    };
  }
}

/**
 * Récupère les produits avec filtres via MongoDB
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
      .limit(limit)
      .toArray();

    return normalizeProducts(products);
  } catch (error) {
    logger.error('Failed to fetch products by category from DB', error, '[getProductsByCategory]');
    return [];
  }
}

/**
 * Récupère un produit unique par ID via MongoDB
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
