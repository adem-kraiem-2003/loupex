'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { logger } from '../../../lib/logger';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';
import type { Order, OrderStatus, StatusFilter } from '../types';

/**
 * Hook pour gérer les commandes (fetch, update, filter)
 */
export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      interface OrdersResponse {
        data?: Order[];
      }
      const data = await apiGet<OrdersResponse | Order[]>(API_ROUTES.ORDERS.LIST());
      const isApiResponse = (res: OrdersResponse | Order[]): res is OrdersResponse => 
        !Array.isArray(res) && typeof res === 'object';
      setOrders(Array.isArray(data) ? data : (isApiResponse(data) ? data.data || [] : []));
    } catch (error) {
      logger.error('Fetch orders failed', error, '[useOrders]');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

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
      logger.error('Update order status failed', error, '[useOrders]');
      throw error;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  return {
    orders,
    loading,
    isUpdating,
    updateOrderStatus,
    refetch: fetchOrders,
  };
}

/**
 * Hook pour filtrer les commandes
 */
export function useOrderFilters(orders: Order[]) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredOrders = useMemo(() => {
    const searchLower = searchTerm.toLowerCase();
    
    return orders.filter(order => {
      // Filtre par recherche
      const matchesSearch = searchTerm === '' || 
        order._id.toLowerCase().includes(searchLower) ||
        `${order.customerInfo.prenom} ${order.customerInfo.nom}`.toLowerCase().includes(searchLower) ||
        order.customerInfo.telephone.includes(searchTerm);
      
      // Filtre par statut
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
  }, []);

  const handleStatusChange = useCallback((value: StatusFilter) => {
    setStatusFilter(value);
  }, []);

  return {
    searchTerm,
    statusFilter,
    filteredOrders,
    setSearchTerm: handleSearchChange,
    setStatusFilter: handleStatusChange,
  };
}
