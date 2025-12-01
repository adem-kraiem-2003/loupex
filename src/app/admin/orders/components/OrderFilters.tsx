'use client';

import { memo, ChangeEvent } from 'react';
import type { StatusFilter } from '../types';

interface OrderFiltersProps {
  searchTerm: string;
  statusFilter: StatusFilter;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StatusFilter) => void;
}

/**
 * Barre de filtres optimisée
 */
const OrderFilters = memo(function OrderFilters({
  searchTerm,
  statusFilter,
  totalCount,
  onSearchChange,
  onStatusChange,
}: OrderFiltersProps) {
  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
  };

  const handleStatusChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(e.target.value as StatusFilter);
  };

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          Gestion des commandes
        </h1>
        <div className="text-sm text-gray-500">
          Total : {totalCount} commande{totalCount > 1 ? 's' : ''}
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Rechercher par ID, nom ou téléphone..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={handleStatusChange}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="confirmed">Confirmé</option>
            <option value="shipped">Expédié</option>
            <option value="delivered">Livré</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>
      </div>
    </div>
  );
});

export default OrderFilters;
