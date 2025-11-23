// components/PaymentMethodSection.tsx


import { CreditCard } from 'lucide-react';

interface PaymentMethodSectionProps {
  isLoading: boolean;
}

export default function PaymentMethodSection({ isLoading }: PaymentMethodSectionProps) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <div className="w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
          4
        </div>
        <CreditCard className="w-5 h-5" />
        Méthode de paiement
      </h2>

      <div className="relative bg-gradient-to-br from-gray-50 via-white to-gray-50 border-2 border-gray-200 rounded-xl p-6 overflow-hidden group hover:border-gray-900 transition-all duration-300 hover:shadow-lg">
        
        {/* Animation de la route */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-400 to-transparent opacity-30 animate-shimmer"></div>
        </div>
        
        {/* Camion animé */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
          <svg 
            className="w-16 h-16 text-gray-900 animate-bounce-slow" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth="2" 
              d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" 
            />
          </svg>
        </div>

        <div className="flex items-start gap-4 relative z-10">
          <input
            type="radio"
            name="paiement"
            value="livraison"
            checked={true}
            readOnly
            disabled={isLoading}
            className="w-5 h-5 mt-1 accent-gray-900 cursor-pointer"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-gray-900 text-lg">Paiement à la livraison</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Payez en espèces lors de la réception de votre commande
            </p>
            
            <div className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-3 group-hover:from-amber-100 group-hover:to-orange-100 transition-all duration-300">
              <div className="animate-pulse-slow">
                <svg className="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p className="text-xs font-semibold text-amber-900">
                حل الكولي قبل ما تخلص 
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500">
        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        <span>توصلك غدوة و الا لبعدو</span>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0%, 100% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
        }
        
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(-5%);
            animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
          }
          50% {
            transform: translateY(0);
            animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
          }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .animate-shimmer {
          animation: shimmer 2s ease-in-out infinite;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}