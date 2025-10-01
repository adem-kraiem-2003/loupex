# Test de l'API Products - Loupex

## 1. Créer des catégories

### Créer une catégorie principale
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Chaussures",
    "description": "Collection de chaussures pour femmes",
    "featured": true,
    "order": 1
  }'
```

### Créer une sous-catégorie
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Talons Hauts",
    "description": "Chaussures à talons hauts élégantes",
    "parentCategory": "Chaussures",
    "order": 1
  }'
```

## 2. Ajouter des produits

### Ajouter un produit simple
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Escarpins Noirs Classiques",
    "description": "Escarpins noirs en cuir véritable, parfaits pour un look professionnel",
    "price": 89.99,
    "originalPrice": 120.00,
    "category": "Chaussures",
    "subcategory": "Talons Hauts",
    "brand": "Loupex",
    "size": ["36", "37", "38", "39", "40", "41"],
    "color": ["Noir"],
    "images": [
      "https://exemple.com/escarpins-noir-1.jpg",
      "https://exemple.com/escarpins-noir-2.jpg"
    ],
    "stock": 25,
    "featured": true,
    "discount": 25,
    "tags": ["classique", "bureau", "élégant", "cuir"]
  }'
```

### Ajouter un autre produit
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sneakers Blanches Confort",
    "description": "Baskets blanches ultra-confortables pour un style décontracté",
    "price": 65.00,
    "category": "Chaussures",
    "brand": "Loupex",
    "size": ["36", "37", "38", "39", "40"],
    "color": ["Blanc", "Rose"],
    "stock": 40,
    "tags": ["confort", "sport", "décontracté"]
  }'
```

## 3. Récupérer des données

### Récupérer tous les produits
```bash
curl http://localhost:3000/api/products
```

### Récupérer les produits avec pagination
```bash
curl "http://localhost:3000/api/products?page=1&limit=5"
```

### Rechercher des produits
```bash
curl "http://localhost:3000/api/products?search=escarpins"
```

### Filtrer par catégorie
```bash
curl "http://localhost:3000/api/products?category=Chaussures"
```

### Filtrer par prix
```bash
curl "http://localhost:3000/api/products?minPrice=50&maxPrice=100"
```

### Trier les produits
```bash
curl "http://localhost:3000/api/products?sortBy=price&sortOrder=asc"
```

### Récupérer un produit spécifique (remplacer PRODUCT_ID)
```bash
curl http://localhost:3000/api/products/PRODUCT_ID
```

### Récupérer les catégories
```bash
curl http://localhost:3000/api/categories
```

### Récupérer seulement les catégories en vedette
```bash
curl "http://localhost:3000/api/categories?featured=true"
```

## 4. Modifier des données

### Modifier un produit (remplacer PRODUCT_ID)
```bash
curl -X PUT http://localhost:3000/api/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "price": 79.99,
    "stock": 30,
    "discount": 20
  }'
```

## 5. Supprimer des données

### Supprimer un produit (remplacer PRODUCT_ID)
```bash
curl -X DELETE http://localhost:3000/api/products/PRODUCT_ID
```

## Tests avec JavaScript (dans le navigateur)

### Ajouter un produit
```javascript
fetch('/api/products', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: "Bottes d'Hiver Chaudes",
    description: "Bottes imperméables et chaudes pour l'hiver",
    price: 120.00,
    category: "Chaussures",
    size: ["36", "37", "38", "39", "40"],
    color: ["Noir", "Marron"],
    stock: 15,
    tags: ["hiver", "imperméable", "chaud"]
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

### Récupérer les produits
```javascript
fetch('/api/products?page=1&limit=10')
  .then(response => response.json())
  .then(data => console.log(data));
```

## Points à retenir

1. **Toujours spécifier Content-Type** : `application/json` pour les requêtes POST/PUT
2. **Gestion des erreurs** : L'API retourne toujours un format standardisé
3. **Pagination** : Utilisez `page` et `limit` pour paginer les résultats
4. **Filtres** : Vous pouvez combiner plusieurs filtres dans une même requête
5. **Validation** : L'API valide automatiquement les données d'entrée

## Codes de statut HTTP

- **200** : Succès
- **201** : Ressource créée
- **400** : Erreur de validation ou données invalides
- **404** : Ressource non trouvée
- **500** : Erreur serveur
