import clientPromise from "../../lib/mongodb";
import { NextResponse } from "next/server";
import { logger } from "../../lib/logger";
import {
  validateSecurityMiddleware,
  getClientIP,
  logSecurityEvent,
} from "../../lib/security-middleware";
import { 
  CategoryCreateSchema, 
  validateData 
} from "../../lib/validations-zod";
import { 
  errorResponse, 
  createdResponse 
} from "../../lib/api-validation";

// Schéma de catégorie
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const categoryExample = {
  name: "",
  slug: "",
  description: "",
  image: "",
  parentCategory: null,
  subcategories: [],
  productCount: 0,
  featured: false,
  order: 0,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// GET - Récupérer toutes les catégories
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured');
    const parentOnly = searchParams.get('parentOnly');

    const client = await clientPromise;
    const db = client.db("loupex");
    
    // Construction du filtre
    let filter = { isActive: true };
    
    if (featured === 'true') {
      filter.featured = true;
    }
    
    if (parentOnly === 'true') {
      filter.parentCategory = null;
    }

    const categories = await db.collection("categories")
      .find(filter)
      .sort({ order: 1, name: 1 })
      .toArray();

    // Calculer le nombre de produits pour chaque catégorie
    for (let category of categories) {
      const productCount = await db.collection("products").countDocuments({
        category: category.name
      });
      category.productCount = productCount;
    }

    // ✅ CACHE HEADERS - Categories GET cached pour 24h
    const headers = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=86400, s-maxage=172800, stale-while-revalidate=604800"
    });

    return NextResponse.json({
      success: true,
      data: categories
    }, { headers });

  } catch (error) {
    logger.error('GET /api/categories failed', error, '[Categories]');
    return NextResponse.json(
      { error: "Erreur lors de la récupération des catégories" },
      { status: 500 }
    );
  }
}

// POST - Ajouter une nouvelle catégorie (avec validation Zod + sécurité)
export async function POST(request) {
  try {
    const body = await request.json();
    const ip = getClientIP(request);

    // 🛡️ VALIDATION SÉCURITÉ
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

    // 🔐 Validation Zod - Valide la structure ET les types
    const validation = validateData(CategoryCreateSchema, body);
    if (!validation.valid) {
      logSecurityEvent({
        type: 'invalid_data',
        ip,
        endpoint: '/api/categories',
        method: 'POST',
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

    // Génération automatique du slug si non fourni
    const generatedSlug = validatedData.slug || validatedData.name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();

    // Vérification de l'unicité du slug
    const existingCategory = await db.collection("categories").findOne({ 
      slug: generatedSlug 
    });
    
    if (existingCategory) {
      return errorResponse(
        'Conflit',
        409,
        'Une catégorie avec ce slug existe déjà'
      );
    }

    const newCategory = {
      name: validatedData.name,
      slug: generatedSlug,
      description: validatedData.description || "",
      image: validatedData.image || "",
      parentCategory: validatedData.parentCategory || null,
      subcategories: [],
      productCount: 0,
      featured: Boolean(validatedData.featured),
      order: validatedData.order || 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("categories").insertOne(newCategory);

    // Si c'est une sous-catégorie, mettre à jour la catégorie parent
    if (validatedData.parentCategory) {
      await db.collection("categories").updateOne(
        { name: validatedData.parentCategory },
        { 
          $addToSet: { subcategories: validatedData.name },
          $set: { updatedAt: new Date() }
        }
      );
    }

    // 📋 Log succès
    logSecurityEvent({
      type: 'category_created',
      ip,
      endpoint: '/api/categories',
      method: 'POST',
      severity: 'info',
      details: { categoryName: validatedData.name, slug: generatedSlug },
    });

    return createdResponse(
      {
        insertedId: result.insertedId,
        slug: generatedSlug,
        ...newCategory
      },
      "Catégorie ajoutée avec succès"
    );

  } catch (error) {
    logger.error('POST /api/categories failed', error, '[Categories]');
    return errorResponse(
      'Erreur serveur',
      500,
      error.message || "Erreur lors de l'ajout de la catégorie"
    );
  }
}
