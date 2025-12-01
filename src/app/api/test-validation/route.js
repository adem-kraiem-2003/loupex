/**
 * Exemple d'API refactorisée avec Zod validation
 * Démontre comment utiliser les schémas de validation
 */

import { logger } from '../../lib/logger';
import {
  errorResponse,
  createdResponse,
  forbiddenResponse,
} from '../../lib/api-validation';
import {
  ProductCreateSchema,
  validateData,
} from '../../lib/validations-zod';

// ============================================================================
// POST - Valider un produit (exemple avec Zod)
// ============================================================================
export async function POST(request) {
  try {
    // 1. Récupérer et parser le body
    let body;
    try {
      body = await request.json();
    } catch {
      return errorResponse('JSON invalide', 400);
    }

    // 2. Valider avec Zod
    const validation = validateData(ProductCreateSchema, body);
    if (!validation.valid) {
      return errorResponse(`Validation échouée: ${validation.error}`, 400);
    }

    const productData = validation.data;

    // 3. Vérifications supplémentaires (permissions, doublon, etc.)
    // À implémenter selon votre logique métier
    
    // 4. Sauvegarder en DB (exemple simplifié)
    // const result = await db.collection("products").insertOne(productData);

    return createdResponse(
      { id: 'new-product-id', ...productData },
      'Produit créé avec succès'
    );

  } catch (error) {
    logger.error('POST /api/test-validation failed', error, '[TestValidation]');
    return errorResponse('Erreur interne du serveur', 500);
  }
}

// ============================================================================
// PUT - Mettre à jour un produit  
// ============================================================================
export async function PUT(request) {
  try {
    const body = await request.json();

    // Valider avec partial schema (mise à jour)
    const { ProductUpdateSchema } = await import('../../lib/validations-zod');
    const validation = validateData(ProductUpdateSchema, body);
    
    if (!validation.valid) {
      return errorResponse(`Validation échouée: ${validation.error}`, 400);
    }

    return successResponse(
      validation.data,
      200,
      'Produit mis à jour avec succès'
    );

  } catch (error) {
    logger.error('PUT /api/test-validation failed', error, '[TestValidation]');
    return errorResponse('Erreur interne du serveur', 500);
  }
}

// ============================================================================
// DELETE - Supprimer un produit
// ============================================================================
export async function DELETE(request) {
  try {
    // Vérifier l'authentification (exemple)
    const token = request.headers.get('authorization');
    if (!token) {
      return forbiddenResponse('Authentification requise pour supprimer');
    }

    // À implémenter: suppression en DB
    // await db.collection("products").deleteOne({ _id: productId });

    return successResponse(
      { deletedId: 'product-id' },
      200,
      'Produit supprimé avec succès'
    );

  } catch (error) {
    logger.error('DELETE /api/test-validation failed', error, '[TestValidation]');
    return errorResponse('Erreur interne du serveur', 500);
  }
}

// ============================================================================
// GET - Récupérer avec validation des query params
// ============================================================================
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Valider les paramètres de pagination
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10')));

    // À implémenter: récupération en DB avec pagination
    // const items = await db.collection("products")
    //   .find({})
    //   .skip((page - 1) * limit)
    //   .limit(limit)
    //   .toArray();

    return successResponse({
      items: [],
      pagination: { page, limit },
    }, 200);

  } catch (error) {
    logger.error('GET /api/test-validation failed', error, '[TestValidation]');
    return errorResponse('Erreur interne du serveur', 500);
  }
}
