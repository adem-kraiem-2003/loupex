'use client';

import { Heart, Share2 } from 'lucide-react';
import { logger } from '@/app/lib/logger';
import { useFav } from '@/app/hooks/useFav';

interface ProductActionsProps {
  productId: string;
  productName: string;
  productPrice: number;
  productImageUrl: string;
}

export default function ProductActions({
  productId,
  productName,
  productPrice,
  productImageUrl,
}: ProductActionsProps) {
  const { isFavorite, addToFavorites, removeFromFavorites } = useFav();
  const isCurrentFavorite = isFavorite(productId);

  const handleToggleFavorite = () => {
    if (isCurrentFavorite) {
      removeFromFavorites(productId);
    } else {
      addToFavorites({
        id: productId,
        title: productName,
        imageUrl: productImageUrl,
        price: productPrice,
      });
    }
  };
  
  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = productName;
    const shareText = `Découvrez ce produit: ${productName}`;

    try {
      if (navigator.share && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: shareUrl,
          });
        } catch (err: unknown) {
          const error = err instanceof Error ? err : new Error(String(err));
          if (error.name !== 'AbortError') {
            copyToClipboard(shareUrl);
          }
        }
      } else {
        copyToClipboard(shareUrl);
      }
    } catch {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        alert('✓ Lien copié dans le presse-papiers !');
        return;
      }
    } catch {
      logger.debug('Clipboard API failed - using fallback', {}, '[Product]');
    }

    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      let successful = false;
      try {
        successful = document.execCommand('copy');
      } catch {
        logger.debug('execCommand not supported', {}, '[Product]');
      }

      document.body.removeChild(textArea);

      if (successful) {
        alert('✓ Lien copié dans le presse-papiers !');
      } else {
        throw new Error('Copie échouée');
      }
    } catch {
      alert(`Impossible de copier. Voici le lien :\n\n${text}`);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        onClick={handleToggleFavorite}
        className={`w-full py-3 px-4 rounded-lg font-medium border-2 transition-all duration-300 flex items-center justify-center gap-2 active:scale-95
          ${
            isCurrentFavorite
              ? 'bg-red-500 border-red-500 text-white'
              : 'bg-white border-black text-black hover:bg-black hover:text-white'
          }`}
      >
        <Heart
          size={18}
          className={isCurrentFavorite ? 'fill-white stroke-white' : 'stroke-black'}
        />
        {isCurrentFavorite ? 'Retirer' : 'Favoris'}
      </button>

      <button
        onClick={handleShare}
        className="bg-white border-2 border-black text-black py-3 px-4 rounded-lg font-medium hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center gap-2 w-full active:scale-95 touch-manipulation"
        type="button"
        aria-label="Partager ce produit"
      >
        <Share2 size={20} className="flex-shrink-0" />
        <span className="hidden sm:inline">Partager</span>
      </button>
    </div>
  );
}
