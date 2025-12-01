'use client';

import { useState, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useOrders, useOrderFilters } from './hooks/useOrders';
import { OrderFilters, OrdersTable } from './components';
import type { Order } from './types';

// ✅ Lazy load du modal (chargé uniquement quand nécessaire)
const OrderDetailsModal = dynamic(
  () => import('./components/OrderDetailsModal'),
  { 
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white" />
      </div>
    )
  }
);

/**
 * Page Admin des commandes - Optimisée
 * 
 * Optimisations appliquées:
 * - Code splitting avec dynamic() pour le modal
 * - Hooks personnalisés (useOrders, useOrderFilters)
 * - Composants mémorisés (OrderRow, OrdersTable, OrderFilters)
 * - useCallback pour les handlers
 * - useMemo pour le filtrage
 */
export default function AdminOrders() {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Hook pour gérer les commandes
  const { orders, loading, isUpdating, updateOrderStatus } = useOrders();
  
  // Hook pour le filtrage
  const { 
    searchTerm, 
    statusFilter, 
    filteredOrders, 
    setSearchTerm, 
    setStatusFilter 
  } = useOrderFilters(orders);

  // Handlers mémorisés
  const handleConfirm = useCallback(async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, 'confirmed');
      // Mettre à jour l'ordre sélectionné si c'est celui qui est confirmé
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: 'confirmed' } : null);
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Erreur lors de la confirmation');
    }
  }, [updateOrderStatus, selectedOrder]);

  const handleViewDetails = useCallback((order: Order) => {
    setSelectedOrder(order);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedOrder(null);
  }, []);

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        {/* Filtres */}
        <OrderFilters
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          totalCount={filteredOrders.length}
          onSearchChange={setSearchTerm}
          onStatusChange={setStatusFilter}
        />

        {/* Table des commandes */}
        <OrdersTable
          orders={filteredOrders}
          loading={loading}
          isUpdating={isUpdating}
          onConfirm={handleConfirm}
          onViewDetails={handleViewDetails}
        />

        {/* Modal de détails (lazy loaded) */}
        {selectedOrder && (
          <Suspense fallback={
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white" />
            </div>
          }>
            <OrderDetailsModal
              order={selectedOrder}
              isUpdating={isUpdating}
              onClose={handleCloseModal}
              onConfirm={handleConfirm}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
