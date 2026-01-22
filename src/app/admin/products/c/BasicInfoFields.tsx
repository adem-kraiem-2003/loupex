'use client';

import React from 'react';
import { FormData, Category } from '../u/types';

interface BasicInfoFieldsProps {
  formData: FormData;
  categories: Category[];
  onChange: (field: string, value: unknown) => void;
}

export function BasicInfoFields({ formData, categories, onChange }: BasicInfoFieldsProps) {
  return (
    <>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nom du produit *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => onChange('name', e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="T-shirt classique"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Prix (TND) *
        </label>
        <input
          type="number"
          value={formData.price}
          onChange={(e) => onChange('price', e.target.value)}
          required
          step="0.01"
          min="0"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="25.99"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Réduction (%)
        </label>
        <input
          type="number"
          value={formData.discount}
          onChange={(e) => onChange('discount', e.target.value)}
          step="0.01"
          min="0"
          max="100"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Catégorie *
        </label>
        <select
          value={formData.category}
          onChange={(e) => onChange('category', e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Sélectionner une catégorie</option>
          {categories.map(cat => {
            // Indentation visuelle pour les sous-catégories
            const level = cat.level ?? 0;
            const indent = level > 0 ? '\u00A0\u00A0'.repeat(level) + '└─ ' : '';
            const displayName = indent + cat.name;
            
            return (
              <option key={cat._id} value={cat.name}>
                {displayName}
              </option>
            );
          })}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
        <input
          type="text"
          value={formData.brand}
          onChange={(e) => onChange('brand', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Loupex"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Quantité en stock
        </label>
        <input
          type="number"
          value={formData.quantity}
          onChange={(e) => onChange('quantity', e.target.value)}
          min="0"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="100"
        />
        <p className="text-xs text-gray-500 mt-1">
          Utilisé si aucune variante de stock n'est définie
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Disponibilité
        </label>
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={formData.inStock}
            onChange={(e) => onChange('inStock', e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <span className="text-sm text-gray-600">
            Produit disponible à la vente
          </span>
        </div>
      </div>
    </>
  );
}
