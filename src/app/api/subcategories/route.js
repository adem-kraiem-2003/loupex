import clientPromise from "../../lib/mongodb";
import { NextResponse } from "next/server";
import {
  validateSecurityMiddleware,
  getClientIP,
  logSecurityEvent,
} from "../../lib/security-middleware.js";

// GET - Récupérer toutes les sous-catégories de toutes les catégories
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const parentCategory = searchParams.get('parent');

    // 🛡️ VALIDATION SÉCURITÉ (rate limit seulement)
    const ip = getClientIP(request);
    const securityCheck = await validateSecurityMiddleware(request, {
      checkXSS: false, // GET params ne contiennent que des filtres simples
      checkCSRF: false,
      checkRateLimit: true,
      rateLimit: 'api',
      logAttempts: false,
    });

    if (!securityCheck.valid) {
      return NextResponse.json(
        { error: securityCheck.error },
        { status: securityCheck.statusCode || 429 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");
    
    let filter = { isActive: true };
    
    // Si on demande les sous-catégories d'une catégorie spécifique
    if (parentCategory) {
      filter.name = parentCategory;
    }

    const categories = await db.collection("categories")
      .find(filter)
      .sort({ order: 1, name: 1 })
      .toArray();

    // Créer une liste plate de toutes les sous-catégories avec leurs infos parentes
    const subcategories = [];
    
    categories.forEach(category => {
      if (category.subcategories && category.subcategories.length > 0) {
        category.subcategories.forEach(subcat => {
          subcategories.push({
            _id: `${category._id}-${subcat}`,
            name: subcat,
            parentName: category.name,
            parentId: category._id,
            slug: subcat.toLowerCase().replace(/\s+/g, '-'),
            description: `${subcat} - sous-catégorie de ${category.name}`,
            featured: category.featured,
            order: category.order
          });
        });
      }
    });

    // Calculer le nombre de produits pour chaque sous-catégorie
    for (let subcat of subcategories) {
      const productCount = await db.collection("products").countDocuments({
        category: subcat.name
      });
      subcat.productCount = productCount;
    }

    return NextResponse.json({
      success: true,
      data: subcategories,
      message: `${subcategories.length} sous-catégorie(s) trouvée(s)`
    });

  } catch (error) {
    console.error("Erreur GET /api/subcategories:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des sous-catégories" },
      { status: 500 }
    );
  }
}
