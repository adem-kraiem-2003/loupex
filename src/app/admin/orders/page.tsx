import { OrdersClient } from './components';

// Client-side rendering pour éviter les timeouts MongoDB
export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * Page Admin Commandes - Client Side Rendering
 * Utilise la route API existante :
 * - GET /api/orders-v2 pour récupérer les commandes
 */
export default function AdminOrdersPage() {
  return <OrdersClient initialOrders={[]} />;
}
