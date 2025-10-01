# Guide - Navigation par Clic sur ProductCard

## 🎯 **Fonctionnalité ajoutée**

Maintenant, les cartes produits sont **entièrement cliquables** pour naviguer vers la page produit détaillée, selon le contexte.

## 🔧 **Logique implémentée**

### **Contexte "category"** (Pages Chaussures, Vêtements, etc.)
- **Bouton** : "Ajouter au panier" 
- **Clic sur carte** : Navigation vers page produit
- **Comportement** : Clic partout sur la carte → Page produit (sauf sur le bouton)

### **Contexte "home"** (Page d'accueil)
- **Bouton** : "Voir plus"
- **Clic sur carte** : Navigation via bouton "Voir plus" 
- **Comportement** : Clic carte ET bouton → Page produit

### **Contexte "product"** (Page produit)
- **Boutons** : "Acheter maintenant" + "Ajouter au panier"
- **Clic sur carte** : Navigation vers page produit (si `onCardClick` fourni)

## 🎨 **Interface mise à jour**

### **Curseur intelligent**
```tsx
// Curseur pointeur seulement si la carte est cliquable
className={`... ${
  (context !== 'home' || !onViewMore) ? 'cursor-pointer' : ''
} ...`}
```

### **Gestion des clics**
```tsx
const handleCardClick = (e: React.MouseEvent) => {
  // Empêcher le clic si on clique sur un bouton
  if ((e.target as HTMLElement).closest('button')) {
    return;
  }
  
  // Logique selon le contexte
  if (context === 'home' && onViewMore) {
    onViewMore(); // Bouton "Voir plus"
  } else if (onCardClick) {
    onCardClick(); // Navigation directe
  }
};
```

## ✅ **Pages mises à jour**

### **1. Page Chaussures** (`/Chaussures`)
- **Contexte** : `"category"`
- **Bouton** : "Ajouter au panier"
- **Clic carte** : → Page produit détaillée

### **2. Page Vêtements** (`/Vetements`)
- **Contexte** : `"category"`
- **Bouton** : "Ajouter au panier"
- **Clic carte** : → Page produit détaillée

### **3. Page Chaussures Homme** (`/Chaussures/homme`)
- **Contexte** : `"category"`
- **Bouton** : "Ajouter au panier"
- **Clic carte** : → Page produit détaillée

## 🚀 **Utilisation**

### **Pour pages catégories** :
```tsx
<ProductCard
  context="category"
  onAddToCart={() => addToCart(productId)}
  onCardClick={() => viewProduct(productId)} // 👈 Nouveau !
/>
```

### **Pour page d'accueil** :
```tsx
<ProductCard
  context="home"
  onViewMore={() => viewProduct(productId)}
  // Pas besoin d'onCardClick, utilise onViewMore automatiquement
/>
```

## 🎯 **Résultat**

- **UX améliorée** : Toute la carte est cliquable
- **Navigation intuitive** : Clic partout pour voir le produit
- **Boutons préservés** : Les boutons d'action gardent leur fonction
- **Responsive** : Fonctionne sur mobile et desktop

L'expérience utilisateur est maintenant **beaucoup plus fluide** ! 🎉
