'use client';

import { useState, useCallback, useMemo, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { OrderFilters, OrdersTable } from './index';
import type { Order, OrderStatus, StatusFilter } from '../types';
import { API_ROUTES } from '@/app/lib/api-routes';

// ✅ Lazy load du modal (chargé uniquement quand nécessaire)
const OrderDetailsModal = dynamic(
  () => import('./OrderDetailsModal'),
  { 
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white" />
      </div>
    )
  }
);

interface OrdersClientProps {
  initialOrders: Order[];
}

/**
 * Client Component pour les interactions avec les commandes
 * Charge les données depuis l'API au montage
 */
export default function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Charger les commandes au montage
  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch('/api/orders-v2');
        const data = await response.json();
        
        if (data.success && data.data) {
          setOrders(data.data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  // Filtrage mémorisé
  const filteredOrders = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    
    return orders.filter(order => {
      const matchesSearch = searchTerm === '' || 
        order._id.toLowerCase().includes(searchLower) ||
        `${order.customerInfo.prenom} ${order.customerInfo.nom}`.toLowerCase().includes(searchLower) ||
        order.customerInfo.telephone.includes(searchTerm);
      
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  // Mise à jour du statut
  const updateOrderStatus = useCallback(async (orderId: string, newStatus: OrderStatus) => {
    setIsUpdating(true);
    try {
      const response = await fetch(API_ROUTES.ORDERS.UPDATE(orderId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la mise à jour');
      }
      
      setOrders(prev => prev.map(order => 
        order._id === orderId ? { ...order, status: newStatus } : order
      ));
      
      return true;
    } catch (error) {
      console.error('Update order status failed', error);
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  // Handlers mémorisés
  const handleConfirm = useCallback(async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, 'confirmed');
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

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des commandes...</p>
        </div>
      </div>
    );
  }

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
          loading={false}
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
