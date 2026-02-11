/**
 * 🗄️ CACHE UTILITIES
 * Gestion centralisée du cache sessionStorage pour l'application
 */

export const CACHE_CONFIG = {
  // Durées de cache (en ms) - harmonisées avec les headers HTTP
  DURATIONS: {
    PRODUCTS: 3600000,      // 1h (aligné avec API Cache-Control)
    VRVENTE: 300000,        // 5min (aligné avec API Cache-Control)
    CATEGORIES: 86400000,   // 24h (aligné avec API Cache-Control)
    PRODUCT_DETAIL: 120000, // 2min (aligné avec API Cache-Control)
  },
  
  // Clés de stockage
  KEYS: {
    PRODUCTS: 'loupex_cache_products',
    VRVENTE: 'loupex_cache_vrvente',
    CATEGORIES: 'loupex_cache_categories',
    TIMESTAMPS: 'loupex_cache_timestamps',
    VERSION: 'loupex_cache_version',
  },
  
  // Version du cache (incrémenter pour invalider tout le cache)
  CURRENT_VERSION: '1.0.0',
};

/**
 * Récupère la version du cache
 */
export function getCacheVersion(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(CACHE_CONFIG.KEYS.VERSION);
  } catch {
    return null;
  }
}

/**
 * Définit la version du cache
 */
export function setCacheVersion(version: string): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(CACHE_CONFIG.KEYS.VERSION, version);
  } catch (error) {
    console.warn('[Cache] Failed to set version:', error);
  }
}

/**
 * Vérifie si le cache est à jour avec la version actuelle
 */
export function isCacheVersionValid(): boolean {
  const currentVersion = getCacheVersion();
  return currentVersion === CACHE_CONFIG.CURRENT_VERSION;
}

/**
 * Récupère les timestamps de cache
 */
function getTimestamps(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const stored = sessionStorage.getItem(CACHE_CONFIG.KEYS.TIMESTAMPS);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Met à jour le timestamp d'une clé de cache
 */
function setTimestamp(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    const timestamps = getTimestamps();
    timestamps[key] = Date.now();
    sessionStorage.setItem(CACHE_CONFIG.KEYS.TIMESTAMPS, JSON.stringify(timestamps));
  } catch (error) {
    console.warn('[Cache] Failed to set timestamp:', error);
  }
}

/**
 * Récupère les données du cache sessionStorage
 */
export function getCachedData<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  
  // Vérifier la version du cache
  if (!isCacheVersionValid()) {
    console.log('🗑️ [Cache] Version mismatch, clearing cache');
    clearAllCache();
    return null;
  }
  
  try {
    const cached = sessionStorage.getItem(key);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

/**
 * Stocke les données dans sessionStorage avec timestamp
 */
export function setCachedData<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  
  // Initialiser la version si nécessaire
  if (!isCacheVersionValid()) {
    setCacheVersion(CACHE_CONFIG.CURRENT_VERSION);
  }
  
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
    setTimestamp(key);
    console.log(`💾 [Cache] Data saved: ${key}`);
  } catch (error) {
    console.warn('[Cache] Failed to save to sessionStorage:', error);
    
    // Si quota dépassé, nettoyer le cache le plus ancien
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      clearOldestCache();
      // Réessayer
      try {
        sessionStorage.setItem(key, JSON.stringify(data));
        setTimestamp(key);
      } catch {
        console.error('[Cache] Failed even after cleanup');
      }
    }
  }
}

/**
 * Vérifie si le cache est valide pour une clé donnée
 */
export function isCacheValid(key: string, duration: number): boolean {
  if (!isCacheVersionValid()) return false;
  
  const timestamps = getTimestamps();
  const timestamp = timestamps[key];
  
  if (!timestamp) return false;
  
  const isValid = (Date.now() - timestamp) < duration;
  
  if (!isValid) {
    console.log(`⏰ [Cache] Expired: ${key}`);
  }
  
  return isValid;
}

/**
 * Invalide le cache d'une clé spécifique
 */
export function invalidateCache(key: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    sessionStorage.removeItem(key);
    
    // Supprimer le timestamp
    const timestamps = getTimestamps();
    delete timestamps[key];
    sessionStorage.setItem(CACHE_CONFIG.KEYS.TIMESTAMPS, JSON.stringify(timestamps));
    
    console.log(`🗑️ [Cache] Invalidated: ${key}`);
  } catch (error) {
    console.warn('[Cache] Failed to invalidate:', error);
  }
}

/**
 * Nettoie le cache le plus ancien (stratégie LRU simple)
 */
function clearOldestCache(): void {
  if (typeof window === 'undefined') return;
  
  const timestamps = getTimestamps();
  const entries = Object.entries(timestamps);
  
  if (entries.length === 0) return;
  
  // Trouver l'entrée la plus ancienne
  const oldest = entries.reduce((min, curr) => 
    curr[1] < min[1] ? curr : min
  );
  
  invalidateCache(oldest[0]);
  console.log(`🗑️ [Cache] Cleared oldest: ${oldest[0]}`);
}

/**
 * Nettoie tout le cache
 */
export function clearAllCache(): void {
  if (typeof window === 'undefined') return;
  
  try {
    Object.values(CACHE_CONFIG.KEYS).forEach(key => {
      sessionStorage.removeItem(key);
    });
    console.log('🗑️ [Cache] All cache cleared');
  } catch (error) {
    console.warn('[Cache] Failed to clear all cache:', error);
  }
}

/**
 * Invalide le cache des produits (à appeler après modification)
 */
export function invalidateProductsCache(): void {
  invalidateCache(CACHE_CONFIG.KEYS.PRODUCTS);
  invalidateCache(CACHE_CONFIG.KEYS.VRVENTE);
  console.log('🔄 [Cache] Products cache invalidated');
}

/**
 * Invalide le cache des catégories
 */
export function invalidateCategoriesCache(): void {
  invalidateCache(CACHE_CONFIG.KEYS.CATEGORIES);
  console.log('🔄 [Cache] Categories cache invalidated');
}

/**
 * Affiche les statistiques du cache (debug)
 */
export function getCacheStats(): {
  version: string | null;
  keys: string[];
  timestamps: Record<string, number>;
  sizes: Record<string, number>;
} {
  if (typeof window === 'undefined') {
    return { version: null, keys: [], timestamps: {}, sizes: {} };
  }
  
  const timestamps = getTimestamps();
  const keys = Object.values(CACHE_CONFIG.KEYS).filter(key => 
    sessionStorage.getItem(key) !== null
  );
  
  const sizes: Record<string, number> = {};
  keys.forEach(key => {
    const item = sessionStorage.getItem(key);
    sizes[key] = item ? new Blob([item]).size : 0;
  });
  
  return {
    version: getCacheVersion(),
    keys,
    timestamps,
    sizes,
  };
}
