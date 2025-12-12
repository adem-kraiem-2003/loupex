import { NextResponse } from 'next/server';
import clientPromise from "../../../lib/mongodb";
import { ObjectId } from 'mongodb';
import { logger } from "../../../lib/logger";
import { revalidatePath } from "next/cache";

// Mettre à jour le statut d'une commande
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const { status } = await request.json();

    if (!status) {
      return NextResponse.json(
        { error: 'Le statut est requis' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('loupex');

    const result = await db.collection('orders').updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: status,
          updatedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Commande non trouvée' },
        { status: 404 }
      );
    }

    // ✅ Invalider le cache de la page admin/orders
    revalidatePath('/admin/orders');

    return NextResponse.json({
      message: 'Statut de la commande mis à jour avec succès'
    });

  } catch (error) {
    logger.error('PUT /api/orders/[id] failed', error, '[Orders]');
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la commande' },
      { status: 500 }
    );
  }
}

// Supprimer une commande
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    const client = await clientPromise;
    const db = client.db('loupex');

    const result = await db.collection('orders').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Commande non trouvée' },
        { status: 404 }
      );
    }

    // ✅ Invalider le cache de la page admin/orders
    revalidatePath('/admin/orders');

    return NextResponse.json({
      message: 'Commande supprimée avec succès'
    });

  } catch (error) {
    logger.error('DELETE /api/orders/[id] failed', error, '[Orders]');
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la commande' },
      { status: 500 }
    );
  }
}