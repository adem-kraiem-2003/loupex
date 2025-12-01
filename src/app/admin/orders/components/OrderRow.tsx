'use client';

import { memo } from 'react';
import { Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Order, OrderStatus } from '../types';
import { STATUS_CONFIG } from '../types';

interface OrderRowProps {
  order: Order;
  isUpdating: boolean;
  onConfirm: (orderId: string) => void;
  onViewDetails: (order: Order) => void;
}

// Fonctions utilitaires pures
const getStatusColor = (status: OrderStatus) => 
  STATUS_CONFIG[status]?.color || 'bg-gray-100 text-gray-800';

const getStatusText = (status: OrderStatus) => 
  STATUS_CONFIG[status]?.text || status;

const getStatusIcon = (status: OrderStatus) => {
  if (status === 'confirmed') return CheckCircle2;
  return AlertCircle;
};

/**
 * Ligne de commande mémorisée
 * Re-render seulement si les props changent
 */
const OrderRow = memo(function OrderRow({ 
  order, 
  isUpdating, 
  onConfirm, 
  onViewDetails 
}: OrderRowProps) {
  const StatusIcon = getStatusIcon(order.status);
  
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {order._id.slice(-8).toUpperCase()}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">
          {order.customerInfo.prenom} {order.customerInfo.nom}
        </div>
        <div className="text-sm text-gray-500">
          {order.customerInfo.telephone}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {format(new Date(order.createdAt), 'Pp', { locale: fr })}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
        {order.totalAmount.toFixed(2)} DT
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
          <StatusIcon size={14} className="mr-1" />
          {getStatusText(order.status)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onConfirm(order._id)}
            className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 transition-colors"
            disabled={isUpdating || order.status === 'confirmed'}
          >
            Confirmer
          </button>
          <button
            onClick={() => onViewDetails(order)}
            className="text-gray-600 hover:text-gray-900 p-1 transition-colors"
            title="Voir les détails"
            aria-label="Voir les détails de la commande"
          >
            <Eye size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}, (prevProps, nextProps) => {
  // Comparaison personnalisée pour éviter les re-renders inutiles
  return (
    prevProps.order._id === nextProps.order._id &&
    prevProps.order.status === nextProps.order.status &&
    prevProps.isUpdating === nextProps.isUpdating
  );
});

export default OrderRow;
