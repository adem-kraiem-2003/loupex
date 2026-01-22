import clientPromise from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { logger } from "../../../lib/logger";
import { revalidatePath } from "next/cache";

// ============================================================================
// HELPER
// ============================================================================

/**
 * Calcule le stock total depuis les variantes
 */
function calculateTotalStock(stockVariants) {
  if (!stockVariants || stockVariants.length === 0) {
    return 0;
  }
  return stockVariants.reduce((total, v) => total + (v.stock || 0), 0);
}

// GET - Récupérer un produit par ID
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // Validation de l'ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de produit invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    const product = await db.collection("products").findOne({
      _id: new ObjectId(id)
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produit non trouvé" },
        { status: 404 }
      );
    }

    // ✅ CACHE HEADERS - Product par ID cached pour 2 minutes (changements modérés)
    const headers = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=120, s-maxage=300, stale-while-revalidate=3600"
    });

    return NextResponse.json({
      success: true,
      data: product
    }, { headers });

  } catch (error) {
    logger.error('GET /api/products/[id] failed', error, '[Products]');
    return NextResponse.json(
      { error: "Erreur lors de la récupération du produit" },
      { status: 500 }
    );
  }
}

// PUT - Modifier un produit
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Validation de l'ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de produit invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Vérifier que le produit existe
    const existingProduct = await db.collection("products").findOne({
      _id: new ObjectId(id)
    });

    if (!existingProduct) {
      return NextResponse.json(
        { error: "Produit non trouvé" },
        { status: 404 }
      );
    }

    // Préparer les données de mise à jour
    const updateData = { ...body };
    delete updateData._id; // Supprimer l'ID s'il est présent
    updateData.updatedAt = new Date();

    // Validation des prix si modifiés
    if (updateData.price !== undefined && updateData.price <= 0) {
      return NextResponse.json(
        { error: "Le prix doit être supérieur à 0" },
        { status: 400 }
      );
    }

    // Recalculer le prix final si discount est modifié
    if (updateData.discount !== undefined || updateData.price !== undefined) {
      const currentPrice = updateData.price || existingProduct.price;
      const currentDiscount = updateData.discount !== undefined ? updateData.discount : existingProduct.discount;
      updateData.price = currentDiscount > 0 ? currentPrice * (1 - currentDiscount / 100) : currentPrice;
    }

    // ✅ LOGIQUE DE STOCK CORRIGÉE:
    // - Si stockVariants a des éléments → calculer depuis les variantes
    // - Sinon → utiliser quantity/stock envoyé ou existant
    const hasStockVariants = Array.isArray(updateData.stockVariants) && updateData.stockVariants.length > 0;
    
    if (hasStockVariants) {
      // Calculer depuis les variantes
      const totalStock = calculateTotalStock(updateData.stockVariants);
      updateData.stock = totalStock;
      updateData.quantity = totalStock;
      console.log(`📦 [API PUT] Stock calculé depuis ${updateData.stockVariants.length} variantes: ${totalStock}`);
    } else if (updateData.quantity !== undefined || updateData.stock !== undefined) {
      // Utiliser la quantité manuelle envoyée
      const qty = parseInt(updateData.quantity ?? updateData.stock) || 0;
      updateData.stock = qty;
      updateData.quantity = qty;
      console.log(`📦 [API PUT] Stock manuel: ${qty}`);
    }
    // Sinon: ne pas toucher au stock existant
    
    // ✅ inStock doit toujours être explicitement défini par le client
    // Ne jamais calculer automatiquement côté serveur

    const result = await db.collection("products").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Produit non trouvé" },
        { status: 404 }
      );
    }

    // ✅ Invalider le cache des pages produits en production
    revalidatePath('/admin/products');
    revalidatePath('/collection');
    revalidatePath('/Vetements');
    revalidatePath('/Chaussures');
    revalidatePath(`/product/${id}`);

    return NextResponse.json({
      success: true,
      message: "Produit mis à jour avec succès",
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    logger.error('PUT /api/products/[id] failed', error, '[Products]');
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du produit" },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer un produit
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    // Validation de l'ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de produit invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    const result = await db.collection("products").deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Produit non trouvé" },
        { status: 404 }
      );
    }

    // ✅ Invalider le cache des pages produits en production
    revalidatePath('/admin/products');
    revalidatePath('/collection');
    revalidatePath('/Vetements');
    revalidatePath('/Chaussures');
    revalidatePath('/', 'layout');

    return NextResponse.json({
      success: true,
      message: "Produit supprimé avec succès"
    });

  } catch (error) {
    logger.error('DELETE /api/products/[id] failed', error, '[Products]');
    return NextResponse.json(
      { error: "Erreur lors de la suppression du produit" },
      { status: 500 }
    );
  }
}
