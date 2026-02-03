import clientPromise from "../mongodb";
import { ObjectId } from "mongodb";
import { logger } from "../logger";
import { Product, HomeData } from "../../types/home";

/**
 * Fetch home page data directly from MongoDB on the server.
 * This avoids internal API calls and client-side waterfalls.
 */
export async function getHomeData(): Promise<HomeData> {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Fetch VRVente settings and products
    const settings = await db
      .collection("settings")
      .findOne({ key: "vrVenteProducts" });

    let vrVenteProducts: Product[] = [];
    let vrVenteIds: string[] = [];

    if (settings && settings.productIds && settings.productIds.length > 0) {
      vrVenteIds = settings.productIds;
      const objectIds = vrVenteIds
        .filter((id: string) => ObjectId.isValid(id))
        .map((id: string) => new ObjectId(id));

      const products = await db
        .collection("products")
        .find({ _id: { $in: objectIds } })
        .toArray();

      // Maintain order
      vrVenteProducts = vrVenteIds
        .map((id: string) => products.find((p) => p._id.toString() === id))
        .filter((p): p is any => Boolean(p));
    }

    // 2. Fetch all products for Nouveautés and Promotions
    // Limit to 50 as in the original hook
    const allProducts = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // 3. Process Nouveautés (last 10)
    const nouveautes = allProducts.slice(0, 10);

    // 4. Process Promotions
    const promotions = allProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );

    // 5. Fallback for VRVente if none configured
    const vrVente = vrVenteProducts.length > 0 ? vrVenteProducts : allProducts.slice(0, 6);

    // Map _id to string for Client Components serialization
    const serialize = (products: any[]): Product[] =>
      products.map(p => ({
        ...p,
        _id: p._id.toString()
      })) as Product[];

    return {
      nouveautes: serialize(nouveautes),
      promotions: serialize(promotions),
      vrVente: serialize(vrVente),
    };
  } catch (error) {
    logger.error("Error in getHomeData server function", error);
    return {
      nouveautes: [],
      promotions: [],
      vrVente: [],
    };
  }
}
