/**
 * Utilitaires pour les produits
 */

/**
 * Détermine si un produit est considéré comme "nouveau"
 * Un produit est nouveau si sa date de création est dans les 2 derniers jours
 */
export function isProductNew(createdAt: string | Date): boolean {
  const productDate = new Date(createdAt);
  const now = new Date();
  const twoDaysAgo = new Date(now.getTime() - (2 * 24 * 60 * 60 * 1000)); // 2 jours en millisecondes
  
  return productDate >= twoDaysAgo;
}

/**
 * Génère les tags pour un produit basé sur ses propriétés
 */
export function generateProductTags(product: {
  createdAt?: string | Date;
  isNew?: boolean;
  isPromotion?: boolean;
}): string[] {
  const tags: string[] = [];
  
  // Vérifier si le produit est nouveau basé sur la date
  if (product.createdAt && isProductNew(product.createdAt)) {
    tags.push('new');
  }
  
  // Ou utiliser la propriété isNew si elle existe
  if (product.isNew) {
    tags.push('new');
  }
  
  // Ajouter d'autres tags selon les besoins
  if (product.isPromotion) {
    tags.push('promotion');
  }
  
  return tags;
}

/**
 * Convertit les couleurs du format "nom:hex" vers un tableau de hex
 */
export function extractColorsFromProduct(colors?: string[]): string[] {
  if (!colors) return [];
  
  return colors
    .map(colorStr => {
      const parts = colorStr.split(':');
      return parts[1]; // Récupère la partie hex
    })
    .filter(Boolean); // Supprime les valeurs undefined/null
}
