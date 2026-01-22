'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { AdminHeader } from './AdminHeader';
import { ProductList } from './ProductList';
import { Product, Category } from '../u/types';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';

// ============================================================================
// IMPORTS DYNAMIQUES POUR OPTIMISATION
// ============================================================================

// ProductForm est lourd (formulaire avec images, couleurs, tailles, variantes)
// Chargé uniquement quand showForm = true
const ProductForm = dynamic(() => import('./ProductForm').then(mod => ({ default: mod.ProductForm })), {
  loading: () => (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="grid grid-cols-2 gap-4">
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
        <div className="h-32 bg-gray-200 rounded"></div>
      </div>
    </div>
  ),
  ssr: false // Pas de SSR pour le formulaire admin
});

interface ProductsClientProps {
  initialProducts: Product[];
  categories: Category[];
}

// ============================================================================
// CACHE & SYNC CONFIGURATION
// ============================================================================
const CACHE_CONFIG = {
  SYNC_INTERVAL: 30000, // Sync toutes les 30 secondes
  STALE_TIME: 60000, // Cache considéré stale après 1 minute
  ENABLE_POLLING: true, // Polling pour détecter les changements
  MAX_RETRIES: 3, // Tentatives de retry en cas d'erreur
};

// Helper pour aplatir l'arbre des catégories en liste avec niveau
function flattenCategoryTree(categories: Category[], level = 0): Category[] {
  const result: Category[] = [];
  
  categories.forEach((category) => {
    result.push({ ...category, level });
    if (category.children && category.children.length > 0) {
      result.push(...flattenCategoryTree(category.children, level + 1));
    }
  });
  
  return result;
}

