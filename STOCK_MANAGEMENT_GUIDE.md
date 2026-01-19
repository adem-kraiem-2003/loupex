# 📦 GUIDE DE GESTION DU STOCK

## 🎯 Vue d'ensemble

Le système de gestion du stock utilise une approche **transactionnelle** pour garantir que le stock est toujours cohérent, même en cas de commandes simultanées.

### ✅ Fonctionnalités

1. **Stock par variante** : Chaque combinaison couleur+taille a son propre stock
2. **Décrémentation atomique** : Le stock est réduit uniquement lors de la validation de la commande
3. **Transactions MongoDB** : Garantit qu'aucune commande ne peut dépasser le stock disponible
4. **Validation en temps réel** : Les utilisateurs ne peuvent pas commander plus que le stock disponible
5. **Interface utilisateur adaptative** : Les tailles sans stock sont masquées

---

## 🏗️ Architecture

### 1. Structure de données

Un produit avec variantes de stock ressemble à ceci :

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "T-Shirt Premium",
  "price": 49.99,
  "stockVariants": [
    {
      "colorHex": "#FF0000",
      "colorName": "Rouge",
      "size": "M",
      "stock": 10
    },
    {
      "colorHex": "#FF0000",
      "colorName": "Rouge",
      "size": "L",
      "stock": 5
    },
    {
      "colorHex": "#0000FF",
      "colorName": "Bleu",
      "size": "M",
      "stock": 0
    }
  ]
}
```

### 2. API Orders-v2

L'API `/api/orders-v2` gère les commandes avec décrémentation transactionnelle du stock :

**Requête :**
```json
POST /api/orders-v2
{
  "customerInfo": {
    "nom": "Dupont",
    "prenom": "Jean",
    "telephone": "+21612345678",
    "adresse": "123 Rue de la République, Tunis",
    "paiement": "livraison"
  },
  "items": [
    {
      "id": "507f1f77bcf86cd799439011",
      "title": "T-Shirt Premium",
      "price": 49.99,
      "quantity": 2,
      "size": "M",
      "color": "Rouge:#FF0000",
      "colorHex": "#FF0000",
      "imageUrl": "/uploads/tshirt.jpg"
    }
  ],
  "totalAmount": 99.98
}
```

**Réponse en cas de succès :**
```json
{
  "success": true,
  "data": {
    "orderId": "507f191e810c19729de860ea",
    "customerInfo": { ... },
    "items": [ ... ],
    "totalAmount": 99.98,
    "status": "confirmed",
    "createdAt": "2026-01-19T10:30:00.000Z"
  },
  "message": "Commande créée avec succès"
}
```

**Réponse en cas d'erreur (stock insuffisant) :**
```json
{
  "success": false,
  "error": "Certains articles ne sont plus disponibles",
  "details": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "title": "T-Shirt Premium",
      "size": "M",
      "color": "Rouge:#FF0000",
      "requested": 2,
      "available": 1,
      "error": "Stock insuffisant"
    }
  ]
}
```

---

## 🔄 Flux de commande

### Étape 1 : Sélection sur la page produit

```
1. Utilisateur sélectionne une couleur → Affichage des tailles disponibles
2. Utilisateur sélectionne une taille → Vérification du stock
3. Si stock > 0 → Bouton "Ajouter au panier" activé
4. Si stock = 0 → Taille masquée (pas juste désactivée)
```

### Étape 2 : Ajout au panier

```javascript
// Page produit (page.tsx)
addToCart({
  id: product._id,
  title: product.name,
  price: product.price,
  size: "M",
  color: "Rouge:#FF0000", // Format: Nom:Hex
  quantity: 1,
  imageUrl: "/uploads/tshirt.jpg"
});
```

### Étape 3 : Validation de la commande

```
1. Utilisateur clique sur "Procéder au paiement"
2. Remplit le formulaire de checkout
3. Clique sur "Valider la commande"
4. L'API orders-v2 démarre une transaction MongoDB
5. Vérification du stock pour chaque article
6. Si OK → Décrémentation du stock + création de la commande
7. Si KO → Transaction annulée + message d'erreur
```

---

## 🧪 Tester le système

### Test automatique

Utilisez le script de test fourni :

```bash
# Démarrer le serveur de développement
npm run dev

