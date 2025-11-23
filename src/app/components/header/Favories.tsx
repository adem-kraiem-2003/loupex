'use client';

import { useState, useCallback, useMemo, memo, useEffect } from 'react';

import { Heart } from 'lucide-react';
import { useFav } from '@/app/hooks/useFav';
import { useCart } from '@/app/hooks/useCart';
import ProductListItem from '@/app/components/common/ProductListItem';
import AnimatedListItem from './AnimatedListItem';

interface Product {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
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
const EmptyFavorites = memo(() => (
  <div className="flex flex-col items-center justify-center h-full text-center">
    <div className="mb-6 p-4 bg-gray-50 rounded-full animate-pulse">
      <Heart size={56} className="text-gray-400" />
    </div>
    <h3 className="text-xl font-semibold text-gray-900 mb-3">Aucun favori</h3>
    <p className="text-gray-600 text-base mb-8 max-w-sm leading-relaxed">
      Ajoutez vos articles préférés à votre liste de favoris
    </p>
  </div>
));

EmptyFavorites.displayName = 'EmptyFavorites';

export default function Favorites() {
  const { favorites, removeFromFavorites, totalFavorites } = useFav();
  const { addToCart } = useCart();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ message, type });
  }, []);

  const handleRemove = useCallback((id: string) => {
    if (removingItems.has(id)) return;

    setRemovingItems(prev => new Set(prev).add(id));

    setTimeout(() => {
      removeFromFavorites(id);
      showToast('Produit retiré des favoris', 'info');
      setRemovingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }, 450);
  }, [removeFromFavorites, showToast, removingItems]);

  const handleAddToCart = useCallback((product: Product) => {
    addToCart(product);
    showToast('Produit ajouté au panier', 'success');
  }, [addToCart, showToast]);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  const visibleFavorites = useMemo(() => {
    return favorites.filter(item => !removingItems.has(item.id));
  }, [favorites, removingItems]);

  if (totalFavorites === 0) {
    return <EmptyFavorites />;
  }

  return (
    <>
      <div className="space-y-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Mes Favoris ({totalFavorites})
          </h2>
        </div>
        
        {visibleFavorites.map((item, index) => (
          <AnimatedListItem
            key={item.id}
            item={item}
            index={index}
            onRemove={handleRemove}
          >
            <ProductListItem
              id={item.id}
              title={item.title}
              price={item.price}
              imageUrl={item.imageUrl}
              showAddToCart={true}
              onRemove={handleRemove}
              onAddToCart={handleAddToCart}
            />
          </AnimatedListItem>
        ))}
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