// Helper pour comparer les produits et détecter les changements
function hasProductsChanged(oldProducts: Product[], newProducts: Product[]): boolean {
  if (oldProducts.length !== newProducts.length) return true;
  
  // Comparer les IDs et timestamps
  const oldMap = new Map(oldProducts.map(p => [p._id, p.updatedAt || p.createdAt]));
  return newProducts.some(p => {
    const oldTime = oldMap.get(p._id);
    return !oldTime || oldTime !== (p.updatedAt || p.createdAt);
  });
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export function ProductsClient({ initialProducts, categories: initialCategories }: ProductsClientProps) {
  // État principal
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [error, setError] = useState<string | null>(null);
  
  // Refs pour éviter les re-renders inutiles
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);

  // ============================================================================
  // FONCTIONS DE SYNCHRONISATION AVEC CACHE
  // ============================================================================
  // FONCTIONS DE SYNCHRONISATION AVEC CACHE
  // ============================================================================
  
  /**
   * Charge les produits depuis l'API avec gestion d'erreur robuste
   */
  const fetchProducts = useCallback(async (showLoader = false): Promise<Product[] | null> => {
    try {
      if (showLoader) setSyncing(true);
      
      const data = await apiGet<{ success?: boolean; data?: Product[] } | Product[]>(
        API_ROUTES.PRODUCTS.LIST()
      );

      let productsList: Product[] = [];
      
      if (Array.isArray(data)) {
        productsList = data;
      } else if (data && 'data' in data && data.success) {
        productsList = data.data || [];
      }

      retryCountRef.current = 0; // Reset retry counter on success
      setError(null);
      return productsList;
      
    } catch (error) {
      console.error('❌ [ProductsClient] Erreur fetch produits:', error);
      
      if (retryCountRef.current < CACHE_CONFIG.MAX_RETRIES) {
        retryCountRef.current++;
        console.log(`🔄 [ProductsClient] Retry ${retryCountRef.current}/${CACHE_CONFIG.MAX_RETRIES}`);
        return fetchProducts(showLoader);
      }
      
      setError('Erreur lors du chargement des produits');
      return null;
      
    } finally {
      if (showLoader) setSyncing(false);
    }
  }, []);

  /**
   * Charge les catégories avec structure hiérarchique
   */
  const fetchCategories = useCallback(async (): Promise<Category[] | null> => {
    try {
      const response = await fetch('/api/categories-v2?all=true&tree=true');
      const data = await response.json();

      if (data.success && data.data) {
        const flatCategories = flattenCategoryTree(data.data);
        return flatCategories;
      }
      
      return null;
    } catch (error) {
      console.error('❌ [ProductsClient] Erreur fetch catégories:', error);
      return null;
    }
  }, []);

  /**
   * Synchronise les données avec le serveur (polling)
   */
  const syncData = useCallback(async () => {
    if (!isMountedRef.current || showForm) return; // Ne pas sync si formulaire ouvert

    const newProducts = await fetchProducts(false);
    
    if (newProducts && hasProductsChanged(products, newProducts)) {
      console.log('🔄 [ProductsClient] Changements détectés, mise à jour...');
      setProducts(newProducts);
      setLastSync(new Date());
    }
  }, [products, fetchProducts, showForm]);

  /**
   * Charge les données initiales au montage
   */
  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [productsData, categoriesData] = await Promise.all([
        fetchProducts(false),
        fetchCategories()
      ]);

      if (productsData) {
        setProducts(productsData);
      }
      
      if (categoriesData) {
        setCategories(categoriesData);
      }

      setLastSync(new Date());
      
    } catch (error) {
      console.error('❌ [ProductsClient] Erreur chargement initial:', error);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [fetchProducts, fetchCategories]);

  // ============================================================================
  // EFFECTS
  // ============================================================================
  
  // Chargement initial
  useEffect(() => {
    isMountedRef.current = true;
    loadInitialData();

    return () => {
      isMountedRef.current = false;
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [loadInitialData]);

  // Polling pour synchronisation automatique
  useEffect(() => {
    if (!CACHE_CONFIG.ENABLE_POLLING) return;

    // Démarrer le polling
    syncIntervalRef.current = setInterval(() => {
      syncData();
    }, CACHE_CONFIG.SYNC_INTERVAL);

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [syncData]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleAddProduct = useCallback(() => {
    setEditingProduct(null);
    setShowForm(true);
  }, []);

  const handleEditProduct = useCallback((product: Product) => {
    // Créer une copie profonde pour éviter les mutations
    const productCopy = JSON.parse(JSON.stringify(product));
    setEditingProduct(productCopy);
    setShowForm(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setShowForm(false);
    setEditingProduct(null);
  }, []);

  /**
   * Callback après sauvegarde d'un produit
   * Force un rechargement immédiat des données
   */
  const handleProductSaved = useCallback(async () => {
    console.log('✅ [ProductsClient] Produit sauvegardé, rechargement...');
    
    // Forcer un rechargement immédiat
    const freshProducts = await fetchProducts(true);
    
    if (freshProducts) {
      setProducts(freshProducts);
      setLastSync(new Date());
    }
    
    handleCloseForm();
  }, [fetchProducts, handleCloseForm]);

  /**
   * Suppression d'un produit avec confirmation
   */
  const handleDeleteProduct = useCallback(async (productId: string) => {
    const product = products.find(p => p._id === productId);
    const confirmMessage = product 
      ? `Êtes-vous sûr de vouloir supprimer "${product.name}" ?`
      : 'Êtes-vous sûr de vouloir supprimer ce produit ?';

    if (!confirm(confirmMessage)) return;

    try {
      setSyncing(true);
      
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Mise à jour optimiste de l'UI
        setProducts(prev => prev.filter(p => p._id !== productId));
        setLastSync(new Date());
        
        // Afficher un message de succès non-bloquant
        console.log('✅ [ProductsClient] Produit supprimé avec succès');
        
        // Re-sync après 1 seconde pour confirmation
        setTimeout(() => {
          fetchProducts(false).then(freshProducts => {
            if (freshProducts) setProducts(freshProducts);
          });
        }, 1000);
        
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      console.error('❌ [ProductsClient] Erreur suppression:', error);
      alert('Erreur lors de la suppression du produit');
    } finally {
      setSyncing(false);
    }
  }, [products, fetchProducts]);

  /**
   * Forcer une synchronisation manuelle
   */
  const handleManualSync = useCallback(async () => {
    console.log('🔄 [ProductsClient] Synchronisation manuelle...');
    const freshProducts = await fetchProducts(true);
    
    if (freshProducts) {
      setProducts(freshProducts);
      setLastSync(new Date());
    }
  }, [fetchProducts]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================
  
  const timeSinceSync = useMemo(() => {
    const diff = Date.now() - lastSync.getTime();
    const seconds = Math.floor(diff / 1000);
    
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}min`;
  }, [lastSync]);

  const isDataStale = useMemo(() => {
    return Date.now() - lastSync.getTime() > CACHE_CONFIG.STALE_TIME;
  }, [lastSync]);

  // ============================================================================
  // RENDER
  // ============================================================================

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des produits...</p>
        </div>
      </div>
    );
  }

  if (error && products.length === 0) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 text-5xl mb-4">⚠️</div>
          <p className="text-red-600 font-semibold mb-2">{error}</p>
          <button
            onClick={loadInitialData}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {/* Indicateur de synchronisation */}
        {syncing && (
          <div className="fixed top-4 right-4 z-50 bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            <span className="text-sm font-medium">Synchronisation...</span>
          </div>
        )}

        {/* Barre de statut */}
        <div className="mb-4 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isDataStale ? 'bg-orange-500' : 'bg-green-500'}`}></div>
              <span className="text-sm text-gray-600">
                Dernière sync: <span className="font-medium">{timeSinceSync}</span>
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {products.length} produit{products.length > 1 ? 's' : ''}
            </div>
          </div>
          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
            title="Forcer la synchronisation"
          >
            <svg className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Actualiser</span>
          </button>
        </div>

        <AdminHeader 
          productCount={products.length}
          onAddProduct={handleAddProduct}
          showForm={showForm}
          onCloseForm={handleCloseForm}
        />

        {showForm && (
          <ProductForm
            categories={categories}
            editingProduct={editingProduct}
            allProducts={products}
            onClose={handleCloseForm}
            onSave={handleProductSaved}
          />
        )}

        <ProductList
          products={products}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />
      </div>
    </div>
  );
}