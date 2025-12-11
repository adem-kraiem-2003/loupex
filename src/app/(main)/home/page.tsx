// src/app/(main)/home/page.tsx
import clientPromise from "../../lib/mongodb";
import { ObjectId } from "mongodb";
import HomeClient from "./HomeClient";

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  createdAt?: string;
  images: { color: string; image: string }[];
  quantity?: number;
  colors?: string[];
}

/**
 * Récupère les produits directement depuis MongoDB
 */
async function getHomeData(): Promise<{
  nouveautes: Product[];
  promotions: Product[];
  vrVente: Product[];
}> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer tous les produits (limite 50)
    const productsRaw = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const products: Product[] = productsRaw.map(p => ({
      _id: p._id.toString(),
      name: p.name || '',
      price: p.price || 0,
      originalPrice: p.originalPrice,
      createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : undefined,
      images: p.images || [],
      quantity: p.quantity,
      colors: p.colors,
    }));

    // 2. Récupérer les IDs VRVente depuis settings
    const settings = await db
      .collection("settings")
      .findOne({ key: "vrVenteProducts" });

    let vrVenteProducts: Product[] = [];

    if (settings?.productIds && settings.productIds.length > 0) {
      const productIds = settings.productIds as string[];
      
      // Convertir en ObjectId
      const objectIds = productIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      // Récupérer les produits VRVente
      const vrVenteRaw = await db
        .collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintenir l'ordre de sélection
      vrVenteProducts = productIds
        .map((id: string) => {
          const found = vrVenteRaw.find(p => p._id.toString() === id);
          if (!found) return null;
          return {
            _id: found._id.toString(),
            name: found.name || '',
            price: found.price || 0,
            originalPrice: found.originalPrice,
            createdAt: found.createdAt ? new Date(found.createdAt).toISOString() : undefined,
            images: found.images || [],
            quantity: found.quantity,
            colors: found.colors,
          } as Product;
        })
        .filter(Boolean) as Product[];
    }

    // 3. Calculer nouveautés (10 derniers produits)
    const nouveautes = products.slice(0, 10);

    // 4. Calculer promotions (produits avec originalPrice > price)
    const promotions = products.filter(
      p => p.originalPrice && p.originalPrice > p.price
    );

    // 5. VRVente: si aucun configuré, fallback sur les 6 premiers
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : products.slice(0, 6);

    return { nouveautes, promotions, vrVente };
  } catch (error) {
    console.error("Error fetching home data:", error);
    return { nouveautes: [], promotions: [], vrVente: [] };
  }
}

/**
 * Page d'accueil - Server Component optimisé
 * Charge les données directement depuis MongoDB
 */
export default async function HomePage() {
  const { nouveautes, promotions, vrVente } = await getHomeData();

  return (
    <HomeClient
      nouveautes={nouveautes}
      promotions={promotions}
      vrVente={vrVente}
    />
  );
}