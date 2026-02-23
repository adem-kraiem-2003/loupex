

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function EmptyCart() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="container mx-auto max-w-md">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-gray-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Panier vide</h1>
          <p className="text-gray-600 mb-8">
            Votre panier est vide. Ajoutez des produits avant de passer commande.
          </p>
          <Link
            href="/collection" 
            className="inline-block bg-gray-900 text-white px-8 py-4 rounded-xl 
              hover:bg-gray-800 transition-all duration-300 font-semibold shadow-lg 
              hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Voir nos produits
          </Link>
        </div>
      </div>
    </div>
  );
}
