# 🎨 Système d'Association Image ↔ Couleur

## 📋 Vue d'ensemble

Système moderne d'association image-couleur intégré directement dans chaque carte d'image uploadée. Chaque image possède son propre color picker indépendant.

## ✨ Fonctionnalités

### 🖼️ ImageCard Component
Chaque carte d'image affiche :
- L'image du produit avec effet zoom au hover
- Un badge de couleur cliquable en haut à droite
- Un color picker popover élégant
- Animations douces et design moderne
- Bouton de suppression au hover

### 🎨 Color Picker Intégré
- **Position** : Top-right de chaque carte
- **Ouverture** : Click sur le badge couleur
- **Fonctionnalités** :
  - Input color HTML5 natif
  - Input texte pour code HEX manuel
  - 15 couleurs présets rapides
  - Validation temps réel
  - Fermeture auto au click extérieur

### 🔄 Gestion d'État
- Couleurs stockées dans `imageColors` array
- Synchronisation automatique avec les images
- Callback `onColorChange` vers le parent
- Couleur par défaut : `#000000` (noir)

## 🎨 Design

### Carte Image
```tsx
- Border radius: rounded-2xl
- Shadow: shadow-md → shadow-xl (hover)
- Animation: fade-in + zoom-in avec délai séquentiel
- Hover effects: lift (-translate-y-1) + scale image
- Aspect ratio: square (1:1)
```

### Badge Couleur
```tsx
- Taille: 36px (w-9 h-9)
- Border: 3px blanche
- Glow effect: blur animé avec pulse
- Icon: Palette (lucide-react)
- Position: absolute top-2 right-2
```

### Color Picker Popover
```tsx
- Width: 256px (w-64)
- Background: white
- Border radius: rounded-xl
- Shadow: shadow-2xl
- Animation: fade-in + zoom-in
- Position: absolute top-12 right-0
```

## 📦 Structure des Composants

### 1. ImageCard.tsx
Composant autonome pour chaque image avec son color picker intégré.

**Props:**
```typescript
interface ImageCardProps {
  imageUrl: string;           // URL de l'image
  index: number;              // Index dans la liste
  color: string;              // Couleur actuelle (HEX)
  onColorChange: (index: number, color: string) => void;
  onRemove: (index: number) => void;
}
```

**Features:**
- Color picker avec 15 presets
- Input HEX manuel avec validation
- Click outside pour fermer
- Icon Palette au hover du badge

### 2. ImageUploader.tsx
Gestionnaire principal des images avec intégration des ImageCards.

**État interne:**
```typescript
const [imageColors, setImageColors] = useState<Array<{ 
  index: number; 
  color: string 
}>>([]);
```

**Props:**
```typescript
interface ImageUploaderProps {
  images: string[];
  uploading: boolean;
  progress: { current: number; total: number };
  onUpload: (files: File[]) => Promise<string[]>;
  onRemove: (index: number) => void;
  onColorChange?: (imageColors: Array<{ index: number; color: string }>) => void;
}
```

### 3. ProductForm.tsx
Composant parent qui gère le formulaire complet.

**Nouvelles fonctionnalités:**
```typescript
// État pour stocker les couleurs d'images
const [imageColors, setImageColors] = useState<Array<{ 
  index: number; 
  color: string 
}>>([]);

// Callback pour recevoir les changements de couleur
const handleImageColorChange = (colors: Array<{ 
  index: number; 
  color: string 
}>) => {
  setImageColors(colors);
};
```

**Intégration au submit:**
```typescript
// Lors de la soumission, utiliser les couleurs assignées
images.forEach((imageUrl, index) => {
  const colorData = imageColors.find(ic => ic.index === index);
  const color = colorData?.color || '#000000';
  
  imageColorPairs.push({ color, image: imageUrl });
});
```

## 🚀 Utilisation

### Étape 1: Upload d'images
```tsx
<ImageUploader
  images={images}
  uploading={uploading}
  progress={progress}
  onUpload={uploadImages}
  onRemove={removeImage}
  onColorChange={handleImageColorChange}
/>
```

### Étape 2: Assignation des couleurs
1. L'utilisateur clique sur le badge couleur d'une image
2. Le color picker s'ouvre
3. L'utilisateur choisit une couleur (preset ou custom)
4. Le badge se met à jour visuellement
5. Le state parent est notifié via `onColorChange`

### Étape 3: Soumission
Les couleurs sont automatiquement incluses dans le payload :
```json
{
  "images": [
    { "image": "url1", "color": "#FF0000" },
    { "image": "url2", "color": "#00FF00" },
    { "image": "url3", "color": "#0000FF" }
  ]
}
```

## 🎯 Avantages

✅ **Autonomie** : Chaque carte est indépendante  
✅ **Simplicité** : Plus de sélecteur externe à gérer  
✅ **Visuel** : Feedback immédiat de la couleur  
✅ **UX** : Interface intuitive et moderne  
✅ **Flexible** : Couleurs custom + presets  
✅ **Performant** : React.memo + useCallback  

## 🔧 Customisation

### Modifier les couleurs presets
Dans `ImageCard.tsx` :
```typescript
const presetColors = [
  '#000000', '#FFFFFF', '#FF0000', // Modifiez ici
  // Ajoutez vos couleurs...
];
```

### Changer le style du badge
```tsx
<div 
  className="relative w-9 h-9 rounded-full..." // Modifiez la taille
  style={{ backgroundColor: selectedColor }}
>
```

### Ajuster la position du picker
```tsx
<div className="absolute top-12 right-0 ..."> // Modifiez position
```

## 📝 Notes Techniques

- **Close on Outside Click** : Utilise `useRef` + `useEffect` avec event listener
- **HEX Validation** : Regex `/^#[0-9A-Fa-f]{0,6}$/`
- **Color Sync** : `useEffect` pour sync avec prop `color`
- **Animation Delay** : `style={{ animationDelay: ${index * 50}ms }}`
- **Error Handling** : Placeholder image si erreur de chargement

## 🌟 Améliorations Futures Possibles

- [ ] Ajout d'un eyedropper (color picker depuis image)
- [ ] Historique des couleurs récentes
- [ ] Noms de couleurs personnalisés
- [ ] Export/Import de palettes
- [ ] Copier/coller de couleur entre images
- [ ] Mode sombre pour le picker

---

**Créé avec ❤️ en Tailwind CSS + React + TypeScript**
