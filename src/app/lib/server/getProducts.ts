/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Accès direct à la base de données (pas de waterfall API)
 * ✅ Pas de "use client"
 * ✅ Pas d'envoi au client (sauf les données sérialisées)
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
  updatedAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
  brand?: string;
  description?: string;
  category?: string;
}

/**
 * Normalise un document MongoDB pour être sérialisable par Next.js (Client Components)
 * Convertit les ObjectId en string et les Dates en ISO string
 */
export function normalizeProduct(doc: any): Product {
  if (!doc) return doc;
  return {
    ...doc,
    _id: doc._id?.toString() || doc.id?.toString() || '',
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  };
}

/**
 * Récupère TOUS les produits du serveur via accès DIRECT à la base de données
 * Élimine l'overhead réseau de l'appel API interne
 */
export async function getProducts(limit: number = 50): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const products = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    return products.map(normalizeProduct);
  } catch (error) {
    logger.error('Failed to fetch products from DB', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les produits avec filtres via accès DIRECT à la base de données
 */
export async function getProductsByCategory(
  category: string,
  limit: number = 6
): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const products = await db
      .collection("products")
      .find({ category: category })
      .limit(limit)
      .toArray();

    return products.map(normalizeProduct);
  } catch (error) {
    logger.error('Failed to fetch products by category from DB', error, '[getProductsByCategory]');
    return [];
  }
}

/**
 * Récupère un produit unique par ID via accès DIRECT à la base de données
 */
export async function getProductById(productId: string): Promise<Product | null> {
  if (!productId || !ObjectId.isValid(productId)) return null;

  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const product = await db
      .collection("products")
      .findOne({ _id: new ObjectId(productId) });

    return product ? normalizeProduct(product) : null;
  } catch (error) {
    logger.error('Failed to fetch product by ID from DB', error, '[getProductById]');
    return null;
  }
}

/**
 * Récupère les données consolidées pour la page d'accueil en une seule passe serveur
 * Idéal pour l'hydratation SSR
 */
export async function getHomeDataServer() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les produits VRVente et les derniers produits en parallèle
    const [settings, allProducts] = await Promise.all([
      db.collection("settings").findOne({ key: "vrVenteProducts" }),
      db.collection("products").find({}).sort({ createdAt: -1 }).limit(50).toArray()
    ]);

    const normalizedAllProducts = allProducts.map(normalizeProduct);

    // 2. Gérer VRVente (Top Ventes sélectionnées)
    let vrVenteProducts: Product[] = [];
    if (settings?.productIds && Array.isArray(settings.productIds)) {
      const objectIds = settings.productIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      const productsFromDb = await db
        .collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintenir l'ordre de sélection
      vrVenteProducts = settings.productIds
        .map((id: string) => productsFromDb.find((p) => p._id.toString() === id))
        .filter(Boolean)
        .map(normalizeProduct);
    }

    // 3. Calculer nouveautés et promotions (logique partagée avec le client)
    const nouveautes = normalizedAllProducts.slice(0, 10);
    const promotions = normalizedAllProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );

    // Fallback VRVente si vide
    const vrVente = vrVenteProducts.length > 0
      ? vrVenteProducts
      : normalizedAllProducts.slice(0, 6);

    return {
      nouveautes,
      promotions,
      vrVente,
      products: normalizedAllProducts
    };
  } catch (error) {
    logger.error('Failed to fetch home data from DB', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
      products: []
    };
  }
}

/**
 * Traite les données des produits (filtres, tri)
 * @deprecated Préférer getHomeDataServer pour la page d'accueil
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
