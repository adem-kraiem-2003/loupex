// Page de debug pour identifier la structure exacte des produits
'use client';

import { useState, useEffect } from 'react';

export default function DebugPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products?limit=3')
      .then(res => res.json())
      .then(data => {
        console.log('=== DONNÉES REÇUES ===', data);
        setProducts(data.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error('Erreur:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Chargement...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug - Structure des Produits</h1>
      
      {products.map((product, index) => (
        <div key={index} className="border p-4 mb-4 bg-gray-50">
          <h2 className="font-bold text-lg">{product.name}</h2>
          
          <div className="mt-2">
            <h3 className="font-semibold">Champs liés au stock :</h3>
            <ul className="list-disc list-inside">
              <li><strong>stock:</strong> {JSON.stringify(product.stock)}</li>
              <li><strong>quantity:</strong> {JSON.stringify(product.quantity)}</li>
              <li><strong>inStock:</strong> {JSON.stringify(product.inStock)}</li>
            </ul>
          </div>
          
          <div className="mt-2">
            <h3 className="font-semibold">Test de logique stock :</h3>
            <ul className="list-disc list-inside">
              <li><strong>stock {'>'} 0:</strong> {(product.stock > 0) ? '✅' : '❌'}</li>
              <li><strong>quantity {'>'} 0:</strong> {(product.quantity > 0) ? '✅' : '❌'}</li>
              <li><strong>inStock === true:</strong> {product.inStock === true ? '✅' : '❌'}</li>
            </ul>
          </div>
          
          <div className="mt-2">
            <h3 className="font-semibold">Tous les champs :</h3>
            <pre className="text-xs bg-white p-2 overflow-auto">
              {JSON.stringify(product, null, 2)}
            </pre>
          </div>
        </div>
      ))}
    </div>
  );
}
