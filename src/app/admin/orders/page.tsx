'use client';

import { useState, useEffect } from 'react';
import { ShoppingBag, Eye, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Image from 'next/image';
interface OrderItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  imageUrl: string;
  image?: string; // <--- AJOUTER CE CHAMP POUR L'IMAGE SÉLECTIONNÉE
}

interface CustomerInfo {
  nom: string;
  prenom: string;
  telephone: string;
  adresse: string;
}

interface Order {
  _id: string;
  customerInfo: CustomerInfo;
  items: OrderItem[];
  totalAmount: number;
  status: 'confirmed';
  createdAt: string;
  updatedAt: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<Order['status'] | 'all'>('all');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Order['status']) => {
    const statusStyles = {
      confirmed: 'bg-green-100 text-green-800'
    };
    return statusStyles[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: Order['status']) => {
    const icons = {
      confirmed: CheckCircle2
    };
    return icons[status] || AlertCircle;
  };

  const getStatusText = (status: Order['status']) => {
    const texts = {
      confirmed: 'Confirmé'
    };
    return texts[status] || status;
  };

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la mise à jour');
      }
      
      setOrders(orders.map(order => 
        order._id === orderId ? { ...order, status: newStatus } : order
      ));
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      alert(error instanceof Error ? error.message : 'Erreur lors de la mise à jour du statut');
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${order.customerInfo.prenom} ${order.customerInfo.nom}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-gray-900">Gestion des commandes</h1>
            <div className="text-sm text-gray-500">
              Total : {filteredOrders.length} commande{filteredOrders.length > 1 ? 's' : ''}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Rechercher par ID ou nom du client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as Order['status'] | 'all')}
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Tous les statuts</option>
                <option value="confirmed">À confirmer</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des commandes...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-gray-600">Aucune commande trouvée</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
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
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order) => {
                  const StatusIcon = getStatusIcon(order.status);
                  return (
                    <tr key={order._id} className="hover:bg-gray-50">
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
                        {order.totalAmount.toFixed(2)} €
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
                            onClick={() => updateOrderStatus(order._id, 'confirmed')}
                            className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                            disabled={isUpdating || order.status === 'confirmed'}
                          >
                            Confirmer
                          </button>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="text-gray-600 hover:text-gray-900 p-1"
                            title="Voir les détails"
                          >
                            <Eye size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal de détails de la commande */}
        {selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Détails de la commande #{selectedOrder._id.slice(-8).toUpperCase()}
                  </h2>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <XCircle size={24} />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Informations client */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Client</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Nom :</span> {selectedOrder.customerInfo.prenom} {selectedOrder.customerInfo.nom}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Téléphone :</span> {selectedOrder.customerInfo.telephone}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Adresse :</span> {selectedOrder.customerInfo.adresse}
                      </p>
                    </div>
                  </div>

                  {/* Articles */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Articles</h3>
                    <div className="space-y-4">
                      {selectedOrder.items.map((item, index) => (
                        <div key={index} className="flex items-center gap-4 bg-gray-50 rounded-lg p-4">
                          <div className="h-16 w-16 flex-shrink-0 relative">
                            <Image
                              src={item.image || item.imageUrl}
                              alt={item.title}
                              fill
                              className="h-full w-full object-cover rounded-md"
                              onError={(e) => {
                                // Fallback si l'image n'existe pas
                                (e.target as HTMLImageElement).src = '/api/placeholder/64/64';
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{item.title}</p>
                            <p className="text-sm text-gray-500">
                              Taille: {item.size || 'Non spécifiée'} | Image: {item.image ? '✓ Définie' : '✗ Non définie'}
                            </p>
                            <p className="text-sm text-gray-500">
                              {item.quantity} × {item.price.toFixed(2)} €
                            </p>
                          </div>
                          <div className="text-sm font-medium text-gray-900">
                            {(item.quantity * item.price).toFixed(2)} €
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Statut et dates */}
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">Statut actuel</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusText(selectedOrder.status)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">Date de commande</span>
                      <span className="text-sm text-gray-600">
                        {format(new Date(selectedOrder.createdAt), 'Pp', { locale: fr })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-900">Dernière mise à jour</span>
                      <span className="text-sm text-gray-600">
                        {format(new Date(selectedOrder.updatedAt), 'Pp', { locale: fr })}
                      </span>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-medium text-gray-900">Total</span>
                      <span className="text-lg font-bold text-gray-900">
                        {selectedOrder.totalAmount.toFixed(2)} €
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => {
                          updateOrderStatus(selectedOrder._id, 'confirmed');
                          setSelectedOrder({ ...selectedOrder, status: 'confirmed' });
                        }}
                        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                        disabled={isUpdating || selectedOrder.status === 'confirmed'}
                      >
                        Confirmer la commande
                      </button>
                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                      >
                        Fermer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
