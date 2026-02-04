# 🚀 Déploiement Fix - Bug Filtre Genre Chaussures

## 📝 Résumé du Problème

Le filtre genre (Homme/Femme/Tous) ne fonctionnait pas correctement sur `/Chaussures`, causant des blocages et affichages incohérents, surtout sur mobile.

**Cause** : Différence de configuration `categoryFilters` entre Chaussures et Vêtements.

**Solution** : Alignement des configs + migration DB.

---

## ✅ Pré-requis Déploiement

### 1. Vérifier l'Environnement

```bash
# Variables d'environnement requises
cat .env.local | grep MONGODB_URI
```

### 2. Backup Base de Données (OBLIGATOIRE)

```bash
# Créer backup
mongodump --uri="${MONGODB_URI}" --out=./backups/pre-chaussures-fix-$(date +%Y%m%d)

# Vérifier backup
ls -lh ./backups/
```

### 3. Test du Script en Mode DRY RUN

```bash
# Ajouter temporairement au .env.local
echo "DRY_RUN=true" >> .env.local

# Tester le script (ne modifie rien)
node scripts/migrate-chaussures-categories.js

# Analyser les résultats
# Vérifier qu'aucun produit ne sera mal catégorisé
```

---

## 🔧 Étapes de Déploiement

### Phase 1 : Migration Base de Données

#### Étape 1.1 : Exécution Migration (PRODUCTION)

```bash
# Retirer le mode DRY RUN
sed -i '/DRY_RUN/d' .env.local

# Exécuter migration
node scripts/migrate-chaussures-categories.js

# Sauvegarder le log
node scripts/migrate-chaussures-categories.js > migration-log-$(date +%Y%m%d-%H%M%S).txt 2>&1
```

#### Étape 1.2 : Vérification Post-Migration

```bash
# Se connecter à MongoDB
mongo "${MONGODB_URI}"

# Vérifier qu'aucun produit "Chaussures" générique ne reste
db.products.find({ category: "Chaussures" }).count()
# DOIT retourner : 0

# Vérifier répartition
db.products.find({ category: "Chaussures Homme" }).count()
db.products.find({ category: "Chaussures Femme" }).count()

# Vérifier exemples
db.products.find({ category: "Chaussures Homme" }).limit(3).pretty()
db.products.find({ category: "Chaussures Femme" }).limit(3).pretty()
```

#### Étape 1.3 : Rollback si Problème

```bash
# Si erreur détectée, restaurer backup
mongorestore --uri="${MONGODB_URI}" --drop ./backups/pre-chaussures-fix-YYYYMMDD
```

---

### Phase 2 : Déploiement Code

#### Étape 2.1 : Commit & Push

```bash
# Vérifier les changements
git status

# Fichiers modifiés :
# - src/app/Chaussures/page.tsx (categoryFilters fix)
# - BUG_CHAUSSURES_DIAGNOSTIC_SOLUTION.md (doc)
# - scripts/migrate-chaussures-categories.js (script migration)
# - e2e/chaussures-genre-filter.spec.ts (tests)

git add .
git commit -m "fix: Correct Chaussures gender filter (align with Vetements pattern)

- Remove generic 'Chaussures' from categoryFilters
- Migrate DB products to gendered categories
- Add E2E tests for gender filter
- Full diagnostic report in BUG_CHAUSSURES_DIAGNOSTIC_SOLUTION.md

Fixes #XXX (mobile navigation blocking on genre change)"

git push origin main
```

#### Étape 2.2 : Build & Test Local

```bash
# Build production
npm run build

# Vérifier aucune erreur
# Build doit réussir avec 0 erreurs

# Tester en local
npm run start

# Ouvrir navigateur
# http://localhost:3000/Chaussures
# Tester : Tous → Homme → Femme → Tous (rapide)
```

#### Étape 2.3 : Tests E2E (Optionnel mais Recommandé)

```bash
# Installer Playwright si nécessaire
npm install -D @playwright/test

# Exécuter tests
npx playwright test e2e/chaussures-genre-filter.spec.ts

# Tests desktop
npx playwright test e2e/chaussures-genre-filter.spec.ts --project=desktop

# Tests mobile (CRITIQUE)
npx playwright test e2e/chaussures-genre-filter.spec.ts --project=mobile
```

---

### Phase 3 : Déploiement Production

#### Étape 3.1 : Déploiement Vercel (ou autre)

```bash
# Si Vercel
vercel --prod

# Ou via CI/CD automatique (GitHub Actions, etc.)
# Le push sur main déclenche le déploiement
```

#### Étape 3.2 : Vérification Post-Déploiement

```bash
# Attendre déploiement terminé
# URL production : https://loupex.com (exemple)

# Test manuel URLs
curl -I https://loupex.com/Chaussures
curl -I https://loupex.com/Chaussures?genre=homme
curl -I https://loupex.com/Chaussures?genre=femme

# Tous doivent retourner 200 OK
```

#### Étape 3.3 : Test Fonctionnel Production

