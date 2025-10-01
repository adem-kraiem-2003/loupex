'use client';

import { ArrowLeft, Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { useFav } from '@/app/hooks/useFav';
import Favorites from './Favories';
import ProductListItem from '@/app/components/common/ProductListItem';

interface CartModalProps {
  isPanierOpen: boolean;
  isPanierAnimating: boolean;
  togglePanier: () => void;
}

export default function CartModal({ isPanierOpen, isPanierAnimating, togglePanier }: CartModalProps) {
  const [showFavorites, setShowFavorites] = useState(false);
  const { cart, removeFromCart, clearCart, totalAmount } = useCart();
  const { totalFavorites } = useFav();

  const toggleView = () => {
    setShowFavorites(!showFavorites);
  };

  const total = totalAmount;
  const reduction = 0;
  const sousTotal = total + reduction;

  if (!isPanierOpen) return null;

  const CartContent = () => (
    <>
      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="mb-6 p-4 bg-gray-50 rounded-full">
            <ShoppingBag size={56} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">
            Votre panier est vide
          </h3>
          <p className="text-gray-600 text-base mb-8 max-w-sm leading-relaxed">
            Découvrez notre collection et ajoutez vos articles préférés
          </p>
          <button 
            onClick={togglePanier}
            className="px-8 py-3 bg-gray-900 text-white text-base font-medium rounded-xl hover:bg-gray-800 active:scale-98 transition-all duration-200 shadow-lg"
          >
            Découvrir nos produits
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {cart.map(item => (
            <ProductListItem
              key={`${item.id}-${item.size || ''}-${item.color || ''}`}
              id={item.id}
              title={item.title}
              price={item.price}
              imageUrl={item.imageUrl}
              quantity={item.quantity}
              showAddToCart={false}
              onRemove={(itemId) => {
                removeFromCart(itemId, item.size, item.color);
                alert('Produit retiré du panier');
              }}
            />
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="fixed inset-0 z-50">
      <div 
        className="fixed inset-0 bg-transparent"
        onClick={togglePanier}
      />
      
      {/* Version Desktop */}
      <div className="hidden md:block">
        <div className={`fixed right-0 top-0 h-full w-1/4 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isPanierAnimating ? 'translate-x-0' : 'translate-x-full'
        }`}>
          <div className="relative flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
            <button 
              onClick={togglePanier}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200 ease-in-out"
              aria-label="Fermer le panier"
            >
              <ArrowLeft size={22} />
            </button>
            <h2 className="text-xl font-semibold text-gray-900 tracking-tight">
              {showFavorites ? 'Mes Favoris' : 'Mon Panier'}
            </h2>
            <button
              onClick={toggleView}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200 ease-in-out relative"
              aria-label="Voir les favoris"
            >
              <Heart 
                size={22} 
                className={showFavorites ? 'fill-gray-900' : ''} 
              />
              {/* Badge favoris */}
              {totalFavorites > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {totalFavorites}
                </span>
              )}
            </button>
          </div>

          <div className="h-[calc(100vh-64px)] overflow-y-auto">
            <div className="px-6 py-6">
              {showFavorites ? (
                <Favorites />
              ) : (
                <CartContent />
              )}
            </div>
            
            {!showFavorites && cart.length > 0 && (
              <div className="sticky bottom-0 border-t border-gray-100 bg-white p-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sous-total</span>
                    <span className="font-medium">{sousTotal.toFixed(2)} TND</span>
                  </div>
                  <div className="flex justify-between items-center text-green-600">
                    <span>Réduction</span>
                    <span>-{reduction.toFixed(2)} TND</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total</span>
                      <span className="text-xl font-bold">{total.toFixed(2)} TND</span>
                    </div>
                  </div>
                  <a
                    href="/panier"
                    className={`w-full mt-4 bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors text-center block ${
                      cart.length === 0 ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
                    }`}
                  >
                    Valider le panier
                  </a>
                  <button 
                    onClick={togglePanier}
                    className="w-full border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Continuer mes achats
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Version Mobile */}
      <div className="md:hidden">
        <div className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out ${
          isPanierAnimating ? 'translate-x-0' : 'translate-x-full'
        }`}>
          <div className="flex flex-col h-full">
            <div className="px-4 py-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <button 
                  onClick={togglePanier}
                  className="p-2 text-gray-500 hover:text-gray-900 rounded-full"
                >
                  <ArrowLeft size={24} />
                </button>
                <h2 className="text-xl font-semibold">
                  {showFavorites ? 'Mes Favoris' : 'Mon Panier'}
                </h2>
                <button
                  onClick={toggleView}
                  className="p-2 text-gray-500 hover:text-gray-900 rounded-full relative"
                >
                  <Heart size={24} className={showFavorites ? 'fill-gray-900' : ''} />
                  {totalFavorites > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                      {totalFavorites}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                {showFavorites ? (
                  <Favorites />
                ) : (
                  <CartContent />
                )}
              </div>
            </div>

            {!showFavorites && cart.length > 0 && (
              <div className="border-t border-gray-100 p-4 bg-white">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sous-total</span>
                    <span>{sousTotal.toFixed(2)} TND</span>
                  </div>
                  <div className="flex justify-between text-green-600">
                    <span>Réduction</span>
                    <span>-{reduction.toFixed(2)} TND</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total</span>
                      <span className="text-xl font-bold">{total.toFixed(2)} TND</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <a 
                    href="/panier"
                    className={`w-full bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors text-center block ${
                      cart.length === 0 ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
                    }`}
                  >
                    Valider le panier
                  </a>
                  <button 
                    onClick={togglePanier}
                    className="w-full border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Continuer mes achats
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}