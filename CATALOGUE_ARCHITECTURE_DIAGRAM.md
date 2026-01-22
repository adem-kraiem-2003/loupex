# 🏗️ Architecture Catalogue - Vue d'Ensemble

## 📐 Schéma d'Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         UTILISATEUR                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Navigation
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NAVIGATION (Menu)                           │
│                                                                  │
│  Desktop Header          Mobile Menu                             │
│  ├─ Accueil              ├─ Accueil                             │
│  ├─ Vêtements            ├─ Vêtements                           │
│  │   ├─ Homme                │   ├─ Homme                       │
│  │   └─ Femme                │   └─ Femme                       │
│  ├─ Chaussures           ├─ Chaussures                          │
│  │   ├─ Homme                │   ├─ Homme                       │
│  │   └─ Femme                │   └─ Femme                       │
│  └─ Collection           └─ Collection                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Liens
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   PAGES DE REDIRECTION                           │
│                                                                  │
│  /Vetements/page.tsx       →  /catalogue?type=vetements          │
│  /Chaussures/page.tsx      →  /catalogue?type=chaussures         │
│  /Chaussures/homme/page.tsx→  /catalogue?type=chaussures&genre=h │
│  /collection/page.tsx      →  /catalogue                         │
│                                                                  │
│  Rôle : Maintenir compatibilité URLs + Redirection légère       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ router.replace()
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   /catalogue/page.tsx                            │
│                   PAGE CATALOGUE GÉNÉRIQUE                       │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 1. Lecture Query Params                                  │   │
│  │    - const type = searchParams.get('type')               │   │
│  │    - const genre = searchParams.get('genre')             │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 2. Mapping Configuration                                 │   │
│  │    - CATEGORY_CONFIG[type] → config de base              │   │
│  │    - SUBCATEGORY_MAPPING[type][genre] → filtres          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 3. Génération Props CategoryPage                         │   │
│  │    - title: "Vêtements Homme"                            │   │
│  │    - categoryFilters: ['Vetements Homme']                │   │
│  │    - backButton: { text, href }                          │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Props
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│              CategoryPage.tsx (Composant Réutilisable)           │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 1. Fetch Produits (API)                                  │   │
│  │    GET /api/products?limit=16                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 2. Filtrage par Catégorie                                │   │
│  │    products.filter(p =>                                  │   │
│  │      categoryFilters.includes(p.category)                │   │
│  │    )                                                      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 3. Tri (applySort)                                       │   │
│  │    - Prix croissant/décroissant                          │   │
│  │    - Nom A-Z                                             │   │
│  │    - Plus récents                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ 4. Pagination                                            │   │
│  │    displayedProducts = products.slice(0, displayCount)   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Render
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         AFFICHAGE                                │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ CategoryHeader                                          │    │
│  │ ┌─────────────┐              ┌────────────────────┐    │    │
│  │ │← Retour     │              │ Tri: [Prix ▼]     │    │    │
│  │ └─────────────┘              └────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ ProductGrid                                             │    │
│  │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │    │
│  │ │ Card 1 │ │ Card 2 │ │ Card 3 │ │ Card 4 │           │    │
│  │ └────────┘ └────────┘ └────────┘ └────────┘           │    │
│  │ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐           │    │
│  │ │ Card 5 │ │ Card 6 │ │ Card 7 │ │ Card 8 │           │    │
│  │ └────────┘ └────────┘ └────────┘ └────────┘           │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │           [ Charger plus (12 produits) ]                │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Flux de Données Détaillé

### Exemple : Utilisateur clique "Vêtements → Homme"

