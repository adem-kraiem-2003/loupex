import { X, ShoppingCart } from 'lucide-react';

interface ProductListItemProps {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity?: number;
  showAddToCart?: boolean;
  onRemove: (id: string) => void;
  onAddToCart?: (product: { id: string; title: string; price: number; imageUrl: string; size?: string; color?: string }) => void;
}

export default function ProductListItem({
  id,
  title,
  price,
  imageUrl,
  quantity,
  showAddToCart = false,
  onRemove,
  onAddToCart
}: ProductListItemProps) {
  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Image container avec aspect ratio fixe */}
      <div className="relative w-16 h-16 md:w-20 md:h-20 flex-shrink-0">
        <img 
          src={imageUrl} 
          alt={title} 
          className="absolute inset-0 w-full h-full object-cover rounded-md"
          loading="lazy"
        />
      </div>

      {/* Informations produit */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{title}</h3>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-sm font-medium text-gray-900">
            {price.toFixed(2)} TND
          </span>
          {quantity && (
            <span className="text-sm text-gray-500">
              × {quantity}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 flex-shrink-0">
        {showAddToCart && onAddToCart && (
          <button
            onClick={() => onAddToCart({ 
              id, 
              title, 
              price, 
              imageUrl,
              size: undefined,
              color: undefined
            })}
            className="p-2 text-blue-500 hover:bg-blue-50 rounded-full transition-colors duration-200 active:scale-95"
            title="Ajouter au panier"
          >
            <ShoppingCart size={20} />
          </button>
        )}
        <button
          onClick={() => onRemove(id)}
          className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors duration-200 active:scale-95"
          title="Retirer"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
