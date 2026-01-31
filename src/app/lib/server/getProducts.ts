/**
 * 🖥️ SERVER FUNCTION - Fetch Products
 * 
 * ✅ Exécuté côté serveur UNIQUEMENT
 * ✅ Pas de "use client"
 * ✅ Pas de useState, useEffect, etc.
 * ✅ Pas d'envoi au client (sauf les données)
 */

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
}

export interface HomeData {
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Récupère les produits sélectionnés pour la section VRVente
 * ✅ ISR 5 minutes
 */
export async function getVRVente(): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

    const res = await fetch(`${baseUrl}/api/vrvente`, {
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 300 } // ISR: Revalide toutes les 5 minutes
    });

    if (!res.ok) throw new Error(`API Error: ${res.status}`);

    const data = await res.json();
    return data.data || [];
  } catch (error) {
    logger.error('Failed to fetch VRVente products', error, '[getVRVente]');
    return [];
  }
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
