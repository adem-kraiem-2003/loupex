# 📐 ARCHITECTURE E-COMMERCE SCALABLE

## Vue d'ensemble

Cette architecture implémente un système e-commerce complet avec:
- **Catégories dynamiques** avec relation parent/enfant
- **Produits avec variantes de stock** (couleur × taille)
- **Gestion du stock transactionnelle** pour les commandes
- **Dashboard Super Admin** pour la gestion complète

---

## 1. MODÈLE DE DONNÉES

### 1.1 Catégories (avec parentId)

```typescript
interface Category {
  _id: string;
  name: string;              // "Chaussures Homme"
  slug: string;              // "chaussures-homme"
  description?: string;
  image?: string;
  parentId: string | null;   // null = catégorie racine
  order: number;
  featured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

**Exemple d'arborescence:**
```
├── Chaussures (parentId: null)
│   ├── Homme (parentId: "chaussures_id")
│   └── Femme (parentId: "chaussures_id")
├── Vêtements (parentId: null)
│   ├── Homme (parentId: "vetements_id")
│   └── Femme (parentId: "vetements_id")
```

### 1.2 Produits avec Variantes de Stock

```typescript
interface StockVariant {
  colorHex: string;    // "#FFFFFF"
  colorName: string;   // "Blanc"
  size: string;        // "42"
  stock: number;       // 15
  sku?: string;        // "SKU-WHITE-42"
}

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  
  category: string;
  categoryId?: string;
  gender?: 'homme' | 'femme' | 'unisexe';
  
  colors: string[];           // ["Blanc:#FFFFFF", "Noir:#000000"]
  sizes: string[];            // ["40", "41", "42", "43"]
  stockVariants: StockVariant[]; // Stock par combinaison
  
  quantity: number;           // Total calculé
  inStock: boolean;           // Calculé
  
  images: ProductImage[];
  // ...
}
```

**Exemple JSON d'un produit:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Nike Air Max 90",
  "price": 149.99,
  "category": "Chaussures Homme",
  "colors": ["Blanc:#FFFFFF", "Noir:#000000"],
  "sizes": ["40", "41", "42", "43"],
  "stockVariants": [
    { "colorHex": "#FFFFFF", "colorName": "Blanc", "size": "40", "stock": 5 },
    { "colorHex": "#FFFFFF", "colorName": "Blanc", "size": "41", "stock": 8 },
    { "colorHex": "#FFFFFF", "colorName": "Blanc", "size": "42", "stock": 12 },
    { "colorHex": "#000000", "colorName": "Noir", "size": "42", "stock": 3 },
    { "colorHex": "#000000", "colorName": "Noir", "size": "43", "stock": 0 }
  ],
  "quantity": 28,
  "inStock": true
}
```

---

## 2. ROUTES API

### 2.1 Catégories

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/categories-v2` | Liste toutes les catégories |
| GET | `/api/categories-v2?tree=true` | Arborescence complète |
| GET | `/api/categories-v2?parentId=null` | Catégories racines uniquement |
| POST | `/api/categories-v2` | Créer une catégorie |
| GET | `/api/categories-v2/[id]` | Détails + enfants |
| PUT | `/api/categories-v2/[id]` | Modifier |
| DELETE | `/api/categories-v2/[id]` | Supprimer |

**Exemple de création:**
```javascript
// Créer une catégorie racine
POST /api/categories-v2
{
  "name": "Accessoires",
  "parentId": null,
  "featured": true
}

// Créer une sous-catégorie
POST /api/categories-v2
{
  "name": "Homme",
  "parentId": "507f1f77bcf86cd799439011"  // ID de "Chaussures"
}
```

### 2.2 Produits

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/products` | Liste avec pagination |
| POST | `/api/products` | Créer (avec stockVariants) |
| GET | `/api/products/[id]` | Détails |
| PUT | `/api/products/[id]` | Modifier |
| DELETE | `/api/products/[id]` | Supprimer |

**Exemple de création avec variantes:**
```javascript
POST /api/products
{
  "name": "Nike Air Max 90",
  "price": 149.99,
  "category": "Chaussures Homme",
  "colors": ["Blanc:#FFFFFF", "Noir:#000000"],
  "sizes": ["40", "41", "42"],
  "stockVariants": [
    { "colorHex": "#FFFFFF", "colorName": "Blanc", "size": "40", "stock": 10 },
    { "colorHex": "#FFFFFF", "colorName": "Blanc", "size": "41", "stock": 15 },
    { "colorHex": "#000000", "colorName": "Noir", "size": "42", "stock": 8 }
  ],
  "stock": 33,  // Calculé automatiquement
  "images": [
    { "color": "#FFFFFF", "image": "https://..." },
    { "color": "#000000", "image": "https://..." }
  ]
}
```

### 2.3 Commandes (avec gestion stock)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/orders-v2` | Créer + décrémenter stock |
| GET | `/api/orders-v2` | Liste |
| PUT | `/api/orders-v2/[id]` | Modifier statut (annulation = restauration stock) |

