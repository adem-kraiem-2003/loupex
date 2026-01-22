# 🎯 Filtre Genre - Approche Optimale avec Query Parameters

## ❓ Pourquoi j'avais supprimé le filtre genre ?

### Le Problème Initial

Il y avait un **double filtrage contradictoire** qui créait de la confusion :

```tsx
// ❌ PROBLÈME : Double filtrage
// Étape 1 : Filtrage par categoryFilters
categoryFilters = ['Vetements Homme', 'Vetements Femme']
products.filter(p => categoryFilters.includes(p.category))
// → Résultat : Vêtements Homme + Femme

// Étape 2 : Re-filtrage par gender dans CategoryPage
if (gender === 'homme') {
  products.filter(p => p.gender === 'homme')
}
// → Résultat : On filtre à nouveau ce qu'on vient de filtrer !
```

**Le conflit** :
- Les produits ont `category = "Vetements Homme"` (catégorie exacte)
- Le champ `product.gender` n'était pas toujours cohérent
- On filtrait deux fois avec deux critères différents

---

## ✅ Solution Optimale : Query Parameters + Filtre UI

### Architecture Nouvelle (Meilleure)

```
URL : /catalogue?type=vetements&genre=homme

1. Lire les query params (type, genre)
2. Mapper vers categoryFilters appropriés
3. Afficher le filtre genre dans l'UI
4. Changement de filtre → Met à jour l'URL
5. URL change → Re-render avec nouveaux filtres
```

### Avantages

✅ **Query params synchronisés** - L'état est dans l'URL  
✅ **Refresh-safe** - Rechargement conserve les filtres  
✅ **Shareable URLs** - Partager un filtre spécifique  
✅ **Navigation fluide** - Pas de rechargement complet  
✅ **SEO-friendly** - URLs indexables  

---

## 🔧 Implémentation Détaillée

### 1. CategoryHeader avec Filtre Optionnel

```tsx
interface CategoryHeaderProps {
  sortBy: string;
  onSortChange: (value: string) => void;
  genderFilter?: 'all' | 'homme' | 'femme';
  onGenderChange?: (value: 'all' | 'homme' | 'femme') => void;
  showGenderFilter?: boolean; // ⭐ N'afficher que si nécessaire
  backButton?: { text: string; href: string };
}

// Le filtre n'apparaît que si showGenderFilter = true
{showGenderFilter && onGenderChange && (
  <div className="flex items-center space-x-6">
    <span>Genre :</span>
    <div className="flex space-x-4">
      {genderOptions.map(option => (
        <label key={option.value}>
          <input
            type="radio"
            value={option.value}
            checked={genderFilter === option.value}
            onChange={(e) => onGenderChange(e.target.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  </div>
)}
```

---

### 2. Page Catalogue avec Gestion Query Params

```tsx
function CatalogueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentGender, setCurrentGender] = useState<'all' | 'homme' | 'femme'>('all');

  // Lire les query params
  useEffect(() => {
    const type = searchParams.get('type') || 'all';
    const genre = searchParams.get('genre') || 'all';
    
    // Mapper genre → categoryFilters
    if (type !== 'all' && genre !== 'all') {
      const subCategories = SUBCATEGORY_MAPPING[type]?.[genre];
      // Ex: SUBCATEGORY_MAPPING['vetements']['homme'] = ['Vetements Homme']
      finalConfig.categoryFilters = subCategories;
    }
    
    setCurrentGender(genre);
  }, [searchParams]);

  // Changement de filtre → Met à jour l'URL
  const handleGenderChange = useCallback((newGender: 'all' | 'homme' | 'femme') => {
    const type = searchParams.get('type') || 'all';
    
    const newUrl = newGender === 'all'
      ? `/catalogue?type=${type}`
      : `/catalogue?type=${type}&genre=${newGender}`;
    
    router.push(newUrl); // ⭐ Navigation avec query params
  }, [searchParams, router]);

  // Afficher le filtre seulement pour vêtements/chaussures
  const showGenderFilter = (type === 'vetements' || type === 'chaussures');

  return (
    <CategoryPage
      categoryFilters={config.categoryFilters}
      genderFilter={currentGender}
      onGenderChange={handleGenderChange}
      showGenderFilter={showGenderFilter}
      {...otherProps}
    />
  );
}
```

---

### 3. Flux de Données Complet

