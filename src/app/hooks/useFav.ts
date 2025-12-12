import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface FavProduct {
  id: string;
  title: string;
  imageUrl: string;
  price: number;
}

interface FavState {
  items: FavProduct[];
  addItem: (product: FavProduct) => void;
  removeItem: (id: string) => void;
  clearFav: () => void;
  isFavorite: (id: string) => boolean;
  cleanupInvalidItems: () => void;
}

// Store Zustand pour les favoris
export const useFavStore = create<FavState>()(
  persist(
    (set, get) => ({
      items: [],
      
      // Ajouter aux favoris
      addItem: (product) =>
        set((state) => {
          const exists = state.items.some((item) => item.id === product.id);
          if (exists) return state; // Ne pas ajouter si déjà présent
          return { items: [...state.items, product] };
        }),

      // Supprimer des favoris
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      // Vider les favoris
      clearFav: () => set({ items: [] }),

      // Vérifier si un produit est dans les favoris
      isFavorite: (id) => get().items.some((item) => item.id === id),
      
      // Nettoyer les favoris avec des données invalides (prix = 0 ou imageUrl vide)
      cleanupInvalidItems: () =>
        set((state) => ({
          items: state.items.filter(
            (item) => item.price > 0 && item.imageUrl && item.imageUrl.trim() !== ''
          ),
        })),
    }),
    {
      name: 'favorites-storage', // nom unique pour le storage
      // Migration pour nettoyer les anciennes données invalides
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Nettoyer automatiquement les favoris invalides au chargement
          setTimeout(() => {
            state.cleanupInvalidItems();
          }, 0);
        }
      },
    }
  )
);

// Hook personnalisé pour les favoris
export function useFav() {
  const { items, addItem, removeItem, clearFav, isFavorite } = useFavStore();

  return {
    favorites: items,
    addToFavorites: addItem,
    removeFromFavorites: removeItem,
    clearFavorites: clearFav,
    isFavorite,
    totalFavorites: items.length,
  };
}