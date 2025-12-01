'use client';

import React, { useState, useRef, useEffect } from 'react';
import OptimizedImage from '../../../components/OptimizedImage';
import { Palette } from 'lucide-react';

interface ImageCardProps {
  imageUrl: string;
  index: number;
  color: string;
  onColorChange: (index: number, color: string) => void;
  onRemove: (index: number) => void;
}

export const ImageCard = React.memo(({
  imageUrl,
  index,
  color,
  onColorChange,
  onRemove
}: ImageCardProps) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [selectedColor, setSelectedColor] = useState(color);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Preset colors
  const presetColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
    '#FFC0CB', '#A52A2A', '#808080', '#FFD700', '#4B0082'
  ];

  // Close picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    };

    if (showColorPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showColorPicker]);

  const handleColorSelect = (newColor: string) => {
    setSelectedColor(newColor);
    onColorChange(index, newColor);
    setShowColorPicker(false);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setSelectedColor(newColor);
    onColorChange(index, newColor);
  };

  return (
    <div
      className="group relative bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-in fade-in zoom-in duration-300"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <OptimizedImage
          src={imageUrl}
          alt={`Produit ${index + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 300px"
          quality={75}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            img.src = 'https://via.placeholder.com/300x300?text=Image+Erreur';
          }}
        />
        
        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Color Badge with Picker - Top Right */}
      <div className="absolute top-2 right-2 z-20" ref={pickerRef}>
        <button
          type="button"
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="relative group/badge"
        >
          {/* Glow Effect */}
          <div 
            className="absolute inset-0 rounded-full blur-md opacity-50 animate-pulse"
            style={{ backgroundColor: selectedColor }}
          />
          
          {/* Color Circle */}
          <div 
            className="relative w-9 h-9 rounded-full border-[3px] border-white shadow-lg transition-all duration-300 hover:scale-110 cursor-pointer flex items-center justify-center"
            style={{ backgroundColor: selectedColor }}
          >
            {/* Icon overlay on hover */}
            <Palette 
              size={16} 
              className="text-white opacity-0 group-hover/badge:opacity-100 transition-opacity duration-200 drop-shadow-md"
              strokeWidth={2.5}
            />
          </div>
        </button>

        {/* Color Picker Popover */}
        {showColorPicker && (
          <div className="absolute top-12 right-0 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 w-64 animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-800 mb-1">Choisir une couleur</h4>
              <p className="text-xs text-gray-500">Pour l&apos;image {index + 1}</p>
            </div>

            {/* Custom Color Picker */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-2">Couleur personnalisée</label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={selectedColor}
                  onChange={handleCustomColorChange}
                  className="w-12 h-10 rounded-lg border-2 border-gray-300 cursor-pointer"
                />
                <div className="flex-1">
                  <input
                    type="text"
                    value={selectedColor.toUpperCase()}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                        setSelectedColor(value);
                        if (value.length === 7) {
                          onColorChange(index, value);
                        }
                      }
                    }}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    placeholder="#000000"
                  />
                </div>
              </div>
            </div>

            {/* Preset Colors */}
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Couleurs rapides</label>
              <div className="grid grid-cols-5 gap-2">
                {presetColors.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => handleColorSelect(presetColor)}
                    className="w-10 h-10 rounded-lg border-2 border-gray-300 hover:border-blue-500 hover:scale-110 transition-all duration-200 shadow-sm hover:shadow-md"
                    style={{ backgroundColor: presetColor }}
                    title={presetColor}
                  >
                    {selectedColor.toUpperCase() === presetColor.toUpperCase() && (
                      <div className="w-full h-full rounded-lg border-2 border-white flex items-center justify-center">
                        <span className="text-white text-lg drop-shadow-md">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowColorPicker(false)}
              className="mt-4 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2 rounded-lg transition-colors duration-200"
            >
              Fermer
            </button>
          </div>
        )}
      </div>

      {/* Delete Button */}
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="absolute top-2 left-2 z-10 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold hover:bg-red-600 hover:scale-110 transition-all duration-200 shadow-lg opacity-0 group-hover:opacity-100"
      >
        ×
      </button>

      {/* Image Label */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900/80 to-transparent p-3">
        <span className="text-xs font-medium text-white drop-shadow-md">
          Image {index + 1}
        </span>
      </div>
    </div>
  );
});

ImageCard.displayName = 'ImageCard';
