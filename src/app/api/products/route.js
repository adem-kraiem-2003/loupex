import clientPromise from "../../lib/mongodb";
import { NextResponse } from "next/server";
import { logger } from "../../lib/logger";
import { 
  ProductCreateSchema, 
  validateData 
} from "../../lib/validations-zod";
import { 
  errorResponse, 
  createdResponse 
} from "../../lib/api-validation";
import { revalidatePath } from "next/cache";

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Calcule le stock total depuis les variantes
 * @param {Array} stockVariants - Tableau des variantes de stock
 * @param {number} fallbackStock - Stock par défaut si pas de variantes
 * @returns {number} Stock total
 */
function calculateTotalStock(stockVariants, fallbackStock = 0) {
  if (!stockVariants || stockVariants.length === 0) {
    return fallbackStock;
  }
  return stockVariants.reduce((total, v) => total + (v.stock || 0), 0);
}

// Décode tous les formats d'encodage pour détecter les payloads cachés
function decodeAllEncodings(str) {
  if (!str) return str;
  
  let decoded = str;
  let previousDecoded = '';
  let iterations = 0;
  const maxIterations = 10;
  
  // Boucler jusqu'à stabilisation (payload multi-encodé)
  while (decoded !== previousDecoded && iterations < maxIterations) {
    previousDecoded = decoded;
    iterations++;
    
    // Décoder les entités HTML numériques décimales &#60; &#x3C;
    decoded = decoded.replace(/&#(\d+);/g, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 10));
      } catch {
        return _;
      }
    });
    
    // Décoder les entés HTML numériques hexadécimales &#x3C;
    decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les entités HTML nommées
    const htmlEntities = {
      '&lt;': '<',
      '&gt;': '>',
      '&amp;': '&',
      '&quot;': '"',
      '&apos;': "'",
      '&#039;': "'",
      '&nbsp;': ' ',
      '&equals;': '=',
      '&colon;': ':',
      '&slash;': '/',
    };
    
    for (const [entity, char] of Object.entries(htmlEntities)) {
      decoded = decoded.replace(new RegExp(entity, 'g'), char);
    }
    
    // Décoder les échappements hexadécimaux JavaScript \xHH
    decoded = decoded.replace(/\\x([0-9a-fA-F]{2})/gi, (_, hex) => {
      try {
        return String.fromCharCode(parseInt(hex, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les échappements Unicode \uHHHH
    decoded = decoded.replace(/\\u([0-9a-fA-F]{4})/gi, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les échappements octaux \OOO
    decoded = decoded.replace(/\\([0-7]{1,3})/g, (_, octal) => {
      try {
        return String.fromCharCode(parseInt(octal, 8));
      } catch {
        return _;
      }
    });
  }
  
  return decoded;
}

// Schéma de produit
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const productExample = {
  name: "",
  description: "",
  price: 0,
  originalPrice: 0,
  category: "",
  subcategory: "",
  brand: "",
  size: [],
  color: [],
  images: [],
  stock: 0,
  sku: "",
  featured: false,
  discount: 0,
  tags: [],
  rating: 0,
  reviewsCount: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
};

// GET - Récupérer tous les produits ou avec filtres
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 12;
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const minPrice = parseFloat(searchParams.get('minPrice')) || 0;
    const maxPrice = parseFloat(searchParams.get('maxPrice')) || Infinity;

    console.log('🛒 [API Products GET] Request received');
    console.log('🛒 [API Products GET] MONGODB_URI:', process.env.MONGODB_URI?.slice(0, 30) + '...');

    const client = await clientPromise;
    const db = client.db("loupex");
    
    console.log('🛒 [API Products GET] Connected to MongoDB');
    
    // Construction du filtre
    let filter = {
      price: { $gte: minPrice, $lte: maxPrice }
    };
    
    if (category) {
      filter.category = category;
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Calcul de la pagination
    const skip = (page - 1) * limit;
    
    // Tri
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Exécution des requêtes
    const [products, totalCount] = await Promise.all([
      db.collection("products")
        .find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .toArray(),
      db.collection("products").countDocuments(filter)
    ]);

    console.log('🛒 [API Products GET] Products found:', products.length, 'Total:', totalCount);

    const totalPages = Math.ceil(totalCount / limit);

    // ✅ CACHE HEADERS - Products GET cached pour 1 heure + 2 heures CDN
    const headers = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400"
    });

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }, { headers });

  } catch (error) {
    logger.error('GET /api/products failed', error, '[Products]');
    return NextResponse.json(
      { error: "Erreur lors de la récupération des produits" },
      { status: 500 }
    );
  }
}

