# ✅ Guide de Test - Système Catalogue Générique

## 🎯 Objectif
Valider que le nouveau système de catalogue fonctionne correctement pour tous les cas d'usage.

---

## 🚀 Démarrage

```bash
# Démarrer le serveur de développement
npm run dev
```

Ouvrir le navigateur : `http://localhost:3000`

---

## 📋 Tests de Navigation

### Test 1 : Menu Desktop - Vêtements

**Action** :
1. Cliquer sur "Vêtements" dans le menu
2. Sélectionner "Homme"

**URL attendue** : `/catalogue?type=vetements&genre=homme`

**Résultat attendu** :
- ✅ Titre : "Vêtements Homme"
- ✅ Affichage uniquement des produits avec `category = "Vetements Homme"`
- ✅ Bouton retour : "Retour aux vêtements"
- ✅ Tri fonctionnel

---

### Test 2 : Menu Desktop - Chaussures

**Action** :
1. Cliquer sur "Chaussures" dans le menu principal

**URL attendue** : `/catalogue?type=chaussures`

**Résultat attendu** :
- ✅ Titre : "Chaussures"
- ✅ Affichage de toutes les chaussures (Homme + Femme + parent "Chaussures")
- ✅ Pas de bouton retour
- ✅ Tri fonctionnel

---

### Test 3 : Sous-menu Chaussures Femme

**Action** :
1. Cliquer sur "Chaussures" → "Femme"

**URL attendue** : `/catalogue?type=chaussures&genre=femme`

**Résultat attendu** :
- ✅ Titre : "Chaussures Femme"
- ✅ Uniquement produits `category = "Chaussures Femme"`
- ✅ Bouton retour vers `/catalogue?type=chaussures`

---

### Test 4 : URL Directe - Catalogue Complet

**Action** :
1. Naviguer vers : `http://localhost:3000/catalogue`

**Résultat attendu** :
- ✅ Titre : "Toute la Collection"
- ✅ Tous les produits affichés
- ✅ Tri fonctionnel
- ✅ Pas de filtre de catégorie

---

## 🔄 Tests de Redirection

### Test 5 : Compatibilité /Vetements

**Action** :
1. Naviguer vers : `http://localhost:3000/Vetements`

**Résultat attendu** :
- ✅ Redirection automatique vers `/catalogue?type=vetements`
- ✅ Affichage rapide (skeleton puis contenu)
- ✅ Tous les vêtements affichés

---

### Test 6 : Compatibilité /Vetements?genre=homme

**Action** :
1. Naviguer vers : `http://localhost:3000/Vetements?genre=homme`

**Résultat attendu** :
- ✅ Redirection vers `/catalogue?type=vetements&genre=homme`
- ✅ Uniquement vêtements homme
- ✅ Bouton retour présent

---

### Test 7 : Compatibilité /Chaussures/homme

**Action** :
1. Naviguer vers : `http://localhost:3000/Chaussures/homme`

**Résultat attendu** :
- ✅ Redirection vers `/catalogue?type=chaussures&genre=homme`
- ✅ Titre : "Chaussures Homme"
- ✅ Bouton retour fonctionnel

---

### Test 8 : Compatibilité /collection

**Action** :
1. Naviguer vers : `http://localhost:3000/collection`

**Résultat attendu** :
- ✅ Redirection vers `/catalogue`
- ✅ Toute la collection affichée

---

## 🎛️ Tests de Tri

### Test 9 : Tri par Prix Croissant

**Action** :
1. Aller sur `/catalogue?type=vetements`
2. Sélectionner "Prix croissant" dans le tri

**Résultat attendu** :
- ✅ Produits triés du moins cher au plus cher
- ✅ Pas de rechargement de page
- ✅ Affichage instantané

---

### Test 10 : Tri par Prix Décroissant

**Action** :
1. Sur la même page, sélectionner "Prix décroissant"

**Résultat attendu** :
- ✅ Produits triés du plus cher au moins cher
- ✅ Transition fluide

---

### Test 11 : Tri par Nom

**Action** :
1. Sélectionner "Nom A-Z"

**Résultat attendu** :
- ✅ Produits triés alphabétiquement
- ✅ Ordre correct

---

## 🔗 Tests de Bouton Retour

### Test 12 : Retour depuis Vêtements Homme

**Action** :
1. Aller sur `/catalogue?type=vetements&genre=homme`
2. Cliquer sur "Retour aux vêtements"

**Résultat attendu** :
- ✅ Navigation vers `/catalogue?type=vetements`
- ✅ Affichage de tous les vêtements (H+F)
- ✅ Bouton retour disparaît

---

### Test 13 : Retour depuis Chaussures Femme

**Action** :
1. Aller sur `/catalogue?type=chaussures&genre=femme`
2. Cliquer sur "Retour aux chaussures"

**Résultat attendu** :
- ✅ Navigation vers `/catalogue?type=chaussures`
- ✅ Toutes les chaussures affichées

---

## 🎨 Tests Visuels

### Test 14 : Skeleton Loading

**Action** :
1. Naviguer vers `/Vetements`
2. Observer l'affichage pendant la redirection

**Résultat attendu** :
- ✅ Affichage immédiat du skeleton
- ✅ Pas de page blanche
- ✅ Transition fluide vers le contenu

---

### Test 15 : Message Vide

**Action** :
1. (Optionnel) Créer une catégorie vide
2. Naviguer vers cette catégorie

**Résultat attendu** :
- ✅ Message personnalisé affiché
- ✅ Pas d'erreur JavaScript

---

## 📱 Tests Mobile

### Test 16 : Menu Mobile - Vêtements

