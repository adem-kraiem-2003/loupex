import { useState } from 'react';
import { X } from 'lucide-react';
import Link from 'next/link';
import OptimizedImage from '../OptimizedImage';
import ImageShimmer from '../ImageShimmer';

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
  onRemove,
}: ProductListItemProps) {
  const [isImageLoading, setIsImageLoading] = useState(true);
  const productPath = `/product?id=${id}`;
  
  // Utiliser une image placeholder si imageUrl est vide ou invalide
  const validImageUrl = imageUrl && imageUrl.trim() !== '' 
    ? imageUrl 
    : '/placeholder-product.png';

  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 group">
      
      {/* Tout ce bloc est maintenant cliquable et mène à la page du produit */}
      <Link href={productPath} className="flex flex-grow items-center gap-3 cursor-pointer">
        {/* Image container avec aspect ratio fixe et effet de chargement */}
        <div className="relative w-16 h-16 md:w-20 md:h-20 flex-shrink-0 overflow-hidden rounded-md">
          {isImageLoading && <ImageShimmer className="rounded-md" />}
          <OptimizedImage
            src={validImageUrl} 
            alt={title} 
            fill
            sizes="(max-width: 768px) 64px, 80px"
            loading="lazy"
            quality={75}
            className={`object-cover group-hover:scale-105 transition-all duration-300 ${
              isImageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onLoad={() => setIsImageLoading(false)}
            onError={(e) => {
              console.warn(`Erreur de chargement pour l'image:`, validImageUrl);
              (e.target as HTMLImageElement).src = '/placeholder-product.png';
              setIsImageLoading(false);
            }}
          />
        </div>

        {/* Informations produit */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate group-hover:text-yellow-600 transition-colors duration-200">
            {title}
          </h3>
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
      </Link>

      {/* Actions (hors du lien pour ne pas déclencher la navigation) */}
      <div className="flex gap-2 flex-shrink-0">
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