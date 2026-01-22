// ============================================================================
// VARIANTE DE STOCK (Taille + Couleur)
// ============================================================================
export interface StockVariant {
  size: string;
  colorHex: string;
  colorName: string;
  stock: number;
  sku?: string;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  sizes: string[];
  colors: string[];
  images: Array<{ color: string; image: string }>;
  quantity: number;
  inStock: boolean;
  sku?: string;
  discount?: number;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
  // ✅ Nouveau: Stock par variante (taille + couleur)
  stockVariants?: StockVariant[];
  // ✅ Nouveau: Produits similaires choisis par l'admin
  similarProducts?: string[];
}

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  order?: number;
  featured?: boolean;
  isActive?: boolean;
  productCount?: number;
  level?: number; // Niveau d'indentation pour l'affichage hiérarchique
  children?: Category[]; // Sous-catégories
}

export interface FormData {
  name: string;
  description: string;
  price: string;
  category: string;
  brand: string;
  quantity: string;
  inStock: boolean;
  discount: string;
  featured: boolean;
}

export interface ColorObject {
  hex: string;
  name: string;
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Calcule le stock total à partir des variantes
 */
export function calculateTotalStock(variants: StockVariant[]): number {
  return variants.reduce((total, v) => total + v.stock, 0);
}

/**
 * Vérifie si une variante spécifique est en stock
 */
export function isVariantInStock(
  variants: StockVariant[], 
  size: string, 
  colorHex: string
): boolean {
  const variant = variants.find(v => v.size === size && v.colorHex === colorHex);
  return variant ? variant.stock > 0 : false;
}

/**
 * Obtient le stock d'une variante spécifique
 */
export function getVariantStock(
  variants: StockVariant[], 
  size: string, 
  colorHex: string
): number {
  const variant = variants.find(v => v.size === size && v.colorHex === colorHex);
  return variant?.stock ?? 0;
}
