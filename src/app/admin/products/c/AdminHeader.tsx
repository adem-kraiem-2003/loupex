'use client';

import React from 'react';
import { Package, Plus, X } from 'lucide-react';

interface AdminHeaderProps {
  productCount: number;
  onAddProduct: () => void;
  showForm: boolean;
  onCloseForm: () => void;
}

export function AdminHeader({ productCount, onAddProduct, showForm, onCloseForm }: AdminHeaderProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Package className="text-gray-900" size={28} />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Administration Produits</h1>
            <p className="text-gray-600">
              Gérez votre catalogue de produits ({productCount} produits)
            </p>
          </div>
        </div>
        <button
          onClick={showForm ? onCloseForm : onAddProduct}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          <span>{showForm ? 'Fermer' : 'Ajouter Produit'}</span>
        </button>
      </div>
    </div>
  );
}
