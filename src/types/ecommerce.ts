// ============================================================================
// TYPES E-COMMERCE SCALABLES
// Architecture pour catégories dynamiques + variantes de stock
// ============================================================================

// ============================================================================
// CATÉGORIES & SOUS-CATÉGORIES
// ============================================================================

/**
 * Catégorie avec relation parent/enfant scalable
 * Permet: Chaussures → Homme/Femme, Vêtements → Homme/Femme, etc.
 * Extension future: Enfants, Sport, Accessoires sans refactor
 */
export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  
  // ✅ Relation parent/enfant (null = catégorie racine)
  parentId: string | null;
  
  // Métadonnées
  order: number;
  featured: boolean;
  isActive: boolean;
  
  // Statistiques (calculé dynamiquement)
  productCount?: number;
  
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Catégorie avec ses enfants (pour affichage arborescent)
 */
export interface CategoryWithChildren extends Category {
  children: CategoryWithChildren[];
}

/**
 * Données pour création/modification de catégorie
 */
export interface CategoryInput {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  parentId?: string | null;
  order?: number;
  featured?: boolean;
  isActive?: boolean;
}

// ============================================================================
// PRODUITS & VARIANTES
// ============================================================================

/**
 * Image de produit associée à une couleur
 */
export interface ProductImage {
  color: string;  // Code hex de la couleur
  image: string;  // URL de l'image
}

/**
 * Couleur avec métadonnées
 */
export interface ProductColor {
  hex: string;    // Code hex (ex: #FF0000)
  name: string;   // Nom affichable (ex: "Rouge")
}

/**
 * ✅ VARIANTE DE STOCK (Combinaison couleur + taille)
 * Interdit le stock global - chaque combinaison a son propre stock
 */
export interface StockVariant {
  colorHex: string;   // Référence à la couleur
  colorName: string;  // Nom de la couleur (pour affichage)
  size: string;       // Taille (ex: "42", "M", "L")
  stock: number;      // Quantité disponible
  sku?: string;       // SKU spécifique à la variante (optionnel)
}

/**
 * Produit complet avec variantes de stock
 */
export interface Product {
  _id: string;
  name: string;
  description?: string;
  
  // Prix
  price: number;          // Prix actuel (après réduction)
  originalPrice?: number; // Prix original (avant réduction)
  discount?: number;      // Pourcentage de réduction
  
  // Catégorisation
  category: string;       // Nom de la catégorie
  categoryId?: string;    // ID de la catégorie
  subcategory?: string;   // Sous-catégorie (optionnel)
  gender?: 'homme' | 'femme' | 'unisexe';
  
  // Marque & SKU
  brand?: string;
  sku?: string;
  
  // ✅ Couleurs (format "Nom:Hex")
  colors: string[];
  
  // ✅ Tailles disponibles
  sizes: string[];
  
  // ✅ VARIANTES DE STOCK (obligatoire pour gestion précise)
  stockVariants: StockVariant[];
  
  // Quantité totale (calculée depuis stockVariants)
  quantity: number;
  inStock: boolean;
  
  // Images associées aux couleurs
  images: ProductImage[];
  
  // Produits similaires (choisis par l'admin)
  similarProducts?: string[];
  
  // Flags
  featured?: boolean;
  
  // Tags & avis
  tags?: string[];
  rating?: number;
  reviewsCount?: number;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Données pour création de produit
 */
export interface ProductInput {
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  category: string;
  categoryId?: string;
  subcategory?: string;
  gender?: 'homme' | 'femme' | 'unisexe';
  brand?: string;
  sku?: string;
  colors: string[];
  sizes: string[];
  stockVariants: StockVariant[];
  images: ProductImage[];
  similarProducts?: string[];
  featured?: boolean;
  tags?: string[];
}

// ============================================================================
// COMMANDES
// ============================================================================

/**
 * Article de commande avec variante spécifique
 */
export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  
  // ✅ Variante sélectionnée (obligatoire)
  color: string;
  colorHex: string;
  size: string;
  
  imageUrl?: string;
}

/**
 * Informations client
 */
export interface CustomerInfo {
  nom: string;
  prenom: string;
  telephone: string;
  adresse: string;
  email?: string;
  ville?: string;
  codePostal?: string;
}

/**
 * Commande complète
 */
export interface Order {
  _id: string;
  orderNumber: string;
  customerInfo: CustomerInfo;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Calcule le stock total depuis les variantes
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

/**
 * Obtient les tailles disponibles pour une couleur
 */
export function getAvailableSizesForColor(
  variants: StockVariant[],
  colorHex: string
): string[] {
  return variants
    .filter(v => v.colorHex === colorHex && v.stock > 0)
    .map(v => v.size);
}

/**
 * Obtient les couleurs disponibles pour une taille
 */
export function getAvailableColorsForSize(
  variants: StockVariant[],
  size: string
): string[] {
  return variants
    .filter(v => v.size === size && v.stock > 0)
    .map(v => v.colorHex);
}

/**
 * Construit l'arborescence des catégories depuis une liste plate
 */
export function buildCategoryTree(categories: Category[]): CategoryWithChildren[] {
  const categoryMap = new Map<string, CategoryWithChildren>();
  const roots: CategoryWithChildren[] = [];

  // Créer tous les nœuds
  categories.forEach(cat => {
    categoryMap.set(cat._id, { ...cat, children: [] });
  });

  // Construire l'arbre
  categories.forEach(cat => {
    const node = categoryMap.get(cat._id)!;
    if (cat.parentId && categoryMap.has(cat.parentId)) {
      categoryMap.get(cat.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  // Trier par ordre
  const sortByOrder = (a: CategoryWithChildren, b: CategoryWithChildren) => a.order - b.order;
  roots.sort(sortByOrder);
  roots.forEach(root => root.children.sort(sortByOrder));

  return roots;
}