**Flux de commande:**
```
1. Client ajoute au panier → Pas de réservation stock
2. Client valide commande → Transaction:
   a. Vérifier stock disponible
   b. Décrémenter stockVariants
   c. Créer la commande
3. Admin annule commande → Transaction:
   a. Restaurer stockVariants
   b. Mettre à jour statut
```

---

## 3. DASHBOARD SUPER ADMIN

### 3.1 Page Catégories (`/admin/categories-v2`)

Interface arborescente permettant:
- Voir toutes les catégories avec leurs enfants
- Ajouter une catégorie racine
- Ajouter une sous-catégorie à une catégorie existante
- Modifier/Supprimer une catégorie
- Voir le nombre de produits par catégorie

### 3.2 Formulaire Produit (`/admin/products`)

Le formulaire de produit inclut:
1. **Informations de base** (nom, prix, catégorie)
2. **Sélecteur de tailles**
3. **Sélecteur de couleurs** (avec color picker)
4. **Gestionnaire de stock par variante** (nouveau composant)
5. **Upload d'images** (associées aux couleurs)

### 3.3 Gestionnaire de Stock par Variante

```
┌─────────────────────────────────────────────────────┐
│ Stock par Variante                    Total: 28     │
├─────────────────────────────────────────────────────┤
│ 🔲 Blanc                                      26    │
│   └─ [Expand]                                       │
│     ┌───────┬───────┬───────┬───────┐              │
│     │  40   │  41   │  42   │  43   │              │
│     │ [-][5][+]│[-][8][+]│[-][12][+]│[-][1][+] │   │
│     └───────┴───────┴───────┴───────┘              │
├─────────────────────────────────────────────────────┤
│ ⬛ Noir                                        2    │
│   └─ [Expand]                                       │
│     ┌───────┬───────┐                              │
│     │  42   │  43   │                              │
│     │ [-][2][+]│[-][0][+] │                        │
│     └───────┴───────┘                              │
└─────────────────────────────────────────────────────┘
```

---

## 4. FRONTEND - PAGE PRODUIT

### 4.1 Logique de sélection

```
1. Utilisateur arrive sur la page produit
   ↓
2. Afficher les couleurs disponibles
   - Griser les couleurs sans stock
   ↓
3. Utilisateur sélectionne une COULEUR
   ↓
4. Afficher les tailles disponibles POUR CETTE COULEUR
   - Griser les tailles sans stock
   ↓
5. Utilisateur sélectionne une TAILLE
   ↓
6. Bouton "Ajouter au panier" devient actif
```

### 4.2 Composants

**ProductColorSelector:**
```tsx
// Affiche toutes les couleurs
// Grise celles avec stock = 0
// Montre le stock total par couleur au survol
```

**ProductSizeSelector:**
```tsx
// Affiche les tailles selon la couleur sélectionnée
// Grise celles avec stock = 0 pour cette couleur
// Badge "stock faible" si ≤ 3
```

**AddToCartButton:**
```tsx
// Désactivé si:
// - Pas en stock
// - Couleur non sélectionnée (si couleurs disponibles)
// - Taille non sélectionnée (si tailles disponibles)
```

---

## 5. GESTION DU STOCK

### 5.1 Principes

1. **Pas de stock global** - Chaque combinaison couleur/taille a son propre stock
2. **Décrémentation atomique** - Utilisation de transactions MongoDB
3. **Pas de réservation** - Le stock est décrémenté uniquement à la validation
4. **Restauration automatique** - Annulation = restauration du stock

### 5.2 Validation avant commande

```javascript
// Pseudo-code de validation
async function validateOrder(items) {
  for (const item of items) {
    const product = await db.products.findOne({ _id: item.id });
    
    // Trouver la variante
    const variant = product.stockVariants.find(
      v => v.colorHex === item.colorHex && v.size === item.size
    );
    
    if (!variant || variant.stock < item.quantity) {
      throw new StockError(`Stock insuffisant pour ${product.name}`);
    }
  }
}
```

### 5.3 Décrémentation transactionnelle

```javascript
// Pseudo-code de décrémentation
await session.withTransaction(async () => {
  // 1. Vérifier tous les stocks
  for (const item of items) {
    // ... validation
  }
  
  // 2. Décrémenter tous les stocks
  for (const item of items) {
    await db.products.updateOne(
      { 
        _id: item.productId,
        'stockVariants.colorHex': item.colorHex,
        'stockVariants.size': item.size
      },
      {
        $inc: { 
          'stockVariants.$.stock': -item.quantity,
          'quantity': -item.quantity
        }
      }
    );
  }
  
  // 3. Créer la commande
  await db.orders.insertOne(order);
});
```

---

## 6. RECONSTRUCTION DE L'ARBORESCENCE

### Frontend - Hook useCategoryTree

