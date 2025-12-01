# 🚀 GUIDE D'OPTIMISATION DE PERFORMANCE - Score 45→80

## 📊 Diagnostic Initial
- **Score actuel**: 45/100 ❌ (Critique)
- **Score objectif**: 80/100 ✅
- **Amélioration nécessaire**: +35 points

---

## 🔴 PROBLÈMES PRIORITAIRES (Impact >100ms)

### 1. ❌ LCP (Largest Contentful Paint) - Très Lent
**Symptôme**: L'élément le plus grand met trop longtemps à s'afficher
**Causes probables**:
- Images trop volumineuses sans optimisation
- JavaScript bloquant le rendu
- Pas de priorité sur les images critiques

**Solutions**:
```typescript
// ✅ AVANT (Mauvais)
<Image src="/large-hero.jpg" alt="hero" />

// ✅ APRÈS (Optimisé)
<Image 
  src="/large-hero.jpg" 
  alt="hero"
  priority={true}              // Charge immédiatement
  sizes="100vw"               // Responsive
  quality={80}                // Compression
  placeholder="blur"          // Affiche blur en attendant
  blurDataURL={blurDataUrl}   // Blur placeholder
/>
```

**Actions immédiates**:
```bash
# 1. Ajouter priority aux images LCP
grep -r "Image" src/app/components/*.tsx | grep -v priority

# 2. Optimiser taille des héros images
# Utiliser WebP + JPEG fallback
# Limiter taille: max 200KB par image
```

---

### 2. ❌ FCP (First Contentful Paint) - Retardé
**Symptôme**: Premier pixel s'affiche tardivement
**Causes probables**:
- Trop de JavaScript chargé au démarrage
- Fonts bloquantes
- CSS non critique

**Solutions**:
```javascript
// Optimiser fonts Next.js
// Dans layout.tsx:
import { Inter, Roboto } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',              // ← Affiche fallback immédiatement
  variable: '--font-inter',
});
```

**Actions**:
```json
// next.config.js - Activer compression
{
  compress: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false
}
```

---

### 3. ❌ JavaScript Bloquant
**Problème**: Scripts bloquent le parsing du HTML
**Solutions**:

```tsx
// Script tiers (Analytics, Ads, etc.)
import Script from 'next/script';

<Script 
  src="https://cdn.example.com/tracker.js"
  strategy="afterInteractive"  // ← Charge APRÈS interaction
  async
/>

// Autres options:
// - "beforeInteractive": Avant rendu (critique uniquement)
// - "lazyOnload": Quand page est inactive
```

---

## 🟠 OPTIMISATIONS MOYENNES (Impact 20-100ms)

### 4. Images Non Optimisées
**Problème**: Images envoyées en trop haute résolution
**Action**:
```typescript
// Vérifier et appliquer SmartImage partout
// Dans tous les fichiers:
// - src/app/components/**/*.tsx
// - src/app/(main)/**/*.tsx

// Utiliser le composant optimisé:
import SmartImage from '@/components/SmartImage';

<SmartImage 
  src={imagePath}
  alt="description"
  imageType="product"  // "logo" | "hero" | "product" | "thumbnail"
/>
```

**Checklist images**:
- ✅ Toutes images Next.js Image component
- ✅ Sizes responsive appliqués
- ✅ Quality optimisée (70-90)
- ✅ loading="lazy" sauf pour LCP
- ✅ Conversion WebP actif

### 5. Code Splitting Insuffisant
**Problème**: Bundle global trop volumineux
**Solutions**:

```typescript
// Lazy load routes lourdes
import dynamic from 'next/dynamic';

// Dans layout.tsx pour routes admin/product
const AdminPanel = dynamic(() => import('@/components/admin/AdminPanel'), {
  loading: () => <LoadingSkeleton />,
  ssr: false  // Charger côté client uniquement
});

// Lazy load composants lourds
const ProductCarousel = dynamic(
  () => import('@/components/ProductCarousel'),
  { loading: () => <CarouselSkeleton /> }
);
```

