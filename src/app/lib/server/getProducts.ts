/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Accès direct à MongoDB (pas de fetch API interne)
 * ✅ Optimisé pour le rendu initial (SSR/ISR)
 */

import clientPromise from '@/app/lib/mongodb';
import { ObjectId } from 'mongodb';
import { logger } from '@/app/lib/logger';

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
  inStock?: boolean;
  tags?: string[];
}

/**
 * Normalise un document MongoDB pour qu'il soit sérialisable (JSON)
 * Convertit les ObjectId en string et les Dates en ISO strings
 */
export function normalizeProduct(doc: any): Product {
  if (!doc) return doc;

  const normalized = { ...doc };

  if (doc._id instanceof ObjectId) {
    normalized._id = doc._id.toString();
  } else if (doc._id) {
    normalized._id = doc._id.toString();
  }

  if (doc.createdAt instanceof Date) {
    normalized.createdAt = doc.createdAt.toISOString();
  }

  if (doc.updatedAt instanceof Date) {
    normalized.updatedAt = doc.updatedAt.toISOString();
  }

  return normalized as Product;
}

/**
 * Récupère les produits directement de la base de données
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

    return products.map(p => normalizeProduct(p));
  } catch (error) {
    logger.error('Failed to fetch products from DB', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les produits par catégorie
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

    return products.map(p => normalizeProduct(p));
  } catch (error) {
    logger.error('Failed to fetch products by category from DB', error, '[getProductsByCategory]');
    return [];
  }
}

/**
 * Récupère un produit unique par son ID
 */
export async function getProductById(productId: string): Promise<Product | null> {
  if (!productId || !ObjectId.isValid(productId)) return null;

  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const product = await db.collection("products").findOne({
      _id: new ObjectId(productId)
    });

    return product ? normalizeProduct(product) : null;
  } catch (error) {
    logger.error('Failed to fetch product by ID from DB', error, '[getProductById]');
    return null;
  }
}

/**
 * Récupère toutes les données nécessaires pour la page d'accueil en un seul appel serveur
 * Combine les nouveautés, promotions et VRVente
 */
export async function getHomeDataServer() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les produits pour nouveautés et promotions (50 derniers)
    const allProductsPromise = db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // 2. Récupérer la configuration VRVente
    const vrVenteConfigPromise = db.collection("settings")
      .findOne({ key: "vrVenteProducts" });

    const [allProductsRaw, vrVenteConfig] = await Promise.all([
      allProductsPromise,
      vrVenteConfigPromise
    ]);

    const allProducts = allProductsRaw.map(p => normalizeProduct(p));

    // 3. Récupérer les produits VRVente spécifiques si configurés
    let vrVenteProducts: Product[] = [];
    const config = vrVenteConfig as { productIds?: string[] } | null;

    if (config?.productIds && config.productIds.length > 0) {
      const productIds = config.productIds;
      const objectIds = productIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      if (objectIds.length > 0) {
        const vrVenteRaw = await db.collection("products")
          .find({ _id: { $in: objectIds } })
          .toArray();

        // Maintenir l'ordre de sélection
        const normalizedVR = vrVenteRaw.map(p => normalizeProduct(p));
        vrVenteProducts = productIds
          .map((id: string) => normalizedVR.find(p => p._id === id))
          .filter(Boolean) as Product[];
      }
    }

    // 4. Calculer nouveautés, promotions et fallback VRVente
    const nouveautes = allProducts.slice(0, 10);
    const promotions = allProducts.filter(p => p.originalPrice && p.originalPrice > p.price);
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

    return {
      nouveautes,
      promotions,
      vrVente
    };
  } catch (error) {
    logger.error('Failed to fetch home data from DB', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: []
    };
  }
}

/**
 * Traite les données des produits (filtres, tri) - Gardé pour compatibilité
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