```typescript
function useCategoryTree() {
  const [categories, setCategories] = useState([]);
  
  useEffect(() => {
    fetch('/api/categories-v2?tree=true')
      .then(res => res.json())
      .then(data => setCategories(data.data));
  }, []);
  
  // L'API retourne déjà l'arborescence structurée
  return categories;
}
```

### Exemple d'affichage menu

```tsx
function CategoryMenu({ categories }) {
  return (
    <nav>
      {categories.map(parent => (
        <div key={parent._id} className="dropdown">
          <button>{parent.name}</button>
          {parent.children?.length > 0 && (
            <div className="dropdown-menu">
              {parent.children.map(child => (
                <Link 
                  key={child._id} 
                  href={`/collection/${parent.slug}/${child.slug}`}
                >
                  {child.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}
```

---

## 7. FICHIERS CRÉÉS/MODIFIÉS

### Nouveaux fichiers

| Fichier | Description |
|---------|-------------|
| `src/types/ecommerce.ts` | Types TypeScript centralisés |
| `src/app/api/categories-v2/route.js` | API catégories avec parentId |
| `src/app/api/categories-v2/[id]/route.js` | CRUD catégorie par ID |
| `src/app/api/orders-v2/route.js` | Commandes avec gestion stock |
| `src/app/api/orders-v2/[id]/route.js` | Annulation + restauration stock |
| `src/app/admin/categories-v2/page.tsx` | Page admin catégories arborescentes |
| `src/app/admin/products/c/StockVariantManager.tsx` | Gestionnaire stock par variante |

### Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `src/app/lib/validations-zod.ts` | Ajout `StockVariantSchema` |
| `src/app/api/products/route.js` | Support `stockVariants` |
| `src/app/api/products/[id]/route.js` | Recalcul stock sur update |
| `src/app/admin/products/c/ProductForm.tsx` | Intégration StockVariantManager |

---

## 8. MIGRATION DES DONNÉES EXISTANTES

### Script de migration (à exécuter une fois)

```javascript
// migrate-stock.js
const { MongoClient } = require('mongodb');

async function migrateProducts() {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  const db = client.db('loupex');
  
  const products = await db.collection('products').find({
    stockVariants: { $exists: false }
  }).toArray();
  
  for (const product of products) {
    const stockVariants = [];
    const globalStock = product.quantity || product.stock || 0;
    
    // Répartir le stock global sur les variantes
    const colors = product.colors || [];
    const sizes = product.sizes || [];
    
    if (colors.length > 0 && sizes.length > 0) {
      const stockPerVariant = Math.floor(globalStock / (colors.length * sizes.length));
      
      colors.forEach(colorStr => {
        const [name, hex] = colorStr.split(':');
        sizes.forEach(size => {
          stockVariants.push({
            colorHex: hex || '#000000',
            colorName: name,
            size,
            stock: stockPerVariant
          });
        });
      });
    }
    
    await db.collection('products').updateOne(
      { _id: product._id },
      { $set: { stockVariants } }
    );
  }
  
  console.log(`Migré ${products.length} produits`);
  await client.close();
}

migrateProducts();
```

---

## 9. TESTS RECOMMANDÉS

### Tests API

```javascript
// Test création commande avec stock insuffisant
test('Création commande - stock insuffisant', async () => {
  const response = await fetch('/api/orders-v2', {
    method: 'POST',
    body: JSON.stringify({
      customerInfo: { /* ... */ },
      items: [{
        id: productId,
        title: "Nike Air Max",
        price: 149.99,
        quantity: 1000,  // Plus que le stock
        size: "42",
        color: "Blanc:#FFFFFF"
      }],
      totalAmount: 149990
    })
  });
  
  expect(response.status).toBe(409);
  const data = await response.json();
  expect(data.stockErrors).toBeDefined();
});
```

### Tests Frontend

```javascript
// Test sélection couleur → tailles filtrées
test('Sélection couleur filtre les tailles', () => {
  render(<ProductPage product={mockProduct} />);
  
  // Avant sélection couleur
  expect(screen.queryByTestId('size-selector')).toBeNull();
  
  // Sélectionner une couleur
  fireEvent.click(screen.getByTestId('color-white'));
  
  // Tailles visibles
  expect(screen.getByTestId('size-selector')).toBeInTheDocument();
  expect(screen.getByText('42')).toBeInTheDocument();
});
```

---

## 10. EXTENSIONS FUTURES

Cette architecture supporte facilement:

1. **Nouveaux types de catégories**
   - Enfants, Sport, Accessoires
   - Simplement créer avec `parentId: null`

2. **Nouveaux attributs de produit**
   - Matière, Style, Saison
   - Ajouter au schéma Zod + interface

3. **Réservation temporaire de stock**
   - Ajouter `reservedStock` aux variantes
   - Job cron pour libérer après timeout

4. **Multi-warehouse**
   - Ajouter `warehouseId` aux variantes
   - Logique de sélection warehouse le plus proche

5. **Bundles / Packs**
   - Nouveau type de produit avec références aux variantes
   - Décrémentation multiple lors de l'achat
