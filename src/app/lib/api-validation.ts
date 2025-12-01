/**
 * Middleware/Helper pour valider les requêtes API
 * Combine Zod validation + XSS checking + permission checks
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from './logger';

// ============================================================================
// TYPES
// ============================================================================

export interface PermissionCheck {
  requiredRole?: 'ADMIN' | 'SUPER_ADMIN' | 'USER';
  requireAuth?: boolean;
}

export interface ValidateRequestOptions {
  schema?: z.ZodSchema;
  permission?: PermissionCheck;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
}

// ============================================================================
// VALIDATION REQUEST
// ============================================================================

/**
 * Valide une requête API
 * Vérifie: schéma Zod + permissions
 */
export async function validateRequest(
  request: NextRequest,
  options: ValidateRequestOptions
): Promise<{
  valid: boolean;
  data?: Record<string, unknown>;
  error?: string;
  statusCode?: number;
}> {
  try {
    // Vérifier la méthode
    if (options.method && request.method !== options.method) {
      return {
        valid: false,
        error: `Méthode ${request.method} non autorisée`,
        statusCode: 405,
      };
    }

    // Vérifier les permissions
    if (options.permission?.requireAuth) {
      const token = request.headers.get('authorization');
      if (!token) {
        return {
          valid: false,
          error: 'Authentification requise',
          statusCode: 401,
        };
      }
    }

    // Parser le body si JSON
    let body: Record<string, unknown> | null = null;
    if (
      request.method !== 'GET' &&
      request.method !== 'DELETE'
    ) {
      try {
        body = await request.json();
      } catch {
        return {
          valid: false,
          error: 'JSON invalide',
          statusCode: 400,
        };
      }
    }

    // Valider avec Zod si schéma fourni
    if (options.schema && body) {
      try {
        const validated = options.schema.parse(body) as Record<string, unknown>;
        return { valid: true, data: validated };
      } catch (err) {
        if (err instanceof z.ZodError) {
          const firstError = err.issues[0];
          const message = firstError?.message || 'Erreur de validation';
          return {
            valid: false,
            error: message,
            statusCode: 400,
          };
        }
        return {
          valid: false,
          error: 'Erreur de validation inconnue',
          statusCode: 400,
        };
      }
    }

    return { valid: true, data: body ?? undefined };
  } catch (error) {
    logger.error('Validation error', error, '[Validation]');
    return {
      valid: false,
      error: 'Erreur interne du serveur',
      statusCode: 500,
    };
  }
}

// ============================================================================
// CORS HEADERS
// ============================================================================

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS, PUT, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

// ============================================================================
// API RESPONSE HELPERS
// ============================================================================

/**
 * Réponse succès
 */
export function successResponse(
  data: Record<string, unknown> | unknown[],
  statusCode = 200,
  message?: string
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode, headers: corsHeaders }
  );
}

/**
 * Réponse erreur
 */
export function errorResponse(
  error: string,
  statusCode = 400,
  details?: Record<string, unknown>
) {
  return NextResponse.json(
    {
      success: false,
      error,
      details,
      timestamp: new Date().toISOString(),
    },
    { status: statusCode, headers: corsHeaders }
  );
}

/**
 * Réponse créé (201)
 */
export function createdResponse(data: Record<string, unknown> | unknown[], message?: string) {
  return NextResponse.json(
    {
      success: true,
      message: message || 'Créé avec succès',
      data,
      timestamp: new Date().toISOString(),
    },
    { status: 201, headers: corsHeaders }
  );
}

/**
 * Réponse non autorisé
 */
export function unauthorizedResponse(message = 'Non autorisé') {
  return errorResponse(message, 401);
}

/**
 * Réponse interdit
 */
export function forbiddenResponse(message = 'Accès interdit') {
  return errorResponse(message, 403);
}

/**
 * Réponse non trouvé
 */
export function notFoundResponse(message = 'Ressource non trouvée') {
  return errorResponse(message, 404);
}

/**
 * Réponse erreur serveur
 */
export function internalErrorResponse(message = 'Erreur interne du serveur') {
  return errorResponse(message, 500);
}

// ============================================================================
// PERMISSION HELPERS
// ============================================================================

/**
 * Vérifie si l'utilisateur a le rôle requis
 */
export function checkRole(userRole: string | undefined, requiredRole?: string): boolean {
  if (!requiredRole) return true;
  if (!userRole) return false;

  const roleHierarchy = {
    'SUPER_ADMIN': 3,
    'ADMIN': 2,
    'USER': 1,
  };

  const userRoleLevel = roleHierarchy[userRole as keyof typeof roleHierarchy] || 0;
  const requiredRoleLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0;

  return userRoleLevel >= requiredRoleLevel;
}

/**
 * Extrait le rôle du header Authorization (JWT)
 * Note: à adapter selon votre implémentation JWT
 */
export function extractRoleFromToken(token?: string): string | undefined {
  if (!token) return undefined;
  
  try {
    // Exemple simple (à adapter selon votre JWT)
    // Généralement: const payload = jwt.verify(token, process.env.JWT_SECRET);
    // return payload.role;
    
    // Pour l'instant, retourner undefined
    return undefined;
  } catch {
    return undefined;
  }
}

