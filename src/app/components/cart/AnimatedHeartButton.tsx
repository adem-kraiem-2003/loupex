'use client';

import { memo } from 'react';
import { Heart } from 'lucide-react';

interface AnimatedHeartButtonProps {
  isActive: boolean;
  totalFavorites: number;
  onClick: () => void;
}

const AnimatedHeartButton = memo(({ isActive, totalFavorites, onClick }: AnimatedHeartButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all duration-200 ease-in-out relative group"
      aria-label="Voir les favoris"
    >
      <div className="relative">
        <div
          className={`absolute inset-0 rounded-full transition-all duration-300 ${
            isActive
              ? 'bg-red-100 scale-110'
              : 'bg-transparent scale-100 group-hover:bg-gray-50 group-hover:scale-110'
          }`}
        />

        <Heart
          size={22}
          className={`relative transition-all duration-300 ${
            isActive
              ? 'fill-red-500 text-red-500 scale-110'
              : 'fill-transparent group-hover:fill-red-100 group-hover:text-red-400 group-hover:scale-110'
          }`}
        />

        {totalFavorites > 0 && (
          <span
            className={`absolute -top-1 -right-1 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center transition-all duration-300 ${
              isActive ? 'bg-red-500 scale-110' : 'bg-gray-400 group-hover:bg-red-500 group-hover:scale-110'
            }`}
          >
            {totalFavorites}
          </span>
        )}
      </div>

      {isActive && (
        <div className="absolute inset-0 animate-ping opacity-20">
          <Heart size={22} className="fill-red-500 text-red-500" />
        </div>
      )}
    </button>
  );
});

AnimatedHeartButton.displayName = 'AnimatedHeartButton';

export default AnimatedHeartButton;
