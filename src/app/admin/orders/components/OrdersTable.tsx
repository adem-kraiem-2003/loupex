'use client';

import { memo } from 'react';
import { ShoppingBag } from 'lucide-react';
import type { Order } from '../types';
import OrderRow from './OrderRow';

interface OrdersTableProps {
  orders: Order[];
  loading: boolean;
  isUpdating: boolean;
  onConfirm: (orderId: string) => void;
  onViewDetails: (order: Order) => void;
}

// Header de table séparé pour éviter re-render
const TableHeader = memo(function TableHeader() {
  return (
    <thead>
      <tr>
        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          ID Commande
        </th>
        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Client
        </th>
        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Date
        </th>
        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Montant
        </th>
        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Statut
        </th>
        <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Actions
        </th>
      </tr>
    </thead>
  );
});

// Skeleton loader
const TableSkeleton = memo(function TableSkeleton() {
  return (
    <div className="text-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto" />
      <p className="mt-4 text-gray-600">Chargement des commandes...</p>
    </div>
  );
});

// État vide
const EmptyState = memo(function EmptyState() {
  return (
    <div className="text-center py-12">
      <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
      <p className="mt-4 text-gray-600">Aucune commande trouvée</p>
    </div>
  );
});

/**
 * Table des commandes optimisée
 */
const OrdersTable = memo(function OrdersTable({
  orders,
  loading,
  isUpdating,
  onConfirm,
  onViewDetails,
}: OrdersTableProps) {
  if (loading) {
    return <TableSkeleton />;
  }

  if (orders.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <TableHeader />
        <tbody className="bg-white divide-y divide-gray-200">
          {orders.map((order) => (
            <OrderRow
              key={order._id}
              order={order}
              isUpdating={isUpdating}
              onConfirm={onConfirm}
              onViewDetails={onViewDetails}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
});

export default OrdersTable;
