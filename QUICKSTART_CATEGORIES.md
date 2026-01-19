# 🚀 DÉMARRAGE RAPIDE - Gestion des Catégories

## ⏱️ 2 minutes pour commencer

### Étape 1: Démarrer le serveur
```bash
cd c:\Users\Gigabyte\Desktop\loupex
npm run dev
```

Attend la ligne:
```
✓ Ready in 1234ms
```

### Étape 2: Aller à l'interface
```
Navigateur: http://localhost:3000/admin/categories
```

### Étape 3: Se connecter (si nécessaire)
- Email admin
- Password admin
- Cliquer "Connexion"

### Étape 4: Créer votre première catégorie

#### Cliquer: [+ Ajouter une catégorie]

Remplir le formulaire:
```
Nom: Accessoires
Slug: accessoires (auto-généré)
Description: Collection d'accessoires
Image: (laisser vide pour le moment)
Parent: (vide - catégorie principale)
Ordre: 1
Vedette: Non
Actif: Oui
```

Cliquer: **[Enregistrer]**

✅ Vous devriez voir "Accessoires" apparaître dans la table!

---

## 🎯 Cas d'utilisation rapides

### ✅ Ajouter une sous-catégorie

```
[+ Ajouter une catégorie]
Nom: Accessoires Homme
Slug: accessoires-homme
Parent: Accessoires ← Sélectionner
[Enregistrer]
```

Résultat dans la table:
```
Accessoires
  → Accessoires Homme (indentée)
```

### ✅ Modifier une catégorie

```
Cliquer l'icône ✏️ à côté de la catégorie
Modifier les champs
[Enregistrer]
```

### ✅ Supprimer une catégorie

```
Cliquer l'icône 🗑️
Confirmer la suppression
```

---

## 📊 Hiérarchie complète à essayer

Créer cette structure:

```
1. Vêtements (parent)
2. Vêtements Homme (enfant de Vêtements)
3. Vêtements Femme (enfant de Vêtements)
4. Chaussures (parent)
5. Chaussures Homme (enfant de Chaussures)
6. Chaussures Femme (enfant de Chaussures)
```

**Résultat dans la table:**
```
Vêtements
  → Vêtements Homme
  → Vêtements Femme
Chaussures
  → Chaussures Homme
  → Chaussures Femme
```

---

## 🔧 API Backend (optionnel)

Si vous avez besoin d'utiliser l'API directement:

### Créer une catégorie
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Accessoires",
    "slug": "accessoires",
    "description": "Collection d'accessoires",
    "image": "",
    "parentCategory": null,
    "featured": false,
    "order": 1
  }'
```

### Récupérer toutes les catégories
```bash
curl http://localhost:3000/api/categories
```

### Modifier une catégorie
```bash
curl -X PUT http://localhost:3000/api/categories/ID_DE_LA_CATEGORIE \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Accessoires Updated",
    "slug": "accessoires-updated",
    ...
  }'
```

### Supprimer une catégorie
```bash
curl -X DELETE http://localhost:3000/api/categories/ID_DE_LA_CATEGORIE
```

---

## ⚠️ Points importants

### ❌ Impossible de supprimer si:
- La catégorie a des **sous-catégories**
- La catégorie a des **produits** associés

**Solution:** Supprimer les enfants d'abord, puis la parent

### 🔄 Modifications auto:

Si vous changez le **nom** d'une catégorie:
- ✅ Les produits sont automatiquement mis à jour
- ✅ Les références parent/enfant sont mises à jour

### 📝 Slug auto-généré:

Si vous laissez vide ou cliquez "Auto":
- Vêtements → `vetements`
- Vêtements Homme → `vetements-homme`
- Chaussures De Sport → `chaussures-de-sport`

---

## 🐛 Troubleshooting

| Problème | Solution |
|----------|----------|
| Erreur "slug existe" | Changer le slug ou cliquer Auto |
| Erreur "impossible de supprimer" | Supprimer enfants/produits d'abord |
| Formulaire ne sauvegarde pas | Vérifier console (F12) pour erreurs |
| Page blanche | Redémarrer serveur (Ctrl+C, npm run dev) |
| Catégorie ne s'affiche pas | Rafraîchir page (F5) |

---

## 📱 Interface mobile

L'interface est responsive - fonctionnne sur:
- ✅ Desktop (>1024px)
- ✅ Tablet (768px-1024px)
- ✅ Mobile (<768px)

---

## 🎓 Pour en savoir plus

- 📄 `CATEGORIES_ADMIN_GUIDE.md` - Guide complet
- 📄 `ADMIN_CATEGORIES_SUMMARY.md` - Résumé technique
- 📄 `IMPLEMENTATION_CATEGORIES.md` - Détails implémentation

---

**Vous êtes prêt! Commencez à créer vos catégories! 🚀**
