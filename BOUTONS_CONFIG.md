# Configuration des boutons ProductCard

## 🎯 Rappel des contextes disponibles

### 1. `context="home"` 
- **Bouton affiché** : "Voir plus" avec icône œil
- **Cas d'usage** : Page d'accueil, pages catégories pour navigation
- **Action** : Redirige vers la page produit

### 2. `context="category"`
- **Bouton affiché** : "Ajouter au panier" 
- **Cas d'usage** : Pages de listing produits pour achat rapide
- **Action** : Ajoute directement au panier

### 3. `context="product"`
- **Boutons affichés** : 
  - "Acheter maintenant" (bouton principal)
  - "Ajouter au panier" (bouton secondaire)
- **Cas d'usage** : Page produit détaillée
- **Actions** : Achat immédiat ou ajout panier

## ✅ Modification effectuée

Dans vos pages `/Chaussures` et `/Vetements`, j'ai changé :

```tsx
// AVANT
context="category"  // → Bouton "Ajouter au panier"

// APRÈS  
context="home"      // → Bouton "Voir plus"
```

## 🎛️ Options alternatives

### Si vous voulez les deux boutons :
```tsx
<ProductCard
  context="product"
  onBuyNow={() => buyNow(product._id)}
  onAddToCart={() => addToCart(product._id)}
/>
```

### Si vous voulez revenir à "Ajouter au panier" :
```tsx
<ProductCard
  context="category"
  onAddToCart={() => addToCart(product._id)}
/>
```

### Configuration par défaut recommandée :
```tsx
<ProductCard
  context="home"        // Pour navigation
  onViewMore={() => viewProduct(product._id)}
  onAddToCart={() => addToCart(product._id)}
/>
```

Maintenant vos pages affichent le bouton "Voir plus" ! 🚀
