'use client';

import OptimizedImage from '../OptimizedImage';
import Link from 'next/link';
import { Search, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useCallback, memo } from 'react';
import { useCart } from '@/app/hooks/useCart';
import UserMenu from './UserMenu';

interface DesktopHeaderProps {
  isSearchOpen: boolean;
  toggleSearch: () => void;
  togglePanier: () => void;
}

function DesktopHeader({ isSearchOpen, toggleSearch, togglePanier }: DesktopHeaderProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const { totalItems } = useCart();

  // ✅ useCallback pour éviter re-création des handlers
  const submitSearch = useCallback(() => {
    const q = searchTerm.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }, [searchTerm, router]);

  return (
    <div className="hidden md:flex items-center justify-between w-full px-0">
      {/* Logo à gauche */}
      <div className="flex items-center">
        <Link href="/home" className="hover:opacity-80 transition-opacity duration-200">
          <OptimizedImage
            src="/56.png"
            alt="Logo LOUPEX"
            width={70}
            height={30}
            sizes="70px"
            loading="eager"
            priority={true}
            quality={90}
            className="object-contain"
          />
        </Link>
      </div>

      {/* Navigation et icônes groupées à droite */}
      <div className="flex items-center space-x-8">
        {/* Navigation */}
        <nav className="flex items-center space-x-6">
          <Link 
            href="/home"
            className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-200 px-3 py-2 rounded-lg hover:bg-gray-50 hover:scale-105"
          >
            Accueil
          </Link>
          <Link 
            href="/Vetements"
            className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-200 px-3 py-2 rounded-lg hover:bg-gray-50 hover:scale-105"
          >
            Vetements 
          </Link>
          <Link 
            href="/Chaussures"
            className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-200 px-3 py-2 rounded-lg hover:bg-gray-50 hover:scale-105"
          >
            Chaussures
          </Link>
        </nav>

        {/* Icônes et recherche */}
        <div className="flex items-center space-x-2">
          {/* Zone de recherche dynamique */}
          <div className="flex items-center">
            {/* Barre de recherche qui s'ouvre */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
              isSearchOpen ? 'w-64 opacity-100 mr-3' : 'w-0 opacity-0'
            }`}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full focus:ring-2 focus:ring-gray-900 focus:border-transparent focus:bg-white transition-all duration-200 text-sm placeholder:text-gray-500"
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitSearch();
                  }}
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
            </div>
            
            {/* Icône recherche */}
            <button 
              onClick={() => {
                if (!isSearchOpen) {
                  toggleSearch();
                  return;
                }
                submitSearch();
              }}
              className={`p-2 rounded-md transition-all duration-200 ${
                isSearchOpen 
                  ? 'text-gray-900 bg-gray-100' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Search size={20} />
            </button>
          </div>
          
          {/* Icône panier */}
          <button 
            onClick={togglePanier}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors duration-200 relative"
          >
            <ShoppingBag size={20} />
            {/* Badge de nombre d'articles */}
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {totalItems}
            </span>
          </button>
        </div>

        {/* 👤 User Menu */}
        <UserMenu variant="desktop" />
      </div>
    </div>
  );
}

// ✅ memo pour éviter re-render si isSearchOpen n'a pas changé
export default memo(DesktopHeader);