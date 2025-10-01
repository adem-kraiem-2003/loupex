import { useState, useEffect, useCallback } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartProduct {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size?: string;
  color?: string;
}

interface CartState {
  items: CartProduct[];
  addItem: (product: Omit<CartProduct, 'quantity'>) => void;
  removeItem: (id: string, size?: string, color?: string) => void;
  updateQuantity: (id: string, quantity: number, size?: string, color?: string) => void;
  clearCart: () => void;
}

// Utiliser Zustand pour une meilleure gestion du state global
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product) =>
        set((state) => {
          // Créer une clé unique pour identifier chaque variante
          const existingItemIndex = state.items.findIndex(
            (item) =>
              item.id === product.id &&
              item.size === product.size &&
              item.color === product.color
          );

          if (existingItemIndex !== -1) {
            // Si le produit existe avec la même taille/couleur, augmenter la quantité
            const newItems = [...state.items];
            newItems[existingItemIndex] = {
              ...newItems[existingItemIndex],
              quantity: newItems[existingItemIndex].quantity + 1
            };
            return { items: newItems };
          }

          // Si c'est une nouvelle combinaison produit/taille/couleur, l'ajouter
          return {
            items: [...state.items, { ...product, quantity: 1 }],
          };
        }),

      removeItem: (id, size, color) =>
        set((state) => ({
          items: state.items.filter((item) =>
            !(item.id === id && 
              item.size === size && 
              item.color === color)
          ),
        })),

      updateQuantity: (id, quantity, size, color) =>
        set((state) => {
          if (quantity <= 0) {
            // Si la quantité est 0 ou négative, supprimer l'item
            return {
              items: state.items.filter((item) =>
                !(item.id === id && 
                  item.size === size && 
                  item.color === color)
              ),
            };
          }
          
          return {
            items: state.items.map((item) =>
              (item.id === id && 
               item.size === size && 
               item.color === color)
                ? { ...item, quantity }
                : item
            ),
          };
        }),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'cart-storage',
    }
  )
);

// Hook personnalisé qui utilise le store Zustand
export function useCart() {
  const { items, addItem, removeItem, updateQuantity, clearCart } = useCartStore();

  // Fonction helper pour créer une clé unique
  const getItemKey = (item: CartProduct) => 
    `${item.id}-${item.size || 'no-size'}-${item.color || 'no-color'}`;

  // Fonction pour obtenir un produit spécifique par ses attributs
  const getItem = (id: string, size?: string, color?: string) => {
    return items.find(item => 
      item.id === id && 
      item.size === size && 
      item.color === color
    );
  };

  // Fonction pour décrémenter la quantité d'un produit
  const decrementQuantity = (id: string, size?: string, color?: string) => {
    const item = getItem(id, size, color);
    if (item) {
      if (item.quantity > 1) {
        updateQuantity(id, item.quantity - 1, size, color);
      } else {
        removeItem(id, size, color);
      }
    }
  };

  // Fonction pour incrémenter la quantité d'un produit
  const incrementQuantity = (id: string, size?: string, color?: string) => {
    const item = getItem(id, size, color);
    if (item) {
      updateQuantity(id, item.quantity + 1, size, color);
    }
  };

  return {
    cart: items,
    addToCart: addItem,
    removeFromCart: removeItem,
    updateQuantity,
    decrementQuantity,
    incrementQuantity,
    getItem,
    clearCart,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
    totalAmount: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    // Fonction utile pour débugger
    getUniqueProducts: () => {
      const uniqueProducts = new Map();
      items.forEach(item => {
        const key = getItemKey(item);
        uniqueProducts.set(key, item);
      });
      return Array.from(uniqueProducts.values());
    }
  };
}