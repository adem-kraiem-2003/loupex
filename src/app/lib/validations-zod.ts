/**
 * Schémas de validation Zod pour l'API
 * Utilisés pour valider les inputs des requêtes
 */

import { z } from 'zod';

// ============================================================================
// PRODUITS
// ============================================================================

/**
 * ✅ Schéma pour les variantes de stock (couleur + taille)
 * Obligatoire pour une gestion précise du stock par combinaison
 */
export const StockVariantSchema = z.object({
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Le code couleur doit être au format #RRGGBB'),
  
  colorName: z
    .string()
    .min(1, 'Le nom de la couleur est requis'),
  
  size: z
    .string()
    .min(1, 'La taille est requise'),
  
  stock: z
    .number()
    .int()
    .min(0, 'Le stock ne peut pas être négatif'),
  
  sku: z
    .string()
    .optional(),
});

export type StockVariant = z.infer<typeof StockVariantSchema>;

export const ProductCreateSchema = z.object({
  name: z
    .string()
    .min(3, 'Le nom doit contenir au moins 3 caractères')
    .max(200, 'Le nom ne peut pas dépasser 200 caractères'),
  
  description: z
    .string()
    .min(10, 'La description doit contenir au moins 10 caractères')
    .max(5000, 'La description ne peut pas dépasser 5000 caractères'),
  
  price: z
    .number()
    .positive('Le prix doit être positif'),
  
  originalPrice: z
    .number()
    .positive('Le prix original doit être positif')
    .optional(),
  
  category: z
    .string()
    .min(1, 'La catégorie est requise'),
  
  categoryId: z
    .string()
    .optional(),
  
  subcategory: z
    .string()
    .optional(),
  
  gender: z
    .enum(['homme', 'femme', 'unisexe'])
    .optional()
    .default('unisexe'),
  
  brand: z
    .string()
    .optional(),
  
  sizes: z
    .array(z.string())
    .optional(),
  
  colors: z
    .array(z.string())
    .optional(),
  
  images: z
    .array(
      z.union([
        z.string(), // Support old format: just URL
        z.object({ // Support new format: { color, image }
          color: z.string(),
          image: z.string()
        })
      ])
    )
    .optional(),
  
  // ✅ Stock global (calculé depuis stockVariants si présent)
  stock: z
    .number()
    .int()
    .min(0, 'Le stock ne peut pas être négatif'),
  
  // ✅ NOUVEAU: Variantes de stock par combinaison couleur/taille
  stockVariants: z
    .array(StockVariantSchema)
    .optional()
    .default([]),
  
  sku: z
    .string()
    .optional(),
  
  featured: z
    .boolean()
    .optional()
    .default(false),
  
  discount: z
    .number()
    .min(0, 'La remise ne peut pas être négative')
    .max(100, 'La remise ne peut pas dépasser 100%')
    .optional()
    .default(0),

  // Couleurs et tailles non disponibles
  unavailableColors: z
    .array(z.string())
    .optional()
    .default([]),
  
  unavailableSizes: z
    .array(z.string())
    .optional()
    .default([]),
  
  // Produits similaires
  similarProducts: z
    .array(z.string())
    .optional()
    .default([]),

  // Tags
  tags: z
    .array(z.string())
    .optional()
    .default([]),
});

export const ProductUpdateSchema = ProductCreateSchema.partial();

export type ProductCreate = z.infer<typeof ProductCreateSchema>;
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>;

// ============================================================================
// CATÉGORIES
// ============================================================================

export const CategoryCreateSchema = z.object({
  name: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères'),
  
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Le slug doit contenir uniquement des lettres minuscules, des chiffres et des tirets')
    .optional(),
  
  description: z
    .string()
    .max(500, 'La description ne peut pas dépasser 500 caractères')
    .optional(),
  
  image: z
    .string()
    .optional(),
  
  parentCategory: z
    .string()
    .optional(),
  
  featured: z
    .boolean()
    .optional()
    .default(false),
  
  order: z
    .number()
    .int()
    .optional()
    .default(0),
});

export const CategoryUpdateSchema = CategoryCreateSchema.partial();

export type CategoryCreate = z.infer<typeof CategoryCreateSchema>;
export type CategoryUpdate = z.infer<typeof CategoryUpdateSchema>;

// ============================================================================
// COMMANDES
// ============================================================================

export const OrderItemSchema = z.object({
  id: z.string().min(1, 'L\'ID du produit est requis'),
  title: z.string().min(1, 'Le titre du produit est requis'),
  price: z.number().positive('Le prix doit être positif'),
  quantity: z.number().int().positive('La quantité doit être positive'),
  // ✅ Taille et couleur obligatoires (défaut: 'standard' si non spécifié)
  size: z.string().min(1, 'La taille est requise'),
  color: z.string().min(1, 'La couleur est requise'),
  colorHex: z.string().optional(), // Code hex de la couleur
  imageUrl: z.string().optional(),
});

