// app/hooks/useCart.ts (FICHIER CORRIGÉ)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useCartModal } from './useCartModal'; 

export interface CartProduct {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size?: string;
  color?: string;
  image?: string; // <--- AJOUTER CE CHAMP
}

interface CartState {
  items: CartProduct[];
  addItem: (product: Omit<CartProduct, 'quantity'> & { quantity?: number }) => void;
  removeItem: (id: string, size?: string, color?: string, image?: string) => void;
  updateQuantity: (id: string, quantity: number, size?: string, color?: string, image?: string) => void;
  clearCart: () => void;
}

// Utiliser Zustand pour une meilleure gestion du state global
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product) =>
        set((state) => {
          // ✅ LOG: Quantité reçue
          console.log('[useCart] addItem appelé avec product.quantity:', product.quantity);
          const quantityToAdd = product.quantity || 1;
          console.log('[useCart] quantityToAdd finale:', quantityToAdd);
          
          // Créer une clé unique pour identifier chaque variante
          // IMPORTANT : inclure l'image pour distinguer les modèles différents
          const existingItemIndex = state.items.findIndex(
            (item) =>
              item.id === product.id &&
              item.size === product.size &&
              item.color === product.color &&
              item.image === product.image // <--- AJOUTER L'IMAGE POUR LES VARIANTES
          );

          let newItems;
          if (existingItemIndex !== -1) {
            // Si le produit existe avec la même taille/couleur/IMAGE, augmenter la quantité
            newItems = [...state.items];
            const oldQty = newItems[existingItemIndex].quantity;
            newItems[existingItemIndex] = {
              ...newItems[existingItemIndex],
              quantity: oldQty + quantityToAdd
            };
            console.log('[useCart] Produit existant, quantité:', oldQty, '+', quantityToAdd, '=', oldQty + quantityToAdd);
          } else {
            // Si c'est une nouvelle combinaison produit/taille/couleur/IMAGE, l'ajouter
            newItems = [...state.items, { ...product, quantity: quantityToAdd }];
            console.log('[useCart] Nouveau produit ajouté avec quantité:', quantityToAdd);
          }

          useCartModal.getState().openPanier();
          
          return { items: newItems };
        }),

      removeItem: (id, size, color, image) =>
        set((state) => ({
          items: state.items.filter((item) =>
            !(item.id === id && 
              item.size === size && 
              item.color === color &&
              item.image === image) // <--- INCLURE L'IMAGE
          ),
        })),

      updateQuantity: (id, quantity, size, color, image) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((item) =>
                !(item.id === id && 
                  item.size === size && 
                  item.color === color &&
                  item.image === image) // <--- INCLURE L'IMAGE
              ),
            };
          }
          
          return {
            items: state.items.map((item) =>
              (item.id === id && 
               item.size === size && 
               item.color === color &&
               item.image === image) // <--- INCLURE L'IMAGE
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
    `${item.id}-${item.size || 'no-size'}-${item.color || 'no-color'}-${item.image || 'no-image'}`;

  // Fonction pour obtenir un produit spécifique par ses attributs
  const getItem = (id: string, size?: string, color?: string, image?: string) => {
    return items.find(item => 
      item.id === id && 
      item.size === size && 
      item.color === color &&
      item.image === image
    );
  };

  // Fonction pour décrémenter la quantité d'un produit
  const decrementQuantity = (id: string, size?: string, color?: string, image?: string) => {
    const item = getItem(id, size, color, image);
    if (item) {
      if (item.quantity > 1) {
        updateQuantity(id, item.quantity - 1, size, color, image);
      } else {
        removeItem(id, size, color, image);
      }
    }
  };

  // Fonction pour incrémenter la quantité d'un produit
  const incrementQuantity = (id: string, size?: string, color?: string, image?: string) => {
    const item = getItem(id, size, color, image);
    if (item) {
      updateQuantity(id, item.quantity + 1, size, color, image);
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