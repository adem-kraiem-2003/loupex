import { NextResponse } from 'next/server';
import clientPromise from "../../../lib/mongodb";
import { ObjectId } from "mongodb";
import { logger } from "../../../lib/logger";
import { revalidatePath } from "next/cache";

// ============================================================================
// ORDER BY ID - GET / PUT / DELETE
// ============================================================================

/**
 * GET - Récupérer une commande par ID
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de commande invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('loupex');

    const order = await db.collection('orders').findOne({
      _id: new ObjectId(id)
    });

    if (!order) {
      return NextResponse.json(
        { error: "Commande non trouvée" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: order
    });

  } catch (error) {
    logger.error('GET /api/orders-v2/[id] failed', error, '[Orders]');
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la commande" },
      { status: 500 }
    );
  }
}

/**
 * PUT - Mettre à jour le statut d'une commande
 * Gère la restauration du stock en cas d'annulation
 */
export async function PUT(request, { params }) {
  const client = await clientPromise;
  const session = client.startSession();

  try {
    const { id } = await params;
    const body = await request.json();

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de commande invalide" },
        { status: 400 }
      );
    }

    const db = client.db('loupex');

    const order = await db.collection('orders').findOne({
      _id: new ObjectId(id)
    });

    if (!order) {
      return NextResponse.json(
        { error: "Commande non trouvée" },
        { status: 404 }
      );
    }

    const newStatus = body.status;
    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    
    if (newStatus && !validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { error: "Statut invalide" },
        { status: 400 }
      );
    }

    // =========================================================================
    // Si annulation: Restaurer le stock dans une transaction
    // =========================================================================
    
    if (newStatus === 'cancelled' && order.status !== 'cancelled' && order.stockDecremented) {
      await session.withTransaction(async () => {
        // Restaurer le stock pour chaque article
        for (const item of order.items) {
          const productId = item.productId || item.id;
          
          if (!ObjectId.isValid(productId)) continue;

          const product = await db.collection('products').findOne(
            { _id: new ObjectId(productId) },
            { session }
          );

          if (!product) continue;

          const colorHex = item.colorHex || extractColorHex(item.color);

          if (product.stockVariants && product.stockVariants.length > 0 && colorHex && item.size) {
            // Restaurer stock par variante
            await db.collection('products').updateOne(
              { 
                _id: new ObjectId(productId),
                'stockVariants.colorHex': colorHex,
                'stockVariants.size': item.size
              },
              {
                $inc: { 
                  'stockVariants.$.stock': item.quantity,
                  quantity: item.quantity,
                  stock: item.quantity
                },
                $set: { updatedAt: new Date() }
              },
              { session }
            );
          } else {
            // Restaurer stock global
            await db.collection('products').updateOne(
              { _id: new ObjectId(productId) },
              {
                $inc: { 
                  quantity: item.quantity,
                  stock: item.quantity
                },
                $set: { updatedAt: new Date() }
              },
              { session }
            );
          }
        }

        // Mettre à jour la commande
        await db.collection('orders').updateOne(
          { _id: new ObjectId(id) },
          { 
            $set: { 
              status: 'cancelled',
              stockRestored: true,
              cancelledAt: new Date(),
              updatedAt: new Date()
            }
          },
          { session }
        );
      });

      await session.endSession();

      revalidatePath('/admin/orders');
      revalidatePath('/admin/products');

      return NextResponse.json({
        success: true,
        message: "Commande annulée et stock restauré"
      });
    }

    await session.endSession();

    // Mise à jour simple du statut
    const updateData = {
      ...(body.status && { status: body.status }),
      ...(body.notes && { notes: body.notes }),
      updatedAt: new Date()
    };

    await db.collection('orders').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    revalidatePath('/admin/orders');

    return NextResponse.json({
      success: true,
      message: "Commande mise à jour"
    });

  } catch (error) {
    await session.endSession();
    logger.error('PUT /api/orders-v2/[id] failed', error, '[Orders]');
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la commande" },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Supprimer une commande (admin uniquement)
 */
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de commande invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('loupex');

    const order = await db.collection('orders').findOne({
      _id: new ObjectId(id)
    });

    if (!order) {
      return NextResponse.json(
        { error: "Commande non trouvée" },
        { status: 404 }
      );
    }

    // Attention: Ne pas supprimer les commandes non annulées sans restaurer le stock
    if (order.stockDecremented && order.status !== 'cancelled' && !order.stockRestored) {
      return NextResponse.json({
        error: "Impossible de supprimer une commande active",
        details: "Annulez d'abord la commande pour restaurer le stock"
      }, { status: 400 });
    }

    await db.collection('orders').deleteOne({
      _id: new ObjectId(id)
    });

    revalidatePath('/admin/orders');

    return NextResponse.json({
      success: true,
      message: "Commande supprimée"
    });

  } catch (error) {
    logger.error('DELETE /api/orders-v2/[id] failed', error, '[Orders]');
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la commande" },
      { status: 500 }
    );
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function extractColorHex(colorString) {
  if (!colorString) return null;
  
  if (colorString.includes(':')) {
    return colorString.split(':')[1];
  }
  
  if (colorString.startsWith('#')) {
    return colorString;
  }
  
  return colorString;
}
