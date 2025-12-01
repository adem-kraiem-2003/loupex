'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ArrowLeft } from 'lucide-react';

interface CategoryHeaderProps {
  sortBy: string;
  onSortChange: (value: string) => void;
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

export default function CategoryHeader({ sortBy, onSortChange, backButton }: CategoryHeaderProps) {
  const router = useRouter();

  return (
    <div className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            {backButton && (
              <button
                onClick={() => router.push(backButton.href)}
                className="flex items-center text-blue-600 hover:text-blue-800 mb-4 transition-colors"
              >
                <ArrowLeft className="mr-2" size={20} />
                {backButton.text}
              </button>
            )}
          </div>
          
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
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
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
