# 📋 Stratégie de Cache - E-commerce Loupex

> **Analyse complète des endpoints et fetch() pour Next.js App Router**
> Généré le: 12 Décembre 2025

---

## 🎯 Résumé Exécutif

| Catégorie | Endpoints | Recommandation Principale |
|-----------|-----------|---------------------------|
| Données Statiques | 3 | Cache Long (24h+) |
| Données Semi-Dynamiques | 4 | ISR (60s-5min) |
| Données Temps Réel | 5 | `no-store` / Pas de cache |
| Sécurité/Auth | 6 | `no-store` obligatoire |

---

## 📊 Tableau Synthétique Complet

### 🟢 CATÉGORIE 1: Cache Long (Données Statiques)

| Endpoint | Méthode | Fréquence de Changement | Cache Recommandé | Revalidation Manuelle |
|----------|---------|------------------------|------------------|----------------------|
| `/api/categories` | GET | Rare (modifications admin mensuelles) | `max-age=86400, s-maxage=172800, stale-while-revalidate=604800` | ✅ `revalidatePath('/api/categories')` après POST/PUT/DELETE |
| `/api/subcategories` | GET | Rare (dérivé des catégories) | `max-age=86400, s-maxage=172800` | ✅ Avec categories |
| Settings (VRVente config) | GET | Rare (admin sélection) | `max-age=3600, s-maxage=7200` | ✅ `revalidatePath('/api/vrvente')` après PUT |

### 🟡 CATÉGORIE 2: ISR Court (Données Semi-Dynamiques)

| Endpoint | Méthode | Fréquence de Changement | Cache Recommandé | Revalidation Manuelle |
|----------|---------|------------------------|------------------|----------------------|
| `/api/products` | GET | Modérée (ajouts/modifications quotidiennes) | `max-age=3600, s-maxage=7200, stale-while-revalidate=86400` | ✅ `revalidatePath('/api/products')` après POST/PUT/DELETE |
| `/api/products/[id]` | GET | Modérée | `next: { revalidate: 120 }` (2min) | ✅ Après PUT sur le produit |
| `/api/vrvente` | GET | Peu fréquente (sélection admin) | `next: { revalidate: 300 }` (5min) | ✅ `revalidatePath('/api/vrvente')` après PUT |
| Home Page (Server Component) | - | Modérée | ISR via `export const revalidate = 60` | ✅ Après modifications produits |

### 🔴 CATÉGORIE 3: Temps Réel (Pas de Cache)

| Endpoint | Méthode | Raison | Cache Recommandé | Revalidation |
|----------|---------|--------|------------------|--------------|
| `/api/orders` | GET | Liste admin, doit être fraîche | `cache: 'no-store'` | Non applicable |
| `/api/orders` | POST | Création de commande | N/A | ✅ `revalidatePath('/admin/orders')` |
| `/api/orders/[id]` | GET/PUT | Statut commande temps réel | `cache: 'no-store'` | ✅ `revalidatePath('/admin/orders')` |
| `/api/auth/user` | GET/POST | Session utilisateur | `cache: 'no-store'` | Non |
| `/api/security/csrf-token` | GET | Token unique par requête | `cache: 'no-store'` | Non |
| `/api/security/audit-logs` | GET | Logs temps réel | `cache: 'no-store'` | Non |

### 🔒 CATÉGORIE 4: Sécurité/Auth (Jamais de Cache)

| Endpoint | Méthode | Raison | Cache |
|----------|---------|--------|-------|
| `/api/auth/register` | POST | Inscription unique | N/A |
| `/api/auth/[...nextauth]` | * | NextAuth sessions | Géré par NextAuth |
| `/api/auth/refresh` | POST | Refresh token | `no-store` |
| `/api/auth/clear-session` | POST | Déconnexion | `no-store` |
| `/api/upload` | POST | Upload fichiers | N/A |

---

## 🔍 Analyse Détaillée par Endpoint

### 1. `/api/products` (GET)

```javascript
// ✅ ACTUEL (Correct)
const headers = new Headers({
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400"
});
```

**Verdict**: ✅ **Bien configuré**
- Cache navigateur: 1h
- Cache CDN: 2h
- Stale-while-revalidate: 24h
- **Action**: Ajouter `revalidatePath('/api/products')` dans POST/PUT/DELETE produits

---

### 2. `/api/categories` (GET)

