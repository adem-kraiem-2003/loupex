import { Heart } from 'lucide-react';
import { useFav } from '@/app/hooks/useFav';
import { useCart } from '@/app/hooks/useCart';
import ProductListItem from '@/app/components/common/ProductListItem';

export default function Favorites() {
  const { favorites, removeFromFavorites, totalFavorites } = useFav();
  const { addToCart } = useCart();

  if (totalFavorites === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="mb-6 p-4 bg-gray-50 rounded-full">
          <Heart size={56} className="text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-3">Aucun favori</h3>
        <p className="text-gray-600 text-base mb-8 max-w-sm leading-relaxed">
          Ajoutez vos articles préférés à votre liste de favoris
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {favorites.map((item) => (
        <ProductListItem
          key={item.id}
          id={item.id}
          title={item.title}
          price={item.price}
          imageUrl={item.imageUrl}
          showAddToCart={true}
          onRemove={(id) => {
            removeFromFavorites(id);
            // Optionnel : Ajouter un feedback visuel
            alert('Produit retiré des favoris');
          }}
          onAddToCart={(product) => {
            addToCart(product);
            // Optionnel : Ajouter un feedback visuel
            alert('Produit ajouté au panier');
          }}
        />
      ))}
    </div>
  );
}