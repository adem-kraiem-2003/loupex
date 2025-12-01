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

/**
 * Récupère TOUS les produits du serveur
 * Appelée côté serveur, avant l'envoi au client
 */
export async function getProducts(limit: number = 50): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    
    const res = await fetch(`${baseUrl}/api/products?limit=${limit}`, {
      cache: 'no-store', // Toujours frais
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 60 } // Cache 60s si ISR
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
    
    const res = await fetch(
      `${baseUrl}/api/products?category=${encodeURIComponent(category)}&limit=${limit}`,
      {
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        next: { revalidate: 60 }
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
    
    const res = await fetch(`${baseUrl}/api/products/${productId}`, {
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      next: { revalidate: 60 }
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
