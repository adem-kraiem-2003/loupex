# 📦 Gestion des Statuts de Commandes

## Vue d'ensemble

Le système de gestion des commandes utilise maintenant un workflow en 2 étapes principales :

1. **Commande créée** → Statut: `pending` (En attente)
2. **Paiement confirmé** → Statut: `confirmed` (Confirmée)

---

## 🔄 Workflow Complet

### 1. Création de la commande (Frontend)

**Fichier**: `src/app/panier/checkout/page.tsx`

Quand le client valide sa commande :
```typescript
const response = await apiPost(API_ROUTES.ORDERS.CREATE(), {
  customerInfo: { ... },
  items: cart,
  totalAmount
});
```

### 2. API Création (Backend)

**Fichier**: `src/app/api/orders-v2/route.js`

**Statut initial**: `pending`

```javascript
order = {
  orderNumber: generateOrderNumber(),
  customerInfo: validatedData.customerInfo,
  items: validatedData.items,
  totalAmount: validatedData.totalAmount,
  status: 'pending', // ✅ Statut initial
  stockDecremented: true,
  createdAt: new Date(),
  updatedAt: new Date()
};
```

**Actions automatiques**:
- ✅ Vérification du stock
- ✅ Décrémentation du stock (transaction MongoDB)
- ✅ Génération d'un numéro de commande unique (ex: `LPX-260125-ABC123`)
- ✅ Enregistrement dans la base de données

---

## 👨‍💼 Confirmation Admin

### Interface Admin

**Page**: `/admin/orders`

**Composants**:
- `OrdersClient.tsx` - Gestionnaire principal
- `OrdersTable.tsx` - Liste des commandes
- `OrderRow.tsx` - Ligne de commande avec bouton
- `OrderDetailsModal.tsx` - Modal de détails

### Bouton "Confirmer"

**Emplacement**: Colonne "Actions" de chaque commande

**Comportement**:
- ✅ Affiché uniquement pour les commandes avec statut `pending`
- ✅ Désactivé pendant la mise à jour (loader)
- ✅ Remplacé par badge "Confirmée" après confirmation
- ✅ Disponible dans la liste ET dans le modal de détails

**Code**:
```tsx
{order.status === 'pending' && (
  <button
    onClick={() => onConfirm(order._id)}
    className="px-3 py-1 bg-green-600 text-white rounded-md"
    disabled={isUpdating}
  >
    <CheckCircle2 size={14} />
    Confirmer
  </button>
)}
```

---

## 🔧 API de Mise à Jour

### Endpoint

**URL**: `PUT /api/orders-v2/{id}`

**Fichier**: `src/app/api/orders-v2/[id]/route.js`

**Requête**:
```json
{
  "status": "confirmed"
}
```

**Réponse**:
```json
{
  "success": true,
  "message": "Commande mise à jour"
}
```

