# Ajouter les Sous-Catégories via le Backend

## 🎯 2 Options pour ajouter Homme/Femme

### Option 1️⃣ : Via API (Recommandé)

**Avantages:**
- ✅ Valide la sécurité (XSS, CSRF)
- ✅ Applique les validations Zod
- ✅ Fonctionne même quand le serveur tourne

**Étapes:**

1. **Lancer le serveur de développement** (dans un terminal):
```bash
npm run dev
```

2. **Dans un autre terminal, exécuter le script**:
```bash
node setup-subcategories.js
```

**Résultat attendu:**
```
🚀 Création des sous-catégories...

✅ Vêtements Homme créée avec succès
   Slug: vetements-homme
   Parent: Vetements

✅ Vêtements Femme créée avec succès
   Slug: vetements-femme
   Parent: Vetements

✅ Chaussures Homme créée avec succès
   Slug: chaussures-homme
   Parent: Chaussures

✅ Chaussures Femme créée avec succès
   Slug: chaussures-femme
   Parent: Chaussures

✨ Terminé!
```

---

### Option 2️⃣ : Via MongoDB direct (Plus rapide)

**Avantages:**
- ✅ Pas besoin du serveur qui tourne
- ✅ Plus rapide
- ✅ Accès direct à la base

**Étapes:**

1. **Exécuter le script**:
```bash
node setup-subcategories-mongodb.js
```

**Résultat attendu:**
```
📱 Connexion à MongoDB...

🚀 Création des sous-catégories...

✅ Vêtements Homme créée
   ID: 65a8c1f2...
   Parent: Vetements

✅ Vêtements Femme créée
   ID: 65a8c1f3...
   Parent: Vetements

✅ Chaussures Homme créée
   ID: 65a8c1f4...
   Parent: Chaussures

✅ Chaussures Femme créée
   ID: 65a8c1f5...
   Parent: Chaussures

✨ Terminé!
```

---

## 📋 Ce qui est créé

Après l'exécution, vous aurez dans MongoDB:

```javascript
// Vêtements (parent)
{
  _id: ObjectId(...),
  name: "Vetements",
  slug: "vetements",
  parentCategory: null,
  subcategories: ["Vêtements Homme", "Vêtements Femme"], // ✅ MIS À JOUR
  ...
}

// Vêtements Homme (nouvelle sous-catégorie)
{
  _id: ObjectId(...),
  name: "Vêtements Homme",
  slug: "vetements-homme",
  parentCategory: "Vetements",
  featured: false,
  order: 1,
  isActive: true,
  ...
}

// Vêtements Femme (nouvelle sous-catégorie)
{
  _id: ObjectId(...),
  name: "Vêtements Femme",
  slug: "vetements-femme",
  parentCategory: "Vetements",
  featured: false,
  order: 2,
  isActive: true,
  ...
}

// Chaussures Homme (nouvelle sous-catégorie)
{
  _id: ObjectId(...),
  name: "Chaussures Homme",
  slug: "chaussures-homme",
  parentCategory: "Chaussures",
  featured: false,
  order: 1,
  isActive: true,
  ...
}

// Chaussures Femme (nouvelle sous-catégorie)
{
  _id: ObjectId(...),
  name: "Chaussures Femme",
  slug: "chaussures-femme",
  parentCategory: "Chaussures",
  featured: false,
  order: 2,
  isActive: true,
  ...
}
```

---

## 🔧 Personnaliser les sous-catégories

Vous pouvez modifier les scripts pour changer:

### Dans `setup-subcategories.js` ou `setup-subcategories-mongodb.js`:

```javascript
const subcategories = [
  {
    name: 'Vêtements Homme',           // ← Nom
    slug: 'vetements-homme',            // ← URL
    description: '...',                 // ← Description
    parentCategory: 'Vetements',        // ← Catégorie parent
    image: '/images/...',              // ← Image
    featured: false,                    // ← Featured
    order: 1,                          // ← Ordre d'affichage
  },
  // ... autres catégories
];
```

### Ajouter d'autres sous-catégories (ex: Accessoires):

```javascript
{
  name: 'Accessoires Homme',
  slug: 'accessoires-homme',
  description: 'Accessoires pour hommes',
  parentCategory: 'Accessoires',
  image: '/images/categories/accessoires-homme.jpg',
  featured: false,
  order: 1,
},
{
  name: 'Accessoires Femme',
  slug: 'accessoires-femme',
  description: 'Accessoires pour femmes',
  parentCategory: 'Accessoires',
  image: '/images/categories/accessoires-femme.jpg',
  featured: false,
  order: 2,
},
```

---

## 🚀 Flux complet

```
┌─────────────────────────────────────────────┐
│ 1. Exécuter le script                       │
│    node setup-subcategories.js              │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ 2. API POST /api/categories                 │
│    ├─ Validation Zod ✅                     │
│    ├─ Sécurité (XSS/CSRF) ✅               │
│    └─ Création MongoDB ✅                   │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ 3. Mise à jour catégories parentes          │
│    ├─ Vêtements.subcategories += "H/F"     │
│    └─ Chaussures.subcategories += "H/F"    │
└──────────────────┬──────────────────────────┘
                   ↓
┌─────────────────────────────────────────────┐
│ 4. Base de données mise à jour ✅           │
│    4 nouvelles sous-catégories créées       │
└─────────────────────────────────────────────┘
```

---

## ✅ Vérifier que ça marche

Après l'exécution, vérifiez dans MongoDB:

```bash
# Lancer MongoDB Compass ou mongosh
mongosh "mongodb+srv://..."

# Ou via l'API
curl http://localhost:3000/api/categories?parentOnly=false
```

Vous devriez voir:
```json
{
  "success": true,
  "data": [
    // Catégories principales
    { "name": "Vetements", "subcategories": ["Vêtements Homme", "Vêtements Femme"], ... },
    { "name": "Chaussures", "subcategories": ["Chaussures Homme", "Chaussures Femme"], ... },
    
    // Sous-catégories
    { "name": "Vêtements Homme", "parentCategory": "Vetements", ... },
    { "name": "Vêtements Femme", "parentCategory": "Vetements", ... },
    { "name": "Chaussures Homme", "parentCategory": "Chaussures", ... },
    { "name": "Chaussures Femme", "parentCategory": "Chaussures", ... }
  ]
}
```

---

## 🎯 Pour utiliser ces sous-catégories dans le filtre

Après avoir créé les sous-catégories, vous pouvez créer des pages:

```typescript
// src/app/Vetements/homme/page.tsx
<CategoryPage
  categoryFilters={['Vêtements Homme']}
  // ou
  categoryFilters={['Vetements']}  // Les deux fonctionnent
/>
```

---

**C'est tout! Les sous-catégories seront créées automatiquement via le backend.** 🚀
