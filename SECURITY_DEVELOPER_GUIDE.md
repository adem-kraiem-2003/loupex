# 👨‍💻 Guide Développeur - Intégration Sécurité

## Quick Start

### 1️⃣ Protéger une API Route

**Avant (Non sécurisé):**
```javascript
export async function POST(request) {
  const body = await request.json();
  // Aucune vérification de sécurité ❌
  db.insert(body);
}
```

**Après (Sécurisé):**
```javascript
import { validateSecurityMiddleware } from '@/lib/security-middleware.js';

export async function POST(request) {
  const securityCheck = await validateSecurityMiddleware(request, {
    checkXSS: true,      // Vérifie XSS
    checkCSRF: true,     // Vérifie CSRF token
    checkRateLimit: true, // Vérifie rate limit
  });

  if (!securityCheck.valid) {
    return error(securityCheck.error, securityCheck.statusCode);
  }

  const body = await request.json();
  // Maintenant c'est sûr ✅
  db.insert(body);
}
```

---

### 2️⃣ Ajouter CSRF à un Formulaire React

**Avant:**
```jsx
export function ProductForm() {
  const handleSubmit = async (e) => {
    const response = await fetch('/api/products', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
  };
}
```

**Après:**
```jsx
import { useCSRFToken } from '@/hooks/useCSRFToken';

export function ProductForm() {
  const { post } = useCSRFToken();

  const handleSubmit = async (e) => {
    // Le token CSRF est automatiquement ajouté ✅
    const response = await post('/api/products', formData);
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

---

### 3️⃣ Vérifier les Logs d'Audit

```bash
# Voir tous les logs
curl http://localhost:3000/api/security/audit-logs

# Voir les tentatives XSS
curl "http://localhost:3000/api/security/audit-logs?type=xss_attempt"

# Voir les dernières 6 heures
curl "http://localhost:3000/api/security/audit-logs?hours=6"

# Voir les logs de severity=critical
curl "http://localhost:3000/api/security/audit-logs?severity=critical"
```

---

## API Reference

### validateSecurityMiddleware()

```javascript
import { validateSecurityMiddleware } from '@/lib/security-middleware.js';

const result = await validateSecurityMiddleware(request, {
  checkXSS: true,              // Vérifie les injections XSS
  checkCSRF: true,             // Vérifie le token CSRF
  checkRateLimit: true,        // Vérifie le rate limit
  rateLimit: 'api',            // Type de rate limit: 'auth', 'api', 'upload'
  logAttempts: true,           // Log les tentatives
});

// Résultat:
// {
//   valid: true,
//   error: null,
// }
// OU
// {
//   valid: false,
//   error: "Description de l'erreur",
//   statusCode: 400 | 403 | 429,
//   retryAfter: 45 (seulement pour rate limit)
// }
```

### validateXSS()

```javascript
import { validateXSS } from '@/lib/security-middleware.js';

const result = validateXSS(userInput, 'fieldName');

if (!result.valid) {
  console.log(result.error);   // Message d'erreur
  console.log(result.pattern); // Pattern qui a matché
}
```

### decodeAllEncodings()

```javascript
import { decodeAllEncodings } from '@/lib/security-middleware.js';

// Décode tous les formats d'encodage
const decoded = decodeAllEncodings('&lt;script&gt;');
console.log(decoded); // '<script>'

const decoded2 = decodeAllEncodings('&#60;script&#62;');
console.log(decoded2); // '<script>'

const decoded3 = decodeAllEncodings('\x3cscript\x3e');
console.log(decoded3); // '<script>'
```

### generateCSRFToken() / validateCSRFToken()

```javascript
import { generateCSRFToken, validateCSRFToken } from '@/lib/security-middleware.js';

// Générer un token
const token = generateCSRFToken();

// Valider un token
const result = validateCSRFToken(token);
if (result.valid) {
  console.log('Token valide');
} else {
  console.log(result.error); // 'Token CSRF invalide ou expiré'
}
```

### checkRateLimit()

```javascript
import { checkRateLimit } from '@/lib/security-middleware.js';

