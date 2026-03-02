/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Pas de "use client"
 * ✅ Pas de useState, useEffect, etc.
 * ✅ Pas d'envoi au client (sauf les données)
 */

import { logger } from '@/app/lib/logger';
import { ObjectId, WithId, Document } from 'mongodb';
import clientPromise from '../mongodb';
import { unstable_cache } from 'next/cache';

/**
 * Normalise un produit de MongoDB pour le frontend (sérialisation JSON)
 */
export function normalizeProduct(doc: WithId<Document>): Product {
  return {
    _id: doc._id.toString(),
    name: doc.name || '',
    price: doc.price || 0,
    originalPrice: doc.originalPrice,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    images: doc.images || [],
    quantity: doc.quantity || doc.stock || 0,
    colors: doc.colors || [],
    brand: doc.brand || '',
    description: doc.description || '',
    category: doc.category || '',
  };
}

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

export interface HomeData {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
}

/**
 * Récupère les données de la page d'accueil directement depuis MongoDB
 * (Évite les appels API internes et améliore les performances)
 */
export const getHomeDataServer = unstable_cache(
  async (): Promise<HomeData> => {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les produits VRVente
    const settings = await db
      .collection("settings")
      .findOne({ key: "vrVenteProducts" });

    let vrVenteProducts: Product[] = [];
    if (settings?.productIds && settings.productIds.length > 0) {
      const objectIds = settings.productIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      const docs = await db
        .collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintenir l'ordre
      vrVenteProducts = settings.productIds
        .map((id: string) => docs.find((p) => p._id.toString() === id))
        .filter(Boolean)
        .map((doc: WithId<Document>) => normalizeProduct(doc));
    }

    // 2. Récupérer les derniers produits pour Nouveautés et Promotions
    const allDocs = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const allProducts = allDocs.map((doc: WithId<Document>) => normalizeProduct(doc));

    // 3. Filtrer les données
    const nouveautes = allProducts.slice(0, 10);
    const promotions = allProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

    return {
      nouveautes,
      promotions,
      vrVente
    };
  } catch (error) {
    logger.error('Failed to fetch home data from server', error, '[getHomeDataServer]');
    return {
      nouveautes: [],
      promotions: [],
      vrVente: []
    };
  }
},
['home-data'],
{
  revalidate: 3600, // 1 heure
  tags: ['products', 'settings']
}
);