export const CustomerInfoSchema = z.object({
  nom: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères'),
  
  prenom: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(100, 'Le prénom ne peut pas dépasser 100 caractères'),
  
  // ✅ Email optionnel - le site n'oblige pas l'authentification
  email: z
    .string()
    .email('L\'email n\'est pas valide')
    .optional(),
  
  telephone: z
    .string()
    .regex(/^[\d\s\-\+\(\)]+$/, 'Le numéro de téléphone n\'est pas valide')
    .min(8, 'Le numéro de téléphone doit contenir au moins 8 caractères'),
  
  adresse: z
    .string()
    .min(5, 'L\'adresse doit contenir au moins 5 caractères')
    .max(300, 'L\'adresse ne peut pas dépasser 300 caractères'),
  
  // ✅ Mode de paiement
  paiement: z
    .enum(['livraison', 'carte', 'especes'])
    .optional()
    .default('livraison'),
  
  codePostal: z
    .string()
    .regex(/^[\d\s\-]+$/, 'Le code postal n\'est pas valide')
    .optional(),
  
  ville: z
    .string()
    .optional(),
  
  pays: z
    .string()
    .optional(),
});

export const OrderCreateSchema = z.object({
  customerInfo: CustomerInfoSchema,
  items: z
    .array(OrderItemSchema)
    .min(1, 'Au moins un article est requis'),
  totalAmount: z
    .number()
    .positive('Le montant total doit être positif'),
  notes: z
    .string()
    .max(500, 'Les notes ne peuvent pas dépasser 500 caractères')
    .optional(),
});

export type OrderCreate = z.infer<typeof OrderCreateSchema>;

// ============================================================================
// UPLOAD - FICHIERS
// ============================================================================

export const FileUploadSchema = z.object({
  filename: z
    .string()
    .min(1, 'Le nom du fichier est requis'),
  
  filesize: z
    .number()
    .max(10 * 1024 * 1024, 'Le fichier ne peut pas dépasser 10MB'),
  
  mimetype: z
    .enum(['image/jpeg', 'image/png', 'image/webp'])
    .refine(
      (type) => ['image/jpeg', 'image/png', 'image/webp'].includes(type),
      { message: 'Format autorisé: JPEG, PNG, WebP uniquement' }
    ),
});

export type FileUpload = z.infer<typeof FileUploadSchema>;

// ============================================================================
// SUBCATÉGORIES
// ============================================================================

export const SubcategoryCreateSchema = z.object({
  name: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(100, 'Le nom ne peut pas dépasser 100 caractères'),
  
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Le slug doit contenir uniquement des lettres minuscules, des chiffres et des tirets')
    .optional(),
  
  categoryId: z
    .string()
    .min(1, 'La catégorie parent est requise'),
  
  description: z
    .string()
    .max(500, 'La description ne peut pas dépasser 500 caractères')
    .optional(),
  
  image: z
    .string()
    .optional(),
});

export const SubcategoryUpdateSchema = SubcategoryCreateSchema.partial();

export type SubcategoryCreate = z.infer<typeof SubcategoryCreateSchema>;
export type SubcategoryUpdate = z.infer<typeof SubcategoryUpdateSchema>;

// ============================================================================
// PAGINATION
// ============================================================================

export const PaginationSchema = z.object({
  page: z
    .number()
    .int()
    .positive('Le numéro de page doit être positif')
    .optional()
    .default(1),
  
  limit: z
    .number()
    .int()
    .min(1, 'La limite doit être au moins 1')
    .max(100, 'La limite ne peut pas dépasser 100')
    .optional()
    .default(12),
  
  sort: z
    .enum(['newest', 'oldest', 'price-asc', 'price-desc', 'popular'])
    .optional(),
});

export type Pagination = z.infer<typeof PaginationSchema>;

// ============================================================================
// HELPER - FONCTION DE VALIDATION
// ============================================================================

/**
 * Valide les données contre un schéma Zod
 * Retourne { valid, data, error }
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): {
  valid: boolean;
  data?: T;
  error?: string;
} {
  try {
    const validated = schema.parse(data);
    return { valid: true, data: validated };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const firstError = err.issues[0];
      const message = firstError?.message || 'Erreur de validation';
      return {
        valid: false,
        error: message,
      };
    }
    return {
      valid: false,
      error: 'Erreur de validation inconnue',
    };
  }
}

/**
 * Crée une réponse d'erreur de validation
 */
export function validationError(error: string, statusCode = 400) {
  return {
    statusCode,
    body: {
      error: 'Validation échouée',
      message: error,
      timestamp: new Date().toISOString(),
    },
  };
}
