'use client';

import React, { useRef, useCallback } from 'react';
import { ColorObject } from '../u/types';
import { commonColors } from '../u/colorPresets';

interface ColorSelectorProps {
  selectedColors: ColorObject[];
  onAdd: (hex: string, name: string) => void;
  onRemove: (index: number) => void;
  onUpdateName: (index: number, name: string) => void;
}

export const ColorSelector = React.memo(({ 
  selectedColors, 
  onAdd, 
  onRemove, 
  onUpdateName 
}: ColorSelectorProps) => {
  const colorPickerRef = useRef<HTMLInputElement>(null);
  const colorNameRef = useRef<HTMLInputElement>(null);

  const handleAddColor = useCallback(() => {
    const hex = colorPickerRef.current?.value;
    const name = colorNameRef.current?.value || '';
    
    if (hex) {
      onAdd(hex, name);
      if (colorNameRef.current) colorNameRef.current.value = '';
      if (colorPickerRef.current) colorPickerRef.current.value = '#000000';
    }
  }, [onAdd]);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Couleurs</label>

      <div className="flex items-center space-x-3 mb-3">
        <input
          ref={colorPickerRef}
          type="color"
          defaultValue="#000000"
          className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
          title="Choisir une couleur"
        />
        <input
          ref={colorNameRef}
          type="text"
          placeholder="Nom de la couleur"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={handleAddColor}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Ajouter
        </button>
      </div>

      <div className="mb-3">
        <p className="text-xs text-gray-500 mb-2">Couleurs courantes :</p>
        <div className="flex flex-wrap gap-2">
          {commonColors.map((color, index) => (
            <button
              key={index}
              type="button"
              onClick={() => onAdd(color.hex, color.name)}
              className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              title={`Ajouter ${color.name}`}
            >
              <div
                className="w-4 h-4 rounded border border-gray-300"
                style={{ backgroundColor: color.hex }}
              />
              <span className="text-xs">{color.name}</span>
            </button>
          ))}
        </div>
      </div>

      {selectedColors.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-gray-700">
            Couleurs sélectionnées ({selectedColors.length}) :
          </p>

          <div className="space-y-2">
            {selectedColors.map((color, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-2 bg-gray-50 rounded-md border"
              >
                <span className="text-sm text-gray-500 font-mono w-8">
                  #{index + 1}
                </span>
                <div
                  className="w-6 h-6 rounded border-2 border-gray-300 flex-shrink-0"
                  style={{ backgroundColor: color.hex }}
                  title={color.hex}
                />
                <input
                  type="text"
                  value={color.name}
                  onChange={(e) => onUpdateName(index, e.target.value)}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Nom de la couleur"
                />
                <span className="text-xs text-gray-500 font-mono">{color.hex}</span>
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  className="text-red-500 hover:text-red-700 transition-colors text-lg"
                  title="Supprimer cette couleur"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

ColorSelector.displayName = 'ColorSelector';
