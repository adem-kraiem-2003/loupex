# 🚀 QUICK START - Système Catalogue

**Temps de lecture** : 2 minutes  
**Temps de mise en route** : 5 minutes

---

## ⚡ Démarrage Rapide

### 1. Démarrer le serveur

```bash
npm run dev
```

### 2. Tester les URLs

Ouvrir dans le navigateur :

```
✅ http://localhost:3000/catalogue
✅ http://localhost:3000/catalogue?type=vetements
✅ http://localhost:3000/catalogue?type=vetements&genre=homme
✅ http://localhost:3000/catalogue?type=chaussures&genre=femme
```

### 3. Vérifier les redirections

```
http://localhost:3000/Vetements
→ Doit rediriger vers /catalogue?type=vetements

http://localhost:3000/Chaussures/homme
→ Doit rediriger vers /catalogue?type=chaussures&genre=homme
```

---

## 🎯 Cas d'Usage Rapides

### Afficher tous les vêtements

```
URL : /catalogue?type=vetements
Affiche : Vêtements Homme + Femme
```

### Afficher uniquement Vêtements Homme

```
URL : /catalogue?type=vetements&genre=homme
Affiche : Vêtements Homme uniquement
Bouton retour : Oui → vers /catalogue?type=vetements
```

### Afficher toutes les chaussures

```
URL : /catalogue?type=chaussures
Affiche : Toutes les chaussures
```

### Afficher toute la collection

```
URL : /catalogue
Affiche : Tous les produits
```

---

## 🔧 Ajouter une Catégorie (Exemple Rapide)

### Étape 1 : Base de données

Créer les catégories dans MongoDB (via Admin) :
- `Accessoires Homme`
- `Accessoires Femme`

### Étape 2 : Configuration

Éditer `src/app/catalogue/page.tsx` :

```typescript
const CATEGORY_CONFIG = {
  // ... existant
  'accessoires': {
    title: 'Accessoires',
    categoryFilters: ['Accessoires Homme', 'Accessoires Femme'],
    maxPrice: 500,
    sizeLabel: 'Tailles',
    emptyMessage: 'Aucun accessoire disponible.'
  }
};

const SUBCATEGORY_MAPPING = {
  // ... existant
  'accessoires': {
    'homme': ['Accessoires Homme'],
    'femme': ['Accessoires Femme'],
    'all': ['Accessoires Homme', 'Accessoires Femme']
  }
};
```

### Étape 3 : Tester

```
http://localhost:3000/catalogue?type=accessoires
→ Affiche tous les accessoires

http://localhost:3000/catalogue?type=accessoires&genre=homme
→ Affiche accessoires homme uniquement
```

**C'est tout !** ✅

---

## 📚 Documentation Complète

Pour aller plus loin, consulter :

| Document | Contenu | Temps |
|----------|---------|-------|
| `CATALOGUE_INDEX.md` | Index complet | 2 min |
| `CATALOGUE_SUMMARY.md` | Récapitulatif | 5 min |
| `CATALOGUE_TEST_GUIDE.md` | Tests détaillés | 30 min |
| `CATALOGUE_SYSTEM_DOCUMENTATION.md` | Documentation technique | 20 min |

---

## 🐛 Problème Courant

### La redirection ne fonctionne pas

**Vérifier** :
1. Console navigateur (F12) - Erreurs ?
2. `useRouter` importé ?
3. `useSearchParams` importé ?

### Mauvais produits affichés

**Vérifier** :
1. Nom exact des catégories dans MongoDB
2. `categoryFilters` dans la config
3. Logs console : `console.log(categoryFilters)`

---

## ✅ Checklist Rapide

- [ ] Serveur démarre (`npm run dev`)
- [ ] `/catalogue` affiche tous les produits
- [ ] `/catalogue?type=vetements` affiche vêtements
- [ ] `/catalogue?type=vetements&genre=homme` affiche uniquement homme
- [ ] `/Vetements` redirige vers catalogue
- [ ] Tri fonctionne
- [ ] Aucune erreur console

---

## 🎉 Prêt à l'emploi !

Le système catalogue est **opérationnel** et prêt à l'utilisation.

**Documentation complète** : Voir `CATALOGUE_INDEX.md`

**Support** : Consulter les guides détaillés

---

**Bon développement ! 🚀**
