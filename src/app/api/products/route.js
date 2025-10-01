import clientPromise from "../../lib/mongodb";
import { NextResponse } from "next/server";

// Modèle de produit
export const ProductModel = {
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

    const client = await clientPromise;
    const db = client.db("loupex");
    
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

    const totalPages = Math.ceil(totalCount / limit);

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
    });

  } catch (error) {
    console.error("Erreur GET /api/products:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des produits" },
      { status: 500 }
    );
  }
}

// POST - Ajouter un nouveau produit
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      name,
      description,
      price,
      originalPrice,
      category,
      subcategory,
      brand,
      sizes = [],
      colors = [],
      images = [],
      quantity = 0,
      sku,
      featured = false,
      discount = 0,
      tags = []
    } = body;

    // Validation des champs obligatoires
    if (!name || !price || !category) {
      return NextResponse.json(
        { error: "Les champs nom, prix et catégorie sont obligatoires" },
        { status: 400 }
      );
    }

    // Validation du prix
    if (price <= 0) {
      return NextResponse.json(
        { error: "Le prix doit être supérieur à 0" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Génération automatique du SKU si non fourni
    const generatedSku = sku || `${category.toUpperCase()}-${Date.now()}`;

    // Vérification de l'unicité du SKU
    const existingProduct = await db.collection("products").findOne({ sku: generatedSku });
    if (existingProduct) {
      return NextResponse.json(
        { error: "Un produit avec ce SKU existe déjà" },
        { status: 400 }
      );
    }

    // Calcul du prix avec réduction
    const finalPrice = discount > 0 ? price * (1 - discount / 100) : price;

    // Traitement des couleurs - supporte le nouveau format "Nom:Hex"
    const processedColors = Array.isArray(colors) ? colors : 
      (typeof colors === 'string' ? colors.split(',').map(c => c.trim()).filter(c => c) : []);

    // Traitement des tailles
    const processedSizes = Array.isArray(sizes) ? sizes :
      (typeof sizes === 'string' ? sizes.split(',').map(s => s.trim()).filter(s => s) : []);

    const newProduct = {
      name,
      description: description || "",
      price: finalPrice,
      originalPrice: originalPrice || price,
      category,
      subcategory: subcategory || "",
      brand: brand || "",
      sizes: processedSizes,
      colors: processedColors,
      images: Array.isArray(images) ? images : [],
      quantity: parseInt(quantity) || 0,
      sku: generatedSku,
      featured: Boolean(featured),
      discount: parseFloat(discount) || 0,
      tags: Array.isArray(tags) ? tags : [],
      rating: 0,
      reviewsCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("products").insertOne(newProduct);

    return NextResponse.json({
      success: true,
      message: "Produit ajouté avec succès",
      data: {
        insertedId: result.insertedId,
        sku: generatedSku
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Erreur POST /api/products:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'ajout du produit" },
      { status: 500 }
    );
  }
}