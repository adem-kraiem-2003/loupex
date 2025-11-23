// app/hooks/useCartModal.ts
import { create } from 'zustand';

interface CartModalState {
  isPanierOpen: boolean;
  isPanierAnimating: boolean;
  openPanier: () => void;
  closePanier: () => void;
  togglePanier: () => void;
}

export const useCartModal = create<CartModalState>((set, get) => ({
  isPanierOpen: false,
  isPanierAnimating: false,
  
  openPanier: () => {
    set({ isPanierOpen: true }); // Affiche le modal
    setTimeout(() => {
      set({ isPanierAnimating: true }); // Démarre l'animation (translate-x-0)
    }, 10); // Petit délai pour permettre le rendu initial
  },

  closePanier: () => {
    set({ isPanierAnimating: false }); // Démarre l'animation de fermeture (translate-x-full)
    setTimeout(() => {
      set({ isPanierOpen: false }); // Cache complètement le modal après l'animation
    }, 300); // Correspond à la durée de la transition CSS
  },

  togglePanier: () => {
    const { isPanierOpen } = get();
    if (isPanierOpen) {
      get().closePanier();
    } else {
      get().openPanier();
    }
  },
}));