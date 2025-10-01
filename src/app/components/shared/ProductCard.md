# ProductCard Component

Un composant de carte d'article réutilisable et professionnel pour l'affichage des produits.

## Fonctionnalités

### 🎨 **Design Professionnel**
- Interface épurée et moderne
- Thème cohérent avec espacement optimal
- Transitions fluides et animations subtiles
- Support des modes grille et liste

### 🛒 **Fonctionnalités E-commerce**
- Bouton "Ajouter au panier" intégré
- Affichage des couleurs disponibles (pastilles colorées)
- Affichage des tailles/pointures
- Badge de stock (rupture)
- Prix mis en évidence

### ⚡ **Performance & UX**
- Gestion des clics séparés (carte vs bouton)
- Images avec fallback automatique
- Hover effects optimisés
- Support TypeScript complet

## Props

```typescript
interface ProductCardProps {
  product: {
    _id: string;
    name: string;
    price: number;
    brand?: string;
    images: Array<{ color: string; image: string }>;
    inStock: boolean;
    colors?: string[];
    sizes?: string[];
  };
  onProductClick: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  viewMode?: 'grid' | 'list';
  showAddToCart?: boolean;
}
```

## Utilisation

```typescript
import { ProductCard } from '../components/shared';

// Dans votre composant
<ProductCard
  product={product}
  onProductClick={handleViewProduct}
  onAddToCart={handleAddToCart}
  viewMode="grid"
  showAddToCart={true}
/>
```

## Modes d'Affichage

### Vue Grille
- Format carré avec bouton overlay au hover
- Optimisé pour les grilles de produits
- Bouton "Ajouter" apparaît au survol

### Vue Liste
- Format horizontal avec bouton fixe
- Informations étendues
- Bouton "Ajouter au panier" toujours visible

## Styles & Responsive

- **Mobile First**: Optimisé pour tous les écrans
- **Tailwind CSS**: Classes utilitaires pour une maintenance facile
- **Transitions**: Animations fluides pour une UX premium
- **Accessibility**: Support des lecteurs d'écran et navigation clavier