# Dans un autre terminal, exécuter le test
node test-stock-management.js
```

Le test vérifiera :
- ✅ Récupération d'un produit avec variantes
- ✅ Création d'une commande
- ✅ Vérification de la décrémentation du stock
- ✅ Validation du refus si stock insuffisant

### Test manuel

1. **Créer un produit avec variantes** :
   - Aller dans `/admin/products`
   - Créer un produit
   - Dans "Gestion du stock par variante", ajouter des combinaisons couleur+taille avec stock

2. **Simuler une commande** :
   - Aller sur la page du produit
   - Sélectionner une couleur et une taille
   - Ajouter au panier
   - Procéder au paiement
   - Valider la commande

3. **Vérifier le stock** :
   - Retourner sur la page du produit
   - Le stock doit avoir diminué
   - Si stock = 0, la taille doit disparaître

---

## 🚨 Règles de sélection (UX)

### RÈGLE 1 : Couleur AVANT taille
- La sélection de taille n'est pas possible tant qu'une couleur n'est pas choisie
- Affiche un message : "Veuillez d'abord sélectionner une couleur"

### RÈGLE 2 : Reset de la taille lors du changement de couleur
- Si l'utilisateur change de couleur, la taille sélectionnée est réinitialisée
- Force l'utilisateur à choisir une taille pour la nouvelle couleur

### RÈGLE 3 : Masquage des tailles sans stock
- Les tailles avec stock = 0 sont **masquées** (pas désactivées)
- Seules les tailles disponibles sont affichées

### RÈGLE 4 : Validation du bouton "Ajouter au panier"
- Désactivé si aucune couleur sélectionnée → "Choisissez une couleur"
- Désactivé si aucune taille sélectionnée → "Choisissez une taille"
- Désactivé si stock = 0 → "Produit indisponible"
- Activé uniquement si couleur + taille + stock > 0

---

## 📊 Interface Admin

### Gestion du stock par variante

Dans le formulaire de produit (`/admin/products`), utilisez le composant **StockVariantManager** :

```tsx
<StockVariantManager
  stockVariants={stockVariants}
  onChange={setStockVariants}
  colors={colors}
  sizes={sizes}
/>
```

**Fonctionnalités** :
- Ajouter/supprimer des variantes
- Modifier le stock par combinaison couleur+taille
- Visualiser le stock total
- Actions rapides : "Stock faible (3)", "Stock moyen (10)", "Bon stock (50)"

---

## 🔐 Sécurité transactionnelle

### MongoDB Transactions

L'API orders-v2 utilise `session.withTransaction()` pour garantir l'atomicité :

```javascript
await session.withTransaction(async () => {
  // 1. Vérifier le stock
  for (const item of items) {
    const variant = product.stockVariants.find(...);
    if (variant.stock < item.quantity) {
      throw new StockError('Stock insuffisant');
    }
  }
  
  // 2. Décrémenter le stock
  await db.collection('products').updateOne(
    { 
      _id: productId,
      'stockVariants.colorHex': colorHex,
      'stockVariants.size': size
    },
    { 
      $inc: { 'stockVariants.$.stock': -quantity }
    },
    { session } // ✅ Transaction
  );
  
  // 3. Créer la commande
  await db.collection('orders').insertOne(order, { session });
});
```

**Avantages** :
- Si une étape échoue, **tout est annulé** (rollback automatique)
- Deux commandes simultanées ne peuvent pas dépasser le stock
- Garantit la cohérence des données

---

## 📝 Checklist de vérification

Avant de mettre en production, vérifiez :

- [ ] Les produits ont des `stockVariants` avec des valeurs de stock
- [ ] L'API `/api/orders-v2` est utilisée (pas `/api/orders`)
- [ ] Le checkout envoie bien `colorHex` dans les items
- [ ] Les transactions MongoDB sont activées (replica set)
- [ ] Le test `test-stock-management.js` passe avec succès
- [ ] L'interface produit masque les tailles sans stock
- [ ] Le bouton "Ajouter au panier" est bien validé selon les 4 règles
- [ ] L'admin peut gérer facilement les variantes de stock

---

## 🐛 Dépannage

### Problème : Le stock ne diminue pas

**Causes possibles** :
1. Le checkout utilise encore `/api/orders` au lieu de `/api/orders-v2`
2. Les items envoyés n'ont pas de `colorHex` ou `size`
3. MongoDB n'est pas configuré en replica set (transactions désactivées)

**Solution** :
- Vérifier `api-routes.ts` → ORDERS.CREATE doit pointer vers `/api/orders-v2`
- Vérifier les logs du serveur pour voir les erreurs de transaction
- Exécuter `test-stock-management.js` pour identifier le problème

### Problème : Erreur "Stock insuffisant" alors qu'il y a du stock

**Causes possibles** :
1. Mauvais `colorHex` envoyé (ne correspond pas à celui en base)
2. Mauvaise `size` (casse différente : "M" vs "m")

**Solution** :
- Vérifier les logs de l'API orders-v2 pour voir les valeurs reçues
- S'assurer que le format de `color` est bien "Nom:Hex"

### Problème : Les tailles ne se masquent pas

**Causes possibles** :
1. `ProductSizeSelector` ne reçoit pas `selectedColorHex`
2. `stockVariants` n'est pas passé au composant

**Solution** :
- Vérifier que `page.tsx` passe bien `selectedColorHex={selectedColor?.hex}`
- Vérifier que `stockVariants` est dans les props

---

## 🚀 Prochaines étapes

Pour améliorer le système :

1. **Notifications en temps réel** : WebSocket pour notifier l'admin des commandes
2. **Réservation temporaire** : Bloquer le stock pendant 10 minutes lors de l'ajout au panier
3. **Historique du stock** : Tracer toutes les modifications de stock
4. **Alertes automatiques** : Email quand stock < 5
5. **Rapports** : Dashboard avec statistiques de ventes par variante

---

**Dernière mise à jour** : 19 janvier 2026
