# Effets Hover Avancés - ProductCard

## 🎨 **Effets appliqués**

### ✨ **Animation au hover :**

1. **État normal** : Seul le texte est visible
2. **Au hover** : L'icône glisse depuis la droite avec opacité progressive
3. **Le texte** : Se décale légèrement vers la droite pour faire de la place à l'icône

### 🔧 **Classes Tailwind utilisées :**

```css
/* Bouton avec groupe spécifique */
group/btn relative overflow-hidden

/* Icône - État initial (invisible, décalée) */
opacity-0 translate-x-2

/* Icône - Au hover (visible, en place) */
group-hover/btn:opacity-100 group-hover/btn:translate-x-0

/* Texte - Décalage au hover */
group-hover/btn:translate-x-1

/* Transition fluide */
transition-all duration-300
```

## 🎯 **Effet obtenu :**

### **Bouton "Voir plus"** (contexte home)
- Icône œil qui glisse depuis la droite
- Texte qui se décale pour faire de la place
- Changement de couleur du bouton (blanc → noir)

### **Bouton "Ajouter au panier"** (contexte category)
- Icône panier qui apparaît en douceur
- Animation synchronisée avec le changement de couleur

### **Boutons produit** (contexte product)
- "Acheter maintenant" avec icône carte de crédit
- "Ajouter au panier" avec icône panier
- Double animation sur les deux boutons

## 🚀 **Version encore plus avancée (optionnelle)**

Si vous voulez un effet encore plus sophistiqué, voici une version avec rebond :

```tsx
// Remplacer les classes transition par :
className="... transition-all duration-300 ease-out transform"

// Et pour l'icône :
className="opacity-0 translate-x-3 scale-75 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 group-hover/btn:scale-100 transition-all duration-300 ease-out"
```

## 🎨 **Personnalisations possibles :**

### **Effet de pulsation :**
```tsx
className="... group-hover/btn:animate-pulse"
```

### **Effet de rotation :**
```tsx
className="... rotate-0 group-hover/btn:rotate-12 transition-transform duration-300"
```

### **Effet de grossissement :**
```tsx
className="... scale-100 group-hover/btn:scale-110 transition-transform duration-300"
```

L'effet actuel est **fluide et professionnel** ! ✨
