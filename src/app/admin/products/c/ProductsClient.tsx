'use client';

import React, { useState, useEffect } from 'react';
import { AdminHeader } from './AdminHeader';
import { ProductForm } from './ProductForm';
import { ProductList } from './ProductList';
import { Product, Category } from '../u/types';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';

interface ProductsClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export function ProductsClient({ initialProducts, categories: initialCategories }: ProductsClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Charger les données au montage
  useEffect(() => {
    async function loadData() {
      try {
        const [productsData, categoriesData] = await Promise.all([
          apiGet<{ success?: boolean; data?: Product[] } | Product[]>(API_ROUTES.PRODUCTS.LIST()),
          fetch('/api/categories').then(res => res.json())
        ]);

        // Gérer les produits
        if (Array.isArray(productsData)) {
          setProducts(productsData);
        } else if (productsData && 'data' in productsData && productsData.success) {
          setProducts(productsData.data || []);
        }

        // Gérer les catégories
        if (categoriesData.success && categoriesData.data) {
          setCategories(categoriesData.data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleProductSaved = async () => {
    // Recharger les produits
    interface ProductsResponse {
      success?: boolean;
      data?: Product[];
    }
    const data = await apiGet<ProductsResponse | Product[]>(API_ROUTES.PRODUCTS.LIST());
    const isApiResponse = (res: ProductsResponse | Product[]): res is ProductsResponse => 
      !Array.isArray(res) && typeof res === 'object';
    
    if (Array.isArray(data) || (isApiResponse(data) && data.success)) {
      setProducts(Array.isArray(data) ? data : data.data || []);
    }
    handleCloseForm();
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (data.success) {
        setProducts(prev => prev.filter(p => p._id !== productId));
        alert('Produit supprimé avec succès !');
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      alert('Erreur lors de la suppression');
      console.error(error);
    }
  };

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

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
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