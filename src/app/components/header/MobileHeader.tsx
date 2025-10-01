'use client';

import Image from 'next/image';
import { ShoppingBag, Menu } from 'lucide-react';
import { useCart } from '@/app/hooks/useCart';

interface MobileHeaderProps {
  toggleMenu: () => void;
  togglePanier: () => void;
}

export default function MobileHeader({ toggleMenu, togglePanier }: MobileHeaderProps) {
  const { totalItems } = useCart();
  return (
    <div className="md:hidden flex items-center justify-between">
      {/* Menu hamburger à gauche */}
      <button 
        onClick={toggleMenu}
        className="p-2 text-gray-600 hover:text-gray-900"
      >
        <Menu size={24} />
      </button>

      {/* Logo au centre */}
      <div className="flex items-center">
        <a href="/home" className="w-35 h-10 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors duration-200">
          <Image
            src="/56.png"
            alt="Logo LOUPEX"
            width={90}
            height={38}
            className="object-contain font-heading"
          />
        </a>
      </div>

      {/* Icône panier à droite */}
      <button 
        onClick={togglePanier}
        className="p-2 text-gray-600 hover:text-gray-900 relative"
      >
        <ShoppingBag size={20} />
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
          {totalItems}
        </span>
      </button>
    </div>
  );
}
