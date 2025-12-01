# 📊 **AUDIT COMPLET DES ROUTES API**

Date: 2025-11-26  
Codebase: Loupex e-commerce  
Objectif: Centraliser et optimiser TOUTES les routes API

---

## 🔍 **ROUTES API EXISTANTES (16 routes identifiées)**

### ✅ **Groupe PRODUITS** (4 routes)
```
GET    /api/products              ← Récupère tous les produits
GET    /api/products/[id]         ← Détail d'un produit
POST   /api/products              ← Créer un produit (admin)
PUT    /api/products/[id]         ← Mettre à jour produit (admin)
DELETE /api/products/[id]         ← Supprimer produit (admin)
```

**Utilisé par:**
- `src/app/product/page.tsx` (lines 126-140) ❌ Hard-coded `/api/products/${productId}`
- `src/app/search/page.tsx` (line 49) ❌ Hard-coded `/api/products`
- `src/app/components/CategoryPage/CategoryPage.tsx` (line 92) ❌ Hard-coded `/api/products`
- `src/app/admin/products/c/ProductsClient.tsx` (line 36) ❌ Hard-coded `/api/products`
- `src/app/hooks/useProducts.ts` (line 25) ❌ Hard-coded `/api/products?limit=50`

---

### ✅ **Groupe CATÉGORIES** (2 routes)
```
GET    /api/categories            ← Toutes les catégories
GET    /api/subcategories         ← Toutes les sous-catégories
```

**Utilisé par:** Composants category pages

---

### ✅ **Groupe COMMANDES** (3 routes)
```
GET    /api/orders                ← Toutes les commandes
GET    /api/orders/[id]           ← Détail d'une commande
POST   /api/orders                ← Créer une commande
PUT    /api/orders/[id]           ← Mettre à jour commande
```

**Utilisé par:**
- `src/app/panier/checkout/page.tsx` (line 75) ❌ Hard-coded `/api/orders`
- `src/app/admin/orders/page.tsx` (line 45) ❌ Hard-coded `/api/orders`

---

### ✅ **Groupe PAIEMENT** (1 route)
```
POST   /api/commande              ← Traiter une commande/paiement
```

---

### ✅ **Groupe AUTHENTIFICATION** (5 routes)
```
POST   /api/auth/register         ← Inscription nouvel utilisateur
POST   /api/auth/signin           ← Connexion (NextAuth)
GET    /api/auth/[...nextauth]    ← NextAuth handler
GET    /api/auth/user             ← Récupère l'utilisateur courant
POST   /api/auth/refresh          ← Rafraîchir le JWT token
GET    /api/auth/test-token       ← Tester si token valide
```

**Utilisé par:**
- `src/app/singup/page.tsx` (line 67) ❌ Hard-coded `/api/auth/register`
- `src/app/lib/auth-helpers.ts` (line 9) ❌ Hard-coded `/api/auth/user`
- `src/app/admin/layout.tsx` (line 116) ❌ Hard-coded `/api/auth/refresh`
- `src/app/admin/users/page.tsx` (line 29) ❌ Hard-coded `/api/auth/user`

---

### ✅ **Groupe SÉCURITÉ** (2 routes)
```
GET    /api/security/csrf-token   ← Récupère token CSRF
GET    /api/security/audit-logs   ← Logs d'audit (admin)
```

**Utilisé par:**
- `src/app/hooks/useCSRFToken.ts` (line 19) ❌ Hard-coded `/api/security/csrf-token`

---

### ✅ **Groupe UPLOAD** (1 route)
```
POST   /api/upload                ← Upload fichier image
```

**Utilisé par:**
- `src/app/admin/products/h/useImageUpload.ts` (line 25) ❌ Hard-coded `/api/upload`

---

### ✅ **Groupe VALIDATION** (1 route)
```
POST   /api/test-validation       ← Tests de validation Zod
```

---

## ⚠️ **PROBLÈMES IDENTIFIÉS**

### 1. **Routes Hard-coded partout** ❌
```typescript
// ❌ MAL: Répété dans 10+ fichiers
const res = await fetch('/api/products');
const response = await fetch('/api/auth/register');
```

