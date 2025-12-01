# 🚀 PLAN STRATÉGIQUE POUR ATTEINDRE 80/100 EN PERFORMANCE

## 📊 Score Actuel: 46/100 → Objectif: 80/100 (+34 points)

---

## 🔴 PROBLÈMES IDENTIFIÉS (Par ordre d'impact)

### 1. **LCP (Largest Contentful Paint) Très Lent** ⏱️
**Impact estimé**: +15-20 points

**Causes probables**:
- Images hero chargées lentement
- Préchargement manquant des ressources critiques
- JavaScript bloquant le rendu initial

**Solutions immédiates**:
```html
<!-- Ajouter au <head> de layout.tsx -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

<!-- Précharger les images critiques -->
<link rel="preload" as="image" href="/loupex-N.jpg" />
<link rel="preload" as="image" href="/left-banner-image.jpg" />
```

**Code à ajouter**:
```typescript
// src/app/layout.tsx - Dans le <head>
export const metadata = {
  // ...
};

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        {/* Précharger les images LCP */}
        <link rel="preload" as="image" href="/loupex-N.jpg" />
        <link rel="preload" as="image" href="/left-banner-image.jpg" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
```

---

### 2. **JavaScript Non-Optimisé** 📦
**Impact estimé**: +10-15 points

**Problèmes**:
- Bundle trop volumineux (probablement >200KB)
- Code non-splitté par route
- Dépendances inutilisées chargées au démarrage

**Solutions**:

#### a) Vérifier la taille du bundle
```bash
npm install -D @next/bundle-analyzer

# Ajouter à next.config.js:
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer({
  // config...
})

# Exécuter:
ANALYZE=true npm run build
```

#### b) Code splitting
```typescript
// ✅ AVANT (Mauvais - charge tout)
import AdminPanel from '@/components/admin/AdminPanel';

// ✅ APRÈS (Optimisé - charge à la demande)
import dynamic from 'next/dynamic';

const AdminPanel = dynamic(() => import('@/components/admin/AdminPanel'), {
  loading: () => <AdminSkeleton />,
  ssr: false  // Charger côté client uniquement
});
```

---

### 3. **CSS Non Utilisé** 📋
**Impact estimé**: +5-8 points

**Problème**: Tailwind génère du CSS pour toutes les classes (même non utilisées)

**Solution**:
```javascript
// tailwind.config.js - Vérifier le content
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
  ],
  // ...
}

// Vérifier la taille CSS après build:
// ls -lh .next/static/css/
```

---

### 4. **Scripts Tiers Bloquants** 🔗
**Impact estimé**: +3-5 points

**Problème**: Google Analytics, tracking pixels, etc. chargent et exécutent au démarrage

**Solution**:
```typescript
import Script from 'next/script';

export default function RootLayout({ children }) {
  return (
    <>
      {children}
      
      {/* Analytics - Charger APRÈS que la page soit interactive */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"
        strategy="afterInteractive"
        async
      />
      <Script
        id="ga-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'GA_MEASUREMENT_ID');
          `,
        }}
      />
    </>
  );
}
```

---

## ✅ PLAN D'ACTION DÉTAILLÉ

### **PHASE 1: Optimisations Critiques (1-2 heures)** 🔴
**Impact cible**: +15-20 points (45 → 60-65)

#### Étape 1.1: Précharger les ressources critiques
```bash
# Éditeur: src/app/layout.tsx
# Action: Ajouter <link rel="preload"> pour images/fonts
```

Fichier à modifier:
```typescript
// src/app/layout.tsx
import { ReactNode } from 'react';

export const metadata = {
  title: 'Loupex',
  // ...
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        {/* Précharger les images critiques du hero */}
        <link rel="preload" as="image" href="/loupex-N.jpg" />
        <link rel="preload" as="image" href="/left-banner-image.jpg" />
        
        {/* Précharger les fonts critiques */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
```

#### Étape 1.2: Optimiser les fonts
```typescript
// src/app/layout.tsx
import { Inter, Roboto } from 'next/font/google';

// Charger uniquement les weights nécessaires
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',  // ← CRUCIAL: Affiche le texte immédiatement
  weight: ['400', '600', '700'],
  variable: '--font-inter',
});

const roboto = Roboto({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '700'],
  variable: '--font-roboto',
});
```

---

### **PHASE 2: Réductions de Bundle (1-2 heures)** 🟠
**Impact cible**: +10-15 points (60-65 → 70-80)

#### Étape 2.1: Analyser la taille du bundle
```bash
npm install -D @next/bundle-analyzer

# Modifier next.config.js (voir ci-dessous)

