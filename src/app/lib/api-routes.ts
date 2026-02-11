/**
 * 🌐 API ROUTES CONFIGURATION
 * 
 * ✅ Gère TOUTES les routes API en un seul endroit
 * ✅ Fonctionne en localhost ET production
 * ✅ Basé sur les env vars (NEXT_PUBLIC_API_URL)
 * ✅ Type-safe avec TypeScript
 * ✅ Facile à tester et à maintenir
 */

/**
 * Récupère l'URL de base de l'API
 * - Localhost: http://localhost:3000
 * - Production: https://votredomaine.com
 */
function getApiBaseUrl(): string {
  // 1. Côté client: utiliser window.location.origin (le plus fiable)
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  // 2. Utiliser NEXT_PUBLIC_API_URL si disponible
  if (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }

  // 3. Vercel: utiliser VERCEL_URL
  if (typeof process !== 'undefined' && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  // 4. Default: localhost
  return 'http://localhost:3000';
}

/**
 * Construit une URL API complète
 */
function buildApiUrl(endpoint: string): string {
  const baseUrl = getApiBaseUrl();
  // Éviter les double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${cleanEndpoint}`;
}

/**
 * 📋 CATALOGUE CENTRALISÉ DE TOUTES LES ROUTES API
 */
export const API_ROUTES = {
  // ======== PRODUITS ========
  PRODUCTS: {
    LIST: () => buildApiUrl('/api/products'),
    GET_BY_ID: (id: string) => buildApiUrl(`/api/products/${id}`),
    CREATE: () => buildApiUrl('/api/products'),
    UPDATE: (id: string) => buildApiUrl(`/api/products/${id}`),
    DELETE: (id: string) => buildApiUrl(`/api/products/${id}`),
  },

  // ======== VR VENTE (Top Ventes sélectionnées par admin) ========
  VRVENTE: {
    GET: () => buildApiUrl('/api/vrvente'),
    UPDATE: () => buildApiUrl('/api/vrvente'),
    DELETE: () => buildApiUrl('/api/vrvente'),
  },

  // ======== CATÉGORIES ========
  CATEGORIES: {
    LIST: () => buildApiUrl('/api/categories'),
  },

  // ======== SOUS-CATÉGORIES ========
  SUBCATEGORIES: {
    LIST: () => buildApiUrl('/api/subcategories'),
  },

  // ======== COMMANDES ========
  ORDERS: {
    LIST: () => buildApiUrl('/api/orders-v2'),
    GET_BY_ID: (id: string) => buildApiUrl(`/api/orders-v2/${id}`),
    CREATE: () => buildApiUrl('/api/orders-v2'),
    UPDATE: (id: string) => buildApiUrl(`/api/orders-v2/${id}`),
  },

  // ======== PAIEMENTS ========
  COMMANDE: {
    CREATE: () => buildApiUrl('/api/commande'),
  },

  // ======== AUTHENTIFICATION ========
  AUTH: {
    REGISTER: () => buildApiUrl('/api/auth/register'),
    LOGIN: () => buildApiUrl('/api/auth/signin'),
    LOGOUT: () => buildApiUrl('/api/auth/signout'),
    USER: () => buildApiUrl('/api/auth/user'),
    REFRESH: () => buildApiUrl('/api/auth/refresh'),
    TEST_TOKEN: () => buildApiUrl('/api/auth/test-token'),
    NEXTAUTH: () => buildApiUrl('/api/auth/[...nextauth]'),
  },

  // ======== SÉCURITÉ ========
  SECURITY: {
    CSRF_TOKEN: () => buildApiUrl('/api/security/csrf-token'),
    AUDIT_LOGS: () => buildApiUrl('/api/security/audit-logs'),
  },

  // ======== UPLOAD ========
  UPLOAD: {
    FILE: () => buildApiUrl('/api/upload'),
  },

  // ======== VALIDATION ========
  VALIDATION: {
    TEST: () => buildApiUrl('/api/test-validation'),
  },
} as const;

/**
 * Options par défaut pour tous les fetch
 */
export const DEFAULT_FETCH_OPTIONS: RequestInit = {
  headers: {
    'Content-Type': 'application/json',
  },
  credentials: 'include', // Pour les cookies de session
};

/**
 * Helper pour faire des requêtes GET
 * @param endpoint - URL complète (de API_ROUTES) ou endpoint relatif
 */
export async function apiGet<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Si l'endpoint est déjà une URL complète (commence par http), on l'utilise directement
  const url = endpoint.startsWith('http') ? endpoint : buildApiUrl(endpoint);
  
  console.log('🌐 [apiGet] Fetching URL:', url);
  console.log('🌐 [apiGet] Base URL used:', getApiBaseUrl());
  
  // 🔧 FIX: Ajouter un timeout global de 30 secondes
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  
  try {
    // Pour GET, on ne peut pas avoir de body - enlever les options qui incluent body
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { body: _, ...getOptions } = options;
    
    const response = await fetch(url, {
      ...DEFAULT_FETCH_OPTIONS,
      method: 'GET',
      ...getOptions,
      signal: controller.signal, // 🔧 FIX: Ajouter signal pour timeout
    });

    console.log('🌐 [apiGet] Response status:', response.status, response.ok ? '✅' : '❌');

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    console.log('🌐 [apiGet] Response data preview:', JSON.stringify(data).slice(0, 200));
    
    return data;
  } catch (error) {
    // 🔧 FIX: Gérer erreur de timeout explicitement
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout (30s exceeded)');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId); // 🔧 FIX: Nettoyer le timeout
  }
}