const ip = req.headers['x-forwarded-for'];
const result = checkRateLimit(ip, 100, 60000); // 100 req/60s

if (result.limited) {
  console.log(result.error);      // "Trop de requêtes..."
  console.log(result.retryAfter); // Secondes à attendre
} else {
  console.log(result.remaining);  // Requêtes restantes
}
```

### logSecurityEvent()

```javascript
import { logSecurityEvent, getClientIP } from '@/lib/security-middleware.js';

logSecurityEvent({
  type: 'xss_attempt',              // Type d'événement
  ip: getClientIP(request),         // IP du client
  userAgent: request.headers['user-agent'],
  endpoint: '/api/products',
  method: 'POST',
  severity: 'critical',             // 'info', 'warning', 'critical'
  details: {                        // Détails libres
    field: 'name',
    error: 'Contains script tag'
  }
});
```

### getAuditLogs() / cleanOldLogs()

```javascript
import { getAuditLogs, cleanOldLogs } from '@/lib/security-middleware.js';

// Récupérer les logs filtrés
const logs = getAuditLogs({
  type: 'xss_attempt',      // Filtrer par type
  ip: '192.168.1.1',        // Filtrer par IP
  severity: 'critical',     // Filtrer par sévérité
  hours: 24,                // Dernières 24h
});

// Nettoyer les anciens logs
const result = cleanOldLogs(24); // Supprimer > 24h
console.log(`${result.removed} logs supprimés`);
```

---

## Exemples Pratiques

### Exemple 1: API POST Sécurisée

```javascript
// src/app/api/products/route.js
import { validateSecurityMiddleware, logSecurityEvent, getClientIP } from '@/lib/security-middleware.js';

