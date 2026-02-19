/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Pas de "use client"
 * ✅ Pas de useState, useEffect, etc.
 * ✅ Pas d'envoi au client (sauf les données)
 * ⚡ OPTIMISATION : Accès direct à MongoDB pour éviter les appels API internes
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
  updatedAt?: string;
}

/**
 * Normalise un produit MongoDB pour le client (sérialisation JSON)
 * Convertit les ObjectIds et Dates en chaînes de caractères
 */
function normalizeProduct(product: any): Product {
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

  // Gérer d'éventuels autres champs Date ou ObjectId si nécessaire
  return normalized as Product;
}

/**
 * Récupère TOUS les produits du serveur
 * Appelée côté serveur, avant l'envoi au client
 * ⚡ Bolt: Accès direct DB (0ms network overhead interne)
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
    logger.error('Failed to fetch products', error, '[getProducts]');
    return [];
  }
}

/**
 * Récupère les produits avec filtres (ex: category)
 * ⚡ Bolt: Accès direct DB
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
    logger.error('Failed to fetch products by category', error, '[getProductsByCategory]');
    return [];
  }
}

/**
 * Récupère un produit unique par ID
 * ⚡ Bolt: Accès direct DB
 */
export async function getProductById(productId: string): Promise<Product | null> {
  try {
    if (!productId || !ObjectId.isValid(productId)) return null;

    const client = await clientPromise;
    const db = client.db("loupex");

    const product = await db.collection("products")
      .findOne({ _id: new ObjectId(productId) });

    return product ? normalizeProduct(product) : null;
  } catch (error) {
    logger.error('Failed to fetch product by ID', error, '[getProductById]');
    return null;
  }
}

/**
 * Récupère toutes les données nécessaires pour la page d'accueil
 * ⚡ Bolt: Consolidation des données serveur en une seule passe
 * Élimine les cascades d'appels (waterfalls) et le surcoût réseau des APIs internes
 */
export async function getHomeDataServer() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les nouveautés et promotions (en un seul query)
    const allProducts = await db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const normalizedAll = allProducts.map(normalizeProduct);

    const nouveautes = normalizedAll.slice(0, 10);
    const promotions = normalizedAll.filter(p => p.originalPrice && p.originalPrice > p.price);

    // 2. Récupérer VRVente depuis la collection settings
    const SETTINGS_COLLECTION = "settings";
    const VRVENTE_KEY = "vrVenteProducts";

    const settings = await db.collection(SETTINGS_COLLECTION).findOne({ key: VRVENTE_KEY });

    let vrVente: Product[] = [];
    if (settings && settings.productIds && settings.productIds.length > 0) {
      const objectIds = settings.productIds
        .filter((id: string) => id && ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      const vrVenteDocs = await db.collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintenir l'ordre de sélection de l'admin
      vrVente = settings.productIds
        .map((id: string) => {
          const doc = vrVenteDocs.find(p => p._id.toString() === id);
          return doc ? normalizeProduct(doc) : null;
        })
        .filter((p: Product | null): p is Product => p !== null);
    } else {
      // Fallback si rien n'est configuré
      vrVente = normalizedAll.slice(0, 6);
    }

    return {
      nouveautes,
      promotions,
      vrVente,
      isLoading: false,
      error: null
    };
  } catch (error) {
    logger.error('Failed to fetch home data server-side', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
      isLoading: false,
      error: 'Erreur lors du chargement des données serveur'
    };
  }
}

/**
 * Traite les données des produits (filtres, tri)
 * @deprecated Utiliser getHomeDataServer pour la page d'accueil pour de meilleures performances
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
