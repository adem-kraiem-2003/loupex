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
        

        {/* Filtres et tri */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Filtre Genre - Affiché seulement si showGenderFilter = true */}
          {showGenderFilter && onGenderChange && (
            <div className="flex items-center space-x-6">
              <span className="text-sm font-semibold text-black uppercase tracking-wider">Genre</span>
              <div className="flex items-center space-x-0.5 border border-gray-300 p-0.5 rounded-sm bg-white shadow-xs">
                {genderOptions.map((option, idx) => (
                  <button
                    key={option.value}
                    onClick={() => onGenderChange(option.value as 'all' | 'homme' | 'femme')}
                    className={`
                      px-4 py-2 text-xs uppercase tracking-widest font-medium rounded-sm
                      transition-all duration-300 ease-out
                      transform hover:scale-105 active:scale-95
                      ${genderFilter === option.value 
                        ? 'bg-black text-white shadow-sm' 
                        : 'text-gray-600 bg-transparent hover:text-black hover:bg-gray-100'
                      }
                    `}
                    style={{
                      transitionDelay: `${idx * 20}ms`
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tri */}
          <div className="flex items-center space-x-4">
             <label className="text-sm font-semibold text-black uppercase tracking-wider">Trier</label>
            <div className="relative group">
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="appearance-none bg-transparent border-b border-gray-300 py-2 pr-8 text-sm focus:outline-none focus:border-black transition-colors cursor-pointer text-gray-800"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-black transition-colors" size={14} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
