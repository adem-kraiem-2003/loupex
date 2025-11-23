'use client';

import { useState, useEffect } from 'react'; // <-- Importez useEffect
import DesktopHeader from './header/DesktopHeader';
import MobileHeader from './header/MobileHeader';
import MobileMenu from './header/MobileMenu';
import CartModal from './header/CartModal';
import { useCartModal } from '../hooks/useCartModal';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Initialisez mood à 'static' ou 'relative' ou un état neutre
  // pour éviter des problèmes de FOUC (Flash of Unstyled Content) ou de SSR.
  // La valeur 'sticky' sera appliquée côté client après le montage.
  const [headerPositionClass, setHeaderPositionClass] = useState('relative'); 
  
  const { isPanierOpen, isPanierAnimating, togglePanier } = useCartModal();

  // useEffect pour détecter la taille de l'écran et mettre à jour le mood du header
  useEffect(() => {
    const handleResize = () => {
      // Utilisez une valeur de breakpoint Tailwind CSS (par exemple, 'md' pour 768px)
      if (window.innerWidth < 768) { 
        setHeaderPositionClass('sticky');
      } else {
        // Pour les écrans plus grands, pas de sticky si ce n'est pas le comportement désiré
        // ou vous pouvez mettre 'static' ou 'relative' ou une autre classe.
        setHeaderPositionClass('relative'); // ou 'static', selon votre besoin pour desktop
      }
    };

    // Appelez handleResize une fois au montage pour définir l'état initial
    handleResize();

    // Ajoutez un écouteur d'événement pour le redimensionnement de la fenêtre
    window.addEventListener('resize', handleResize);

    // Nettoyage : retirez l'écouteur d'événement lors du démontage du composant
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []); // Le tableau vide [] signifie que cet effet ne s'exécute qu'une fois au montage et au démontage

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
  };

  const toggleMenu = () => {
    if (isMenuOpen) {
      setIsAnimating(false);
      setTimeout(() => {
        setIsMenuOpen(false);
      }, 300); 
    } else {
      setIsMenuOpen(true);
      setTimeout(() => {
        setIsAnimating(true);
      }, 10); 
    }
  };

  return (
    <>
      {/* Utilisez le state headerPositionClass dans le className */}
      <header className={`w-full bg-white shadow-md ${headerPositionClass} top-0 z-50`}>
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