```
┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 1 : Clic Menu                                             │
└─────────────────────────────────────────────────────────────────┘
Menu Desktop
  └─> <Link href="/Vetements?genre=homme">Homme</Link>

┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 2 : Navigation                                            │
└─────────────────────────────────────────────────────────────────┘
Browser
  └─> GET /Vetements?genre=homme

┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 3 : Page Redirection                                      │
└─────────────────────────────────────────────────────────────────┘
/Vetements/page.tsx
  ├─> useSearchParams()
  │   └─> genre = 'homme'
  │
  ├─> router.replace('/catalogue?type=vetements&genre=homme')
  │
  └─> Affichage <CategorySkeleton />

┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 4 : Catalogue Générique                                   │
└─────────────────────────────────────────────────────────────────┘
/catalogue/page.tsx
  ├─> useSearchParams()
  │   ├─> type = 'vetements'
  │   └─> genre = 'homme'
  │
  ├─> CATEGORY_CONFIG['vetements']
  │   └─> { title: 'Vêtements', categoryFilters: [...], ... }
  │
  ├─> SUBCATEGORY_MAPPING['vetements']['homme']
  │   └─> ['Vetements Homme']
  │
  └─> Génération config
      ├─> title: "Vêtements Homme"
      ├─> categoryFilters: ['Vetements Homme']
      └─> backButton: { text: "Retour aux vêtements", href: "/catalogue?type=vetements" }

┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 5 : CategoryPage                                          │
└─────────────────────────────────────────────────────────────────┘
CategoryPage.tsx
  ├─> useEffect(() => fetchProducts())
  │   └─> GET /api/products?limit=16
  │       └─> Response: [{ _id, name, category, price, ... }, ...]
  │
  ├─> Filtrage
  │   └─> products.filter(p => ['Vetements Homme'].includes(p.category))
  │       └─> Résultat: Uniquement produits "Vetements Homme"
  │
  ├─> Tri (applySort)
  │   └─> Par défaut: 'newest'
  │
  └─> Pagination
      └─> displayedProducts = filtered.slice(0, 12)

┌─────────────────────────────────────────────────────────────────┐
│ ÉTAPE 6 : Affichage                                             │
└─────────────────────────────────────────────────────────────────┘
UI
  ├─> CategoryHeader
  │   ├─> Bouton retour: "← Retour aux vêtements"
  │   └─> Sélecteur tri: "Plus récents ▼"
  │
  ├─> ProductGrid
  │   └─> ProductCard × 12
  │       ├─> Vêtement Homme 1
  │       ├─> Vêtement Homme 2
  │       └─> ...
  │
  └─> LoadMoreButton
      └─> "Charger plus (X produits)"
```

---

## 🧩 Composants et Responsabilités

### Navigation (Menu)

**Fichiers** :
- `DesktopHeader.tsx`
- `MobileMenu.tsx`

**Responsabilités** :
- Afficher les liens de navigation
- Générer les URLs avec query params

**URLs générées** :
```
/Vetements?genre=homme
/Chaussures?genre=femme
/collection
```

---

### Pages de Redirection

**Fichiers** :
- `Vetements/page.tsx`
- `Chaussures/page.tsx`
- `Chaussures/homme/page.tsx`
- `collection/page.tsx`

**Responsabilités** :
- Lire les query params (si présents)
- Rediriger vers `/catalogue` avec les bons paramètres
- Afficher skeleton pendant la redirection

**Exemple** :
```tsx
useEffect(() => {
  const genre = searchParams.get('genre');
  const url = genre 
    ? `/catalogue?type=vetements&genre=${genre}`
    : '/catalogue?type=vetements';
  router.replace(url);
}, [router, searchParams]);
```

---

### Page Catalogue Générique

**Fichier** : `catalogue/page.tsx`

**Responsabilités** :
- Lire `type` et `genre` depuis query params
- Mapper vers la configuration appropriée
- Générer les props pour CategoryPage

**Configuration** :
```typescript
CATEGORY_CONFIG = {
  'vetements': { title, categoryFilters, maxPrice, ... },
  'chaussures': { ... },
  'all': { ... }
}

SUBCATEGORY_MAPPING = {
  'vetements': {
    'homme': ['Vetements Homme'],
    'femme': ['Vetements Femme'],
    'all': ['Vetements Homme', 'Vetements Femme']
  }
}
```

---

### CategoryPage (Composant Réutilisable)

