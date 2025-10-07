'use client';

import { ShoppingBag } from 'lucide-react';
import { useCart } from "@/app/hooks/useCart";
import CartListItem from '@/app/components/cart/CartListItem';

import AnimatedPage from '../components/AnimatedPage';

export default function PanierPage() {
  const { cart, removeFromCart, updateQuantity, totalAmount } = useCart();
  const reduction = 0;
  const sousTotal = totalAmount + reduction;
  
  // Fonction pour générer une clé unique pour chaque variante
  const generateItemKey = (item: any) => {
    return `${item.id}-${item.size || 'no-size'}-${item.color || 'no-color'}`;
  };
  
  return (
    <AnimatedPage>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl font-bold mb-8">Mon Panier</h1>

        {cart.length === 0 ? (
          <div className="text-center py-12">
            <div className="mb-6 inline-block p-4 bg-gray-50 rounded-full">
              <ShoppingBag size={56} className="text-gray-400" />
            </div>
            <p className="text-gray-600 text-lg mb-8">
              Votre panier est vide pour le moment.
            </p>
            <a 
              href="/collection"
              className="inline-block bg-gray-900 text-white px-8 py-3 rounded-xl hover:bg-gray-800 transition-colors"
            >
              Retourner à la boutique
            </a>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Liste des produits */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map(item => (
                <CartListItem
                  key={generateItemKey(item)} // ✅ Clé unique incluant taille et couleur
                  id={item.id}
                  title={item.title}
                  price={item.price}
                  imageUrl={item.imageUrl}
                  quantity={item.quantity}
                  size={item.size}
                  color={item.color}
                  onRemove={(id: string, size?: string, color?: string) => {
                    // ✅ Passer tous les paramètres nécessaires
                    removeFromCart(id, size, color);
                    alert('Produit retiré du panier');
                  }}
                  onUpdateQuantity={(id: string, quantity: number, size?: string, color?: string) => {
                    // ✅ Passer tous les paramètres pour la mise à jour
                    updateQuantity(id, quantity, size, color);
                  }}
                />
              ))}
            </div>

            {/* Résumé de la commande */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
                <h2 className="text-xl font-semibold mb-6">Résumé de la commande</h2>
                
                {/* Détail des articles */}
                <div className="space-y-3 mb-6 max-h-48 overflow-y-auto">
                  {cart.map(item => (
                    <div key={generateItemKey(item)} className="flex justify-between text-sm">
                      <div className="flex-1 pr-2">
                        <div className="font-medium line-clamp-1">{item.title}</div>
                        {(item.size || item.color) && (
                          <div className="text-gray-500 text-xs">
                            {item.size && `Taille: ${item.size}`}
                            {item.size && item.color && ' • '}
                            {item.color && `Couleur: ${item.color}`}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{item.quantity} × {item.price.toFixed(2)} TND</div>
                        <div className="text-xs text-gray-500">
                          = {(item.quantity * item.price).toFixed(2)} TND
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-4 border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sous-total</span>
                    <span className="font-medium">{sousTotal.toFixed(2)} TND</span>
                  </div>
                  
                  <div className="flex justify-between items-center text-green-600">
                    <span>Réduction</span>
                    <span>-{reduction.toFixed(2)} TND</span>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total</span>
                      <span className="text-2xl font-bold">{totalAmount.toFixed(2)} TND</span>
                    </div>
                  </div>

                  <a 
                    href='/panier/checkout'
                    className="block w-full mt-6 bg-gray-900 text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition-colors text-center"
                  >
                    Procéder au paiement
                  </a>

                  <a 
                    href="/home"
                    className="block w-full text-center mt-4 text-gray-600 hover:text-gray-900"
                  >
                    Continuer mes achats
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}