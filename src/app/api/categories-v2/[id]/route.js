import clientPromise from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { logger } from "../../../lib/logger";
import { revalidatePath } from "next/cache";

// ============================================================================
// CATÉGORIE PAR ID - GET / PUT / DELETE
// ============================================================================

/**
 * GET - Récupérer une catégorie par ID avec ses enfants
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de catégorie invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    const category = await db.collection("categories").findOne({
      _id: new ObjectId(id)
    });

    if (!category) {
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Récupérer les enfants
    const children = await db.collection("categories")
      .find({ parentId: id })
      .sort({ order: 1, name: 1 })
      .toArray();

    // Récupérer le parent si existe
    let parent = null;
    if (category.parentId && ObjectId.isValid(category.parentId)) {
      parent = await db.collection("categories").findOne({
        _id: new ObjectId(category.parentId)
      });
    }

    // Compter les produits
    const productCount = await db.collection("products").countDocuments({
      $or: [
        { categoryId: id },
        { category: category.name }
      ]
    });

    return NextResponse.json({
      success: true,
      data: {
        ...category,
        _id: category._id.toString(),
        productCount,
        children: children.map(c => ({
          ...c,
          _id: c._id.toString()
        })),
        parent: parent ? {
          _id: parent._id.toString(),
          name: parent.name,
          slug: parent.slug
        } : null
      }
    });

  } catch (error) {
    logger.error('GET /api/categories-v2/[id] failed', error, '[Categories]');
    return NextResponse.json(
      { error: "Erreur lors de la récupération de la catégorie" },
      { status: 500 }
    );
  }
}

/**
 * PUT - Modifier une catégorie
 */
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de catégorie invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Vérifier que la catégorie existe
    const existing = await db.collection("categories").findOne({
      _id: new ObjectId(id)
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Valider le slug si modifié
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await db.collection("categories").findOne({
        slug: body.slug,
        _id: { $ne: new ObjectId(id) }
      });

      if (slugExists) {
        return NextResponse.json(
          { error: "Ce slug est déjà utilisé" },
          { status: 409 }
        );
      }
    }

    // Valider le parentId si modifié
    let parentId = existing.parentId;
    if (body.parentId !== undefined) {
      if (body.parentId === null || body.parentId === 'null' || body.parentId === '') {
        parentId = null;
      } else if (ObjectId.isValid(body.parentId)) {
        // Empêcher une catégorie d'être son propre parent
        if (body.parentId === id) {
          return NextResponse.json(
            { error: "Une catégorie ne peut pas être son propre parent" },
            { status: 400 }
          );
        }

        // Empêcher les cycles (un enfant ne peut pas devenir parent de son parent)
        const isChild = await isDescendant(db, body.parentId, id);
        if (isChild) {
          return NextResponse.json(
            { error: "Cette modification créerait une boucle dans la hiérarchie" },
            { status: 400 }
          );
        }

        const parent = await db.collection("categories").findOne({
          _id: new ObjectId(body.parentId)
        });

        if (!parent) {
          return NextResponse.json(
            { error: "Catégorie parente introuvable" },
            { status: 404 }
          );
        }

        parentId = body.parentId;
      }
    }

    const updateData = {
      ...(body.name && { name: body.name.trim() }),
      ...(body.slug && { slug: body.slug }),
      ...(body.description !== undefined && { description: body.description?.trim() || "" }),
      ...(body.image !== undefined && { image: body.image || "" }),
      parentId,
      ...(body.order !== undefined && { order: body.order }),
      ...(body.featured !== undefined && { featured: Boolean(body.featured) }),
      ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      updatedAt: new Date()
    };

    await db.collection("categories").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    // Invalider le cache
    revalidatePath('/admin/categories');
    revalidatePath('/');
    revalidatePath(`/collection`);

    return NextResponse.json({
      success: true,
      message: "Catégorie mise à jour avec succès"
    });

  } catch (error) {
    logger.error('PUT /api/categories-v2/[id] failed', error, '[Categories]');
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour de la catégorie" },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Supprimer une catégorie
 */
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const cascade = searchParams.get('cascade') === 'true';

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID de catégorie invalide" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    const category = await db.collection("categories").findOne({
      _id: new ObjectId(id)
    });

    if (!category) {
      return NextResponse.json(
        { error: "Catégorie non trouvée" },
        { status: 404 }
      );
    }

    // Vérifier si des enfants existent
    const children = await db.collection("categories")
      .find({ parentId: id })
      .toArray();

    if (children.length > 0 && !cascade) {
      return NextResponse.json({
        error: "Cette catégorie a des sous-catégories",
        details: "Utilisez ?cascade=true pour supprimer également les sous-catégories, ou déplacez-les d'abord"
      }, { status: 400 });
    }

    // Vérifier si des produits existent
    const productCount = await db.collection("products").countDocuments({
      $or: [
        { categoryId: id },
        { category: category.name }
      ]
    });

    if (productCount > 0) {
      return NextResponse.json({
        error: `${productCount} produit(s) utilisent cette catégorie`,
        details: "Déplacez ou supprimez les produits avant de supprimer la catégorie"
      }, { status: 400 });
    }

    // Suppression en cascade si demandé
    if (cascade && children.length > 0) {
      // Récursif : supprimer tous les descendants
      await deleteDescendants(db, id);
    }

    // Supprimer la catégorie
    await db.collection("categories").deleteOne({
      _id: new ObjectId(id)
    });

    // Invalider le cache
    revalidatePath('/admin/categories');
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: "Catégorie supprimée avec succès",
      deletedChildren: cascade ? children.length : 0
    });

  } catch (error) {
    logger.error('DELETE /api/categories-v2/[id] failed', error, '[Categories]');
    return NextResponse.json(
      { error: "Erreur lors de la suppression de la catégorie" },
      { status: 500 }
    );
  }
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Vérifie si targetId est un descendant de ancestorId
 */
async function isDescendant(db, targetId, ancestorId) {
  const target = await db.collection("categories").findOne({
    _id: new ObjectId(targetId)
  });

  if (!target) return false;
  if (!target.parentId) return false;
  if (target.parentId === ancestorId) return true;

  return isDescendant(db, target.parentId, ancestorId);
}

/**
 * Supprime tous les descendants d'une catégorie
 */
async function deleteDescendants(db, parentId) {
  const children = await db.collection("categories")
    .find({ parentId })
    .toArray();

  for (const child of children) {
    await deleteDescendants(db, child._id.toString());
    await db.collection("categories").deleteOne({
      _id: child._id
    });
  }
}
