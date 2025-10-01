'use client';

import { useState } from 'react';
import DesktopHeader from './header/DesktopHeader';
import MobileHeader from './header/MobileHeader';
import MobileMenu from './header/MobileMenu';
import CartModal from './header/CartModal';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPanierOpen, setIsPanierOpen] = useState(false);
  const [isPanierAnimating, setIsPanierAnimating] = useState(false);

  const togglePanier = () => {
    if (isPanierOpen) {
      // Fermeture : démarrer l'animation puis cacher le modal
      setIsPanierAnimating(false);
      setTimeout(() => {
        setIsPanierOpen(false);
      }, 300); // Correspond à la durée de la transition
    } else {
      // Ouverture : afficher le modal puis démarrer l'animation
      setIsPanierOpen(true);
      setTimeout(() => {
        setIsPanierAnimating(true);
      }, 10); // Petit délai pour permettre le rendu
    }
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
  };

  const toggleMenu = () => {
    if (isMenuOpen) {
      // Fermeture : démarrer l'animation puis cacher le modal
      setIsAnimating(false);
      setTimeout(() => {
        setIsMenuOpen(false);
      }, 300); // Correspond à la durée de la transition
    } else {
      // Ouverture : afficher le modal puis démarrer l'animation
      setIsMenuOpen(true);
      setTimeout(() => {
        setIsAnimating(true);
      }, 10); // Petit délai pour permettre le rendu
    }
  };

  return (
    <>
      <header className="w-full bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5">
          {/* Desktop Header */}
          <DesktopHeader 
            isSearchOpen={isSearchOpen}
            toggleSearch={toggleSearch}
            togglePanier={togglePanier}
          />

          {/* Mobile Header */}
          <MobileHeader 
            toggleMenu={toggleMenu}
            togglePanier={togglePanier}
          />
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu 
        isMenuOpen={isMenuOpen}
        isAnimating={isAnimating}
        toggleMenu={toggleMenu}
      />

      {/* Cart Modal */}
      <CartModal 
        isPanierOpen={isPanierOpen}
        isPanierAnimating={isPanierAnimating}
        togglePanier={togglePanier}
      />
    </>
  );
}