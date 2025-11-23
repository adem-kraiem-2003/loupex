'use client';

import React, { useMemo } from 'react';
import { getAvailableSizes, sortSizes } from '../u/sizeConfig';

interface SizeSelectorProps {
  category: string;
  selectedSizes: string[];
  onToggle: (size: string) => void;
}

export const SizeSelector = React.memo(({ category, selectedSizes, onToggle }: SizeSelectorProps) => {
  const availableSizes = useMemo(() => getAvailableSizes(category), [category]);
  const sortedSelectedSizes = useMemo(() => sortSizes(selectedSizes, category), [selectedSizes, category]);

  if (!category) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tailles disponibles
        </label>
        <div className="text-sm text-gray-500 p-3 bg-gray-50 rounded-md">
          Veuillez d&apos;abord sélectionner une catégorie pour voir les tailles disponibles.
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Tailles disponibles
      </label>
      <div className="space-y-3">
        <p className="text-xs text-gray-500">
          Sélectionnez les tailles disponibles pour {category}:
        </p>
        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onToggle(size)}
              className={`px-3 py-2 rounded-md border transition-colors ${
                selectedSizes.includes(size)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
        {selectedSizes.length > 0 && (
          <div className="mt-2">
            <p className="text-xs text-green-600">
              Tailles sélectionnées (ordre d&apos;affichage): {sortedSelectedSizes.join(', ')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
});

SizeSelector.displayName = 'SizeSelector';