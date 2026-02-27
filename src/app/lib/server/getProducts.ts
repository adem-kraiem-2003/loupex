/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Accès direct à MongoDB pour de meilleures performances (pas de cascade d'appels API)
 */

import clientPromise from '@/app/lib/mongodb';
import { ObjectId, WithId, Document } from 'mongodb';
import { logger } from '@/app/lib/logger';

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
  categoryId?: string;
  subcategory?: string;
  gender?: string;
  stock?: number;
  inStock?: boolean;
  featured?: boolean;
  discount?: number;
  tags?: string[];
  sku?: string;
  updatedAt?: string;
}

/**
 * Normalise un produit MongoDB pour être sérialisable par Next.js (Client Components)
 */
export function normalizeProduct(doc: WithId<Document>): Product {
  const product = {
    ...doc,
    _id: doc._id.toString(),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : (doc.createdAt as string),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : (doc.updatedAt as string),
  } as unknown as Product;
  return product;
}

/**
 * Récupère les produits du serveur via accès direct DB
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

    return products.map(normalizeProduct);
  } catch (error) {
    logger.error('Failed to fetch products via DB', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les produits VRVente (sélectionnés dans settings)
 */
export async function getVRVenteProducts(): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    const settings = await db.collection("settings").findOne({ key: "vrVenteProducts" }) as { productIds?: string[] } | null;

    if (!settings || !settings.productIds || settings.productIds.length === 0) {
      return [];
    }

    const objectIds = settings.productIds
      .filter(id => ObjectId.isValid(id))
      .map(id => new ObjectId(id));

    const products = await db.collection("products")
      .find({ _id: { $in: objectIds } })
      .toArray();

    // Maintenir l'ordre original
    const orderedProducts = settings.productIds
      .map(id => products.find(p => p._id.toString() === id))
      .filter((p): p is WithId<Document> => !!p);

    return orderedProducts.map(normalizeProduct);
  } catch (error) {
    logger.error('Failed to fetch VRVente products via DB', error, '[getVRVenteProducts]');
    return [];
  }
}

/**
 * Récupère toutes les données nécessaires pour la home page en un seul passage serveur
 */
export async function getHomeDataServer() {
  try {
    const allProducts = await getProducts(50);
    const vrVente = await getVRVenteProducts();

    const nouveautes = allProducts.slice(0, 10);
    const promotions = allProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );

    // Fallback VRVente
    const finalVRVente = vrVente.length > 0 ? vrVente : allProducts.slice(0, 6);

    return {
      nouveautes,
      promotions,
      vrVente: finalVRVente,
    };
  } catch (error) {
    logger.error('Failed to fetch home data server', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
    };
  }
}

/**
 * Récupère les produits avec filtres (ex: category)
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

    return products.map(normalizeProduct);
  } catch (error) {
    logger.error('Failed to fetch products by category via DB', error, '[getProductsByCategory]');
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
    logger.error('Failed to fetch product by ID via DB', error, '[getProductById]');
    return null;
  }
}