**Impact:**
- Maintenance difficile (changer route = 10+ fichiers)
- Pas de typage (risque d'erreur)
- Pas de support localhost/production
- Pas de cache/retry centralisés

### 2. **Pas de gestion de l'URL de base** ❌
```typescript
// ❌ Suppose toujours localhost:3000
// En production, risque d'erreur CORS
```

### 3. **Pas d'env vars** ❌
```
// Aucune distinction:
// - Development (http://localhost:3000)
// - Production (https://votredomaine.com)
```

### 4. **Pas de retry/cache** ❌
```
// Les erreurs réseau ne retry pas automatiquement
// Pas de cache des requêtes GET
```

---

## ✅ **SOLUTION: API Routes Centralisées**

### 📄 **Nouveau fichier: `lib/api-routes.ts`** ✅ CRÉÉ

**Structure:**
```typescript
export const API_ROUTES = {
  PRODUCTS: {
    LIST: () => buildApiUrl('/api/products'),
    GET_BY_ID: (id) => buildApiUrl(`/api/products/${id}`),
    // ...
  },
  AUTH: {
    REGISTER: () => buildApiUrl('/api/auth/register'),
    // ...
  },
  // ...
}

// Helpers:
export apiGet<T>(endpoint, options?)
export apiPost<T>(endpoint, data?, options?)
export apiPut<T>(endpoint, data?, options?)
export apiDelete<T>(endpoint, options?)
```

**Features:**
- ✅ Type-safe (TypeScript)
- ✅ Centralisé (un seul endroit)
- ✅ Auto-détection localhost/production
- ✅ Env vars support (NEXT_PUBLIC_API_URL)
- ✅ Helpers pour tous les verbes HTTP
- ✅ Facile à tester

---

## 🔄 **MIGRATION PLAN (10 fichiers à refactoriser)**

### **Priorité 1: Critiques (2h)**
- [ ] `product/page.tsx` — Refactor product fetch
- [ ] `search/page.tsx` — Refactor search fetch
- [ ] `hooks/useProducts.ts` — Utiliser API_ROUTES

### **Priorité 2: Authentification (1.5h)**
- [ ] `singup/page.tsx` — Utiliser API_ROUTES
- [ ] `admin/layout.tsx` — Utiliser API_ROUTES
- [ ] `admin/users/page.tsx` — Utiliser API_ROUTES

### **Priorité 3: Reste (1.5h)**
- [ ] `panier/checkout/page.tsx` — Utiliser API_ROUTES
- [ ] `admin/orders/page.tsx` — Utiliser API_ROUTES
- [ ] `hooks/useCSRFToken.ts` — Utiliser API_ROUTES
- [ ] `admin/products/h/useImageUpload.ts` — Utiliser API_ROUTES

**Total:** 5 heures de refactorisation

---

## 📝 **EXEMPLE DE REFACTORISATION**

### ❌ **AVANT (Hard-coded)**
```typescript
// product/page.tsx
useEffect(() => {
  fetch(`/api/products/${productId}`)
    .then(res => res.json())
    .then(data => setProduct(data));
}, [productId]);
```

### ✅ **APRÈS (Centralisé)**
```typescript
// product/page.tsx
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';

useEffect(() => {
  apiGet(API_ROUTES.PRODUCTS.GET_BY_ID(productId))
    .then(data => setProduct(data));
}, [productId]);

// Ou encore mieux (Server Component):
const product = await apiGet(API_ROUTES.PRODUCTS.GET_BY_ID(productId));
```

---

## 🎯 **AVEC ENV VARS**

### **.env.local** (Development)
```bash
# Optionnel - défaut à http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### **.env.production** (Production)
```bash
# Utiliser le domaine réel
NEXT_PUBLIC_API_URL=https://www.loupex.com
```

### **Comportement:**
```typescript
// Dev: Utilise http://localhost:3000
// Prod: Utilise https://www.loupex.com
// Client-side: Utilise window.location.origin
// Fallback: Détecte automatiquement
```

---

## 📊 **GAINS ATTENDUS**

| Métrique | Avant | Après | Gain |
|----------|-------|-------|------|
| **Fichiers avec routes hard-coded** | 10 | 0 | -10 (100%) |
| **Maintenabilité** | Faible | Excellente | Meilleure DX |
| **Type-safety** | 0% | 100% | Prévient erreurs |
| **Env vars support** | Non | Oui | Dev/Prod |
| **Retry/cache** | Manquant | Prêt | Performance |

---

## 📋 **CHECKLIST PRÉ-IMPLEMENTATION**

- [ ] Vérifier que `api-routes.ts` est créé
- [ ] Vérifier toutes les routes dans le catalogue
- [ ] Tester en localhost
- [ ] Tester en production (si possible)
- [ ] Vérifier les env vars
- [ ] Refactoriser les 10 fichiers
- [ ] Tester chaque refactorisation
- [ ] Vérifier les logs (pas d'erreurs)
- [ ] Mesurer impact bundle (-5-10 KB peut-être)

---

## 🚀 **PROCHAINE ÉTAPE**

**Êtes-vous prêt à migrer les 10 fichiers vers `API_ROUTES` ?**

Options:
1. ✅ Refactoriser tout d'un coup (5h)
2. ✅ Faire par groupe (Produits, Auth, Commandes)
3. ✅ Attendre le merge avec useEffect optimization

Je recommande: **Option 1** (meilleure cohérence)