**Action** :
1. Réduire la largeur de la fenêtre (< 768px)
2. Ouvrir le menu hamburger
3. Développer "Vêtements" → Cliquer "Homme"

**Résultat attendu** :
- ✅ Navigation vers `/catalogue?type=vetements&genre=homme`
- ✅ Menu se ferme automatiquement
- ✅ Affichage responsive

---

### Test 17 : Navigation Mobile - Chaussures

**Action** :
1. Menu mobile → "Chaussures" → "Femme"

**Résultat attendu** :
- ✅ Redirection correcte
- ✅ Layout adapté mobile
- ✅ Bouton retour fonctionnel

---

## 🐛 Tests de Cas Limites

### Test 18 : URL Invalide

**Action** :
1. Naviguer vers `/catalogue?type=invalid`

**Résultat attendu** :
- ✅ Affichage de la collection complète (fallback)
- ✅ Pas d'erreur 404

---

### Test 19 : Paramètre Genre Sans Type

**Action** :
1. Naviguer vers `/catalogue?genre=homme`

**Résultat attendu** :
- ✅ Affichage de tous les produits
- ✅ Paramètre ignoré (pas d'erreur)

---

### Test 20 : Paramètres Multiples

**Action** :
1. Naviguer vers `/catalogue?type=vetements&genre=homme&extra=test`

**Résultat attendu** :
- ✅ Seuls `type` et `genre` sont utilisés
- ✅ Paramètres supplémentaires ignorés
- ✅ Fonctionnement normal

---

## 🔍 Tests Console

### Test 21 : Pas d'Erreurs JavaScript

**Action** :
1. Ouvrir la console (F12)
2. Naviguer vers différentes pages catalogue

**Résultat attendu** :
- ✅ Aucune erreur rouge
- ✅ Logs de debug OK (si activés)
- ✅ Pas de warnings React

---

### Test 22 : Logs de Filtrage

**Action** :
1. Ouvrir la console
2. Naviguer vers `/catalogue?type=vetements&genre=homme`

**Résultat attendu** (si logs activés) :
```
🔍 [CategoryPage] Fetching products from: /api/products?limit=16
📦 [CategoryPage] API Response: { success: true, data: [...] }
📦 [CategoryPage] Filtered products count: X
```

---

## ⚡ Tests de Performance

### Test 23 : Temps de Chargement

**Action** :
1. Ouvrir Network Tab (F12)
2. Naviguer vers `/catalogue?type=vetements`

**Résultat attendu** :
- ✅ Skeleton affiché < 100ms
- ✅ Contenu affiché < 1s
- ✅ Images lazy-loaded

---

### Test 24 : Pagination

**Action** :
1. Aller sur `/catalogue` (tous les produits)
2. Scroller jusqu'au bouton "Charger plus"
3. Cliquer

**Résultat attendu** :
- ✅ 12 produits supplémentaires affichés
- ✅ Pas de rechargement
- ✅ Scroll position conservée

---

## 📊 Checklist Complète

### Navigation
- [ ] Menu Desktop - Vêtements → Homme
- [ ] Menu Desktop - Chaussures
- [ ] Menu Desktop - Chaussures → Femme
- [ ] URL Directe - Catalogue complet
- [ ] Menu Mobile - Vêtements → Homme
- [ ] Menu Mobile - Chaussures → Femme

### Redirections
- [ ] `/Vetements` → `/catalogue?type=vetements`
- [ ] `/Vetements?genre=homme` → Catalogue
- [ ] `/Chaussures/homme` → Catalogue
- [ ] `/collection` → Catalogue

### Tri
- [ ] Prix croissant fonctionne
- [ ] Prix décroissant fonctionne
- [ ] Nom A-Z fonctionne
- [ ] Plus récents (défaut) fonctionne

### Boutons Retour
- [ ] Retour depuis Vêtements Homme
- [ ] Retour depuis Chaussures Femme
- [ ] Pas de bouton sur pages principales

### Interface
- [ ] Skeleton loading fluide
- [ ] Message vide affiché si pas de produits
- [ ] Layout responsive (mobile + desktop)
- [ ] Aucune erreur console

### Performance
- [ ] Chargement rapide (< 1s)
- [ ] Pagination fonctionne
- [ ] Images lazy-loaded

---

## 🎉 Résultat Attendu

✅ **Tous les tests passent** = Système catalogue opérationnel

❌ **Un test échoue** = Consulter la documentation et corriger

---

## 🆘 En Cas de Problème

### Problème : Redirection ne fonctionne pas

**Vérifier** :
- Console pour erreurs JavaScript
- `useRouter` et `useSearchParams` importés correctement
- `useEffect` appelé avec bonnes dépendances

### Problème : Mauvais produits affichés

**Vérifier** :
- Noms de catégories dans la BDD (exactement `"Vetements Homme"`, pas `"Vêtements Homme"`)
- `categoryFilters` dans la configuration
- Logs console pour voir les produits filtrés

### Problème : Bouton retour manquant

**Vérifier** :
- Paramètre `genre` présent dans l'URL
- Configuration `backButton` dans `/catalogue/page.tsx`
- Logique conditionnelle dans `CatalogueContent`

---

## 📞 Support

Consulter :
- [CATALOGUE_SYSTEM_DOCUMENTATION.md](./CATALOGUE_SYSTEM_DOCUMENTATION.md) - Documentation complète
- [CategoryPage.tsx](../src/app/components/CategoryPage/CategoryPage.tsx) - Code source
- Console DevTools (F12) - Logs et erreurs

---

**Bonne chance avec les tests ! 🚀**
