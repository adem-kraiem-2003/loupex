/**
 * Utilitaire de sanitization pour prévenir les attaques XSS
 * Fournit des fonctions pour nettoyer les entrées utilisateur
 */

import { logger } from './logger';
const ALLOWED_TAGS = {
  b: {},
  i: {},
  strong: {},
  em: {},
  p: { class: true },
  br: {},
  ul: {},
  ol: { start: true },
  li: {},
  h1: {},
  h2: {},
  h3: {},
  h4: {},
  h5: {},
  h6: {},
  blockquote: {},
  a: { href: true, title: true, target: true, rel: true },
};

const ALLOWED_ATTRIBUTES = {
  class: true,
  href: true,
  title: true,
  target: true,
  rel: true,
  start: true,
};

/**
 * Nettoie une chaîne HTML en supprimant les scripts et éléments dangereux
 * Fonctionne côté serveur ET client
 */
export function sanitizeHTML(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') {
    return '';
  }

  // Créer un parser pour le serveur (Node.js)
  if (typeof window === 'undefined') {
    // Serveur: utiliser une approche basique regex
    return sanitizeHTMLServer(dirty);
  }

  // Client: utiliser DOMPurify si disponible
  try {
    // @ts-expect-error - DOMPurify may be undefined at runtime
    if (typeof DOMPurify !== 'undefined') {
      // @ts-expect-error - DOMPurify type not available
      return DOMPurify.sanitize(dirty, { 
        ALLOWED_TAGS: Object.keys(ALLOWED_TAGS),
        ALLOWED_ATTR: Object.keys(ALLOWED_ATTRIBUTES),
        FORCE_BODY: false,
        SANITIZE_DOM: true,
        IN_PLACE: false,
      });
    }
  } catch {
    logger.warn('DOMPurify not available - using basic sanitization', {}, '[Sanitize]');
  }

  return sanitizeHTMLServer(dirty);
}

/**
 * Sanitization côté serveur - approche basique
 * Supprime les balises script et on* attributes
 */

function sanitizeHTMLServer(dirty: string): string {
  // Supprimer les balises script
  let clean = dirty.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Supprimer les attributs event (onclick, onerror, etc.)
  clean = clean.replace(/\s*on\w+\s*=\s*["']?[^"']*["']?/gi, '');

  // Supprimer les protocoles javascript:
  clean = clean.replace(/javascript:/gi, '');

  // Supprimer les balises iframe et embed
  clean = clean.replace(/<(iframe|embed|object)[^>]*>.*?<\/\1>/gi, '');

  // Échapper les caractères HTML dangereux en dehors des balises de texte
  // Déjà fait par React par défaut, mais par sécurité...
  
  return clean.trim();
}

/**
 * Nettoie le texte brut en supprimant les caractères de contrôle
 */
export function sanitizeText(text: string): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // Supprimer les caractères de contrôle (sauf retour à la ligne)
  return text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

/**
 * Valide et nettoie une description de produit
 */
export function validateAndSanitizeDescription(description: string): {
  valid: boolean;
  sanitized: string;
  errors: string[];
} {
  const errors: string[] = [];
  let sanitized = description || '';

  // Vérifier la longueur maximale
  const MAX_LENGTH = 5000;
  if (sanitized.length > MAX_LENGTH) {
    errors.push(`La description ne doit pas dépasser ${MAX_LENGTH} caractères`);
    sanitized = sanitized.substring(0, MAX_LENGTH);
  }

  // Sanitizer le HTML
  sanitized = sanitizeHTML(sanitized);

  // Vérifier qu'il reste du contenu
  if (!sanitized.trim()) {
    errors.push('La description ne peut pas être vide après sanitization');
  }

  return {
    valid: errors.length === 0,
    sanitized,
    errors,
  };
}

/**
 * Valide et nettoie un nom de produit
 */
export function validateAndSanitizeName(name: string): {
  valid: boolean;
  sanitized: string;
  errors: string[];
} {
  const errors: string[] = [];
  let sanitized = (name || '').trim();

  // Vérifier que ce n'est pas vide
  if (!sanitized) {
    errors.push('Le nom du produit ne peut pas être vide');
  }

  // Vérifier la longueur
  const MIN_LENGTH = 3;
  const MAX_LENGTH = 200;

  if (sanitized.length < MIN_LENGTH) {
    errors.push(`Le nom doit avoir au moins ${MIN_LENGTH} caractères`);
  }

  if (sanitized.length > MAX_LENGTH) {
    errors.push(`Le nom ne doit pas dépasser ${MAX_LENGTH} caractères`);
    sanitized = sanitized.substring(0, MAX_LENGTH);
  }

  // Nettoyer le texte
  sanitized = sanitizeText(sanitized);

  // Vérifier qu'il n'y a pas de caractères suspectés
  if (/[<>\"'`]/.test(sanitized)) {
    errors.push('Le nom contient des caractères non autorisés');
    sanitized = sanitized.replace(/[<>\"'`]/g, '');
  }

  return {
    valid: errors.length === 0,
    sanitized,
    errors,
  };
}

/**
 * Valide et nettoie une URL
 */
export function validateAndSanitizeURL(url: string): {
  valid: boolean;
  sanitized: string;
  errors: string[];
} {
  const errors: string[] = [];
  let sanitized = (url || '').trim();

  if (!sanitized) {
    errors.push('L\'URL ne peut pas être vide');
  }

  try {
    // Vérifier que c'est une URL valide
    const urlObj = new URL(sanitized, 'http://localhost');
    
    // Vérifier que le protocole est autorisé
    if (!['http:', 'https:', 'data:'].includes(urlObj.protocol)) {
      errors.push('Protocole non autorisé. Utilisez http, https ou data');
    }

    // Vérifier qu'il n'y a pas de javascript:
    if (sanitized.includes('javascript:')) {
      errors.push('Les URLs javascript ne sont pas autorisées');
      sanitized = '';
    }
  } catch {
    errors.push('URL invalide');
  }

  return {
    valid: errors.length === 0,
    sanitized,
    errors,
  };
}

/**
 * Encode les caractères HTML spéciaux
 */
export function encodeHTML(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Type pour les résultats de validation
 */
export interface ValidationResult {
  valid: boolean;
  sanitized: string;
  errors: string[];
}
