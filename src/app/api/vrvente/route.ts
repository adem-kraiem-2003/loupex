import { NextRequest, NextResponse } from "next/server";
import clientPromise from "../../lib/mongodb";
import { ObjectId } from "mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "../../lib/auth";
import { logger } from "../../lib/logger";
import { revalidatePath } from "next/cache";

// Collection settings pour stocker la config VRVente
const SETTINGS_COLLECTION = "settings";
const VRVENTE_KEY = "vrVenteProducts";
const MAX_PRODUCTS = 8;

/**
 * GET /api/vrvente
 * Récupère les produits sélectionnés pour la section VRVente
 * Accessible à tous (pas d'auth requise)
 */
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");

    // 1. Récupérer les IDs des produits VRVente depuis settings
    const settings = await db
      .collection(SETTINGS_COLLECTION)
      .findOne({ key: VRVENTE_KEY });

    if (!settings || !settings.productIds || settings.productIds.length === 0) {
      // Aucune sélection, retourner tableau vide
      return NextResponse.json({
        success: true,
        data: [],
        message: "Aucun produit VRVente configuré",
      });
    }

    // 2. Convertir les IDs en ObjectId
    const objectIds = settings.productIds
      .filter((id: string) => ObjectId.isValid(id))
      .map((id: string) => new ObjectId(id));

    // 3. Récupérer les produits complets
    const products = await db
      .collection("products")
      .find({ _id: { $in: objectIds } })
      .toArray();

    // 4. Maintenir l'ordre de sélection original
    const orderedProducts = settings.productIds
      .map((id: string) => products.find((p) => p._id.toString() === id))
      .filter(Boolean);

    logger.info(`[VRVente] GET - ${orderedProducts.length} produits récupérés`);

    // ✅ CACHE HEADERS - VRVente GET cached pour 5 minutes (sélection admin peu fréquente)
    const headers = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300, s-maxage=600, stale-while-revalidate=3600"
    });

    return NextResponse.json({
      success: true,
      data: orderedProducts,
      count: orderedProducts.length,
    }, { headers });
  } catch (error) {
    logger.error("[VRVente] GET Error", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la récupération des produits VRVente" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/vrvente
 * Met à jour la sélection des produits VRVente
 * Réservé aux SUPER_ADMIN uniquement
 */
export async function PUT(request: NextRequest) {
  try {
    // 1. Vérifier l'authentification et le rôle
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Non authentifié" },
        { status: 401 }
      );
    }

    const userRole = (session.user as { role?: string }).role;
    if (userRole !== "SUPER_ADMIN") {
      logger.warn(`[VRVente] Accès refusé - Rôle: ${userRole}`);
      return NextResponse.json(
        { success: false, error: "Accès réservé aux super administrateurs" },
        { status: 403 }
      );
    }

    // 2. Valider les données
    const body = await request.json();
    const { productIds } = body;

    if (!Array.isArray(productIds)) {
      return NextResponse.json(
        { success: false, error: "productIds doit être un tableau" },
        { status: 400 }
      );
    }

    if (productIds.length > MAX_PRODUCTS) {
      return NextResponse.json(
        { success: false, error: `Maximum ${MAX_PRODUCTS} produits autorisés` },
        { status: 400 }
      );
    }

    // 3. Valider que tous les IDs sont des ObjectIds valides
    const invalidIds = productIds.filter((id) => !ObjectId.isValid(id));
    if (invalidIds.length > 0) {
      return NextResponse.json(
        { success: false, error: `IDs invalides: ${invalidIds.join(", ")}` },
        { status: 400 }
      );
    }

    // 4. Vérifier que les produits existent
    const client = await clientPromise;
    const db = client.db("loupex");

    const existingProducts = await db
      .collection("products")
      .find({ _id: { $in: productIds.map((id: string) => new ObjectId(id)) } })
      .toArray();

    if (existingProducts.length !== productIds.length) {
      const existingIds = existingProducts.map((p) => p._id.toString());
      const missingIds = productIds.filter((id: string) => !existingIds.includes(id));
      return NextResponse.json(
        { success: false, error: `Produits non trouvés: ${missingIds.join(", ")}` },
        { status: 404 }
      );
    }

    // 5. Mettre à jour la sélection (upsert)
    await db.collection(SETTINGS_COLLECTION).updateOne(
      { key: VRVENTE_KEY },
      {
        $set: {
          productIds,
          updatedAt: new Date(),
          updatedBy: session.user.email,
        },
        $setOnInsert: {
          key: VRVENTE_KEY,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    logger.info(
      `[VRVente] PUT - ${productIds.length} produits sélectionnés par ${session.user.email}`
    );

    // ✅ Invalider le cache de la page d'accueil pour afficher les nouveaux produits VRVente
    revalidatePath('/');
    revalidatePath('/home');

    return NextResponse.json({
      success: true,
      message: `${productIds.length} produits VRVente mis à jour`,
      data: { productIds },
    });
  } catch (error) {
    logger.error("[VRVente] PUT Error", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la mise à jour" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/vrvente
 * Supprime toute la sélection VRVente
 * Réservé aux SUPER_ADMIN uniquement
 */
export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Non authentifié" },
        { status: 401 }
      );
    }

    const userRole = (session.user as { role?: string }).role;
    if (userRole !== "SUPER_ADMIN") {
      return NextResponse.json(
        { success: false, error: "Accès réservé aux super administrateurs" },
        { status: 403 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    await db.collection(SETTINGS_COLLECTION).deleteOne({ key: VRVENTE_KEY });

    logger.info(`[VRVente] DELETE - Sélection supprimée par ${session.user.email}`);

    // ✅ Invalider le cache de la page d'accueil
    revalidatePath('/');
    revalidatePath('/home');

    return NextResponse.json({
      success: true,
      message: "Sélection VRVente supprimée",
    });
  } catch (error) {
    logger.error("[VRVente] DELETE Error", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de la suppression" },
      { status: 500 }
    );
  }
}