**Desktop** :
- [ ] Ouvrir https://loupex.com/Chaussures
- [ ] Voir tous les produits
- [ ] Cliquer "Homme" → Vérifier filtrage
- [ ] Cliquer "Femme" → Vérifier filtrage
- [ ] Cliquer "Tous" → Vérifier tous affichés
- [ ] Changer rapidement Homme → Femme → Tous → Pas de blocage

**Mobile** (Chrome DevTools) :
- [ ] Même scénario que Desktop
- [ ] Navigation tactile rapide
- [ ] Throttling 3G → Vérifier pas de freeze
- [ ] Ouvrir menu mobile → Chaussures Homme → OK
- [ ] Ouvrir menu mobile → Chaussures Femme → OK

**Mobile Réel** (iOS/Android) :
- [ ] iPhone : Test complet
- [ ] Android : Test complet

---

## 📊 Monitoring Post-Déploiement

### Métriques à Surveiller (7 jours)

```javascript
// Analytics à configurer
{
  event: 'chaussures_filter_usage',
  metrics: {
    bounce_rate: '< 40%',
    avg_time_on_page: '> 2min',
    filter_changes_per_session: 'track',
    conversion_rate: 'track (+10% attendu)'
  }
}
```

### Logs à Vérifier

```bash
# Erreurs JavaScript (Google Analytics / Sentry)
# Filtrer : page = "/Chaussures"
# Rechercher : errors, undefined, null reference

# Vercel Logs (si applicable)
vercel logs --since 1h

# Rechercher erreurs API
grep "ERROR" logs/production.log | grep "products"
```

### Alertes à Configurer

- 🔴 Taux d'erreur > 1% sur `/Chaussures`
- 🟡 Temps de réponse API `/api/products` > 2s
- 🟡 Bounce rate > 50% sur page Chaussures

---

## 🔄 Rollback (Si Problème Critique)

### Scénario : Bug Détecté en Production

```bash
# 1. Rollback code (via Vercel Dashboard ou Git)
git revert <commit-hash-du-fix>
git push origin main

# 2. Rollback DB (si nécessaire)
mongorestore --uri="${MONGODB_URI}" --drop ./backups/pre-chaussures-fix-YYYYMMDD

# 3. Vérifier retour à l'état stable
curl -I https://loupex.com/Chaussures
# Doit retourner 200 OK

# 4. Analyser logs pour comprendre le problème
# 5. Fix + re-déploiement après analyse
```

---

## ✅ Checklist Finale

### Pré-Déploiement
- [ ] Backup DB créé et vérifié
- [ ] Script migration testé en DRY RUN
- [ ] Code review approuvé
- [ ] Tests E2E passent (desktop + mobile)
- [ ] Build local réussi

### Déploiement
- [ ] Migration DB exécutée sans erreur
- [ ] Vérification DB : 0 produit "Chaussures" générique
- [ ] Code déployé en production
- [ ] Tests manuels desktop OK
- [ ] Tests manuels mobile OK
- [ ] Monitoring activé

### Post-Déploiement (J+1)
- [ ] Pas d'erreurs JavaScript rapportées
- [ ] Métriques Analytics normales
- [ ] Feedback utilisateurs positif
- [ ] Taux de conversion stable ou en hausse

### Post-Déploiement (J+7)
- [ ] Analyse complète métriques
- [ ] Comparaison avant/après
- [ ] Documentation mise à jour
- [ ] Ticket fermé

---

## 📞 Contacts & Support

### En cas de problème

1. **Bug Critique (site down)** :
   - Exécuter rollback immédiat
   - Contacter équipe DevOps

2. **Bug Mineur (filtrage incorrect)** :
   - Créer ticket GitHub avec logs
   - Analyse différée

3. **Questions Migration DB** :
   - Vérifier `migration-log-*.txt`
   - Script détaille chaque changement

### Ressources

- **Documentation complète** : `BUG_CHAUSSURES_DIAGNOSTIC_SOLUTION.md`
- **Script migration** : `scripts/migrate-chaussures-categories.js`
- **Tests E2E** : `e2e/chaussures-genre-filter.spec.ts`
- **Backups DB** : `./backups/pre-chaussures-fix-*/`

---

## 📚 Pour le Futur

### Ajouter une Nouvelle Catégorie (Pattern)

```typescript
// ✅ TOUJOURS utiliser des catégories genrées
const NEW_CATEGORY_CONFIG = {
  categoryFilters: ['NomCategorie Homme', 'NomCategorie Femme']
};

// ❌ JAMAIS mélanger générique + genré
const WRONG_CONFIG = {
  categoryFilters: ['NomCategorie', 'NomCategorie Homme', 'NomCategorie Femme']
};
```

### Checklist Nouvelle Catégorie
1. Créer produits avec `category` genrée en DB
2. Config page avec 2 `categoryFilters` (Homme/Femme)
3. Ajouter liens header/menu avec `?genre=`
4. Tests E2E similaires à `chaussures-genre-filter.spec.ts`
5. Lighthouse score > 90

---

**Version** : 1.0  
**Date** : 2026-02-04  
**Auteur** : GitHub Copilot  
**Status** : ✅ Ready for Production Deployment
