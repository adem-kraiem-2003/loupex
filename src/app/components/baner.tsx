// PromoBanner.tsx  --> Server Component
import { Truck, Sparkles } from 'lucide-react';

export default function PromoBanner() {
  return (
    <div className="bg-gradient-to-b from-black to-gray-900 text-white py-4 md:py-6 px-4 shadow-lg relative overflow-hidden top-0 z-20 border-l-4 border-r-4 border-black backdrop-blur-md">
      
      {/* Subtle lateral gradient shading */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40 pointer-events-none"></div>

      {/* Shiny top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-white/15"></div>

      <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 md:gap-3 lg:gap-4 relative z-10">
        <Truck className="animate-bounce flex-shrink-0 opacity-90" size={24} />
        <span className="font-bold text-base md:text-lg lg:text-xl tracking-wide text-center">
          LIVRAISON <span className="relative text-yellow-200 font-extrabold shimmer">GRATUITE</span>
        </span>
        <Sparkles className="animate-spin flex-shrink-0 opacity-80" size={18} />
      </div>
    </div>
  );
}
