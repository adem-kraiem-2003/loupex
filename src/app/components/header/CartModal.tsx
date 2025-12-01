'use client';

import { ArrowLeft, X } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { useFav } from '@/app/hooks/useFav';
import Favorites from './Favories';
import ProductListItem from '@/app/components/common/ProductListItem';
import AnimatedListItem from './AnimatedListItem';

// Import des composants extraits
import { Toast } from '@/app/components/ui';
import { EmptyCart, CartFooter, AnimatedHeartButton } from '@/app/components/cart';

interface CartModalProps {
  isPanierOpen: boolean;
  isPanierAnimating: boolean;
  togglePanier: () => void;
}

export default function CartModal({ isPanierOpen, isPanierAnimating, togglePanier }: CartModalProps) {
  const [showFavorites, setShowFavorites] = useState(false);
  const { cart, removeFromCart, totalAmount } = useCart();
  const { totalFavorites } = useFav();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());

  const toggleView = useCallback(() => {
    setShowFavorites(prev => !prev);
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
  }, []);

  const handleRemoveFromCart = useCallback((itemId: string) => {
    const itemToRemove = cart.find(item => item.id === itemId);
    if (!itemToRemove || removingItems.has(itemId)) return;

    setRemovingItems(prev => new Set(prev).add(itemId));

    setTimeout(() => {
      removeFromCart(itemId, itemToRemove.size, itemToRemove.color, itemToRemove.image);
      showToast('Produit retiré du panier', 'info');
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(itemId);
        return newSet;
      });
    }, 450);
  }, [cart, removeFromCart, showToast, removingItems]);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  const visibleCart = useMemo(() => {
    return cart.filter(item => !removingItems.has(item.id));
  }, [cart, removingItems]);

  const CartContent = useMemo(() => {
    if (visibleCart.length === 0) {
      return <EmptyCart onClose={togglePanier} />;
    }
    
    return (
      <div className="space-y-4">
        {visibleCart.map((item, index) => (
          <AnimatedListItem
            key={`${item.id}-${item.size || ''}-${item.color || ''}-${item.image || ''}`}
            index={index}
          >
            <ProductListItem
              id={item.id}
              title={item.title}
              price={item.price}
              imageUrl={item.imageUrl}
              quantity={item.quantity}
              showAddToCart={false}
              onRemove={handleRemoveFromCart}
            />
          </AnimatedListItem>
        ))}
      </div>
    );
  }, [visibleCart, togglePanier, handleRemoveFromCart]);

  if (!isPanierOpen) return null;

  return (
    <>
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
                onClick={showFavorites ? toggleView : togglePanier}
                className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200 ease-in-out"
                aria-label={showFavorites ? "Retour au panier" : "Fermer"}
              >
                {showFavorites ? <ArrowLeft size={22} /> : <X size={22} />}
              </button>
              
              <h2 className="text-xl font-semibold text-gray-900 tracking-tight">
                {showFavorites ? 'Mes Favoris' : 'Mon Panier'}
              </h2>
              
              <AnimatedHeartButton 
                isActive={showFavorites}
                totalFavorites={totalFavorites}
                onClick={toggleView}
              />
            </div>

            <div className="h-[calc(100vh-64px)] overflow-y-auto">
              <div className="px-6 py-6">
                {showFavorites ? (
                  <Favorites />
                ) : (
                  CartContent
                )}
              </div>
              
              {!showFavorites && visibleCart.length > 0 && (
                <CartFooter 
                  total={totalAmount} 
                  onClose={togglePanier}
                  className="sticky bottom-0 border-t border-gray-100 bg-white p-6"
                />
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
                    onClick={showFavorites ? toggleView : togglePanier}
                    className="p-2 text-gray-500 hover:text-gray-900 rounded-full"
                    aria-label={showFavorites ? "Retour au panier" : "Fermer"}
                  >
                    {showFavorites ? <ArrowLeft size={24} /> : <X size={24} />}
                  </button>
                  
                  <h2 className="text-xl font-semibold">
                    {showFavorites ? 'Mes Favoris' : 'Mon Panier'}
                  </h2>
                  
                  <AnimatedHeartButton 
                    isActive={showFavorites}
                    totalFavorites={totalFavorites}
                    onClick={toggleView}
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                  {showFavorites ? (
                    <Favorites />
                  ) : (
                    CartContent
                  )}
                </div>
              </div>

              {!showFavorites && visibleCart.length > 0 && (
                <CartFooter 
                  total={totalAmount} 
                  onClose={togglePanier}
                  className="border-t border-gray-100 p-4 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={handleCloseToast}
        />
      )}
    </>
  );
}