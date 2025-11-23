'use client';

import React, { useState } from 'react';
import { AdminHeader } from './AdminHeader';
import { ProductForm } from './ProductForm';
import { ProductList } from './ProductList';
import { Product, Category } from '../u/types';

interface ProductsClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export function ProductsClient({ initialProducts, categories }: ProductsClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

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
    const res = await fetch('/api/products');
    const data = await res.json();
    if (data.success) {
      setProducts(data.data);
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