// POST - Ajouter un nouveau produit avec validation Zod + XSS
export async function POST(request) {
  try {
    const body = await request.json();

    // 🔐 Validation Zod - Valide la structure ET les types
    const validation = validateData(ProductCreateSchema, body);
    if (!validation.valid) {
      return errorResponse(
        validation.error,
        400,
        validation.error.issues || validation.error.message
      );
    }

    const validatedData = validation.data;

    // ⚠️ IMPORTANT: Décoder APRÈS validation Zod pour attraper les encodages cachés
    const decodedName = decodeAllEncodings(validatedData.name);
    const decodedDescription = decodeAllEncodings(validatedData.description || '');

    // Vérifier les caractères suspects dans le nom (DANS LA VERSION DÉCODÉE)
    if (/<script|javascript:|on\w+=/i.test(decodedName)) {
      return errorResponse(
        'Validation XSS échouée',
        400,
        'Le nom contient du contenu suspect'
      );
    }

    // Vérifier les scripts dans la description (DANS LA VERSION DÉCODÉE)
    if (validatedData.description && /<script|javascript:|on\w+=/i.test(decodedDescription)) {
      return errorResponse(
        'Validation XSS échouée',
        400,
        'La description contient du contenu suspect'
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Génération automatique du SKU si non fourni
    const generatedSku = validatedData.sku || `${validatedData.category.toUpperCase()}-${Date.now()}`;

    // Vérification de l'unicité du SKU
    const existingProduct = await db.collection("products").findOne({ sku: generatedSku });
    if (existingProduct) {
      return errorResponse(
        'Conflit',
        409,
        'Un produit avec ce SKU existe déjà'
      );
    }

    // Calcul du prix avec réduction
    const finalPrice = validatedData.discount > 0 
      ? validatedData.price * (1 - validatedData.discount / 100) 
      : validatedData.price;

    // ✅ Calculer le stock total depuis les variantes
    const totalStock = calculateTotalStock(validatedData.stockVariants || [], validatedData.stock || 0);
    
    // ✅ Respecter le choix de l'utilisateur pour inStock
    // Ne pas forcer automatiquement basé sur le stock
    const userInStockChoice = validatedData.inStock !== undefined 
      ? Boolean(validatedData.inStock) 
      : totalStock > 0; // Fallback seulement si non spécifié

    const newProduct = {
      name: validatedData.name,
      description: validatedData.description || "",
      price: finalPrice,
      originalPrice: validatedData.originalPrice || validatedData.price,
      category: validatedData.category,
      categoryId: validatedData.categoryId || "",
      subcategory: validatedData.subcategory || "",
      gender: validatedData.gender || "unisexe",
      brand: validatedData.brand || "",
      sizes: validatedData.sizes || [],
      colors: validatedData.colors || [],
      images: validatedData.images || [],
      // ✅ NOUVEAU: Stock par variante (couleur + taille)
      stockVariants: validatedData.stockVariants || [],
      // ✅ Stock total calculé depuis les variantes
      stock: totalStock,
      quantity: totalStock,
      inStock: userInStockChoice, // ✅ Respecte le choix utilisateur
      sku: generatedSku,
      featured: Boolean(validatedData.featured),
      discount: validatedData.discount || 0,
      tags: validatedData.tags || [],
      unavailableColors: validatedData.unavailableColors || [],
      unavailableSizes: validatedData.unavailableSizes || [],
      // ✅ Nouveau: Produits similaires choisis par l'admin
      similarProducts: validatedData.similarProducts || [],
      rating: 0,
      reviewsCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("products").insertOne(newProduct);

    // ✅ Invalider le cache des pages produits en production
    revalidatePath('/admin/products');
    revalidatePath('/collection');
    revalidatePath('/Vetements');
    revalidatePath('/Chaussures');
    revalidatePath('/', 'layout');

    return createdResponse(
      {
        insertedId: result.insertedId,
        sku: generatedSku,
        ...newProduct
      },
      "Produit ajouté avec succès"
    );

  } catch (error) {
    logger.error('POST /api/products failed', error, '[Products]');
    return errorResponse(
      'Erreur serveur',
      500,
      error.message || "Erreur lors de l'ajout du produit"
    );
  }
}