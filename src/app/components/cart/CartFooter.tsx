'use client';

import { memo, useMemo } from 'react';

interface CartFooterProps {
  total: number;
  onClose: () => void;
  className?: string;
}

const CartFooter = memo(({ total, onClose, className = '' }: CartFooterProps) => {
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

export default CartFooter;
