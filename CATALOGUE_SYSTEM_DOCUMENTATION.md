# 📚 Système de Catalogue Générique - Documentation Complète

## 🎯 Objectif

Transformation du système de catégories pour éliminer les **incohérences** et créer une architecture **unifiée, dynamique et scalable**.

---

## ❌ Problèmes Résolus

### Avant la refonte

1. **Double filtrage contradictoire**
   - Pages filtraient par `categoryFilters` (ex: `['Vetements Homme', 'Vetements Femme']`)
   - CategoryPage appliquait **en plus** un filtre sur `product.gender`
   - **Résultat** : Logique confuse et conflits de filtres

2. **Query params ignorés**
   - Navigation utilisait `?genre=homme` et `?genre=femme`
   - **Aucun code ne lisait ces paramètres**
   - URLs non fonctionnelles

3. **Pages dupliquées**
   - Code similaire répété dans `/Vetements`, `/Chaussures`, `/collection`
   - Maintenance difficile et risque d'incohérences

4. **Non extensible**
   - Ajouter une nouvelle catégorie nécessitait :
     - Créer une nouvelle page complète
     - Dupliquer la logique de filtrage
     - Mettre à jour manuellement tous les liens

---

## ✅ Architecture Nouvelle

### Vue d'ensemble

```
┌─────────────────────────────────────────────────────────┐
│                  Pages de Redirection                    │
│  /Vetements, /Chaussures, /collection, /Chaussures/homme│
│                          ↓                               │
│              Redirigent vers /catalogue                  │
│                 avec query params                        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│              /catalogue (Page Générique)                 │
│                                                          │
│  • Lit les query params (type, genre)                   │
│  • Applique la configuration appropriée                 │
│  • Affiche les produits filtrés                         │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│           CategoryPage (Composant Réutilisable)         │
│                                                          │
│  • Reçoit categoryFilters                               │
│  • Filtre les produits par catégorie UNIQUEMENT         │
│  • Applique le tri (pas de filtre genre)                │
└─────────────────────────────────────────────────────────┘
```

---

## 🔧 Composants Clés

### 1. `/catalogue/page.tsx` - Page Catalogue Générique

**Responsabilités** :
- Lire les query params `type` et `genre`
- Mapper les paramètres vers la configuration appropriée
- Afficher CategoryPage avec les bons filtres

**Utilisation** :

```tsx
// Tous les vêtements
/catalogue?type=vetements

// Vêtements Homme uniquement
/catalogue?type=vetements&genre=homme

// Toutes les chaussures
/catalogue?type=chaussures

// Chaussures Femme uniquement
/catalogue?type=chaussures&genre=femme

// Toute la collection
/catalogue
```

**Configuration** :

```typescript
const CATEGORY_CONFIG = {
  'vetements': {
    title: 'Vêtements',
    categoryFilters: ['Vetements Homme', 'Vetements Femme'],
    maxPrice: 1000,
    sizeLabel: 'Tailles',
    emptyMessage: '...'
  },
  'chaussures': {
    title: 'Chaussures',
    categoryFilters: ['Chaussures', 'Chaussures Homme', 'Chaussures Femme'],
    maxPrice: 1500,
    sizeLabel: 'Pointures',
    emptyMessage: '...'
  }
};

const SUBCATEGORY_MAPPING = {
  'vetements': {
    'homme': ['Vetements Homme'],
    'femme': ['Vetements Femme'],
    'all': ['Vetements Homme', 'Vetements Femme']
  },
  'chaussures': {
    'homme': ['Chaussures Homme'],
    'femme': ['Chaussures Femme'],
    'all': ['Chaussures', 'Chaussures Homme', 'Chaussures Femme']
  }
};
```

---

### 2. CategoryPage - Composant Réutilisable

**Changements** :

✅ **Supprimé** :
- Filtre par genre (`genderFilter`)
- Fonction `applyFilters` avec double filtrage
- Props `targetedSex`

✅ **Conservé** :
- Filtrage par `categoryFilters` (liste de catégories exactes)
- Tri (prix, nom, date)
- Pagination

**Interface simplifiée** :

```typescript
interface CategoryPageProps {
  title: string;
  categoryFilters: string[];
  maxPrice: number;
  showSizes?: boolean;
  showColors?: boolean;
  showBrands?: boolean;
  backButton?: {
    text: string;
    href: string;
  };
  sizeLabel?: string;
  emptyMessage?: string;
}
```

**Logique de filtrage** :

```typescript
// ✅ Filtrage UNIQUEMENT par catégorie (pas de genre)
const filtered = categoryFilters.length === 0 
  ? allProducts
  : allProducts.filter(p => categoryFilters.includes(p.category));

// ✅ Tri séparé (applySort au lieu de applyFilters)
const sorted = applySort(filtered, sortBy);
```

---

### 3. Pages de Redirection

**Rôle** : Maintenir la compatibilité des URLs existantes

**Exemples** :