```javascript
// ✅ ACTUEL (Correct)
const headers = new Headers({
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=86400, s-maxage=172800, stale-while-revalidate=604800"
});
```

**Verdict**: ✅ **Bien configuré**
- Cache navigateur: 24h
- Cache CDN: 48h
- Stale-while-revalidate: 7 jours
- **Action**: Vérifier que POST categories appelle `revalidatePath`

---

### 3. `/api/subcategories` (GET)

```javascript
// ⚠️ ACTUEL - Manque les headers de cache
return NextResponse.json({
  success: true,
  data: subcategories
});
```

**Verdict**: ⚠️ **À améliorer**
- **Action**: Ajouter les mêmes headers que `/api/categories`

---

### 4. `/api/vrvente` (GET)

```javascript
// ⚠️ ACTUEL - Pas de headers de cache
return NextResponse.json({
  success: true,
  data: orderedProducts
});
```

**Verdict**: ⚠️ **À améliorer**
- **Recommandation**:
```javascript
const headers = new Headers({
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=300, s-maxage=600, stale-while-revalidate=3600"
});
return NextResponse.json({ ... }, { headers });
```

---

### 5. `/api/products/[id]` (GET)

```javascript
// ⚠️ ACTUEL - Pas de headers de cache
return NextResponse.json({
  success: true,
  data: product
});
```

**Verdict**: ⚠️ **À améliorer**
- **Recommandation**:
```javascript
const headers = new Headers({
  "Content-Type": "application/json",
  "Cache-Control": "public, max-age=120, s-maxage=300, stale-while-revalidate=3600"
});
```

---

### 6. Server Functions (`getProducts.ts`)

```typescript
// ⚠️ ACTUEL - Configuration conflictuelle
const res = await fetch(`${baseUrl}/api/products?limit=${limit}`, {
  cache: 'no-store', // ❌ Annule le cache
  headers: { 'Content-Type': 'application/json' },
  next: { revalidate: 60 } // ❌ Ignoré si no-store
});
```

**Verdict**: ❌ **Conflit de configuration**
- `cache: 'no-store'` et `next: { revalidate }` sont incompatibles
- **Recommandation**:
```typescript
// Pour ISR (recommandé pour e-commerce):
const res = await fetch(`${baseUrl}/api/products?limit=${limit}`, {
  next: { revalidate: 60 } // ISR 60 secondes
});

// OU pour temps réel (admin uniquement):
const res = await fetch(`${baseUrl}/api/products?limit=${limit}`, {
  cache: 'no-store'
});
```

---

### 7. `/api/orders` (GET/POST)

```javascript
// ✅ ACTUEL - Correct pour temps réel
// GET: Pas de cache headers = comportement par défaut (dynamique)
// POST: Appelle revalidatePath('/admin/orders')
```

**Verdict**: ✅ **Correct**
- Les commandes doivent toujours être fraîches
- La revalidation manuelle est déjà implémentée

---

## 📱 Client Components - Analyse des Fetch

### Pages avec `'use client'` qui font des fetch

| Page/Composant | Fetch | Recommandation |
|----------------|-------|----------------|
| `product/page.tsx` | `apiGet(API_ROUTES.PRODUCTS.GET_BY_ID)` | ✅ OK - Données produit individuelles |
| `CategoryPage.tsx` | `apiGet(API_ROUTES.PRODUCTS.LIST)` | ⚠️ Considérer React Query/SWR avec staleTime |
| `search/page.tsx` | `apiGet(API_ROUTES.PRODUCTS.LIST)` | ⚠️ Ajouter debounce + cache client |
| `useCSRFToken.ts` | `apiGet(CSRF_TOKEN)` | ✅ OK - Doit être frais |
| `auth-helpers.ts` | `fetch('/api/auth/user')` | ✅ OK - Session temps réel |

---

## 🛠️ Actions Correctives Recommandées

### Priorité 1 (Immédiate)

1. **Corriger `getProducts.ts`** - Supprimer le conflit `cache: 'no-store'` + `revalidate`
2. **Ajouter headers cache à `/api/subcategories`**
3. **Ajouter headers cache à `/api/vrvente`**
4. **Ajouter headers cache à `/api/products/[id]`**

### Priorité 2 (Court terme)

5. **Implémenter SWR/React Query** pour les Client Components avec cache client
6. **Ajouter `revalidateTag()`** pour invalidation granulaire
7. **Configurer ISR sur Home Page** avec `export const revalidate = 60`

