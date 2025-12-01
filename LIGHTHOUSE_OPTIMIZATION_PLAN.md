# 🚀 **PLAN D'OPTIMISATION - LIGHTHOUSE ISSUES**

**Date:** 27 novembre 2025  
**Source:** Lighthouse Report Analysis  
**Priority:** 🔴 CRITIQUE

---

## 📊 **ISSUES IDENTIFIÉS**

### 1️⃣ **🔴 CSS BLOQUANT LE RENDU (410ms)**

**Problème:**
```
layout.css?v=176... bloque le rendu initial
- Taille: 18.1 KiB
- Durée: 410ms
- Impact: Délai LCP (Largest Contentful Paint)
```

**Solution:**
```tsx
// layout.tsx - Optimiser le CSS
// ❌ AVANT: CSS chargé de manière synchrone
<link rel="stylesheet" href="/app/layout.css" />

// ✅ APRÈS: CSS inline critique ou chargé de manière non-bloquante
// Option 1: Inline le CSS critique
<style>{criticalCSS}</style>

// Option 2: Lazy load avec media queries
<link rel="stylesheet" href="/app/layout.css" media="print" onload="this.media='all'" />

// Option 3: Defer non-critique
<link rel="stylesheet" href="/app/layout.css" media="(prefers-color-scheme: light)" />
```

**Gains attendus:** LCP -30 à -50%

---

### 2️⃣ **🟠 LEGACY JAVASCRIPT (9.2 KiB)**

**Problème:**
```
Polyfills non-nécessaires pour navigateurs modernes:
- @babel/plugin-transform-classes
- Array.prototype.at
- Array.prototype.flat
- Object.fromEntries
- String.prototype.trimStart/trimEnd

Cible browserslist: Trop ancienne!
```

**Solution - Mettre à jour browserslist:**

```javascript
// package.json
{
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all",
      "supports es6-module"  // ← Ajouter
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

**Solution - Next.js Config:**

```javascript
// next.config.js
module.exports = {
  swcMinify: true,
  
  // ✅ Ajouter: Désactiver les polyfills non-nécessaires
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        'core-js': false,  // Désactiver core-js polyfills
      };
    }
    return config;
  },

  // ✅ Target ES2020+ (moderne)
  experimental: {
    modern: true,
  },
};
```

**Gains attendus:** Bundle -9 KiB, LCP -15%

---

### 3️⃣ **🟠 IMAGE LCP NON-OPTIMISÉE**

**Problème:**
```
Loupex Logo (bannière) n'a pas fetchpriority="high"
- Résultat: Chargement tardif
- Impact: LCP retardé
```

**Solution:**

```tsx
// components/Header.tsx ou layout.tsx
import Image from 'next/image';

// ❌ AVANT
<img 
  alt="Loupex Logo"
  src="/left-banner-image.jpg"
  className="object-cover opacity-95"
/>

// ✅ APRÈS
<Image
  alt="Loupex Logo"
  src="/left-banner-image.jpg"
  fill
  className="object-cover opacity-95"
  priority={true}           // ← Clé: Priority chargement
  fetchPriority="high"      // ← Explicite
  quality={85}              // Optim qualité/taille
/>
```

**Ou avec HTML natif:**

```tsx
<img 
  alt="Loupex Logo"
  src="/left-banner-image.jpg"
  className="object-cover opacity-95"
  fetchPriority="high"      // ← Ajouter
  decoding="async"
/>
```

**Gains attendus:** LCP -20 à -30%

---

### 4️⃣ **🟠 CHAÎNE CRITIQUE TROP LONGUE (12.156s)**

**Problème:**
```
Network dependency tree:
1. localhost (165ms, 7.21 KiB) ← HTML
   ↓
2. /?_rsc=1oqwi (12,156ms, 4.64 KiB) ← RSC Payload
   ↓
3. layout.css (203ms, 18.07 KiB) ← CSS bloquant
   ↓
4. Fonts (1,421ms x2, 79.24 KiB) ← Polices
```

**Solution - Optimiser la chaîne critique:**

```typescript
// lib/api-routes.ts - Déjà centralisé ✅
// Mais ajouter cache strategy