```tsx
// /Vetements/page.tsx
export default function VetementsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const genre = searchParams.get('genre');
    const catalogueUrl = genre 
      ? `/catalogue?type=vetements&genre=${genre}`
      : '/catalogue?type=vetements';
    
    router.replace(catalogueUrl);
  }, [router, searchParams]);

  return <CategorySkeleton />;
}
```

**Redirections** :
- `/Vetements` → `/catalogue?type=vetements`
- `/Vetements?genre=homme` → `/catalogue?type=vetements&genre=homme`
- `/Chaussures/homme` → `/catalogue?type=chaussures&genre=homme`
- `/collection` → `/catalogue`

---

## 🚀 Extensibilité

### Ajouter une nouvelle catégorie (ex: Accessoires)

**1. Ajouter dans la base de données** :
```javascript
// Catégories MongoDB
{
  name: "Accessoires Homme",
  slug: "accessoires-homme",
  parentCategory: "Accessoires",
  ...
}
```

**2. Ajouter la configuration dans `/catalogue/page.tsx`** :

```typescript
const CATEGORY_CONFIG = {
  ...existingConfig,
  'accessoires': {
    title: 'Accessoires',
    categoryFilters: ['Accessoires Homme', 'Accessoires Femme'],
    maxPrice: 500,
    sizeLabel: 'Tailles',
    emptyMessage: 'Aucun accessoire disponible.'
  }
};

const SUBCATEGORY_MAPPING = {
  ...existingMapping,
  'accessoires': {
    'homme': ['Accessoires Homme'],
    'femme': ['Accessoires Femme'],
    'all': ['Accessoires Homme', 'Accessoires Femme']
  }
};
```

**3. (Optionnel) Créer une page de redirection** :

```bash
# Créer /Accessoires/page.tsx
```

```tsx
'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AccessoiresPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const genre = searchParams.get('genre');
    const url = genre 
      ? `/catalogue?type=accessoires&genre=${genre}`
      : '/catalogue?type=accessoires';
    router.replace(url);
  }, [router, searchParams]);

  return <CategorySkeleton />;
}
```

**4. Ajouter au menu de navigation** :

```tsx
// DesktopHeader.tsx ou MobileMenu.tsx
<Link href="/catalogue?type=accessoires">
  Accessoires
</Link>
```

**C'est tout !** ✅ Aucune modification de CategoryPage nécessaire.

---

## 📊 Flux de Navigation

### Exemple : Utilisateur clique sur "Vêtements Homme"

```
1. Utilisateur clique : 
   Menu → "Vêtements" → "Homme"

2. Lien : 
   /Vetements?genre=homme

3. Page Vetements détecte le param :
   router.replace('/catalogue?type=vetements&genre=homme')

4. Page Catalogue lit les params :
   - type = 'vetements'
   - genre = 'homme'

5. Configuration appliquée :
   - title: "Vêtements Homme"
   - categoryFilters: ['Vetements Homme']
   - backButton: { text: "Retour aux vêtements", href: "/catalogue?type=vetements" }

6. CategoryPage filtre :
   products.filter(p => p.category === 'Vetements Homme')

7. Affichage :
   Uniquement les produits avec category = "Vetements Homme"
```

---

## 🔍 Gestion des Cas Particuliers

### Cas 1 : Catégorie parent (ex: "Chaussures")

**Problème** : Certains produits ont `category: "Chaussures"` (parent), d'autres `"Chaussures Homme"` (enfant)

**Solution** :

```typescript
// Dans CATEGORY_CONFIG
'chaussures': {
  categoryFilters: ['Chaussures', 'Chaussures Homme', 'Chaussures Femme']
}

// Affiche TOUS les produits de ces 3 catégories
```

### Cas 2 : Genre non spécifié

**URL** : `/catalogue?type=vetements`

**Résultat** :
- `genre = 'all'` (par défaut)
- `categoryFilters = ['Vetements Homme', 'Vetements Femme']`
- Affiche tous les vêtements (homme + femme)

### Cas 3 : Toute la collection

**URL** : `/catalogue`

**Résultat** :
- `type = 'all'` (par défaut)
- `categoryFilters = []` (aucun filtre)
- Affiche TOUS les produits

---

## 🧪 Tests à Effectuer

### Navigation

- [ ] Menu Desktop : Vêtements → Homme ✅
- [ ] Menu Desktop : Chaussures → Femme ✅
- [ ] Menu Mobile : Vêtements → Homme ✅
- [ ] URL directe : `/catalogue?type=vetements&genre=homme` ✅
- [ ] Bouton retour : Chaussures Homme → Chaussures ✅

### Filtrage

- [ ] `/catalogue?type=vetements` → Affiche Homme + Femme ✅
- [ ] `/catalogue?type=vetements&genre=homme` → Uniquement Homme ✅
- [ ] `/catalogue` → Tous les produits ✅
- [ ] Tri par prix fonctionne ✅

### Compatibilité

- [ ] `/Vetements` redirige vers `/catalogue?type=vetements` ✅
- [ ] `/Chaussures/homme` redirige vers catalogue ✅
- [ ] Paramètres conservés après redirection ✅

---

## 📝 Checklist Migration

### Fichiers Modifiés

