'use client';

import { useState, useCallback, memo } from 'react';
import DesktopHeader from './header/DesktopHeader';
import MobileHeader from './header/MobileHeader';
import MobileMenu from './header/MobileMenu';
import CartModal from './header/CartModal';
import { useCartModal } from '../hooks/useCartModal';

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // ✅ Utiliser CSS pour responsive au lieu de JS resize listener (moins de reflows)
  // Les classes Tailwind gèrent le sticky/relative via CSS media queries
  
  const { isPanierOpen, isPanierAnimating, togglePanier } = useCartModal();

  // ✅ useCallback pour éviter re-création des handlers
  const toggleSearch = useCallback(() => {
    setIsSearchOpen(prev => !prev);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => {
      if (prev) {
        setIsAnimating(false);
        setTimeout(() => setIsMenuOpen(false), 300);
        return prev; // Garde true pendant l'animation
      } else {
        setTimeout(() => setIsAnimating(true), 10);
        return true;
      }
    });
  }, []);

  return (
    <>
      {/* ✅ Responsive sticky via CSS Tailwind - pas de JS resize listener */}
      <header className="w-full bg-white shadow-md sticky md:relative top-0 z-50">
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

export default memo(Header);