export async function getCachedProducts() {
  // Cache 1 heure en production
  const cache = new Map();
  const cacheKey = 'products-list';
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  const data = await apiGet(API_ROUTES.PRODUCTS.LIST());
  cache.set(cacheKey, data);
  
  return data;
}
```

```tsx
// layout.tsx - Stratégie de chargement
export const generateStaticParams = async () => {
  // Pré-générer les pages critiques
  return {
    revalidate: 3600 // Revalidate toutes les heures
  };
};

// Preload les ressources critiques
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        {/* Preload fonts critiques */}
        <link 
          rel="preload" 
          href="/fonts/main.woff2" 
          as="font" 
          type="font/woff2" 
          crossOrigin="anonymous"
        />
        
        {/* Preload styles */}
        <link 
          rel="preload" 
          href="/app/layout.css" 
          as="style"
        />
        
        {/* Preconnect à Supabase seulement si utilisé */}
        <link 
          rel="preconnect" 
          href="https://aetpndnekpnoijcatsvi.supabase.co"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

**Gains attendus:** LCP -40 à -50%

---

### 5️⃣ **🟡 PRECONNECT INUTILISÉES**

**Problème:**
```
❌ https://aetpndnekpnoijcatsvi.supabase.co/ - Unused
❌ https://fonts.googleapis.com/ - Unused  
❌ https://fonts.gstatic.com/ - Unused
```

**Solution:**

```tsx
// layout.tsx
<head>
  {/* ✅ Garder SEULEMENT les preconnect utilisées */}
  
  {/* Enlever ces inutilisées: */}
  {/* ❌ <link rel="preconnect" href="https://fonts.googleapis.com"> */}
  {/* ❌ <link rel="preconnect" href="https://fonts.gstatic.com"> */}
  {/* ❌ <link rel="preconnect" href="https://aetpndnekpnoijcatsvi.supabase.co"> */}
  
  {/* Ajouter SEULEMENT si vraiment utilisée: */}
  {/* SI tu utilises Google Fonts: */}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
  
  {/* SI tu utilises Supabase: */}
  <link rel="preconnect" href="https://aetpndnekpnoijcatsvi.supabase.co" />
</head>
```

**Gains attendus:** Latence DNS -200ms

---

## 🛠️ **CHECKLIST D'OPTIMISATION**

### Phase 1 (Urgent - 30 min)
- [ ] Ajouter `fetchPriority="high"` à l'image LCP (bannière)
- [ ] Mettre à jour browserslist pour ES2020+
- [ ] Enlever preconnect inutilisées

### Phase 2 (Important - 1h)
- [ ] Inline CSS critique ou lazy-load styles
- [ ] Preload fonts critiques
- [ ] Optimiser chaîne critique RSC

### Phase 3 (Nice-to-have - 1h30)
- [ ] Implémenter caching stratégies
- [ ] ISR (Incremental Static Regeneration) pour pages
- [ ] Code splitting supplémentaire

---

## 📈 **GAINS TOTAUX ESTIMÉS**

| Métrique | Avant | Après | Gain |
|----------|-------|-------|------|
| **LCP** | ~1.2s | ~0.6s | **-50%** ⬇️ |
| **FCP** | ~410ms | ~250ms | **-39%** ⬇️ |
| **Bundle JS** | 9.2 KiB extra | 0 | **-100%** ⬇️ |
| **Critical Path** | 12.156s | ~7s | **-42%** ⬇️ |
| **Performance Score** | ~70 | ~85+ | **+15pts** ⬆️ |

---

## 🚀 **RÉSUMÉ POUR API_ROUTES MIGRATION**

✅ **API_ROUTES system:**
- Centralisé ✅
- Type-safe ✅
- Fonctionnel ✅

❌ **Mais problèmes de perf non-liés à API_ROUTES:**
- CSS bloquant
- Legacy JS polyfills
- Image LCP non-optimisée
- Preconnect inutilisées

**Action:** Appliquer les 5 optimisations ci-dessus pour **atteindre Lighthouse 85+** 🎯

---

## 💡 **PROCHAIN APPEL À L'ACTION**

1. **Quelle phase commencer en priorité?**
   - Phase 1 (30 min) - Rapide & impactant
   - Toutes les phases (2h30) - Complet
   - Personnalisé - Selon tes priorités

2. **Besoin d'aide pour:**
   - Code modifications?
   - Configuration Next.js?
   - Testing après changements?
