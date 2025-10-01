import clientPromise from "../../lib/mongodb";
import { NextResponse } from "next/server";

// Modèle de catégorie
export const CategoryModel = {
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

    return NextResponse.json({
      success: true,
      data: categories
    });

  } catch (error) {
    console.error("Erreur GET /api/categories:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des catégories" },
      { status: 500 }
    );
  }
}

// POST - Ajouter une nouvelle catégorie
export async function POST(request) {
  try {
    const body = await request.json();

    const {
      name,
      slug,
      description = "",
      image = "",
      parentCategory = null,
      featured = false,
      order = 0
    } = body;

    // Validation des champs obligatoires
    if (!name) {
      return NextResponse.json(
        { error: "Le nom de la catégorie est obligatoire" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Génération automatique du slug si non fourni
    const generatedSlug = slug || name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();

    // Vérification de l'unicité du slug
    const existingCategory = await db.collection("categories").findOne({ 
      slug: generatedSlug 
    });
    
    if (existingCategory) {
      return NextResponse.json(
        { error: "Une catégorie avec ce slug existe déjà" },
        { status: 400 }
      );
    }

    const newCategory = {
      name,
      slug: generatedSlug,
      description,
      image,
      parentCategory,
      subcategories: [],
      productCount: 0,
      featured: Boolean(featured),
      order: parseInt(order) || 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("categories").insertOne(newCategory);

    // Si c'est une sous-catégorie, mettre à jour la catégorie parent
    if (parentCategory) {
      await db.collection("categories").updateOne(
        { name: parentCategory },
        { 
          $addToSet: { subcategories: name },
          $set: { updatedAt: new Date() }
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Catégorie ajoutée avec succès",
      data: {
        insertedId: result.insertedId,
        slug: generatedSlug
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Erreur POST /api/categories:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'ajout de la catégorie" },
      { status: 500 }
    );
  }
}
