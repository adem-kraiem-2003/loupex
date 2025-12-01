/**
 * Middleware de validation et sanitization pour les APIs
 * Valide et nettoie les données avant qu'elles ne soient sauvegardées en base de données
 */

interface ValidationOptions {
  maxNameLength?: number;
  maxDescriptionLength?: number;
  allowHTML?: boolean;
}

const DEFAULT_OPTIONS: ValidationOptions = {
  maxNameLength: 200,
  maxDescriptionLength: 5000,
  allowHTML: false,
};

/**
 * Décode tous les formats d'encodage pour détecter les payloads cachés
 * HTML entities, hex (\xHH), octal (\OOO), Unicode (\uHHHH)
 */
function decodeAllEncodings(str: string): string {
  if (!str) return str;
  
  let decoded = str;
  let previousDecoded = '';
  let iterations = 0;
  const maxIterations = 10; // Prévenir les boucles infinies
  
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
    
    // Décoder les entités HTML numériques hexadécimales &#x3C;
    decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les entités HTML nommées
    const htmlEntities: { [key: string]: string } = {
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

/**
 * Valide un produit avant sauvegarde
 */
export function validateProductData(data: Record<string, unknown>, options: ValidationOptions = {}) {
  const config = { ...DEFAULT_OPTIONS, ...options };
  const errors: { field: string; message: string }[] = [];

  // Valider le nom
  if (!data.name || typeof data.name !== 'string') {
    errors.push({ field: 'name', message: 'Le nom est requis et doit être une chaîne' });
  } else {
    const name = data.name.trim();
    // ⚠️ IMPORTANT: Décoder AVANT vérification pour attraper les encodages cachés
    const decodedName = decodeAllEncodings(name);
    
    if (name.length < 3) {
      errors.push({ field: 'name', message: 'Le nom doit avoir au moins 3 caractères' });
    }
    if (name.length > config.maxNameLength!) {
      errors.push({ 
        field: 'name', 
        message: `Le nom ne doit pas dépasser ${config.maxNameLength} caractères` 
      });
    }
    // Vérifier les caractères suspects (DANS LA VERSION DÉCODÉE)
    if (/<script|javascript:|on\w+\s*=/i.test(decodedName)) {
      errors.push({ field: 'name', message: 'Le nom contient du contenu suspect' });
    }
  }

  // Valider la description
  if (data.description && typeof data.description === 'string') {
    // ⚠️ IMPORTANT: Décoder AVANT vérification
    const decodedDescription = decodeAllEncodings(data.description);
    
    if (data.description.length > config.maxDescriptionLength!) {
      errors.push({ 
        field: 'description', 
        message: `La description ne doit pas dépasser ${config.maxDescriptionLength} caractères` 
      });
    }
    // Vérifier les scripts (DANS LA VERSION DÉCODÉE)
    if (/<script|on\w+\s*=|javascript:|<iframe|<embed|<object/i.test(decodedDescription)) {
      errors.push({ field: 'description', message: 'La description contient du contenu suspect' });
    }
  }

  // Valider le prix
  if (typeof data.price !== 'number' || data.price <= 0) {
    errors.push({ field: 'price', message: 'Le prix doit être un nombre positif' });
  }

  // Valider la catégorie
  if (!data.category || typeof data.category !== 'string') {
    errors.push({ field: 'category', message: 'La catégorie est requise' });
  }

  // Valider le SKU (s'il est fourni)
  if (data.sku && typeof data.sku !== 'string') {
    errors.push({ field: 'sku', message: 'Le SKU doit être une chaîne' });
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: sanitizeProductData(data),
  };
}

/**
 * Nettoie les données d'un produit
 */
function sanitizeProductData(data: Record<string, unknown>) {
  return {
    name: (typeof data.name === 'string' ? data.name : '').trim().slice(0, 200),
    description: (typeof data.description === 'string' ? data.description : '').trim().slice(0, 5000),
    price: Number(data.price) || 0,
    originalPrice: Number(data.originalPrice) || Number(data.price) || 0,
    category: (typeof data.category === 'string' ? data.category : '').trim(),
    subcategory: (typeof data.subcategory === 'string' ? data.subcategory : '').trim(),
    brand: (typeof data.brand === 'string' ? data.brand : '').trim(),
    sizes: Array.isArray(data.sizes) ? data.sizes.map((s: unknown) => String(s).trim()) : [],
    colors: Array.isArray(data.colors) ? data.colors.map((c: unknown) => String(c).trim()) : [],
    images: Array.isArray(data.images) ? data.images.filter((img: unknown) => typeof img === 'string') : [],
    quantity: Math.max(0, Number(data.quantity) || 0),
    sku: (typeof data.sku === 'string' ? data.sku : '').trim(),
    featured: Boolean(data.featured),
    discount: Math.max(0, Math.min(100, Number(data.discount) || 0)),
    tags: Array.isArray(data.tags) ? data.tags.map((t: unknown) => String(t).trim()) : [],
  };
}

/**
 * Valide une catégorie
 */
export function validateCategoryData(data: Record<string, unknown>) {
  const errors: { field: string; message: string }[] = [];

  // Valider le nom
  if (!data.name || typeof data.name !== 'string') {
    errors.push({ field: 'name', message: 'Le nom est requis et doit être une chaîne' });
  } else {
    const name = data.name.trim();
    if (name.length < 2) {
      errors.push({ field: 'name', message: 'Le nom doit avoir au moins 2 caractères' });
    }
    if (name.length > 100) {
      errors.push({ field: 'name', message: 'Le nom ne doit pas dépasser 100 caractères' });
    }
    if (/<script|javascript:/i.test(name)) {
      errors.push({ field: 'name', message: 'Le nom contient du contenu suspect' });
    }
  }

  // Valider la description (optionnel)
  if (data.description && typeof data.description !== 'string') {
    errors.push({ field: 'description', message: 'La description doit être une chaîne' });
  } else if (typeof data.description === 'string' && data.description.length > 1000) {
    errors.push({ field: 'description', message: 'La description ne doit pas dépasser 1000 caractères' });
  }

  // Valider l'image (optionnel)
  if (data.image && typeof data.image !== 'string') {
    errors.push({ field: 'image', message: 'L\'image doit être une URL valide' });
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: sanitizeCategoryData(data),
  };
}

/**
 * Nettoie les données d'une catégorie
 */
function sanitizeCategoryData(data: Record<string, unknown>) {
  return {
    name: (typeof data.name === 'string' ? data.name : '').trim().slice(0, 100),
    description: (typeof data.description === 'string' ? data.description : '').trim().slice(0, 1000),
    image: (typeof data.image === 'string' ? data.image : '').trim(),
    subcategories: Array.isArray(data.subcategories) 
      ? data.subcategories.map((s: unknown) => String(s).trim()).filter((s: string) => s)
      : [],
  };
}

/**
 * Valide les données d'enregistrement utilisateur
 */
export function validateUserData(data: Record<string, unknown>) {
  const errors: { field: string; message: string }[] = [];

  // Valider l'email
  if (!data.email || typeof data.email !== 'string') {
    errors.push({ field: 'email', message: 'L\'email est requis' });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push({ field: 'email', message: 'Format d\'email invalide' });
  }

  // Valider le mot de passe
  if (!data.password || typeof data.password !== 'string') {
    errors.push({ field: 'password', message: 'Le mot de passe est requis' });
  } else if (data.password.length < 6) {
    errors.push({ field: 'password', message: 'Le mot de passe doit avoir au moins 6 caractères' });
  }

  // Valider le prénom (optionnel)
  if (data.firstName && typeof data.firstName !== 'string') {
    errors.push({ field: 'firstName', message: 'Le prénom doit être une chaîne' });
  }

  // Valider le nom (optionnel)
  if (data.lastName && typeof data.lastName !== 'string') {
    errors.push({ field: 'lastName', message: 'Le nom doit être une chaîne' });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Nettoie un email
 */
export function sanitizeEmail(email: string): string {
  return (email || '').toLowerCase().trim();
}

/**
 * Valide un mot de passe (côté client, le backend ne doit jamais valider les mots de passe en clair)
 */
export function validatePassword(password: string): {
  valid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  suggestions: string[];
} {
  const suggestions: string[] = [];
  let score = 0;

  if (password.length >= 8) score++;
  else suggestions.push('Au moins 8 caractères');

  if (/[a-z]/.test(password)) score++;
  else suggestions.push('Au moins une lettre minuscule');

  if (/[A-Z]/.test(password)) score++;
  else suggestions.push('Au moins une lettre majuscule');

  if (/[0-9]/.test(password)) score++;
  else suggestions.push('Au moins un chiffre');

  if (/[!@#$%^&*]/.test(password)) score++;
  else suggestions.push('Au moins un caractère spécial (!@#$%^&*)');

  const strength = score <= 2 ? 'weak' : score <= 3 ? 'medium' : 'strong';

  return {
    valid: password.length >= 6,
    strength,
    suggestions,
  };
}

/**
 * Type pour les résultats de validation
 */
export interface ValidationResult {
  valid: boolean;
  errors: Array<{ field: string; message: string }>;
  sanitized?: Record<string, unknown>;
}