### 6. CSS Non Utilisé
**Problème**: Tailwind génère tout le CSS (même inutilisé)
**Actions**:
```javascript
// tailwind.config.js - Vérifier content
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',  // Doit matcher tous fichiers
    './src/app/**/*.{js,ts,jsx,tsx}'
  ],
  // Purger CSS de production automatiquement
}

// Vérifier CSS généré:
// npm run build && du -sh .next/static/css/
```

---

## 🟡 OPTIMISATIONS SUPPLÉMENTAIRES (Impact <20ms)

### 7. Caching Stratégie
```typescript
// next.config.js
module.exports = {
  headers: async () => [
    {
      source: '/images/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable'  // 1 an
        }
      ]
    },
    {
      source: '/_next/static/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable'
        }
      ]
    }
  ]
}
```

### 8. Compression Gzip/Brotli
```javascript
// next.config.js - Déjà activé par défaut
// Vérifier avec:
// curl -I -H "Accept-Encoding: gzip, deflate" http://localhost:3000
```

### 9. Dédupliquer Dépendances
```bash
# Vérifier dépendances inutilisées
npm audit --audit-level=low

# Analyser bundle size
npm install -D webpack-bundle-analyzer
# Ajouter à build script
```

---

## 📋 PLAN D'ACTION PAR ÉTAPES

### Phase 1: Critique (This Week) 🔴
Temps estimé: 2-3 heures | Impact: ~10-15 points

- [ ] **Ajouter `priority` aux images LCP**
  ```bash
  # Identifier pages lentes
  node analyze-performance.js http://localhost:3000
  ```

- [ ] **Optimiser fonts**
  ```typescript
  // dans src/app/layout.tsx
  const inter = Inter({ display: 'swap' });
  ```

- [ ] **Defer scripts non-critiques**
  ```typescript
  // Audit: chercher tous <Script> en beforeInteractive
  grep -r "beforeInteractive" src/
  ```

### Phase 2: Important (Week 2) 🟠
Temps estimé: 3-4 heures | Impact: ~15-20 points

- [ ] **Code splitting routes admin/product**
  ```bash
  # Créer lazy-loaded versions
  ```

- [ ] **Vérifier configuration Tailwind**
  ```bash
  npm run build
  # Vérifier taille CSS générée
  ```

- [ ] **Appliquer SmartImage partout**
  ```bash
  find src -name "*.tsx" -exec grep -l "Image " {} \;
  ```

### Phase 3: Maintenance (Week 3) 🟡
Temps estimé: 2 heures | Impact: ~5-10 points

- [ ] **Configurer caching headers**
- [ ] **Vérifier compression**
- [ ] **Monitoring continu avec Lighthouse**

---

## 🛠️ OUTILS DE DIAGNOSTIC

### Exécuter Analyses
```bash
# Analyse détaillée performance
node analyze-performance.js http://localhost:3000

# Test régulier
npm run test:perf

# Vérifier bundle size
npm install -D @next/bundle-analyzer
```

### Chrome DevTools
1. Ouvrir DevTools (F12)
2. Onglet Performance
3. Enregistrer page load
4. Analyser:
   - FCP (premier paint)
   - LCP (plus grand élément)
   - INP (interaction)
   - CLS (layout shift)

---

## 📊 RÉFÉRENCES CIBLES

| Métrique | Actuel | Cible | Status |
|----------|--------|-------|--------|
| LCP | ? | < 2.5s | 🔴 |
| FCP | ? | < 1.8s | 🔴 |
| CLS | ? | < 0.1 | ✅ |
| TBT | ? | < 200ms | 🔴 |
| Speed Index | ? | < 3.4s | 🔴 |

---

## 💡 RESSOURCES

- [Next.js Performance](https://nextjs.org/learn/seo/performance)
- [Web Vitals Guide](https://web.dev/vitals/)
- [Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [Lighthouse Metrics](https://web.dev/lighthouse-metrics/)

---

**Dernière mise à jour**: 2025-11-25
**Prochain checkup recommandé**: Après implémentation Phase 1
