# Composant CategoryPage - Documentation (Version Simplifiée)

## 🎯 Objectif

Le composant `CategoryPage` est un composant unifié et réutilisable pour afficher les pages de catégories de produits (Vêtements, Chaussures, etc.) avec **uniquement un système de tri** pour une expérience utilisateur épurée et performante.

## ✨ Avantages

- **Code mutualisé** : Plus de duplication entre les pages
- **Interface épurée** : Seulement un sélecteur de tri simple
- **Performance optimale** : Aucun filtre complexe qui ralentit l'interface
- **Simplicité d'utilisation** : Interface intuitive avec tri uniquement
- **Maintenance facilitée** : Un seul composant léger à maintenir

## 📁 Structure

```
src/app/components/CategoryPage/
├── CategoryPage.tsx    # Composant principal simplifié
└── index.ts           # Export simplifié
```

## 🚀 Utilisation

### Page Vêtements
```tsx
import CategoryPage from '../components/CategoryPage/CategoryPage';

export default function VetementsPage() {
  return (
    <CategoryPage
      title="Vêtements"
      categoryFilters={['Vetements']}
      maxPrice={1000}
      sizeLabel="Tailles"
      emptyMessage="Aucun vêtement ne correspond à vos critères de recherche."
    />
  );
}
```

### Page Chaussures
```tsx
import CategoryPage from '../components/CategoryPage/CategoryPage';

export default function ChaussuresPage() {
  return (
    <CategoryPage
      title="Chaussures"
      categoryFilters={['Chaussures', 'Chaussures Homme', 'Chaussures Femme']}
      maxPrice={1500}
      sizeLabel="Pointures"
      emptyMessage="Aucune chaussure ne correspond à vos critères de recherche."
    />
  );
}
```

### Page Chaussures Homme (avec bouton retour)
```tsx
import CategoryPage from '../../components/CategoryPage/CategoryPage';

export default function ChaussuresHommePage() {
  return (
    <CategoryPage
      title="Chaussures Homme"
      categoryFilters={['Chaussures Homme']}
      maxPrice={300}
      sizeLabel="Pointures"
      emptyMessage="Aucune chaussure homme ne correspond à vos critères de recherche."
      backButton={{
        text: "Retour aux chaussures",
        href: "/Chaussures"
      }}
    />
  );
}
```

## ⚙️ Props du composant

| Prop | Type | Obligatoire | Description |
|------|------|-------------|-------------|
| `title` | `string` | ✅ | Titre de la page |
| `categoryFilters` | `string[]` | ✅ | Liste des catégories à afficher |
| `maxPrice` | `number` | ✅ | **Non utilisé mais gardé pour compatibilité** |
| `showSizes` | `boolean` | ❌ | **Non utilisé mais gardé pour compatibilité** |
| `showColors` | `boolean` | ❌ | **Non utilisé mais gardé pour compatibilité** |
| `showBrands` | `boolean` | ❌ | **Non utilisé mais gardé pour compatibilité** |
| `sizeLabel` | `string` | ❌ | **Non utilisé mais gardé pour compatibilité** |
| `emptyMessage` | `string` | ❌ | Message quand aucun produit trouvé |
| `backButton` | `object` | ❌ | Configuration du bouton retour |

### backButton props
| Prop | Type | Description |
|------|------|-------------|
| `text` | `string` | Texte du bouton |
| `href` | `string` | URL de destination |

## 🎨 Interface simplifiée

### Tri uniquement
- **Plus récents** : Affichage par défaut
- **Prix croissant** : Du moins cher au plus cher
- **Prix décroissant** : Du plus cher au moins cher  
- **Nom A-Z** : Tri alphabétique

### Suppression des filtres avancés
- ❌ **Prix** : Slider de prix supprimé
- ❌ **Tailles/Pointures** : Grille de sélection supprimée
- ❌ **Couleurs** : Sélection de couleurs supprimée
- ❌ **Marques** : Liste des marques supprimée
- ❌ **Bouton Filtres** : Sidebar de filtres supprimée

### Interface modernisée
- Sélecteur de tri unique et épuré
- Affichage en grille responsive optimisé
- Navigation simplifiée et intuitive
- Performance améliorée sans filtres complexes

## 🔄 Migration réalisée

### Pages mises à jour :
- ✅ `/Vetements/page.tsx` - Utilise CategoryPage avec tri uniquement
- ✅ `/Chaussures/page.tsx` - Utilise CategoryPage avec tri uniquement
- ✅ `/Chaussures/homme/page.tsx` - Utilise CategoryPage avec bouton retour

### Code supprimé :
- ~200 lignes de code de filtrage complexe
- Interfaces et états de filtres avancés
- Logique de filtrage par prix, tailles, couleurs, marques
- Sidebar de filtres et ses composants
- Fonctions de gestion des filtres multiples

## 📈 Résultats

### Avant (Version avec filtres)
- 1 composant de ~400 lignes avec filtres complexes
- Interface lourde avec sidebar
- Logique de filtrage multiple
- Performance impactée par les calculs de filtres

### Après (Version simplifiée)
- 1 composant de ~230 lignes avec tri uniquement
- **Réduction de 42% du code du composant**
- Interface épurée et rapide
- Performance optimale avec tri simple
- UX simplifiée et intuitive

## 🚀 Extensions futures

Le composant peut facilement être étendu pour :
- Nouvelles catégories (Accessoires, etc.)
- Options de tri additionnelles
- Vues alternatives (liste/grille)
- Intégration avec système de favoris
- Mode comparaison produits

**Note** : Les filtres avancés ont été volontairement supprimés pour privilégier la simplicité et la performance. Si des filtres sont nécessaires à l'avenir, ils peuvent être réimplémentés de manière ciblée.

Le composant `CategoryPage` offre maintenant une base ultra-simple et performante pour toutes les pages de catégories de l'application e-commerce.
