'use client';

import { Search, X, ChevronDown } from 'lucide-react';
import SocialLinks from '../shared/SocialLinks';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import UserMenu from './UserMenu';

interface MobileMenuProps {
  isMenuOpen: boolean;
  isAnimating: boolean;
  toggleMenu: () => void;
}

export default function MobileMenu({ isMenuOpen, isAnimating, toggleMenu }: MobileMenuProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const router = useRouter();

  const toggleSubmenu = (menu: string) => {
    setOpenSubmenu(openSubmenu === menu ? null : menu);
  };

  if (!isMenuOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Overlay avec effet de dissimulation subtil */}
      <div 
        className={`fixed inset-0 transition-all duration-300 ease-in-out ${
          isAnimating ? 'bg-white bg-opacity-10' : 'bg-transparent'
        }`}
        onClick={toggleMenu}
        style={{
          backdropFilter: isAnimating ? 'blur(1px) brightness(0.95)' : 'blur(0px) brightness(1)',
          transition: 'backdrop-filter 300ms ease-in-out, background-color 300ms ease-in-out'
        }}
      ></div>
      
      {/* Modal Content */}
      <div className={`fixed inset-y-0 left-0 w-full bg-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl ${
        isAnimating ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Header du modal */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white flex-shrink-0">
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight"></h2>
          <button 
            onClick={toggleMenu}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200 ease-in-out"
            aria-label="Fermer le menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Barre de recherche */}
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/30 flex-shrink-0">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Rechercher des produits..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const query = searchInputRef.current?.value.trim();
                    if (query) {
                      router.push(`/search?q=${encodeURIComponent(query)}`);
                      toggleMenu();
                    }
                  }
                }}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-200 text-sm placeholder:text-gray-500 shadow-sm"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            </div>
            <button 
              onClick={() => {
                const query = searchInputRef.current?.value.trim();
                if (!query) return;
                router.push(`/search?q=${encodeURIComponent(query)}`);
                toggleMenu();
              }}
              className="px-4 py-3.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors duration-200 text-sm font-medium"
            >
              <Search size={18} />
            </button>
          </div>
        </div>

        {/* Navigation - Sans scroll */}
        <nav className="flex-1 px-5 py-4">
          <div className="space-y-2">
            <Link
              href="/collection"
              className="group flex items-center gap-3 text-base font-medium text-gray-900 py-4 px-4 -mx-3 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={toggleMenu}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <span className="group-hover:translate-x-0.5 transition-transform duration-200">Découvrez Notre Collection</span>
            </Link>
            <Link
              href="/home"
              className="group flex items-center gap-3 text-base font-medium text-gray-900 py-4 px-4 -mx-3 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={toggleMenu}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <span className="group-hover:translate-x-0.5 transition-transform duration-200">Accueil</span>
            </Link>
            
            {/* Vêtements avec sous-menu */}
            <div className="rounded-xl overflow-hidden">
              <button 
                onClick={() => toggleSubmenu('vetements')}
                className="group flex items-center justify-between w-full text-base font-medium text-gray-900 py-4 px-4 -mx-3 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 bg-gray-900 rounded-full transition-opacity duration-200 ${openSubmenu === 'vetements' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}></div>
                  <span className="group-hover:translate-x-0.5 transition-transform duration-200">Vêtements</span>
                </div>
                <ChevronDown 
                  size={18} 
                  className={`text-gray-500 transition-transform duration-300 ${openSubmenu === 'vetements' ? 'rotate-180' : ''}`} 
                />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openSubmenu === 'vetements' ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="pl-8 pb-2 space-y-1">
                  <Link
                    href="/Vetements?genre=homme"
                    className="flex items-center gap-2 py-3 px-4 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all duration-200"
                    onClick={toggleMenu}
                  >
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Homme
                  </Link>
                  <Link
                    href="/Vetements?genre=femme"
                    className="flex items-center gap-2 py-3 px-4 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all duration-200"
                    onClick={toggleMenu}
                  >
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Femme
                  </Link>
                </div>
              </div>
            </div>

            {/* Chaussures avec sous-menu */}
            <div className="rounded-xl overflow-hidden">
              <button 
                onClick={() => toggleSubmenu('chaussures')}
                className="group flex items-center justify-between w-full text-base font-medium text-gray-900 py-4 px-4 -mx-3 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 bg-gray-900 rounded-full transition-opacity duration-200 ${openSubmenu === 'chaussures' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}></div>
                  <span className="group-hover:translate-x-0.5 transition-transform duration-200">Chaussures</span>
                </div>
                <ChevronDown 
                  size={18} 
                  className={`text-gray-500 transition-transform duration-300 ${openSubmenu === 'chaussures' ? 'rotate-180' : ''}`} 
                />
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openSubmenu === 'chaussures' ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="pl-8 pb-2 space-y-1">
                  <Link
                    href="/Chaussures?genre=homme"
                    className="flex items-center gap-2 py-3 px-4 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all duration-200"
                    onClick={toggleMenu}
                  >
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Homme
                  </Link>
                  <Link
                    href="/Chaussures?genre=femme"
                    className="flex items-center gap-2 py-3 px-4 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-all duration-200"
                    onClick={toggleMenu}
                  >
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                    Femme
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Divider */}
            <div className="border-t border-gray-100 my-4"></div>
            
            {/* 👤 User Menu (Mobile) */}
            <div className="px-4 -mx-3 py-2">
              <UserMenu 
                variant="mobile" 
                onLogoutComplete={toggleMenu}
              />
            </div>

            {/* Liens supplémentaires */}
            
            
          </div>
        </nav>

        {/* Footer avec réseaux sociaux */}
        <div className="mt-auto px-6 py-5 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
          {/* Informations de contact */}
          <div className="space-y-1.5 relative">
            <div className="text-center">
              <p className="text-xs font-medium text-gray-900 mb-0.5">
                Besoin d&apos;aide ?
              </p>
              <a 
                href="mailto:contact@loupex.com" 
                className="block text-xs text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
              >
                contact@loupex.com
              </a>
            </div>
            
            <SocialLinks 
              variant="mobile" 
              showTitle={false} 
              showCopyright={false} 
              className="mt-0.5"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
