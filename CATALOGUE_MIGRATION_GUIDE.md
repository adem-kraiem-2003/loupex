# 🔄 Guide de Migration - Système Catalogue

## 📋 Résumé des Changements

### ❌ Avant

```tsx
// Page Vêtements
<CategoryPage
  title="Vêtements"
  categoryFilters={['Vetements Homme', 'Vetements Femme']}
  // ... props
/>

// Filtre genre dans CategoryPage
if (gender !== 'all') {
  filtered = products.filter(p => p.gender === gender);
}

// Menu
<Link href="/Vetements?genre=homme">Homme</Link>
// ❌ Query params ignorés !
```

### ✅ Après

```tsx
// Page Vêtements (redirection)
export default function VetementsPage() {
  const router = useRouter();
  router.replace('/catalogue?type=vetements');
}

// Filtrage UNIQUEMENT par catégorie exacte
products.filter(p => categoryFilters.includes(p.category))

// Menu (inchangé, mais maintenant fonctionnel)
<Link href="/Vetements?genre=homme">Homme</Link>
// ✅ Redirige vers /catalogue?type=vetements&genre=homme
```

---

## 🗂️ Fichiers Modifiés

### Nouveaux Fichiers

| Fichier | Description |
|---------|-------------|
| `src/app/catalogue/page.tsx` | **Page catalogue générique** - Gère tous les types de produits |
| `CATALOGUE_SYSTEM_DOCUMENTATION.md` | Documentation complète du système |
| `CATALOGUE_TEST_GUIDE.md` | Guide de tests |

### Fichiers Refactorisés

| Fichier | Changements |
|---------|-------------|
| `CategoryPage.tsx` | ❌ Supprimé filtre genre<br>✅ Filtrage catégorie uniquement<br>✅ Tri séparé |
| `CategoryHeader.tsx` | ❌ Supprimé UI filtre genre<br>✅ Uniquement tri |
| `Vetements/page.tsx` | ✅ Transformé en redirection |
| `Chaussures/page.tsx` | ✅ Transformé en redirection |
| `Chaussures/homme/page.tsx` | ✅ Transformé en redirection |
| `collection/page.tsx` | ✅ Transformé en redirection |

### Fichiers Inchangés

- ✅ Navigation (`DesktopHeader`, `MobileMenu`) - Déjà compatible
- ✅ API routes
- ✅ ProductCard
- ✅ Base de données

---

## 🎯 Changements Clés

### 1. Interface CategoryPageProps

**Avant** :
```typescript
interface CategoryPageProps {
  targetedSex?: 'homme' | 'femme' | 'unisexe';
  // ...
}
```

**Après** :
```typescript
interface CategoryPageProps {
  // ❌ targetedSex supprimé
  categoryFilters: string[];  // Seul filtrage
  // ...
}
```

---

### 2. Logique de Filtrage

**Avant** :
```typescript
// Double filtrage (catégorie + genre)
const applyFilters = (list, sortBy, gender) => {
  let filtered = [...list];
  
  // 1. Filtre catégorie (au fetch)
  if (categoryFilters.length > 0) {
    filtered = filtered.filter(p => 
      categoryFilters.includes(p.category)
    );
  }
  
  // 2. Filtre genre (dans CategoryPage)
  if (gender !== 'all') {
    filtered = filtered.filter(p => 
      p.gender === gender
    );
  }
  
  // 3. Tri
  return sorted(filtered, sortBy);
};
```

**Après** :
```typescript
// Filtrage unique par catégorie
const filtered = categoryFilters.length === 0 
  ? allProducts
  : allProducts.filter(p => 
      categoryFilters.includes(p.category)
    );

// Tri séparé
const applySort = (list, sortBy) => {
  // Uniquement tri, pas de filtrage
  return sorted([...list], sortBy);
};
```

---

### 3. Configuration Centralisée

**Nouveau** : Configuration dans `/catalogue/page.tsx`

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
  }
};
```

---

### 4. Flux de Redirection

**Avant** :
```
/Vetements?genre=homme
    ↓
CategoryPage charge directement
    ↓
Filtre par categoryFilters=['Vetements Homme', 'Vetements Femme']
    ↓
Filtre par gender='homme'
    ↓
Affichage
```

**Après** :
```
/Vetements?genre=homme
    ↓
Redirection → /catalogue?type=vetements&genre=homme
    ↓
