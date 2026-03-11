'use client';

import { memo, useCallback } from 'react';
import { ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface EmptyCartProps {
  onClose: () => void;
}

const EmptyCart = memo(({ onClose }: EmptyCartProps) => {
  const router = useRouter();

  const handleNavigate = useCallback(() => {
    onClose();
    // Utiliser router.push au lieu de window.location.href pour une navigation SPA fluide
    router.push('/collection');
  }, [onClose, router]);

  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="mb-6 p-4 bg-gray-50 rounded-full animate-pulse">
        <ShoppingBag size={56} className="text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">Votre panier est vide</h3>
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

export default EmptyCart;
