// PromoBanner.tsx  --> Server Component
import { Truck, Sparkles } from 'lucide-react';

export default function PromoBanner() {
  return (
    <div className="bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 text-white py-3 px-4 shadow-lg relative overflow-hidden top-0 z-2">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>
        <div className="max-w-6xl mx-auto flex items-center justify-center space-x-3 relative z-10">
          <Truck className="animate-bounce" size={20} />
          <span className="font-bold text-lg tracking-wide">
            LIVRAISON <span className="text-yellow-300">GRATUITE</span> 
          </span>
          <Sparkles className="animate-spin" size={16} />
        </div>
      </div>
  );
}