/**
 * Helper pour faire des requêtes POST
 * @param endpoint - URL complète (de API_ROUTES) ou endpoint relatif
 */
export async function apiPost<T = unknown>(
  endpoint: string,
  data?: unknown,
  options: RequestInit = {}
): Promise<T> {
  // Si l'endpoint est déjà une URL complète (commence par http), on l'utilise directement
  const url = endpoint.startsWith('http') ? endpoint : buildApiUrl(endpoint);
  
  // 🔧 FIX: Ajouter un timeout global de 30 secondes
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  
  try {
    const response = await fetch(url, {
      ...DEFAULT_FETCH_OPTIONS,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
      signal: controller.signal, // 🔧 FIX: Ajouter signal pour timeout
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({})) as { message?: string };
      throw new Error(error.message || `API Error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout (30s exceeded)');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Helper pour faire des requêtes PUT
 * @param endpoint - URL complète (de API_ROUTES) ou endpoint relatif
 */
export async function apiPut<T = unknown>(
  endpoint: string,
  data?: unknown,
  options: RequestInit = {}
): Promise<T> {
  // Si l'endpoint est déjà une URL complète (commence par http), on l'utilise directement
  const url = endpoint.startsWith('http') ? endpoint : buildApiUrl(endpoint);
  
  // 🔧 FIX: Ajouter un timeout global de 30 secondes
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  
  try {
    const response = await fetch(url, {
      ...DEFAULT_FETCH_OPTIONS,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
      signal: controller.signal, // 🔧 FIX: Ajouter signal pour timeout
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout (30s exceeded)');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Helper pour faire des requêtes DELETE
 * @param endpoint - URL complète (de API_ROUTES) ou endpoint relatif
 */
export async function apiDelete<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Si l'endpoint est déjà une URL complète (commence par http), on l'utilise directement
  const url = endpoint.startsWith('http') ? endpoint : buildApiUrl(endpoint);
  
  // 🔧 FIX: Ajouter un timeout global de 30 secondes
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  
  try {
    const response = await fetch(url, {
      ...DEFAULT_FETCH_OPTIONS,
      method: 'DELETE',
      ...options,
      signal: controller.signal, // 🔧 FIX: Ajouter signal pour timeout
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timeout (30s exceeded)');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * 📊 DEBUG: Affiche toutes les routes configurées
 */
export function debugApiRoutes() {
  console.log('🔗 API Routes Configurées:');
  console.log('Base URL:', getApiBaseUrl());
  console.log('Routes:', API_ROUTES);
}

const apiRoutesModule = {
  getApiBaseUrl,
  buildApiUrl,
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  API_ROUTES,
};

export default apiRoutesModule;
