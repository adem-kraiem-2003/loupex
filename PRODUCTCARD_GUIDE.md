# Guide d'utilisation - ProductCard

## 🎯 Résumé

Le composant `ProductCard` a été complètement refactorisé pour offrir une expérience moderne et professionnelle. Il inclut maintenant :

- **Détection automatique des produits "nouveaux"** basée sur la date de création (< 2 jours)
- **Boutons contextuels** qui s'adaptent selon la page
- **Gestion automatique des promotions** avec calcul du pourcentage
- **Design moderne** avec chips, couleurs visuelles et animations

## 🚀 Intégration réalisée

### ✅ Pages mises à jour

1. **`/Chaussures`** - Utilise maintenant la nouvelle ProductCard
2. **`/Vetements`** - Utilise maintenant la nouvelle ProductCard
3. **Page de démonstration** - `/demo-productcard` pour tester les fonctionnalités

### ✅ Fonctions utilitaires créées

- **`isProductNew(createdAt)`** - Détermine si un produit est nouveau (< 2 jours)
- **`generateProductTags(product)`** - Génère automatiquement les tags
- **`extractColorsFromProduct(colors)`** - Convertit les couleurs au bon format

## 🎨 Fonctionnalités principales

### 1. **Détection automatique "nouveau"**
```typescript
// Si createdAt est dans les 2 derniers jours
const productTags = generateProductTags({ 
  createdAt: product.createdAt,
  isPromotion: Boolean(product.promotionPrice)
});
// → Retourne ['new'] si le produit est récent
```

### 2. **Boutons contextuels**
- **`context="home"`** → Bouton "Voir plus"
- **`context="category"`** → Bouton "Ajouter au panier"
- **`context="product"`** → "Acheter maintenant" + "Ajouter au panier"

### 3. **Chips automatiques**
- **Rupture de stock** → Chip rouge "Rupture"
- **Promotion** → Chip vert avec pourcentage "-X%"
- **Nouveau produit** → Chip bleu "Nouveau"

### 4. **Couleurs visuelles**
- Affichage en cercles colorés (max 6 + compteur)
- Support du format `"Nom:Hex"` depuis la base de données

## 🛠️ Utilisation dans vos pages

### Exemple complet :
```typescript
import ProductCard from '../components/shared/ProductCard';
import { generateProductTags, extractColorsFromProduct } from '../utils/productUtils';

// Dans votre composant
{products.map((product) => {
  const productTags = generateProductTags({ 
    createdAt: product.createdAt,
    isPromotion: Boolean(product.promotionPrice)
  });
  const availableColors = extractColorsFromProduct(product.colors);
  const imageUrl = product.images?.[0]?.image || 'placeholder.jpg';

  return (
    <ProductCard
      key={product._id}
      title={product.name}
      price={product.price}
      promotionPrice={product.promotionPrice}
      imageUrl={imageUrl}
      stockStatus={product.inStock ? 'in-stock' : 'out-of-stock'}
      tags={productTags}
      availableColors={availableColors}
      context="category" // 'home' | 'category' | 'product'
      onAddToCart={() => addToCart(product._id)}
      onBuyNow={() => buyNow(product._id)}
      onViewMore={() => viewProduct(product._id)}
    />
  );
})}
```

## 📋 Props disponibles

| Prop | Type | Description |
|------|------|-------------|
| `title` | `string` | Nom du produit |
| `price` | `number` | Prix principal |
| `promotionPrice?` | `number` | Prix promotionnel (optionnel) |
| `imageUrl` | `string` | URL de l'image principale |
| `stockStatus` | `'in-stock' \| 'out-of-stock'` | État du stock |
| `tags?` | `string[]` | Tags personnalisés (ex: ['new', 'promotion']) |
| `availableColors?` | `string[]` | Couleurs en format hex |
| `context?` | `'home' \| 'category' \| 'product'` | Contexte pour les boutons |
| `onAddToCart?` | `() => void` | Callback ajout panier |
| `onBuyNow?` | `() => void` | Callback achat immédiat |
| `onViewMore?` | `() => void` | Callback voir plus |
| `className?` | `string` | Classes CSS supplémentaires |

## 🎉 Résultat

### ✅ Avant
- Ancienne ProductCard avec design basique
- Boutons toujours identiques
- Pas de détection automatique des nouveautés
- Gestion manuelle des promotions

### ✅ Après
- Design moderne et professionnel
- Boutons contextuels intelligents
- Détection automatique "nouveau" basée sur la date
- Chips automatiques (rupture, promotion, nouveau)
- Couleurs visuelles en cercles
- Support complet des promotions avec calcul automatique du %
- Images `object-contain` pour un rendu parfait

## 🚀 Prochaines étapes

1. **Testez** les pages `/Chaussures` et `/Vetements`
2. **Visitez** `/demo-productcard` pour voir toutes les fonctionnalités
3. **Ajustez** les styles selon vos préférences
4. **Étendez** pour d'autres pages (accueil, recherche, etc.)

## 🌟 Avantages

- **Réutilisable** sur toutes les pages
- **Maintenable** avec une API claire
- **Automatique** pour les tags et promotions
- **Professionnel** avec un design moderne
- **Flexible** avec les contextes et callbacks
