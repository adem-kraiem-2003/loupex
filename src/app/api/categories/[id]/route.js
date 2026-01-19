import clientPromise from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { logger } from "../../../lib/logger";
import {
  validateSecurityMiddleware,
  getClientIP,
  logSecurityEvent,
} from "../../../lib/security-middleware";
import { 
  CategoryCreateSchema, 
  validateData 
} from "../../../lib/validations-zod";
import { 
  errorResponse, 
  successResponse 
} from "../../../lib/api-validation";

// PUT - Modifier une catégorie
export async function PUT(
  request,
  { params }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const ip = getClientIP(request);

    // Validation sécurité
    const securityCheck = await validateSecurityMiddleware(request, {
      checkXSS: true,
      checkCSRF: true,
      checkRateLimit: true,
      rateLimit: 'api',
      logAttempts: true,
    });

    if (!securityCheck.valid) {
      return errorResponse(
        securityCheck.error,
        securityCheck.statusCode || 400,
        securityCheck.details
      );
    }

    // Validation Zod
    const validation = validateData(CategoryCreateSchema, body);
    if (!validation.valid) {
      logSecurityEvent({
        type: 'invalid_data',
        ip,
        endpoint: `/api/categories/${id}`,
        method: 'PUT',
        severity: 'warning',
        details: { error: validation.error.message },
      });
      return errorResponse(
        validation.error,
        400,
        validation.error.issues || validation.error.message
      );
    }

    const validatedData = validation.data;
    const client = await clientPromise;
    const db = client.db("loupex");

    // Vérifier que la catégorie existe
    const category = await db.collection("categories").findOne({
      _id: new ObjectId(id)
    });

    if (!category) {
      return errorResponse('Non trouvé', 404, 'Catégorie introuvable');
    }

    // Vérifier l'unicité du slug (si modifié)
    if (validatedData.slug !== category.slug) {
      const existingSlug = await db.collection("categories").findOne({
        slug: validatedData.slug,
        _id: { $ne: new ObjectId(id) }
      });

      if (existingSlug) {
        return errorResponse('Conflit', 409, 'Un slug avec ce nom existe déjà');
      }
    }

    // Mettre à jour
    const updateData = {
      name: validatedData.name,
      slug: validatedData.slug,
      description: validatedData.description || "",
      image: validatedData.image || "",
      featured: Boolean(validatedData.featured),
      order: validatedData.order || 0,
      isActive: Boolean(validatedData.isActive ?? true),
      updatedAt: new Date(),
    };

    // Gérer les changements de catégorie parent
    if (validatedData.parentCategory && validatedData.parentCategory !== category.parentCategory) {
      // Supprimer de l'ancien parent
      if (category.parentCategory) {
        await db.collection("categories").updateOne(
          { name: category.parentCategory },
          { $pull: { subcategories: category.name } }
        );
      }

      // Ajouter au nouveau parent
      await db.collection("categories").updateOne(
        { name: validatedData.parentCategory },
        { $addToSet: { subcategories: validatedData.name } }
      );

      updateData.parentCategory = validatedData.parentCategory;
    } else if (!validatedData.parentCategory && category.parentCategory) {
      // Supprimer du parent si on change en catégorie principale
      await db.collection("categories").updateOne(
        { name: category.parentCategory },
        { $pull: { subcategories: category.name } }
      );

      updateData.parentCategory = null;
    }

    // Si le nom a changé, mettre à jour les références
    if (validatedData.name !== category.name) {
      // Mettre à jour les produits
      await db.collection("products").updateMany(
        { category: category.name },
        { $set: { category: validatedData.name } }
      );

      // Mettre à jour les références dans les catégories parent
      if (category.parentCategory) {
        await db.collection("categories").updateOne(
          { name: category.parentCategory },
          {
            $pull: { subcategories: category.name },
            $push: { subcategories: validatedData.name }
          }
        );
      }
    }

    await db.collection("categories").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    logSecurityEvent({
      type: 'category_updated',
      ip,
      endpoint: `/api/categories/${id}`,
      method: 'PUT',
      severity: 'info',
      details: { categoryName: validatedData.name },
    });

    return successResponse({
      _id: id,
      ...updateData,
      subcategories: category.subcategories,
      productCount: category.productCount,
    }, "Catégorie mise à jour avec succès");

  } catch (error) {
    logger.error(`PUT /api/categories/[id] failed`, error, '[Categories]');
    return errorResponse(
      'Erreur serveur',
      500,
      error.message || 'Erreur lors de la mise à jour'
    );
  }
}

// DELETE - Supprimer une catégorie
export async function DELETE(
  request,
  { params }
) {
  try {
    const { id } = params;
    const ip = getClientIP(request);

    // Validation sécurité
    const securityCheck = await validateSecurityMiddleware(request, {
      checkXSS: true,
      checkCSRF: true,
      checkRateLimit: true,
      rateLimit: 'api',
      logAttempts: true,
    });

    if (!securityCheck.valid) {
      return errorResponse(
        securityCheck.error,
        securityCheck.statusCode || 400,
        securityCheck.details
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Vérifier que la catégorie existe
    const category = await db.collection("categories").findOne({
      _id: new ObjectId(id)
    });

    if (!category) {
      return errorResponse('Non trouvé', 404, 'Catégorie introuvable');
    }

    // Vérifier qu'il n'y a pas de sous-catégories ou de produits
    const hasSubcategories = category.subcategories?.length > 0;
    const hasProducts = await db.collection("products").countDocuments({
      category: category.name
    });

    if (hasSubcategories || hasProducts > 0) {
      return errorResponse(
        'Conflit',
        409,
        `Impossible de supprimer: ${hasSubcategories ? 'contient des sous-catégories' : 'contient des produits'}`
      );
    }

    // Supprimer de la catégorie parent si applicable
    if (category.parentCategory) {
      await db.collection("categories").updateOne(
        { name: category.parentCategory },
        { $pull: { subcategories: category.name } }
      );
    }

    // Supprimer la catégorie
    await db.collection("categories").deleteOne({
      _id: new ObjectId(id)
    });

    logSecurityEvent({
      type: 'category_deleted',
      ip,
      endpoint: `/api/categories/${id}`,
      method: 'DELETE',
      severity: 'warning',
      details: { categoryName: category.name },
    });

    return successResponse(
      null,
      "Catégorie supprimée avec succès"
    );

  } catch (error) {
    logger.error(`DELETE /api/categories/[id] failed`, error, '[Categories]');
    return errorResponse(
      'Erreur serveur',
      500,
      error.message || 'Erreur lors de la suppression'
    );
  }
}
