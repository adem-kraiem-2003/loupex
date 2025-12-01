/**
 * Middleware de sécurité centralisé pour toutes les APIs
 * Gère: XSS, CSRF, Rate Limiting, Audit Logging
 */

// ============================================================================
// 1. XSS PROTECTION - Décodage et détection des encodages cachés
// ============================================================================

export function decodeAllEncodings(str) {
  if (!str) return str;
  
  let decoded = str;
  let previousDecoded = '';
  let iterations = 0;
  const maxIterations = 10;
  
  while (decoded !== previousDecoded && iterations < maxIterations) {
    previousDecoded = decoded;
    iterations++;
    
    // Décoder les entités HTML numériques décimales
    decoded = decoded.replace(/&#(\d+);/g, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 10));
      } catch {
        return _;
      }
    });
    
    // Décoder les entités HTML numériques hexadécimales
    decoded = decoded.replace(/&#x([0-9a-fA-F]+);/g, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les entités HTML nommées
    const htmlEntities = {
      '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"',
      '&apos;': "'", '&#039;': "'", '&nbsp;': ' ', '&equals;': '=',
      '&colon;': ':', '&slash;': '/',
    };
    
    for (const [entity, char] of Object.entries(htmlEntities)) {
      decoded = decoded.replace(new RegExp(entity, 'g'), char);
    }
    
    // Décoder les échappements hexadécimaux JavaScript
    decoded = decoded.replace(/\\x([0-9a-fA-F]{2})/gi, (_, hex) => {
      try {
        return String.fromCharCode(parseInt(hex, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les échappements Unicode
    decoded = decoded.replace(/\\u([0-9a-fA-F]{4})/gi, (_, code) => {
      try {
        return String.fromCharCode(parseInt(code, 16));
      } catch {
        return _;
      }
    });
    
    // Décoder les échappements octaux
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
 * Valide une chaîne pour détecter les patterns XSS
 */
export function validateXSS(str, fieldName = 'field') {
  if (!str || typeof str !== 'string') {
    return { valid: true, error: null };
  }
  
  const decoded = decodeAllEncodings(str);
  
  // Patterns XSS dangereux
  const xssPatterns = [
    /<script/i,
    /on\w+\s*=/i,
    /javascript:/i,
    /<iframe/i,
    /<embed/i,
    /<object/i,
    /<form/i,
    /eval\s*\(/i,
    /expression\s*\(/i,
  ];
  
  for (const pattern of xssPatterns) {
    if (pattern.test(decoded)) {
      return {
        valid: false,
        error: `${fieldName} contient du contenu suspect (XSS détecté)`,
        pattern: pattern.toString(),
      };
    }
  }
  
  return { valid: true, error: null };
}

/**
 * Valide un objet complet pour XSS (récursif)
 */
export function validateObjectXSS(obj, excludeFields = []) {
  const errors = [];
  
  for (const [key, value] of Object.entries(obj)) {
    if (excludeFields.includes(key)) continue;
    
    if (typeof value === 'string') {
      const validation = validateXSS(value, key);
      if (!validation.valid) {
        errors.push(validation.error);
      }
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      const nested = validateObjectXSS(value, excludeFields);
      errors.push(...nested);
    }
  }
  
  return errors;
}

// ============================================================================
// 2. CSRF PROTECTION - Tokens CSRF
// ============================================================================

// Utiliser globalThis pour persister entre les recompilations en dev
// @ts-ignore
const csrfTokens = globalThis.__csrfTokens || (globalThis.__csrfTokens = new Map());

/**
 * Génère un token CSRF
 */
export function generateCSRFToken() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const token = require('crypto').randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 3600000; // 1 heure
  csrfTokens.set(token, expiresAt);
  console.log(`🔐 Token CSRF généré: ${token.substring(0, 10)}... (${csrfTokens.size} tokens actifs)`);
  return token;
}

/**
 * Valide un token CSRF
 */
export function validateCSRFToken(token) {
  console.log(`🔍 Validation CSRF: ${token?.substring(0, 10)}... (${csrfTokens.size} tokens en mémoire)`);
  
  if (!token || !csrfTokens.has(token)) {
    console.log(`❌ Token non trouvé dans la Map`);
    return { valid: false, error: 'Token CSRF invalide ou expiré' };
  }
  
  const expiresAt = csrfTokens.get(token);
  if (Date.now() > expiresAt) {
    csrfTokens.delete(token);
    console.log(`❌ Token expiré`);
    return { valid: false, error: 'Token CSRF expiré' };
  }
  
  // ✅ Ne pas supprimer le token - le garder jusqu'à expiration
  // Cela permet de réutiliser le même token pour plusieurs requêtes
  
  return { valid: true, error: null };
}

/**
 * Middleware CSRF pour POST/PUT/DELETE
 */
export function verifyCRSF(req) {
  // Récupérer le token du header (Next.js App Router utilise Headers API)
  let token = null;
  
  // Vérifier si c'est un objet Headers (Next.js App Router)
  if (req.headers && typeof req.headers.get === 'function') {
    token = req.headers.get('x-csrf-token');
  } else if (req.headers) {
    // Fallback pour les objets simples
    token = req.headers['x-csrf-token'];
  }
  
  // Aussi vérifier dans le body si disponible
  if (!token && req.body?.csrfToken) {
    token = req.body.csrfToken;
  }
  
  if (!token) {
    return { valid: false, error: 'Token CSRF manquant' };
  }
  
  return validateCSRFToken(token);
}

// ============================================================================
// 3. RATE LIMITING - Limiter les tentatives
// ============================================================================

// Utiliser globalThis pour persister entre les recompilations en dev
// @ts-ignore
const rateLimitStore = globalThis.__rateLimitStore || (globalThis.__rateLimitStore = new Map());

/**
 * Middleware Rate Limiting
 */
export function checkRateLimit(ip, maxRequests = 100, windowMs = 60000) {
  const now = Date.now();
  let record = rateLimitStore.get(ip);
  
  if (!record || now > record.resetTime) {
    // Nouvelle fenêtre
    rateLimitStore.set(ip, {
      count: 1,
      resetTime: now + windowMs,
    });
    return { limited: false, remaining: maxRequests - 1 };
  }
  
  record.count++;
  
  if (record.count > maxRequests) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);
    return {
      limited: true,
      remaining: 0,
      retryAfter,
      error: `Trop de requêtes. Réessayez dans ${retryAfter}s`,
    };
  }
  
  return { limited: false, remaining: maxRequests - record.count };
}

// Rate limiting spécifiques par endpoint
export const RATE_LIMITS = {
  auth: { maxRequests: 5, windowMs: 60000 }, // 5 tentatives par minute
  api: { maxRequests: 100, windowMs: 60000 }, // 100 requêtes par minute
  upload: { maxRequests: 20, windowMs: 60000 }, // 20 uploads par minute
};

// ============================================================================
// 4. AUDIT LOGGING - Enregistrer les tentatives suspectes
// ============================================================================

export const auditLogs = [];

/**
 * Log une action suspecte
 */
export function logSecurityEvent(event) {
  const log = {
    timestamp: new Date().toISOString(),
    type: event.type, // 'xss_attempt', 'csrf_failure', 'rate_limit', etc.
    ip: event.ip,
    userAgent: event.userAgent,
    endpoint: event.endpoint,
    method: event.method,
    details: event.details,
    severity: event.severity || 'info', // 'info', 'warning', 'critical'
  };
  
  auditLogs.push(log);
  
  // En production: envoyer à un service de logging
  if (event.severity === 'critical') {
    console.error('🚨 CRITICAL SECURITY EVENT:', log);
  } else if (event.severity === 'warning') {
    console.warn('⚠️ SECURITY WARNING:', log);
  } else {
    console.log('📋 Security Event:', log);
  }
  
  return log;
}

/**
 * Récupère les logs d'audit (avec filtrage optionnel)
 */
export function getAuditLogs(filter = {}) {
  let logs = [...auditLogs];
  
  if (filter.type) logs = logs.filter(l => l.type === filter.type);
  if (filter.ip) logs = logs.filter(l => l.ip === filter.ip);
  if (filter.severity) logs = logs.filter(l => l.severity === filter.severity);
  if (filter.hours) {
    const cutoff = Date.now() - (filter.hours * 3600000);
    logs = logs.filter(l => new Date(l.timestamp) > cutoff);
  }
  
  return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Nettoie les anciens logs (>24h)
 */
export function cleanOldLogs(hoursOld = 24) {
  const cutoff = Date.now() - (hoursOld * 3600000);
  const before = auditLogs.length;
  
  auditLogs.splice(0, auditLogs.length, ...auditLogs.filter(
    l => new Date(l.timestamp) > cutoff
  ));
  
  return { removed: before - auditLogs.length, remaining: auditLogs.length };
}

// ============================================================================
// 5. HELPER - Extraire IP du request
// ============================================================================

export function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0] ||
         req.headers['x-real-ip'] ||
         req.socket?.remoteAddress ||
         'unknown';
}

// ============================================================================
// 6. HELPER - Réponse standardisée d'erreur
// ============================================================================

export function createErrorResponse(statusCode, message, details = null) {
  return {
    statusCode,
    body: {
      error: message,
      ...(details && { details }),
      timestamp: new Date().toISOString(),
    },
  };
}

// ============================================================================
// 7. MIDDLEWARE COMPLET - Validation sécurité pour requête
// ============================================================================

export async function validateSecurityMiddleware(req, options = {}) {
  const {
    checkXSS = true,
    checkCSRF = false, // Seulement pour POST/PUT/DELETE
    checkRateLimitEnabled = true,
    rateLimit = 'api',
    logAttempts = true,
  } = options;
  
  const ip = getClientIP(req);
  const method = req.method;
  const endpoint = req.url;
  const userAgent = req.headers['user-agent'] || 'unknown';
  const body = req.body || {};
  
  // 1. Vérifier Rate Limit
  if (checkRateLimitEnabled) {
    const limit = RATE_LIMITS[rateLimit] || RATE_LIMITS.api;
    const limitCheck = checkRateLimit(ip, limit.maxRequests, limit.windowMs);
    
    if (limitCheck.limited) {
      if (logAttempts) {
        logSecurityEvent({
          type: 'rate_limit_exceeded',
          ip,
          userAgent,
          endpoint,
          method,
          severity: 'warning',
          details: { remaining: 0 },
        });
      }
      return {
        valid: false,
        error: limitCheck.error,
        statusCode: 429,
        retryAfter: limitCheck.retryAfter,
      };
    }
  }
  
  // 2. Vérifier CSRF pour mutations
  if (checkCSRF && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    const csrfCheck = verifyCRSF(req);
    if (!csrfCheck.valid) {
      if (logAttempts) {
        logSecurityEvent({
          type: 'csrf_failure',
          ip,
          userAgent,
          endpoint,
          method,
          severity: 'critical',
          details: { error: csrfCheck.error },
        });
      }
      return { valid: false, error: csrfCheck.error, statusCode: 403 };
    }
  }
  
  // 3. Vérifier XSS
  if (checkXSS && Object.keys(body).length > 0) {
    const xssErrors = validateObjectXSS(body, ['files', 'imageData', 'password']);
    if (xssErrors.length > 0) {
      if (logAttempts) {
        logSecurityEvent({
          type: 'xss_attempt',
          ip,
          userAgent,
          endpoint,
          method,
          severity: 'critical',
          details: { errors: xssErrors.slice(0, 3) }, // Limiter à 3 pour pas spammer les logs
        });
      }
      return {
        valid: false,
        error: 'Données invalides',
        statusCode: 400,
        details: xssErrors,
      };
    }
  }
  
  return { valid: true, error: null };
}