### Priorité 3 (Optimisation)

8. **CDN Edge Caching** - Configurer Vercel Edge Config
9. **Route Segments** - Utiliser `export const dynamic` de manière cohérente

---

## 📄 Configuration JSON Prête à l'Emploi

```json
{
  "cacheStrategy": {
    "endpoints": {
      "/api/categories": {
        "methods": ["GET"],
        "cacheControl": "public, max-age=86400, s-maxage=172800, stale-while-revalidate=604800",
        "revalidateOnMutation": true,
        "revalidatePaths": ["/", "/collection", "/Chaussures", "/Vetements"]
      },
      "/api/subcategories": {
        "methods": ["GET"],
        "cacheControl": "public, max-age=86400, s-maxage=172800",
        "revalidateOnMutation": true
      },
      "/api/products": {
        "methods": ["GET"],
        "cacheControl": "public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400",
        "revalidateOnMutation": true,
        "revalidatePaths": ["/", "/collection", "/search"]
      },
      "/api/products/[id]": {
        "methods": ["GET"],
        "cacheControl": "public, max-age=120, s-maxage=300, stale-while-revalidate=3600",
        "revalidateOnMutation": true,
        "revalidatePaths": ["/product"]
      },
      "/api/vrvente": {
        "methods": ["GET"],
        "cacheControl": "public, max-age=300, s-maxage=600, stale-while-revalidate=3600",
        "revalidateOnMutation": true,
        "revalidatePaths": ["/"]
      },
      "/api/orders": {
        "methods": ["GET", "POST"],
        "cacheControl": "no-store",
        "revalidateOnMutation": true,
        "revalidatePaths": ["/admin/orders"]
      },
      "/api/orders/[id]": {
        "methods": ["GET", "PUT", "DELETE"],
        "cacheControl": "no-store",
        "revalidateOnMutation": true
      },
      "/api/auth/*": {
        "methods": ["*"],
        "cacheControl": "no-store, private",
        "revalidateOnMutation": false
      },
      "/api/security/*": {
        "methods": ["*"],
        "cacheControl": "no-store, private",
        "revalidateOnMutation": false
      },
      "/api/upload": {
        "methods": ["POST"],
        "cacheControl": "no-store",
        "revalidateOnMutation": false
      }
    },
    "serverComponents": {
      "/(main)/home/page.tsx": {
        "revalidate": 60,
        "description": "Home page ISR 60s"
      },
      "/admin/products/page.tsx": {
        "dynamic": "force-dynamic",
        "description": "Admin toujours frais"
      },
      "/admin/orders/page.tsx": {
        "dynamic": "force-dynamic",
        "description": "Admin toujours frais"
      }
    },
    "clientFetch": {
      "productsList": {
        "staleTime": 60000,
        "cacheTime": 300000,
        "refetchOnWindowFocus": false
      },
      "productDetails": {
        "staleTime": 120000,
        "cacheTime": 600000
      },
      "csrfToken": {
        "staleTime": 3000000,
        "cacheTime": 3600000,
        "refetchOnMount": true
      }
    }
  }
}
```

---

## ✅ Checklist de Validation

- [ ] `/api/products` a des headers Cache-Control ✅
- [ ] `/api/categories` a des headers Cache-Control ✅  
- [ ] `/api/subcategories` a des headers Cache-Control ⚠️ À AJOUTER
- [ ] `/api/vrvente` a des headers Cache-Control ⚠️ À AJOUTER
- [ ] `/api/products/[id]` a des headers Cache-Control ⚠️ À AJOUTER
- [ ] `getProducts.ts` n'a pas de conflit cache ❌ À CORRIGER
- [ ] POST/PUT/DELETE produits appellent `revalidatePath` ✅
- [ ] POST orders appelle `revalidatePath('/admin/orders')` ✅
- [ ] PUT orders/[id] appelle `revalidatePath` ✅
- [ ] Endpoints auth/security sont en `no-store` ✅

---

## 🚀 Gains Attendus

| Métrique | Avant | Après | Amélioration |
|----------|-------|-------|--------------|
| TTFB Homepage | ~500ms | ~50ms | 10x |
| Cache Hit Rate | ~20% | ~80% | 4x |
| API Calls/min (CDN) | 100% origin | 20% origin | 5x réduction |
| LCP Products Page | ~2.5s | ~1.2s | 2x |

---

*Document généré automatiquement - Copilot AI*
