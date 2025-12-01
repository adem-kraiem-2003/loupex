/**
 * Types pour la gestion des commandes admin
 */

export interface OrderItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  imageUrl: string;
  image?: string;
}

export interface CustomerInfo {
  nom: string;
  prenom: string;
  telephone: string;
  adresse: string;
}

export type OrderStatus = 'confirmed' | 'pending' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  _id: string;
  customerInfo: CustomerInfo;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export type StatusFilter = OrderStatus | 'all';

// Constantes de style pour les statuts
export const STATUS_CONFIG = {
  confirmed: {
    color: 'bg-green-100 text-green-800',
    text: 'Confirmé',
  },
  pending: {
    color: 'bg-yellow-100 text-yellow-800',
    text: 'En attente',
  },
  shipped: {
    color: 'bg-blue-100 text-blue-800',
    text: 'Expédié',
  },
  delivered: {
    color: 'bg-purple-100 text-purple-800',
    text: 'Livré',
  },
  cancelled: {
    color: 'bg-red-100 text-red-800',
    text: 'Annulé',
  },
} as const;