export async function POST(request) {
  try {
    const ip = getClientIP(request);
    const body = await request.json();

    // 🛡️ Vérifier sécurité
    const security = await validateSecurityMiddleware(request, {
      checkXSS: true,
      checkCSRF: true,
      checkRateLimit: true,
      rateLimit: 'api',
    });

    if (!security.valid) {
      return NextResponse.json(
        { error: security.error },
        { status: security.statusCode }
      );
    }

    // Données valides et sûres ✅
    const product = await db.products.insertOne(body);

    // 📋 Logger l'événement
    logSecurityEvent({
      type: 'product_created',
      ip,
      endpoint: '/api/products',
      method: 'POST',
      severity: 'info',
      details: { productId: product._id.toString() },
    });

    return NextResponse.json({ success: true, id: product._id }, { status: 201 });

  } catch (error) {
    console.error('Erreur:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
```

### Exemple 2: Formulaire React Sécurisé

```jsx
// components/secure-product-form.tsx
'use client';

import { useCSRFToken } from '@/hooks/useCSRFToken';
import { useState } from 'react';

export function SecureProductForm() {
  const { post, loading } = useCSRFToken();
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const formData = {
        name: e.target.name.value,
        description: e.target.description.value,
        price: parseFloat(e.target.price.value),
      };

      // Le token CSRF est automatiquement dans le header ✅
      const response = await post('/api/products', formData);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Erreur');
      }

      alert('Produit créé avec succès!');
      e.target.reset();

    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" placeholder="Nom" required disabled={loading} />
      <textarea name="description" placeholder="Description" disabled={loading} />
      <input name="price" type="number" placeholder="Prix" required disabled={loading} />
      
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      <button type="submit" disabled={loading}>
        {loading ? 'Création...' : 'Créer'}
      </button>
    </form>
  );
}
```

### Exemple 3: Checker les Logs d'Audit

```javascript
// pages/admin/security.js
import { getAuditLogs } from '@/lib/security-middleware.js';

export default async function SecurityDashboard() {
  // 🔒 À vérifier: Authentification admin

  // Récupérer les tentatives XSS des 24h
  const xssAttempts = getAuditLogs({
    type: 'xss_attempt',
    hours: 24,
    severity: 'critical'
  });

  // Récupérer les dépassements de rate limit
  const rateLimitEvents = getAuditLogs({
    type: 'rate_limit_exceeded',
    hours: 24,
  });

  return (
    <div>
      <h1>🛡️ Tableau de Bord Sécurité</h1>
      
      <section>
        <h2>⚠️ Tentatives XSS ({xssAttempts.length})</h2>
        {xssAttempts.map(log => (
          <div key={log.timestamp}>
            <p>IP: {log.ip}</p>
            <p>Endpoint: {log.endpoint}</p>
            <p>Détails: {JSON.stringify(log.details)}</p>
            <hr />
          </div>
        ))}
      </section>

      <section>
        <h2>🚫 Rate Limit Dépassés ({rateLimitEvents.length})</h2>
        {/* Même structure */}
      </section>
    </div>
  );
}
```

---

## Checklist de Sécurité

### Avant de Créer une Nouvelle API Route

- [ ] Ajouter `validateSecurityMiddleware` au POST/PUT/DELETE
- [ ] Tester avec des payloads XSS
- [ ] Ajouter logging pour les événements importants
- [ ] Vérifier le rate limit approprié
- [ ] Tester sans CSRF token (doit échouer)
- [ ] Documenter les erreurs possibles

### Avant de Créer un Nouveau Formulaire

- [ ] Utiliser `useCSRFToken` hook
- [ ] Ajouter validation client côté React
- [ ] Afficher les erreurs de sécurité à l'utilisateur
- [ ] Tester le formulaire sans token CSRF (doit échouer)
- [ ] Tester avec des payloads XSS

### Avant le Déploiement

- [ ] Tous les tests de sécurité passent ✅
- [ ] Audit logs consultables (protégés par authentification admin)
- [ ] Rate limits configurés correctement
- [ ] CSRF tokens stockés en Redis (pas en mémoire)
- [ ] Security headers vérifiés dans next.config.js

---

## Troubleshooting

### "Token CSRF invalide ou expiré"

**Cause:** Token expiré (> 1h) ou jamais généré

**Solution:**
```javascript
// Récupérer un nouveau token
const response = await fetch('/api/security/csrf-token');
const { csrfToken } = await response.json();
```

### "Trop de requêtes. Réessayez dans 45s"

**Cause:** Rate limit dépassé

**Solution:** Attendre le délai indiqué ou diminuer la fréquence des requêtes

### "Données invalides" (avec XSS détecté)

**Cause:** Contenu suspect dans les données

**Exemples à éviter:**
- `<script>alert('hi')</script>`
- `<img onerror="..."/>`
- `javascript:alert('hi')`
- `&lt;script&gt;` (encodé)
- `&#60;script&#62;` (entité)

---

## Performance & Production

### Considérations

1. **Rate Limiting en Mémoire:** Fonctionne localement, mais pas avec plusieurs instances
   - **Solution:** Utiliser Redis pour distribué

2. **CSRF Tokens en Mémoire:** Aussi limité à une instance
   - **Solution:** Redis ou session storage

3. **Audit Logs en Mémoire:** Perd les logs au redémarrage
   - **Solution:** Écrire dans MongoDB ou CloudWatch

### Configuration Production Recommandée

```javascript
// .env.production
# Redis
REDIS_URL=redis://...

# Rate Limiting
RATE_LIMIT_AUTH_MAX=5
RATE_LIMIT_API_MAX=100
RATE_LIMIT_WINDOW_MS=60000

# CSRF
CSRF_TOKEN_EXPIRY=3600000

# Audit Logging
AUDIT_LOG_ENABLED=true
AUDIT_LOG_SERVICE=cloudwatch // ou custom endpoint
```

---

## Support

Pour des questions sur la sécurité, consultez:
- `SECURITY_ADVANCED_GUIDE.md` - Guide complet
- `DEVELOPER_SECURITY_CHECKLIST.md` - Checklist de développeur
- `XSS_USAGE_GUIDE.md` - Guide XSS spécifique

---

**Dernière mise à jour:** 23 novembre 2025  
**Auteur:** Security Team  
**Status:** ✅ Production Ready
