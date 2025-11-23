'use client';

import { Search, X, User, AlertCircle } from 'lucide-react';
import SocialLinks from '../shared/SocialLinks';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/app/hooks/useUser';
import { signOut } from 'next-auth/react';

interface MobileMenuProps {
  isMenuOpen: boolean;
  isAnimating: boolean;
  toggleMenu: () => void;
}

export default function MobileMenu({ isMenuOpen, isAnimating, toggleMenu }: MobileMenuProps) {
  const [mobileQuery, setMobileQuery] = useState('');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const router = useRouter();
  const { user, displayName } = useUser(); // ✅ Appelé au top level

  if (!isMenuOpen) return null;

  const handleUserClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (user) {
      setShowLogoutConfirm(true);
    } else {
      toggleMenu();
      router.push('/singup');
    }
  };

  const handleLogout = () => {
    signOut();
    localStorage.removeItem('userSession');
    setShowLogoutConfirm(false);
    toggleMenu();
  };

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
                type="text"
                placeholder="Rechercher des produits..."
                value={mobileQuery}
                onChange={(e) => setMobileQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && mobileQuery.trim()) {
                    router.push(`/search?q=${encodeURIComponent(mobileQuery.trim())}`);
                    toggleMenu();
                  }
                }}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-200 text-sm placeholder:text-gray-500 shadow-sm"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            </div>
            <button 
              onClick={() => {
                if (!mobileQuery.trim()) return;
                router.push(`/search?q=${encodeURIComponent(mobileQuery.trim())}`);
                toggleMenu();
              }}
              className="px-4 py-3.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors duration-200 text-sm font-medium"
            >
              <Search size={18} />
            </button>
          </div>
        </div>

        {/* Navigation - Scrollable */}
        <nav className="flex-1 px-6 py-6 overflow-y-auto min-h-0">
          <div className="space-y-2">
            <a 
              href="/collection"
              className="group flex items-center gap-3 text-lg font-medium text-gray-900 py-4 px-4 -mx-4 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={toggleMenu}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <span className="group-hover:translate-x-1 transition-transform duration-200">Découvrez Notre Collection</span>
            </a>
            <a 
              href="/home"
              className="group flex items-center gap-3 text-lg font-medium text-gray-900 py-4 px-4 -mx-4 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={toggleMenu}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <span className="group-hover:translate-x-1 transition-transform duration-200">Accueil</span>
            </a>
            <a 
              href="/Vetements"
              className="group flex items-center gap-3 text-lg font-medium text-gray-900 py-4 px-4 -mx-4 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={toggleMenu}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <span className="group-hover:translate-x-1 transition-transform duration-200">Vêtements</span>
            </a>
            <a 
              href="/Chaussures"
              className="group flex items-center gap-3 text-lg font-medium text-gray-900 py-4 px-4 -mx-4 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={toggleMenu}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <span className="group-hover:translate-x-1 transition-transform duration-200">Chaussures</span>
            </a>
            
            {/* Divider */}
            <div className="border-t border-gray-100 my-6"></div>
            
            <a 
              href="/singup"
              className="group flex items-center gap-3 text-lg font-medium text-gray-900 py-4 px-4 -mx-4 rounded-xl hover:bg-gray-50 transition-all duration-200 ease-in-out"
              onClick={handleUserClick}
            >
              <div className="w-2 h-2 bg-gray-900 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
              <User size={20} className="text-gray-600 group-hover:text-gray-900 transition-colors duration-200" />
              <span className="group-hover:translate-x-1 transition-transform duration-200">
                {user ? displayName : 'Mon compte'}
              </span>
            </a>

            {/* Boîte de confirmation de déconnexion */}
            {showLogoutConfirm && user && (
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-start gap-3 mb-3">
                  <AlertCircle className="text-gray-500 mt-0.5" size={20} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Confirmer la déconnexion</p>
                    <p className="text-sm text-gray-600 mt-1">Êtes-vous sûr de vouloir vous déconnecter ?</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={handleLogout}
                    className="flex-1 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors duration-200"
                  >
                    Déconnexion
                  </button>
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors duration-200"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Footer avec réseaux sociaux */}
        <div className="px-6 py-6 border-t border-gray-100 bg-gray-30/50 flex-shrink-0">
          {/* Informations de contact */}
          <div className="space-y-3">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900 mb-1">
                Besoin d&apos;aide ?
              </p>
              <a 
                href="mailto:contact@loupex.com" 
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
              >
                contact@loupex.com
              </a>
            </div>
            
            <SocialLinks 
              variant="mobile" 
              showTitle={true} 
              showCopyright={true} 
              className="mb-6"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
