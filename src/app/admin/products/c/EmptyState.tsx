'use client';

import React from 'react';
import { ShoppingCart } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-900">Produits (0)</h2>
      <div className="text-center py-8">
        <ShoppingCart className="mx-auto text-gray-400 mb-4" size={48} />
        <p className="text-gray-500">Aucun produit trouvé. Ajoutez votre premier produit !</p>
      </div>
    </div>
  );
}