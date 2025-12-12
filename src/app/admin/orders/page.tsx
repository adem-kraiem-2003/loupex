import clientPromise from '../../lib/mongodb';
import { OrdersClient } from './components';
import type { Order, CustomerInfo, OrderItem, OrderStatus } from './types';

// ✅ Force dynamic rendering - cette page fait des appels DB
export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * Récupère les commandes directement depuis MongoDB
 * Plus performant que les appels API en Server Component
 */
async function getOrders(): Promise<Order[]> {
  try {
    console.log('📋 [Admin Orders] Fetching orders from MongoDB...');
    const client = await clientPromise;
    const db = client.db("loupex");
    const orders = await db
      .collection("orders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    console.log(`📋 [Admin Orders] Found ${orders.length} orders`);

    // Mapper les documents MongoDB vers le type Order
    return orders.map(order => ({
      _id: order._id.toString(),
      customerInfo: {
        nom: order.customerInfo?.nom || '',
        prenom: order.customerInfo?.prenom || '',
        telephone: order.customerInfo?.telephone || '',
        adresse: order.customerInfo?.adresse || '',
      } as CustomerInfo,
      items: (order.items || []).map((item: Record<string, unknown>) => ({
        id: (item.id as string) || '',
        title: (item.title as string) || '',
        price: (item.price as number) || 0,
        quantity: (item.quantity as number) || 1,
        size: (item.size as string) || '',
        color: (item.color as string) || '',
        imageUrl: (item.imageUrl as string) || (item.image as string) || '',
        image: (item.image as string) || '',
      })) as OrderItem[],
      totalAmount: order.totalAmount || 0,
      status: (order.status || 'pending') as OrderStatus,
      createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString(),
      updatedAt: order.updatedAt ? new Date(order.updatedAt).toISOString() : new Date().toISOString(),
    })) as Order[];
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
}

/**
 * Page Admin des commandes - Server Component Optimisé
 * 
 * ✅ Accès direct à MongoDB (pas d'appel API)
 * ✅ Données chargées côté serveur
 * ✅ Client Component pour les interactions
 */
export default async function AdminOrders() {
  const orders = await getOrders();

  return <OrdersClient initialOrders={orders} />;
}
