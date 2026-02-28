// src/app/(main)/home/page.tsx
import { getHomeDataServer } from "../../lib/server/getProducts";
import HomeClient from "./HomeClient";

/**
 * 🏠 Home Page - Server Component
 *
 * ✅ SSR + ISR: Fetch data on the server via direct MongoDB access
 * ✅ Eliminates client-side waterfalls and internal API overhead
 * ✅ Faster LCP (Largest Contentful Paint)
 */
export default async function HomePage() {
  // Fetch data directly from MongoDB on the server
  const initialData = await getHomeDataServer();

  return <HomeClient initialData={initialData} />;
}

// ISR: Revalidate every hour
export const revalidate = 3600;
