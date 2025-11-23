'use client';

import { ArrowLeft, Heart, ShoppingBag, X } from 'lucide-react';
import { useState, useRef, useEffect, memo, useCallback, useMemo } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { useFav } from '@/app/hooks/useFav';
import Favorites from './Favories';
import ProductListItem from '@/app/components/common/ProductListItem';
import AnimatedListItem from './AnimatedListItem';

interface CartModalProps {
  isPanierOpen: boolean;
  isPanierAnimating: boolean;
  togglePanier: () => void;
}

interface CartItem {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
}

// Toast mémoïsé
interface ToastProps {
  message: string;
  type: 'success' | 'info' | 'warning';
  onClose: () => void;
}

const Toast = memo(({ message, type, onClose }: ToastProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 10);

    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColors = useMemo(() => ({
    success: 'bg-green-500',
    info: 'bg-blue-500',
    warning: 'bg-orange-500',
  }), []);

  return (
    <div
      className={`
        fixed bottom-6 right-6 px-6 py-4 rounded-lg shadow-2xl text-white
        transition-all duration-300 ease-out z-[60]
        ${bgColors[type]}
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
      `}
    >
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0">
          {type === 'success' && (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          )}
          {type === 'info' && (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
});

Toast.displayName = 'Toast';

// Empty state mémoïsé
const EmptyCart = memo(({ onClose }: { onClose: () => void }) => {
  const handleNavigate = useCallback(() => {
    onClose();
    window.location.href = '/collection';
  }, [onClose]);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="mb-6 p-4 bg-gray-50 rounded-full animate-pulse">
        <ShoppingBag size={56} className="text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">
        Votre panier est vide
      </h3>
      <p className="text-gray-600 text-base mb-8 max-w-sm leading-relaxed">
        Découvrez notre collection et ajoutez vos articles préférés
      </p>
      <button 
        onClick={handleNavigate}
        className="px-8 py-3 bg-gray-900 text-white text-base font-medium rounded-xl hover:bg-gray-800 active:scale-98 transition-all duration-200 shadow-lg"
      >
        Découvrir nos produits
      </button>
    </div>
  );
});

EmptyCart.displayName = 'EmptyCart';

// Footer mémoïsé
const CartFooter = memo(({ total, onClose, className = '' }: { 
  total: number; 
  onClose: () => void;
  className?: string;
}) => {
  const { reduction, sousTotal } = useMemo(() => {
    const reduction = 0;
    const sousTotal = total + reduction;
    return { reduction, sousTotal };
  }, [total]);

  return (
    <div className={className}>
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
          className="w-full mt-4 bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors text-center block"
        >
          Valider le panier
        </a>
        <button 
          onClick={onClose}
          className="w-full border border-gray-300 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
        >
          Continuer mes achats
        </button>
      </div>
    </div>
  );
});

CartFooter.displayName = 'CartFooter';

// Bouton Heart animé
const AnimatedHeartButton = memo(({ isActive, totalFavorites, onClick }: {
  isActive: boolean;
  totalFavorites: number;
  onClick: () => void;
}) => {
  return (
    <button
      onClick={onClick}
      className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200 ease-in-out relative group"
      aria-label="Voir les favoris"
    >
      <div className="relative">
        <div className={`absolute inset-0 rounded-full transition-all duration-300 ${
          isActive ? 'bg-red-100 scale-110' : 'bg-transparent scale-100 group-hover:bg-gray-50 group-hover:scale-110'
        }`} />
        
        <Heart 
          size={22} 
          className={`relative transition-all duration-300 ${
            isActive 
              ? 'fill-red-500 text-red-500 scale-110' 
              : 'fill-transparent group-hover:fill-red-100 group-hover:text-red-400 group-hover:scale-110'
          }`}
        />
        
        {totalFavorites > 0 && (
          <span className={`absolute -top-1 -right-1 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center transition-all duration-300 ${
            isActive 
              ? 'bg-red-500 scale-110' 
              : 'bg-gray-400 group-hover:bg-red-500 group-hover:scale-110'
          }`}>
            {totalFavorites}
          </span>
        )}
      </div>
      
      {isActive && (
        <>
          <div className="absolute inset-0 animate-ping opacity-20">
            <Heart size={22} className="fill-red-500 text-red-500" />
          </div>
        </>
      )}
    </button>
  );
});

AnimatedHeartButton.displayName = 'AnimatedHeartButton';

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
            item={item}
            index={index}
            onRemove={handleRemoveFromCart}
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