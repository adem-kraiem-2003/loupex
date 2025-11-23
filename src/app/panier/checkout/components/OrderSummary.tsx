'use client';

import { ShoppingBag, CreditCard } from 'lucide-react';
import { CartProduct } from '@/app/hooks/useCart';

interface OrderSummaryProps {
  cart: CartProduct[];
  totalAmount: number;
  isLoading: boolean;
}

export default function OrderSummary({ 
  cart, 
  totalAmount, 
  isLoading
}: OrderSummaryProps) {

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg sticky top-4">
      <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <ShoppingBag className="w-5 h-5" />
        Votre commande
      </h3>
      
      <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
        {cart.map((item) => (
          <div 
            key={`${item.id}-${item.size}-${item.color}`} 
            className="flex justify-between items-start gap-2 text-sm pb-3 border-b border-gray-100"
          >
            <div className="flex-1">
              <p className="font-medium text-gray-900">{item.title}</p>
              <p className="text-gray-500 text-xs">
                {item.size && `Taille: ${item.size}`}
                {item.size && item.color && ' • '}
                {item.color && `Couleur: ${item.color}`}
              </p>
              <p className="text-gray-600 text-xs">Qté: {item.quantity}</p>
            </div>
            <span className="font-semibold text-gray-900 whitespace-nowrap">
              {(item.price * item.quantity).toFixed(2)} TND
            </span>
          </div>
        ))}
      </div>

      <div className="border-t pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Sous-total</span>
          <span className="font-medium">{totalAmount.toFixed(2)} TND</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Frais de livraison</span>
          <span className="font-medium text-green-600">Gratuit</span>
        </div>
        <div className="border-t pt-3 flex justify-between text-lg font-bold">
          <span>Total</span>
          <span className="text-gray-900">{totalAmount.toFixed(2)} TND</span>
        </div>
      </div>

      {/* Bouton de soumission */}
      <div className="mt-6">
        <button
          type="submit"
          form="checkout-form"
          disabled={isLoading}
          className={`w-full py-4 px-4 rounded-xl font-semibold transition-all duration-300 
            flex items-center justify-center ${
            isLoading 
              ? 'bg-gray-400 text-white cursor-not-allowed' 
              : 'bg-gray-900 text-white hover:bg-gray-800 active:scale-95 shadow-lg hover:shadow-xl'
          }`}
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" 
                xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" 
                  stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" 
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Traitement...
            </>
          ) : (
            <>
              <CreditCard size={18} className="mr-2" />
              Confirmer ma commande
            </>
          )}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
        </svg>
        <span>Paiement sécurisé</span>
      </div>
    </div>
  );
}