**Fichier** : `components/CategoryPage/CategoryPage.tsx`

**Responsabilités** :
- Fetch produits depuis l'API
- Filtrer par `categoryFilters` (catégories exactes)
- Appliquer le tri
- Gérer la pagination

**Props** :
```typescript
{
  title: string;
  categoryFilters: string[];
  maxPrice: number;
  backButton?: { text, href };
  sizeLabel?: string;
  emptyMessage?: string;
}
```

**Logique** :
```typescript
// Filtrage par catégorie
const filtered = categoryFilters.length === 0 
  ? allProducts
  : allProducts.filter(p => categoryFilters.includes(p.category));

// Tri
const sorted = applySort(filtered, sortBy);

// Pagination
const displayed = sorted.slice(0, displayCount);
```

---

### CategoryHeader

**Fichier** : `components/CategoryPage/CategoryHeader.tsx`

**Responsabilités** :
- Afficher le bouton retour (si présent)
- Afficher le sélecteur de tri

**Props** :
```typescript
{
  sortBy: string;
  onSortChange: (value: string) => void;
  backButton?: { text, href };
}
```

---

### ProductGrid

**Fichier** : `components/CategoryPage/ProductGrid.tsx`

**Responsabilités** :
- Afficher les ProductCard
- Gérer le message vide

---

### ProductCard

**Fichier** : `components/shared/ProductCard/ProductCard.tsx`

**Responsabilités** :
- Afficher un produit individuel
- Gérer la navigation vers page produit

---

## 📊 Matrice de Navigation

| Action Utilisateur | URL Initiale | URL Finale | Affichage |
|-------------------|--------------|------------|-----------|
| Menu → Vêtements | `/Vetements` | `/catalogue?type=vetements` | Tous vêtements (H+F) |
| Menu → Vêtements → Homme | `/Vetements?genre=homme` | `/catalogue?type=vetements&genre=homme` | Vêtements Homme uniquement |
| Menu → Chaussures | `/Chaussures` | `/catalogue?type=chaussures` | Toutes chaussures |
| Menu → Chaussures → Femme | `/Chaussures?genre=femme` | `/catalogue?type=chaussures&genre=femme` | Chaussures Femme uniquement |
| Lien direct `/collection` | `/collection` | `/catalogue` | Toute la collection |
| Bouton Retour (Vêtements Homme) | — | `/catalogue?type=vetements` | Tous vêtements |

---

## 🎯 Points Clés

### 1. Un Seul Point de Vérité : `/catalogue`

Toutes les URLs finissent par rediriger vers `/catalogue` avec les bons paramètres.

### 2. Configuration Centralisée

Toute la logique de mapping est dans `CATEGORY_CONFIG` et `SUBCATEGORY_MAPPING`.

### 3. Filtrage Unique

Seul `categoryFilters` est utilisé pour filtrer. Pas de double filtrage.

### 4. Compatibilité Totale

Les anciennes URLs fonctionnent grâce aux pages de redirection.

### 5. Extensible

Ajouter une catégorie = 5 lignes dans la configuration.

---

## 🔍 Debugging

### Vérifier les Query Params

```tsx
// Dans /catalogue/page.tsx
useEffect(() => {
  console.log('Type:', searchParams.get('type'));
  console.log('Genre:', searchParams.get('genre'));
}, [searchParams]);
```

### Vérifier le Filtrage

```tsx
// Dans CategoryPage.tsx
useEffect(() => {
  console.log('Category Filters:', categoryFilters);
  console.log('All Products:', allProducts.length);
  console.log('Filtered Products:', filtered.length);
}, [categoryFilters, allProducts, filtered]);
```

### Vérifier la Configuration

```tsx
// Dans /catalogue/page.tsx
useEffect(() => {
  console.log('Base Config:', baseConfig);
  console.log('Final Config:', finalConfig);
  console.log('Category Filters:', finalConfig.categoryFilters);
}, [config]);
```

---

**Diagramme Version** : 1.0  
**Date** : Janvier 2026
