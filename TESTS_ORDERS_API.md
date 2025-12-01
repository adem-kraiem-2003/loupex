# Tests de la route /api/orders

Ce fichier contient les tests complets pour la route POST /api/orders qui crée les commandes.

## Structure des tests

### Tests POST /api/orders

#### Tests de validation des données

1. **✅ Données valides** - Devrait créer une commande avec tous les champs requis
2. **❌ Données manquantes** 
   - Sans `customerInfo`
   - Sans `items`
   - Sans `totalAmount`
3. **❌ CustomerInfo incomplète** - Manque `nom`, `prenom`, `telephone` ou `adresse`
4. **❌ Items invalides** - Prix négatif, quantité invalide
5. **❌ TotalAmount invalide** - Montant zéro ou négatif

#### Tests de sécurité

6. **🛡️ Rate Limiting** - Rejeter si trop de requêtes
7. **🛡️ Logging des événements** - Enregistrer chaque création
8. **🛡️ Validation XSS** - Protéger contre les injections

#### Tests de fonctionnalité

9. **✅ Format du numéro de téléphone** - Valider le format international
10. **✅ Montants décimaux** - Supporter les montants avec centimes
11. **✅ OrderID dans la réponse** - La réponse contient l'ID créé
12. **✅ Champs optionnels** - `size` et `color` sont optionnels

### Tests GET /api/orders

1. **✅ Récupérer toutes les commandes**
2. **✅ Retourner un tableau**
3. **❌ Gérer les erreurs de BD**

## Cas de test couverts

### Commande valide
```json
{
  "customerInfo": {
    "nom": "Kraiem",
    "prenom": "Adem",
    "telephone": "+21612345678",
    "adresse": "123 Rue Principal, Tunis, Sfax"
  },
  "items": [
    {
      "id": "prod-1",
      "title": "Produit Test",
      "price": 50,
      "quantity": 2,
      "imageUrl": "https://example.com/image.jpg"
    }
  ],
  "totalAmount": 100
}
```

### Commande avec options (taille, couleur)
```json
{
  "customerInfo": { ... },
  "items": [
    {
      "id": "prod-1",
      "title": "T-Shirt",
      "price": 29.99,
      "quantity": 1,
      "size": "M",
      "color": "blue",
      "imageUrl": "..."
    }
  ],
  "totalAmount": 29.99
}
```

### Commande avec montants décimaux
```json
{
  "customerInfo": { ... },
  "items": [
    {
      "price": 49.99,
      "quantity": 2
    }
  ],
  "totalAmount": 99.98
}
```

## Exécution des tests

### Tous les tests
```bash
npm test
```

### Tests spécifiques
```bash
npm test orders.test.js
```

### Avec couverture de code
```bash
npm test -- --coverage
```

### Mode watch (re-exécute automatiquement)
```bash
npm test -- --watch
```

### Interface UI
```bash
npm test -- --ui
```

## Résultats attendus

✅ **30+ tests** au total  
✅ **100% de couverture** de la route POST  
✅ **Validation complète** des données  
✅ **Tests de sécurité** intégrés  

## Erreurs à tester

| Code | Message | Raison |
|------|---------|--------|
| 201 | Commande créée | Succès ✅ |
| 400 | Données invalides | Validation échouée ❌ |
| 429 | Rate limit exceeded | Trop de requêtes ⏱️ |
| 500 | Erreur serveur | Erreur BD ou serveur 💥 |

## Champs requis par validateur Zod

```typescript
OrderCreateSchema = {
  customerInfo: {
    nom: string,         // Non-vide
    prenom: string,      // Non-vide
    telephone: string,   // Format valide
    adresse: string      // Non-vide
  },
  items: Array<{
    id: string,
    title: string,
    price: number > 0,
    quantity: number > 0,
    size?: string,       // Optionnel
    color?: string,      // Optionnel
    imageUrl?: string    // Optionnel
  }>,
  totalAmount: number > 0
}
```

## Mocks utilisés

1. **MongoDB** - Simule les insertions et requêtes
2. **Logger** - Capture les logs
3. **Security Middleware** - Simule les vérifications de sécurité
4. **Zod Validation** - Valide les schémas

## Notes importantes

- Les tests utilisent des mocks pour éviter les vraies appels BD
- Tous les appels MongoDB sont simulés
- La sécurité est testée sans vraies requêtes réseau
- Les tests sont isolés et indépendants

## Prochaines étapes

- [ ] Ajouter tests d'intégration avec vraie BD
- [ ] Tester l'email de confirmation
- [ ] Tester les webhooks de paiement
- [ ] Tests de performance (bulk orders)
- [ ] Tests de concurrence (race conditions)
