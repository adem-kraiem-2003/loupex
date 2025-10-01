'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Search, ShoppingBag, User, LogOut, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCart } from '@/app/hooks/useCart';
import { useUser } from '@/app/hooks/useUser';
import { signOut } from 'next-auth/react';

interface DesktopHeaderProps {
  isSearchOpen: boolean;
  toggleSearch: () => void;
  togglePanier: () => void;
}

export default function DesktopHeader({ isSearchOpen, toggleSearch, togglePanier }: DesktopHeaderProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const { totalItems } = useCart();

  const submitSearch = () => {
    const q = searchTerm.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    // Optionnel : fermer la barre
    // toggleSearch();
  };
  return (
    <div className="hidden md:flex items-center justify-between w-full px-0">
      {/* Logo à gauche */}
      <div className="flex items-center">
        <a href="/home" className="hover:opacity-80 transition-opacity duration-200">
          <Image
            src="/loupex.png"
            alt="Logo LOUPEX"
            width={70}
            height={30}
            className="object-contain"
          />
        </a>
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
              // si la barre n'est pas ouverte, l'ouvrir
              if (!isSearchOpen) {
                toggleSearch();
                return;
              }
              // sinon exécuter la recherche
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

        {/* Connexion - poussé vers l'extrême droite */}
        {(() => {
          const { user, displayName } = useUser();
          const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
          return (
            <div className="relative">
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  if (user) {
                    setShowLogoutConfirm(!showLogoutConfirm);
                  } else {
                    router.push('/singup');
                  }
                }}
                className="ml-auto mr-0 flex items-center gap-2 text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-50 transition-all duration-200 group"
              >
                {user ? (
                  <>
                    <User size={18} className="text-gray-500 group-hover:text-gray-900 transition-colors duration-200" />
                    <span className="font-medium">{displayName}</span>
                  </>
                ) : (
                  <>
                    <User size={18} className="text-gray-500 group-hover:text-gray-900 transition-colors duration-200" />
                    <span className="font-medium">Connexion</span>
                  </>
                )}
              </button>

              {/* Boîte de confirmation de déconnexion */}
              {showLogoutConfirm && (
                <div className="absolute right-0 top-full mt-2 w-64 p-4 bg-white rounded-xl border border-gray-200 shadow-lg z-50">
                  <div className="flex items-start gap-3 mb-3">
                    <AlertCircle className="text-gray-500 mt-0.5" size={20} />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Confirmer la déconnexion</p>
                      <p className="text-sm text-gray-600 mt-1">Êtes-vous sûr de vouloir vous déconnecter ?</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => {
                        signOut();
                        localStorage.removeItem('userSession');
                        setShowLogoutConfirm(false);
                      }}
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
          );
        })()}
      </div>
    </div>
  );
}