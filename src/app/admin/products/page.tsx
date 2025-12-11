import { ProductsClient } from './c/ProductsClient';
import clientPromise from '../../lib/mongodb';
import type { Product } from './u/types';

// Force dynamic rendering - cette page fait des appels DB
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Accès direct à MongoDB (plus performant que les appels API)
async function getProducts(): Promise<Product[]> {
  try {
    console.log('🛒 [Admin Products] Fetching products directly from MongoDB...');
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const products = await db.collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    console.log(`🛒 [Admin Products] Found ${products.length} products`);
    
    // Convertir les ObjectIds en strings pour la sérialisation
    return products.map(product => ({
      _id: product._id.toString(),
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      originalPrice: product.originalPrice,
      category: product.category || '',
      brand: product.brand || '',
      sizes: product.sizes || [],
      colors: product.colors || [],
      images: product.images || [],
      quantity: product.quantity || 0,
      inStock: product.inStock ?? true,
      sku: product.sku,
      discount: product.discount,
      featured: product.featured || false,
      createdAt: product.createdAt?.toISOString?.() || product.createdAt,
      updatedAt: product.updatedAt?.toISOString?.() || product.updatedAt,
      stockVariants: product.stockVariants,
      similarProducts: product.similarProducts,
    })) as Product[];
  } catch (error) {
    console.error('❌ [Admin Products] Error fetching products:', error);
    return [];
  }
}

async function getCategories() {
  try {
    const client = await clientPromise;
    const db = client.db("loupex");
    
    const categories = await db.collection("categories").find({}).toArray();
    
    const flatCategories: Array<{ _id: string; name: string }> = [];
    categories.forEach((category) => {
      flatCategories.push({ 
        _id: category._id.toString(), 
        name: category.name 
      });
      if (category.subcategories && category.subcategories.length > 0) {
        category.subcategories.forEach((subcat: string) => {
          flatCategories.push({
            _id: `${category._id.toString()}-${subcat}`,
            name: subcat
          });
        });
      }
    });
    
    return flatCategories;
  } catch (error) {
    console.error('❌ [Admin Products] Error fetching categories:', error);
    return [];
  }
}

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories()
  ]);

  return <ProductsClient initialProducts={products} categories={categories} />;
}