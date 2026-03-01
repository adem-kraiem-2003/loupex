'use client';

import OptimizedImage from '../OptimizedImage';
import Link from 'next/link';
import { Search, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useCallback, memo } from 'react';
import { useCart } from '@/app/hooks/useCart';
import UserMenu from './UserMenu';

interface DesktopHeaderProps {
  isSearchOpen: boolean;
  toggleSearch: () => void;
  togglePanier: () => void;
}

function DesktopHeader({ isSearchOpen, toggleSearch, togglePanier }: DesktopHeaderProps) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { totalItems } = useCart();

  // ✅ useCallback pour éviter re-création des handlers
  // Optimisation: Utilisation de useRef pour éviter les re-renders du Header à chaque saisie
  const submitSearch = useCallback(() => {
    const q = searchInputRef.current?.value.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }, [router]);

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
        <nav className="flex items-center space-x-2">
          {/* Accueil */}
          <Link 
            href="/home"
            className="text-gray-700 hover:text-gray-900 font-medium transition-all duration-200 px-3 py-2 rounded-lg hover:bg-gray-50 hover:scale-105"
          >
            Accueil
          </Link>

          {/* Vêtements avec dropdown */}
          <div className="relative group">
            <Link 
              href="/Vetements"
              className="flex items-center gap-1 text-gray-700 hover:text-gray-900 font-medium transition-all duration-200 px-3 py-2 rounded-lg hover:bg-gray-50 hover:scale-105"
            >
              Vêtements
              <svg 
                className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
            {/* Dropdown menu */}
            <ul className="absolute left-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 ease-in-out z-50">
              <li>
                <Link 
                  href="/Vetements?genre=homme"
                  className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:pl-6 transition-all duration-200 first:rounded-t-lg"
                >
                  Homme
                </Link>
              </li>
              <li className="border-t border-gray-100">
                <Link 
                  href="/Vetements?genre=femme"
                  className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:pl-6 transition-all duration-200 last:rounded-b-lg"
                >
                  Femme
                </Link>
              </li>
            </ul>
          </div>

          {/* Chaussures avec dropdown */}
          <div className="relative group">
            <Link 
              href="/Chaussures"
              className="flex items-center gap-1 text-gray-700 hover:text-gray-900 font-medium transition-all duration-200 px-3 py-2 rounded-lg hover:bg-gray-50 hover:scale-105"
            >
              Chaussures
              <svg 
                className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
            {/* Dropdown menu */}
            <ul className="absolute left-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 ease-in-out z-50">
              <li>
                <Link 
                  href="/Chaussures?genre=homme"
                  className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:pl-6 transition-all duration-200 first:rounded-t-lg"
                >
                  Homme
                </Link>
              </li>
              <li className="border-t border-gray-100">
                <Link 
                  href="/Chaussures?genre=femme"
                  className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 hover:pl-6 transition-all duration-200 last:rounded-b-lg"
                >
                  Femme
                </Link>
              </li>
            </ul>
          </div>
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
                  ref={searchInputRef}
                  type="text"
                  placeholder="Rechercher..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full focus:ring-2 focus:ring-gray-900 focus:border-transparent focus:bg-white transition-all duration-200 text-sm placeholder:text-gray-500"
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