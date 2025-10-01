// Validation des produits
export const validateProduct = (productData) => {
  const errors = [];

  // Validation du nom
  if (!productData.name || typeof productData.name !== 'string' || productData.name.trim().length < 3) {
    errors.push("Le nom du produit doit contenir au moins 3 caractères");
  }

  // Validation du prix
  if (!productData.price || typeof productData.price !== 'number' || productData.price <= 0) {
    errors.push("Le prix doit être un nombre positif");
  }

  // Validation de la catégorie
  if (!productData.category || typeof productData.category !== 'string') {
    errors.push("La catégorie est obligatoire");
  }

  // Validation du stock
  if (productData.stock !== undefined && (typeof productData.stock !== 'number' || productData.stock < 0)) {
    errors.push("Le stock doit être un nombre positif ou zéro");
  }

  // Validation de la réduction
  if (productData.discount !== undefined && (typeof productData.discount !== 'number' || productData.discount < 0 || productData.discount > 100)) {
    errors.push("La réduction doit être un pourcentage entre 0 et 100");
  }

  // Validation des tailles
  if (productData.size && !Array.isArray(productData.size)) {
    errors.push("Les tailles doivent être un tableau");
  }

  // Validation des couleurs
  if (productData.color && !Array.isArray(productData.color)) {
    errors.push("Les couleurs doivent être un tableau");
  }

  // Validation des images
  if (productData.images && !Array.isArray(productData.images)) {
    errors.push("Les images doivent être un tableau");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Validation des catégories
export const validateCategory = (categoryData) => {
  const errors = [];

  // Validation du nom
  if (!categoryData.name || typeof categoryData.name !== 'string' || categoryData.name.trim().length < 2) {
    errors.push("Le nom de la catégorie doit contenir au moins 2 caractères");
  }

  // Validation du slug (si fourni)
  if (categoryData.slug && !/^[a-z0-9-]+$/.test(categoryData.slug)) {
    errors.push("Le slug ne peut contenir que des lettres minuscules, des chiffres et des tirets");
  }

  // Validation de l'ordre
  if (categoryData.order !== undefined && (typeof categoryData.order !== 'number' || categoryData.order < 0)) {
    errors.push("L'ordre doit être un nombre positif ou zéro");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Validation des emails
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validation des mots de passe
export const validatePassword = (password) => {
  const errors = [];

  if (!password || password.length < 8) {
    errors.push("Le mot de passe doit contenir au moins 8 caractères");
  }

  if (!/(?=.*[a-z])/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins une lettre minuscule");
  }

  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins une lettre majuscule");
  }

  if (!/(?=.*\d)/.test(password)) {
    errors.push("Le mot de passe doit contenir au moins un chiffre");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Nettoyage des données d'entrée
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input.trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Supprimer les scripts
    .replace(/[<>]/g, ''); // Supprimer les balises HTML de base
};

// Validation des paramètres de pagination
export const validatePagination = (page, limit) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 12;

  return {
    page: Math.max(1, pageNum),
    limit: Math.min(Math.max(1, limitNum), 100) // Limiter à 100 items max par page
  };
};