**Validation**:
- ✅ Vérification ObjectId
- ✅ Statuts valides: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`
- ✅ Mise à jour du champ `updatedAt`

---

## 📊 Statuts Disponibles

| Statut | Code | Couleur | Description |
|--------|------|---------|-------------|
| En attente | `pending` | 🟡 Jaune | Commande créée, paiement en attente |
| Confirmée | `confirmed` | 🟢 Vert | Paiement validé, commande confirmée |
| En traitement | `processing` | 🔵 Bleu | Commande en préparation |
| Expédiée | `shipped` | 🔵 Bleu | Commande expédiée |
| Livrée | `delivered` | 🟣 Violet | Commande livrée |
| Annulée | `cancelled` | 🔴 Rouge | Commande annulée |

**Configuration**: `src/app/admin/orders/types.ts`

```typescript
export const STATUS_CONFIG = {
  pending: {
    color: 'bg-yellow-100 text-yellow-800',
    text: 'En attente',
  },
  confirmed: {
    color: 'bg-green-100 text-green-800',
    text: 'Confirmée',
  },
  // ...
};
```

---

## 🔐 Gestion du Stock

### Décrémentation

**Quand**: À la création de la commande (statut `pending`)

**Méthode**: Transaction MongoDB atomique

**Processus**:
1. Vérifier la disponibilité de chaque article
2. Vérifier le stock (global ou par variante)
3. Si stock suffisant → Décrémenter
4. Si stock insuffisant → Annuler la transaction (rollback)

### Restauration

**Quand**: Annulation de la commande (`status` → `cancelled`)

**Fichier**: `src/app/api/orders-v2/[id]/route.js`

**Processus**:
1. Vérifier si le stock a été décrémenté (`stockDecremented: true`)
2. Restaurer le stock pour chaque article
3. Marquer la commande (`stockRestored: true`)

---

## 🎯 Cas d'Usage

### Scénario 1: Commande Réussie

1. Client ajoute des produits au panier
2. Client valide la commande (checkout)
3. **API crée la commande** → Statut: `pending`
4. Stock décrémenté automatiquement
5. Admin vérifie la commande
6. **Admin clique sur "Confirmer"** → Statut: `confirmed`
7. Commande traitée et expédiée

### Scénario 2: Commande Annulée

1. Commande créée → Statut: `pending`
2. Stock décrémenté
3. Client ou admin annule
4. **API met à jour** → Statut: `cancelled`
5. Stock restauré automatiquement

### Scénario 3: Stock Insuffisant

1. Client tente de valider la commande
2. API vérifie le stock
3. **Stock insuffisant détecté**
4. Transaction annulée (rollback)
5. Erreur 409 renvoyée avec détails

```json
{
  "error": "Stock insuffisant",
  "stockErrors": [
    {
      "productId": "xxx",
      "title": "Produit A",
      "requested": 5,
      "available": 2,
      "error": "Stock insuffisant"
    }
  ]
}
```

---

## 📝 Normalisation des Données

### Items sans couleur/taille

**Problème**: Certains produits peuvent ne pas avoir de couleur ou taille

**Solution**: Valeurs par défaut automatiques

**Fichier**: `src/app/api/orders-v2/route.js`

```javascript
// Normaliser les items avant validation
if (body.items && Array.isArray(body.items)) {
  body.items = body.items.map(item => ({
    ...item,
    size: item.size || 'standard',
    color: item.color || 'standard',
  }));
}
```

---

## ✅ Checklist Migration

- [x] API POST crée commandes avec statut `pending`
- [x] Bouton "Confirmer" dans OrderRow
- [x] Bouton "Confirmer" dans OrderDetailsModal
- [x] Affichage conditionnel (seulement pour `pending`)
- [x] Badge "Confirmée" pour statut `confirmed`
- [x] API PUT pour mettre à jour le statut
- [x] Gestion du stock transactionnel
- [x] Restauration du stock à l'annulation
- [x] Normalisation des items (couleur/taille par défaut)
- [x] Types TypeScript à jour
- [x] Documentation complète

---

## 🚀 Pour Aller Plus Loin

### Intégration ePass (Future)

Après validation du paiement ePass :

```javascript
// Callback ePass
async function handlePaymentSuccess(orderId, paymentData) {
  const response = await fetch(`/api/orders-v2/${orderId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      status: 'confirmed',
      paymentData // Informations du paiement
    })
  });
  
  if (response.ok) {
    // Rediriger vers page de succès
    router.push('/success');
  }
}
```

### Notifications

Ajouter des notifications par email/SMS :
- Commande créée (statut `pending`)
- Commande confirmée (statut `confirmed`)
- Commande expédiée (statut `shipped`)
- Commande livrée (statut `delivered`)

---

## 📞 Support

Pour toute question sur la gestion des statuts :
- Consulter les logs: `logger` dans chaque route API
- Vérifier les erreurs dans `/admin/orders`
- Tester avec différents scénarios de stock

**Fichiers principaux**:
- `/api/orders-v2/route.js` - Création
- `/api/orders-v2/[id]/route.js` - Mise à jour
- `/admin/orders/components/*` - Interface admin