```
┌─────────────────────────────────────────────────────────┐
│ Utilisateur clique Radio Button "Homme"                 │
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│ handleGenderChange('homme')                             │
│   → router.push('/catalogue?type=vetements&genre=homme')│
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│ URL change → useEffect() se déclenche                   │
│   → searchParams.get('genre') = 'homme'                 │
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│ Mapping : SUBCATEGORY_MAPPING['vetements']['homme']    │
│   → categoryFilters = ['Vetements Homme']               │
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│ CategoryPage filtre les produits                        │
│   products.filter(p =>                                  │
│     ['Vetements Homme'].includes(p.category)            │
│   )                                                      │
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│ Affichage uniquement Vêtements Homme                    │
│ + Radio Button "Homme" coché                            │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 Comportement de l'UI

### Cas 1 : Page Vêtements (/catalogue?type=vetements)

**Affichage** :
- Titre : "Vêtements"
- Filtre Genre : **Visible** avec 3 options (Tous, Homme, Femme)
- Radio "Tous" : **Coché**
- Produits : Vêtements Homme + Femme

**Actions** :
- Clic "Homme" → URL devient `/catalogue?type=vetements&genre=homme`
- Clic "Femme" → URL devient `/catalogue?type=vetements&genre=femme`
- Clic "Tous" → URL devient `/catalogue?type=vetements`

---

### Cas 2 : Page Vêtements Homme (/catalogue?type=vetements&genre=homme)

**Affichage** :
- Titre : "Vêtements Homme"
- Filtre Genre : **Visible** avec 3 options
- Radio "Homme" : **Coché**
- Bouton retour : **Visible** → "Retour aux vêtements"
- Produits : Vêtements Homme uniquement

**Actions** :
- Clic "Femme" → URL devient `/catalogue?type=vetements&genre=femme`
- Clic "Tous" → URL devient `/catalogue?type=vetements` (bouton retour disparaît)
- Clic bouton retour → URL devient `/catalogue?type=vetements`

---

### Cas 3 : Toute la Collection (/catalogue)

**Affichage** :
- Titre : "Toute la Collection"
- Filtre Genre : **Caché** (pas pertinent)
- Produits : Tous les produits

---

## 📊 Comparaison Approches

| Aspect | Approche Initiale (❌) | Solution Intermédiaire | Solution Optimale (✅) |
|--------|----------------------|------------------------|----------------------|
| Filtre par catégorie | ✅ | ✅ | ✅ |
| Filtre par genre | ❌ Double filtrage | ❌ Supprimé | ✅ Query params |
| UI Filtre genre | ✅ Mais bugué | ❌ Supprimé | ✅ Conditionnel |
| URLs partageables | ❌ | ✅ | ✅ |
| Refresh-safe | ❌ | ✅ | ✅ |
| Navigation fluide | ❌ | ✅ | ✅ |
| Code cohérent | ❌ | ✅ | ✅ |

---

## 🔍 Quand Afficher le Filtre Genre ?

```tsx
const showGenderFilter = 
  config.categoryFilters.length > 1 && // Plus d'une catégorie possible
  (type === 'vetements' || type === 'chaussures'); // Types pertinents

// ✅ Affiché pour :
- /catalogue?type=vetements
- /catalogue?type=chaussures
- /catalogue?type=vetements&genre=homme (permet de changer)

// ❌ Caché pour :
- /catalogue (toute la collection)
- /catalogue?type=accessoires (si pas de sous-catégories H/F)
```

---

## 🎯 Avantages de Cette Approche

### 1. **Single Source of Truth : L'URL**

```tsx
// État géré par l'URL, pas par React state
const genre = searchParams.get('genre') || 'all';

// ✅ Refresh → État conservé
// ✅ Partage URL → État transmis
// ✅ Navigation navigateur (← →) → État synchronisé
```

---

### 2. **Filtrage Cohérent**

```tsx
// Pas de double filtrage contradictoire
// UN SEUL filtre : categoryFilters

// genre='homme' → categoryFilters=['Vetements Homme']
// genre='femme' → categoryFilters=['Vetements Femme']
// genre='all' → categoryFilters=['Vetements Homme', 'Vetements Femme']
```

---

### 3. **UI Réactive et Synchronisée**

```tsx
// Le filtre UI reflète toujours l'état de l'URL
<input
  type="radio"
  value="homme"
  checked={genderFilter === 'homme'} // Synchronisé avec URL
  onChange={(e) => onGenderChange('homme')} // Met à jour URL
/>
```

---

### 4. **SEO et Analytics**

```html
<!-- URLs indexables et trackables -->
/catalogue?type=vetements              → Page vêtements tous
/catalogue?type=vetements&genre=homme  → Page vêtements homme
/catalogue?type=chaussures&genre=femme → Page chaussures femme

<!-- Google Analytics peut tracker chaque filtre -->
```

---

## 🧪 Tests

### Test 1 : Changement de Filtre

**Action** :
1. Aller sur `/catalogue?type=vetements`
2. Radio "Tous" est coché
3. Cliquer sur radio "Homme"

**Résultat attendu** :
- ✅ URL devient `/catalogue?type=vetements&genre=homme`
- ✅ Radio "Homme" est coché
- ✅ Affichage uniquement Vêtements Homme
- ✅ Bouton retour apparaît

---

### Test 2 : Refresh Page

**Action** :
1. Sur `/catalogue?type=vetements&genre=homme`
2. Appuyer F5 (refresh)

**Résultat attendu** :
- ✅ URL conservée `/catalogue?type=vetements&genre=homme`
- ✅ Radio "Homme" toujours coché
- ✅ Affichage identique (Vêtements Homme)

---

### Test 3 : Partage URL

**Action** :
1. Copier l'URL `/catalogue?type=chaussures&genre=femme`
2. Coller dans nouvel onglet

**Résultat attendu** :
- ✅ Page Chaussures Femme affichée
- ✅ Radio "Femme" coché
- ✅ Produits chaussures femme

---

## 🎓 Résumé

### Pourquoi le filtre a été supprimé initialement ?

❌ **Double filtrage contradictoire** entre `categoryFilters` et `gender`

### Pourquoi le rétablir maintenant ?

✅ **Approche query parameters** - Pas de conflit, état dans l'URL  
✅ **Meilleure UX** - Changement de genre sans revenir en arrière  
✅ **URLs partageables** - Chaque état a son URL unique  

### Différence clé

**Avant** :
```tsx
// ❌ Filtre genre APRÈS filtrage catégorie (double filtrage)
categoryFilters → filter → gender → filter
```

**Maintenant** :
```tsx
// ✅ Genre détermine categoryFilters (filtrage unique)
genre → map → categoryFilters → filter
```

---

**Cette approche combine le meilleur des deux mondes : filtrage cohérent + UX flexible ! 🎉**
