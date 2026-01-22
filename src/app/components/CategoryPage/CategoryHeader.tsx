'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowLeft } from 'lucide-react';

interface CategoryHeaderProps {
  sortBy: string;
  onSortChange: (value: string) => void;
  genderFilter?: 'all' | 'homme' | 'femme';
  onGenderChange?: (value: 'all' | 'homme' | 'femme') => void;
  showGenderFilter?: boolean; // Optionnel - n'afficher que si nécessaire
  backButton?: {
    text: string;
    href: string;
  };
}

const sortOptions = [
  { value: 'newest', label: 'Plus récents' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
  { value: 'name', label: 'Nom A-Z' }
];

const genderOptions = [
  { value: 'all', label: 'Tous' },
  { value: 'homme', label: 'Homme' },
  { value: 'femme', label: 'Femme' }
];

export default function CategoryHeader({ 
  sortBy, 
  onSortChange,
  genderFilter = 'all',
  onGenderChange,
  showGenderFilter = false,
  backButton 
}: CategoryHeaderProps) {
  const router = useRouter();

  return (
    <div className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Bouton retour */}
        <div className="mb-6">
          {backButton && (
            <button
              onClick={() => router.push(backButton.href)}
              className="flex items-center text-blue-600 hover:text-blue-800 transition-colors"
            >
              <ArrowLeft className="mr-2" size={20} />
              {backButton.text}
            </button>
          )}
        </div>

        {/* Filtres et tri */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Filtre Genre - Affiché seulement si showGenderFilter = true */}
          {showGenderFilter && onGenderChange && (
            <div className="flex items-center space-x-6">
              <span className="text-sm font-semibold text-gray-700">Genre :</span>
              <div className="flex items-center space-x-4">
                {genderOptions.map(option => (
                  <label key={option.value} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      value={option.value}
                      checked={genderFilter === option.value}
                      onChange={(e) => onGenderChange(e.target.value as 'all' | 'homme' | 'femme')}
                      className="w-4 h-4 cursor-pointer accent-blue-600"
                    />
                    <span className="text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Tri */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-semibold text-gray-700">Trier :</label>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
