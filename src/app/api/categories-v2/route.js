import clientPromise from "../../lib/mongodb";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { logger } from "../../lib/logger";
import { revalidatePath } from "next/cache";

// ============================================================================
// CATÉGORIES API - Architecture parent/enfant scalable
// ============================================================================

/**
 * GET - Récupérer les catégories
 * Query params:
 *   - tree=true : retourne l'arborescence complète
 *   - parentId=null : retourne uniquement les catégories racines
 *   - parentId=<id> : retourne les enfants d'une catégorie
 *   - featured=true : uniquement les catégories mises en avant
 *   - all=true : inclut les catégories inactives (admin)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tree = searchParams.get('tree') === 'true';
    const parentId = searchParams.get('parentId');
    const featured = searchParams.get('featured') === 'true';
    const includeInactive = searchParams.get('all') === 'true';

    const client = await clientPromise;
    const db = client.db("loupex");

    // Construction du filtre
    const filter = {};
    
    if (!includeInactive) {
      filter.isActive = true;
    }
    
    if (featured) {
      filter.featured = true;
    }
    
    // Filtre par parentId
    if (parentId === 'null' || parentId === '') {
      filter.parentId = null;
    } else if (parentId && ObjectId.isValid(parentId)) {
      filter.parentId = parentId;
    }

    const categories = await db.collection("categories")
      .find(filter)
      .sort({ order: 1, name: 1 })
      .toArray();

    // Calculer le nombre de produits pour chaque catégorie
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        // Compter les produits directs
        const directCount = await db.collection("products").countDocuments({
          $or: [
            { categoryId: category._id.toString() },
            { category: category.name }
          ]
        });

        // Si c'est une catégorie parent, compter aussi les produits des enfants
        let childrenCount = 0;
        if (!category.parentId) {
          const children = await db.collection("categories")
            .find({ parentId: category._id.toString() })
            .toArray();
          
          for (const child of children) {
            const count = await db.collection("products").countDocuments({
              $or: [
                { categoryId: child._id.toString() },
                { category: child.name }
              ]
            });
            childrenCount += count;
          }
        }

        return {
          ...category,
          _id: category._id.toString(),
          productCount: directCount + childrenCount
        };
      })
    );

    // Si mode arborescence demandé
    if (tree) {
      const treeData = buildTree(categoriesWithCount);
      
      return NextResponse.json({
        success: true,
        data: treeData,
        meta: { format: 'tree', totalCategories: categories.length }
      }, {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400"
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: categoriesWithCount,
      meta: { format: 'flat', totalCategories: categories.length }
    }, {
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400"
      }
    });

  } catch (error) {
    logger.error('GET /api/categories/v2 failed', error, '[Categories]');
    return NextResponse.json(
      { error: "Erreur lors de la récupération des catégories" },
      { status: 500 }
    );
  }
}

/**
 * POST - Créer une nouvelle catégorie
 */
export async function POST(request) {
  try {
    const body = await request.json();

    // Validation des champs requis
    if (!body.name || body.name.trim() === '') {
      return NextResponse.json(
        { error: "Le nom de la catégorie est requis" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("loupex");

    // Génération du slug
    const slug = body.slug || generateSlug(body.name);

    // Vérifier l'unicité du slug
    const existingSlug = await db.collection("categories").findOne({ slug });
    if (existingSlug) {
      return NextResponse.json(
        { error: "Une catégorie avec ce slug existe déjà" },
        { status: 409 }
      );
    }

    // Valider le parentId si fourni
    let parentId = null;
    if (body.parentId && body.parentId !== 'null' && body.parentId !== '') {
      if (!ObjectId.isValid(body.parentId)) {
        return NextResponse.json(
          { error: "ID de catégorie parente invalide" },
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

    // Calculer l'ordre si non fourni
    let order = body.order;
    if (order === undefined || order === null) {
      const lastCategory = await db.collection("categories")
        .find({ parentId })
        .sort({ order: -1 })
        .limit(1)
        .toArray();
      
      order = lastCategory.length > 0 ? lastCategory[0].order + 1 : 0;
    }

    const newCategory = {
      name: body.name.trim(),
      slug,
      description: body.description?.trim() || "",
      image: body.image || "",
      parentId,
      order,
      featured: Boolean(body.featured),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection("categories").insertOne(newCategory);

    // Invalider le cache
    revalidatePath('/admin/categories');
    revalidatePath('/');

    return NextResponse.json({
      success: true,
      data: {
        ...newCategory,
        _id: result.insertedId.toString()
      },
      message: "Catégorie créée avec succès"
    }, { status: 201 });

  } catch (error) {
    logger.error('POST /api/categories/v2 failed', error, '[Categories]');
    return NextResponse.json(
      { error: "Erreur lors de la création de la catégorie" },
      { status: 500 }
    );
  }
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Génère un slug à partir d'un nom
 */
function generateSlug(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Construit l'arborescence des catégories
 */
function buildTree(categories) {
  const categoryMap = new Map();
  const roots = [];

  // Créer tous les nœuds
  categories.forEach(cat => {
    categoryMap.set(cat._id, { ...cat, children: [] });
  });

  // Construire l'arbre
  categories.forEach(cat => {
    const node = categoryMap.get(cat._id);
    if (cat.parentId && categoryMap.has(cat.parentId)) {
      categoryMap.get(cat.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  });

  // Trier par ordre
  const sortByOrder = (a, b) => a.order - b.order;
  roots.sort(sortByOrder);
  roots.forEach(root => root.children.sort(sortByOrder));

  return roots;
}
