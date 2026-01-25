'use client';

import { memo, useCallback } from 'react';
import { XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import OptimizedImage from '../../../components/OptimizedImage';
import type { Order, OrderItem } from '../types';
import { STATUS_CONFIG } from '../types';

interface OrderDetailsModalProps {
  order: Order;
  isUpdating: boolean;
  onClose: () => void;
  onConfirm: (orderId: string) => void;
}

// Composant pour un article mémorisé
const OrderItemRow = memo(function OrderItemRow({ item }: { item: OrderItem }) {
  return (
    <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-4">
      <div className="h-16 w-16 flex-shrink-0 relative">
        <OptimizedImage
          src={item.image || item.imageUrl || '/placeholder.jpg'}
          alt={item.title}
          fill
          sizes="64px"
          quality={75}
          loading="lazy"
          className="h-full w-full object-cover rounded-md"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{item.title}</p>
        <p className="text-sm text-gray-500">
          Taille: {item.size || 'Non spécifiée'} | Couleur: {item.color || 'Non spécifiée'}
        </p>
        <p className="text-sm text-gray-500">
          {item.quantity} × {item.price.toFixed(2)} DT
        </p>
      </div>
      <div className="text-sm font-medium text-gray-900">
        {(item.quantity * item.price).toFixed(2)} DT
      </div>
    </div>
  );
});

// Section client mémorisée
const CustomerSection = memo(function CustomerSection({ customer }: { customer: Order['customerInfo'] }) {
  return (
    <div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">Client</h3>
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-sm text-gray-600">
          <span className="font-medium">Nom :</span> {customer.prenom} {customer.nom}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          <span className="font-medium">Téléphone :</span> {customer.telephone}
        </p>
        <p className="text-sm text-gray-600 mt-1">
          <span className="font-medium">Adresse :</span> {customer.adresse}
        </p>
      </div>
    </div>
  );
});

/**
 * Modal de détails de commande
 * Chargé dynamiquement pour réduire le bundle initial
 */
const OrderDetailsModal = memo(function OrderDetailsModal({
  order,
  isUpdating,
  onClose,
  onConfirm,
}: OrderDetailsModalProps) {
  const statusConfig = STATUS_CONFIG[order.status] || { color: 'bg-gray-100 text-gray-800', text: order.status };
  
  const handleConfirm = useCallback(() => {
    onConfirm(order._id);
  }, [order._id, onConfirm]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 id="modal-title" className="text-xl font-semibold text-gray-900">
              Détails de la commande #{order._id.slice(-8).toUpperCase()}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 transition-colors"
              aria-label="Fermer"
            >
              <XCircle size={24} />
            </button>
          </div>

          <div className="space-y-6">
            {/* Informations client */}
            <CustomerSection customer={order.customerInfo} />

            {/* Articles */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Articles ({order.items.length})
              </h3>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <OrderItemRow key={item.id || index} item={item} />
                ))}
              </div>
            </div>

            {/* Statut et dates */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">Statut actuel</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.color}`}>
                  {statusConfig.text}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">Date de commande</span>
                <span className="text-sm text-gray-600">
                  {format(new Date(order.createdAt), 'Pp', { locale: fr })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">Dernière mise à jour</span>
                <span className="text-sm text-gray-600">
                  {format(new Date(order.updatedAt), 'Pp', { locale: fr })}
                </span>
              </div>
            </div>

            {/* Total */}
            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-gray-900">Total</span>
                <span className="text-lg font-bold text-gray-900">
                  {order.totalAmount.toFixed(2)} DT
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-end gap-3">
                {/* Bouton Confirmer - Affiché seulement pour les commandes en attente */}
                {order.status === 'pending' && (
                  <button
                    onClick={handleConfirm}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    disabled={isUpdating}
                  >
                    {isUpdating ? 'Confirmation...' : 'Confirmer la commande'}
                  </button>
                )}
                
                {/* Badge confirmé */}
                {order.status === 'confirmed' && (
                  <div className="px-4 py-2 bg-green-100 text-green-800 rounded-md font-medium">
                    ✓ Commande confirmée
                  </div>
                )}
                
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default OrderDetailsModal;
