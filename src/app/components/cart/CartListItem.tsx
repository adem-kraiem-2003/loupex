import { Minus, Plus, Router, X } from 'lucide-react';

interface CartListItemProps {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
  size?: string;
  color?: string;
  onRemove: (id: string, size?: string, color?: string) => void; 
  // MODIFIÉ ICI: onUpdateQuantity attend id, quantity, size et color
  onUpdateQuantity: (id: string, quantity: number, size?: string, color?: string) => void; 

}

export default function CartListItem({
  id,
  title,
  price,
  imageUrl,
  quantity,
  size,
  color,
  onRemove,
  onUpdateQuantity
}: CartListItemProps) {
  const handleIncrement = () => {
   // MODIFIÉ ICI: Passez size et color
    onUpdateQuantity(id, quantity + 1, size, color); 
  };

   const handleDecrement = () => {
    if (quantity > 1) {
      // MODIFIÉ ICI: Passez size et color
      onUpdateQuantity(id, quantity - 1, size, color); 
    } else {
      // Optionnel: Si la quantité devient 0, supprimer l'article
      onRemove(id, size, color);
    }
  };
  
  return (
    <div 
      
      className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
      {/* Image container avec aspect ratio fixe */}
      <div className="relative w-24 h-24 md:w-32 md:h-32 flex-shrink-0">
        <img 
          src={imageUrl} 
          alt={title} 
          className="absolute inset-0 w-full h-full object-cover rounded-md"
          loading="lazy"
        />
      </div>

      {/* Informations produit */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 text-lg mb-1 truncate">{title}</h3>
        
        {/* Variantes sélectionnées */}
        <div className="flex gap-4 mb-2 text-sm text-gray-600">
          {size && (
            <div>
              <span className="font-medium">Taille:</span> {size}
            </div>
          )}
          {color && (
            <div className="flex items-center gap-1">
              <span className="font-medium">Couleur:</span>
              <span className="flex items-center gap-1">
                {color.split(':')[0]}
                <span 
                  className="inline-block w-4 h-4 rounded-full border border-gray-300" 
                  style={{ backgroundColor: color.split(':')[1] || color }}
                />
              </span>
            </div>
          )}
        </div>
        
        {/* Prix et contrôles de quantité */}
        <div className="mt-2 space-y-3">
          <div className="text-lg font-medium text-gray-900">
            {price.toFixed(2)} TND
          </div>
          
          {/* Contrôles de quantité */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center border border-gray-200 rounded-lg">
              <button
                onClick={handleDecrement}
                disabled={quantity <= 1}
                className={`p-2 ${
                  quantity <= 1 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:text-gray-900 active:scale-95'
                }`}
                title="Diminuer la quantité"
              >
                <Minus size={16} />
              </button>
              
              <span className="w-12 text-center font-medium">
                {quantity}
              </span>
              
              <button
                onClick={handleIncrement}
                className="p-2 text-gray-600 hover:text-gray-900 active:scale-95"
                title="Augmenter la quantité"
              >
                <Plus size={16} />
              </button>
            </div>
            
            <div className="text-sm text-gray-500">
              Total: {(price * quantity).toFixed(2)} TND
            </div>
          </div>
        </div>
      </div>

      {/* Bouton supprimer */}
      <button
        onClick={() => onRemove(id, size, color)} 
        className="p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors self-start"
        title="Retirer du panier"
      >
        <X size={20} />
      </button>
    </div>
  );
}