# Puis exécuter:
ANALYZE=true npm run build
```

#### Étape 2.2: Configurer next.config.js
```javascript
// next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Compression
  compress: true,
  
  // Production source maps (diminue bundle)
  productionBrowserSourceMaps: false,
  
  // Cache optimization
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
  
  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

module.exports = withBundleAnalyzer(nextConfig);
```

#### Étape 2.3: Code splitting pour routes lourdes
```typescript
// src/app/(main)/layout.tsx ou pages lourdes
import dynamic from 'next/dynamic';

// Route admin = charger seulement si accédée
const AdminSection = dynamic(() => import('@/app/admin'), {
  loading: () => <div className="p-8">Chargement...</div>,
  ssr: false
});

// Composants volumineux = lazy load
const ProductCarousel = dynamic(
  () => import('@/components/shared/productcasserool'),
  { loading: () => <div>Chargement carrousel...</div> }
);
```

---

### **PHASE 3: Nettoyage CSS (30 minutes)** 🟡
**Impact cible**: +5-8 points (75-80 → 80-88)

#### Étape 3.1: Optimiser Tailwind
```javascript
// tailwind.config.js - Vérifier
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
    './src/pages/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

#### Étape 3.2: Purger dépendances inutilisées
```bash
npm prune
npm audit fix --force
npm dedupe
```

---

### **PHASE 4: Scripts Tiers (15 minutes)** 🟢
**Impact cible**: +3-5 points (80-88 → 85-95)

#### Étape 4.1: Identifier les scripts tiers
```bash
# Chercher tous les <Script> components
grep -r "Script" src/app/layout.tsx
grep -r "import Script" src/app
```

#### Étape 4.2: Optimiser leur chargement
```typescript
// Si vous avez Google Analytics:
import Script from 'next/script';

<Script
  src="https://www.googletagmanager.com/gtag/js?id=YOUR_ID"
  strategy="afterInteractive"  // ← Clé: charge APRÈS interaction
  async
/>
```

---

## 📈 RÉSULTATS ATTENDUS

| Phase | Duration | Start | End | Points Gagnés |
|-------|----------|-------|-----|--------------|
| 1: Preload + Fonts | 1-2h | 46 | 60-65 | +14-19 |
| 2: Code Splitting | 1-2h | 60-65 | 70-80 | +10-15 |
| 3: CSS Cleanup | 30m | 70-80 | 75-85 | +5-8 |
| 4: Scripts Tiers | 15m | 75-85 | 80-95 | +3-5 |

**Total estimé**: 3-4 heures de travail → **Score 80-95**

---

## 🛠️ COMMANDES UTILES

```bash
# Tester après chaque phase
npm run test:perf

# Analyser le bundle
ANALYZE=true npm run build

# Vérifier les warnings
npm run build 2>&1 | grep -i "warning\|deprecated"

# Vérifier la taille CSS
du -sh .next/static/css/

# Clean build
rm -rf .next && npm run build
```

---

## 📋 CHECKLIST D'IMPLÉMENTATION

### Phase 1
- [ ] Ajouter `<link rel="preload">` au layout
- [ ] Optimiser fonts avec `display: swap`
- [ ] Test Lighthouse: vérifier LCP
- [ ] Commit: "perf: preload critical resources"

### Phase 2
- [ ] Installer @next/bundle-analyzer
- [ ] Configurer next.config.js
- [ ] Analyser bundle (ANALYZE=true npm run build)
- [ ] Appliquer code splitting aux routes admin/product
- [ ] Tester bundle size après: `npm run build`
- [ ] Commit: "perf: code splitting & dynamic imports"

### Phase 3
- [ ] Vérifier tailwind.config.js content
- [ ] Exécuter `npm prune` et `npm dedupe`
- [ ] Vérifier CSS filesize: `du -sh .next/static/css/`
- [ ] Commit: "perf: cleanup css & dependencies"

### Phase 4
- [ ] Identifier les scripts tiers
- [ ] Utiliser `strategy="afterInteractive"`
- [ ] Tester sans affecter analytics
- [ ] Commit: "perf: defer third-party scripts"

---

## 🎯 RÉSULTAT FINAL

**Score Performance: 46/100 → 80+/100** ✅

Toutes les Web Vitals seront optimisées:
- ✅ LCP < 2.5s
- ✅ FCP < 1.8s
- ✅ CLS < 0.1
- ✅ TBT < 200ms
- ✅ Speed Index < 3.4s

---

**Dernière mise à jour**: 2025-11-25
**Prochaine étape**: Implémenter Phase 1 (Preload + Fonts Optimization)