- ✅ `/catalogue/page.tsx` - Créé (page générique)
- ✅ `/components/CategoryPage/CategoryPage.tsx` - Refactorisé (suppression filtre genre)
- ✅ `/components/CategoryPage/CategoryHeader.tsx` - Simplifié (suppression UI genre)
- ✅ `/Vetements/page.tsx` - Transformé en redirection
- ✅ `/Chaussures/page.tsx` - Transformé en redirection
- ✅ `/Chaussures/homme/page.tsx` - Transformé en redirection
- ✅ `/collection/page.tsx` - Transformé en redirection

### Fichiers Inchangés

- ✅ Navigation (`DesktopHeader.tsx`, `MobileMenu.tsx`) - Déjà compatible
- ✅ API (`/api/products/route.js`) - Aucune modification nécessaire
- ✅ ProductCard - Fonctionne avec la nouvelle structure

---

## 🎉 Avantages de la Nouvelle Architecture

### 1. **Centralisation**
- Une seule page `/catalogue` pour toute la logique
- Aucune duplication de code

### 2. **Clarté**
- URL explicites : `/catalogue?type=vetements&genre=homme`
- Logique de filtrage unique (par catégorie uniquement)

### 3. **Extensibilité**
- Ajouter une catégorie = 5 lignes de configuration
- Pas de modification du composant principal

### 4. **Maintenabilité**
- Modification future = 1 seul fichier
- Tests simplifiés

### 5. **Performance**
- Code splitting optimal (dynamic import dans catalogue)
- Redirection légère (skeleton uniquement)

### 6. **SEO & UX**
- URLs propres et explicites
- Navigation intuitive
- Bouton retour automatique

---

## 🔄 Workflow de Développement

### Pour ajouter une nouvelle catégorie :

```bash
# 1. Ajouter dans la base de données (via Admin ou script)
# 2. Éditer /catalogue/page.tsx
# 3. (Optionnel) Créer page de redirection
# 4. Mettre à jour la navigation
# 5. Tester
```

### Pour modifier le comportement de filtrage :

```bash
# Éditer /components/CategoryPage/CategoryPage.tsx
# Tous les types de produits bénéficient automatiquement du changement
```

---

## 📖 Exemples d'URLs

| URL | Affichage |
|-----|-----------|
| `/catalogue` | Toute la collection |
| `/catalogue?type=vetements` | Tous les vêtements (H+F) |
| `/catalogue?type=vetements&genre=homme` | Vêtements Homme uniquement |
| `/catalogue?type=chaussures` | Toutes les chaussures |
| `/catalogue?type=chaussures&genre=femme` | Chaussures Femme uniquement |
| `/Vetements` | Redirige → `/catalogue?type=vetements` |
| `/Vetements?genre=homme` | Redirige → `/catalogue?type=vetements&genre=homme` |
| `/Chaussures/homme` | Redirige → `/catalogue?type=chaussures&genre=homme` |

---

## 🎓 Concepts Clés

### Séparation des Responsabilités

- **Page Catalogue** : Lit les params → Applique la config
- **CategoryPage** : Reçoit les filtres → Affiche les produits
- **API** : Retourne tous les produits → Pas de logique métier

### Filtrage en Cascade

```
Query Params (type, genre)
    ↓
Configuration (categoryFilters)
    ↓
Filtrage par catégorie exacte
    ↓
Tri (prix, nom, date)
    ↓
Affichage
```

### Single Source of Truth

- **Catégories** : Définies dans MongoDB
- **Configuration** : Centralisée dans `/catalogue/page.tsx`
- **Filtrage** : Unifié dans `CategoryPage.tsx`

---

## 🚨 Points d'Attention

### ❌ À NE PAS FAIRE

```tsx
// ❌ Ne pas recréer de filtre par genre dans CategoryPage
if (gender === 'homme') {
  filtered = products.filter(p => p.gender === 'homme');
}

// ❌ Ne pas dupliquer la logique de configuration
const VetementsConfig = { ... };
const ChaussuresConfig = { ... };

// ❌ Ne pas utiliser CategoryPage directement dans les pages
<CategoryPage categoryFilters={['Vetements Homme']} />
```

### ✅ À FAIRE

```tsx
// ✅ Utiliser les catégories exactes dans categoryFilters
categoryFilters: ['Vetements Homme', 'Vetements Femme']

// ✅ Centraliser la configuration
const CATEGORY_CONFIG = { ... };

// ✅ Utiliser la page catalogue
router.push('/catalogue?type=vetements&genre=homme');
```

---

## 📚 Ressources

- [CategoryPage.tsx](../src/app/components/CategoryPage/CategoryPage.tsx)
- [catalogue/page.tsx](../src/app/catalogue/page.tsx)
- [CategoryHeader.tsx](../src/app/components/CategoryPage/CategoryHeader.tsx)
- [DATABASE_STRUCTURE.md](./DATABASE_STRUCTURE.md) - Structure des catégories MongoDB

---

**Version** : 1.0  
**Date** : Janvier 2026  
**Auteur** : GitHub Copilot