Lecture params → type='vetements', genre='homme'
    ↓
Configuration → categoryFilters=['Vetements Homme']
    ↓
CategoryPage filtre par catégorie uniquement
    ↓
Affichage
```

---

## 📊 Matrice de Compatibilité

| URL Ancienne | URL Nouvelle | Fonctionnel |
|--------------|--------------|-------------|
| `/Vetements` | `/catalogue?type=vetements` | ✅ |
| `/Vetements?genre=homme` | `/catalogue?type=vetements&genre=homme` | ✅ |
| `/Chaussures` | `/catalogue?type=chaussures` | ✅ |
| `/Chaussures/homme` | `/catalogue?type=chaussures&genre=homme` | ✅ |
| `/collection` | `/catalogue` | ✅ |

---

## 🚀 Avantages

### Performance

- **Avant** : Chaque page chargeait CategoryPage séparément
- **Après** : Code splitting optimal, redirection légère

### Maintenabilité

- **Avant** : 4 pages avec logique dupliquée
- **Après** : 1 page catalogue + redirections légères

### Extensibilité

- **Avant** : Nouvelle catégorie = nouvelle page complète
- **Après** : Nouvelle catégorie = 5 lignes de config

### Clarté

- **Avant** : Double filtrage confus (catégorie + genre)
- **Après** : Filtrage unique et clair (catégorie exacte)

---

## 🔧 Comment Ajouter une Catégorie

### Exemple : Ajouter "Accessoires"

**1. Base de données** (via Admin ou MongoDB)

```javascript
// Catégories parent
{
  name: "Accessoires",
  slug: "accessoires",
  parentCategory: null,
  ...
}

// Sous-catégories
{
  name: "Accessoires Homme",
  slug: "accessoires-homme",
  parentCategory: "Accessoires",
  ...
}

{
  name: "Accessoires Femme",
  slug: "accessoires-femme",
  parentCategory: "Accessoires",
  ...
}
```

**2. Configuration** (`/catalogue/page.tsx`)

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

**3. Page de redirection** (optionnel, `/Accessoires/page.tsx`)

```typescript
'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CategorySkeleton from '../components/CategorySkeleton';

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

**4. Navigation** (menu)

```tsx
// DesktopHeader.tsx
<div className="relative group">
  <Link href="/catalogue?type=accessoires">
    Accessoires
    <ChevronDown />
  </Link>
  <ul>
    <li>
      <Link href="/Accessoires?genre=homme">Homme</Link>
    </li>
    <li>
      <Link href="/Accessoires?genre=femme">Femme</Link>
    </li>
  </ul>
</div>
```

**C'est tout !** ✅

---

## 🧪 Validation

### Checklist Post-Migration

- [ ] Naviguer vers `/Vetements` → Redirige vers catalogue
- [ ] Menu "Vêtements → Homme" → Affiche uniquement homme
- [ ] Tri fonctionne sur toutes les pages
- [ ] Bouton retour présent sur sous-catégories
- [ ] Aucune erreur console
- [ ] Performance acceptable (< 1s)

### Tests Automatiques

```bash
# (À implémenter si nécessaire)
npm run test:catalogue
```

---

## 📞 FAQ

### Q : Pourquoi supprimer le filtre genre ?

**R** : Conflit avec les catégories de la BDD. Les produits ont déjà `category = "Vetements Homme"`, le filtre par `gender` créait une double logique contradictoire.

### Q : Les anciennes URLs fonctionnent-elles ?

**R** : Oui, toutes les pages redirigent automatiquement vers `/catalogue` avec les bons paramètres.

### Q : Comment tester rapidement ?

**R** : Voir [CATALOGUE_TEST_GUIDE.md](./CATALOGUE_TEST_GUIDE.md)

### Q : Peut-on revenir en arrière ?

**R** : Oui, mais déconseillé. Les anciennes pages sont transformées en redirections simples.

---

## 🎓 Ressources

- [Documentation Complète](./CATALOGUE_SYSTEM_DOCUMENTATION.md)
- [Guide de Test](./CATALOGUE_TEST_GUIDE.md)
- [Code Source - CategoryPage.tsx](../src/app/components/CategoryPage/CategoryPage.tsx)
- [Code Source - catalogue/page.tsx](../src/app/catalogue/page.tsx)

---

**Version** : 1.0  
**Date** : Janvier 2026  
**Statut** : ✅ Migration Complète
