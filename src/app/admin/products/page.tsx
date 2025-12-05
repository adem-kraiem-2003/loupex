import { ProductsClient } from './c/ProductsClient';

// Force dynamic rendering - cette page fait des appels API
export const dynamic = 'force-dynamic';

// Fonction helper pour obtenir l'URL de base
function getBaseUrl() {
  // En production, utiliser l'URL du site
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  
  // En développement, utiliser localhost
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
}

async function getProducts() {
  try {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/api/products`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!res.ok) {
      console.error('Failed to fetch products:', res.status);
      return [];
    }
    
    const data = await res.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

async function getCategories() {
  try {
    const baseUrl = getBaseUrl();
    const res = await fetch(`${baseUrl}/api/categories`, {
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    if (!res.ok) {
      console.error('Failed to fetch categories:', res.status);
      return [];
    }
    
    const data = await res.json();
    
    if (!data.success) return [];
    
    const flatCategories: Array<{ _id: string; name: string }> = [];
    data.data.forEach((category: { _id: string; name: string; subcategories?: string[] }) => {
      flatCategories.push({ _id: category._id, name: category.name });
      if (category.subcategories && category.subcategories.length > 0) {
        category.subcategories.forEach((subcat: string) => {
          flatCategories.push({
            _id: `${category._id}-${subcat}`,
            name: subcat
          });
        });
      }
    });
    
    return flatCategories;
  } catch (error) {
    console.error('Error fetching categories:', error);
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