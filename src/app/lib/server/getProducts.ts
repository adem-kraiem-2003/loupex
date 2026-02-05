/**
 * 🖥️ SERVER FUNCTIONS - Direct Database Access
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Accès direct à MongoDB (élimine l'overhead réseau de fetch /api)
 * ✅ Performance maximale et fiabilité accrue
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
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
  brand?: string;
  description?: string;
  category?: string;
  stockVariants?: { size: string; colorHex: string; colorName: string; stock: number }[];
  similarProducts?: string[];
}

/**
 * Normalise un produit MongoDB pour le client (convertit _id et Dates en strings)
 */
function normalizeProduct(doc: { _id: any; createdAt?: any; updatedAt?: any; [key: string]: any }): Product {
  return {
    ...doc,
    _id: doc._id.toString(),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  };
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
    logger.error('Failed to fetch products directly from DB', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les produits par catégorie via accès direct DB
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
    logger.error('Failed to fetch products by category directly from DB', error, '[getProductsByCategory]');
    return [];
  }
}

/**
 * Récupère un produit unique par ID via accès direct DB
 */
export async function getProductById(productId: string): Promise<Product | null> {
  try {
    if (!productId || !ObjectId.isValid(productId)) return null;

    const client = await clientPromise;
    const db = client.db("loupex");
    
    const product = await db.collection("products").findOne({
      _id: new ObjectId(productId)
    });

    return product ? normalizeProduct(product) : null;
  } catch (error) {
    logger.error('Failed to fetch product by ID directly from DB', error, '[getProductById]');
    return null;
  }
}

/**
 * Récupère les produits sélectionnés pour la section VRVente via accès direct DB
 */
export async function getVrVenteProducts(): Promise<Product[]> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les IDs des produits VRVente depuis settings
    const settings = await db
      .collection("settings")
      .findOne({ key: "vrVenteProducts" });

    if (!settings || !settings.productIds || settings.productIds.length === 0) {
      return [];
    }

    // 2. Convertir les IDs en ObjectId
    const objectIds = settings.productIds
      .filter((id: string) => ObjectId.isValid(id))
      .map((id: string) => new ObjectId(id));

    // 3. Récupérer les produits complets
    const products = await db
      .collection("products")
      .find({ _id: { $in: objectIds } })
      .toArray();

    // 4. Maintenir l'ordre de sélection original et normaliser
    const orderedProducts = settings.productIds
      .map((id: string) => products.find((p) => p._id.toString() === id))
      .filter(Boolean)
      .map(normalizeProduct);

    return orderedProducts;
  } catch (error) {
    logger.error('Failed to fetch VRVente products directly from DB', error, '[getVrVenteProducts]');
    return [];
  }
}

/**
 * Agrège toutes les données nécessaires pour la page d'accueil
 * ✅ Performance maximale grâce à l'accès DB direct et Promise.all
 */
export async function getHomeData() {
  try {
    const [allProducts, vrVenteProducts] = await Promise.all([
      getProducts(50),
      getVrVenteProducts()
    ]);

    // Nouveautés (10 derniers produits)
    const nouveautes = allProducts.slice(0, 10);

    // Promotions (produits avec originalPrice > price)
    const promotions = allProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );

    // VRVente: fallback sur les 6 premiers produits si vide
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

    return { nouveautes, promotions, vrVente };
  } catch (error) {
    logger.error('Failed to aggregate home data directly from DB', error, '[getHomeData]');
    return { nouveautes: [], promotions: [], vrVente: [] };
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
