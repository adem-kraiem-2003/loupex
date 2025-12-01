# 🔍 GUIDE DE TEST LIGHTHOUSE - Post-Optimisations

## 📈 Avant vs Après

### Score Attendu
```
AVANT:    Performance 49 → APRÈS: Performance 65-75
```

---

## 🚀 Comment Tester

### Option 1: Lighthouse CLI
```bash
# Installation globale (si pas déjà fait)
npm install -g @lhci/cli@latest

# Build de production
npm run build

# Lancer le serveur
npm start

# Dans une autre console, lancer Lighthouse
lhci autorun --config=lighthouserc.json
```

### Option 2: Chrome DevTools
1. Ouvrir Chrome DevTools (F12)
2. Aller à l'onglet "Lighthouse"
3. Cliquer "Generate report"
4. Attendre 60-90 secondes
5. Comparer avec le rapport précédent

### Option 3: Lighthouse Online
1. Aller sur https://pagespeed.web.dev/
2. Entrer l'URL: `http://localhost:3000/collection`
3. Cliquer "Analyze"

---

## ✅ Vérifications à Faire

### 1. Images Optimisées
- [ ] Vérifier que les images sont en AVIF/WebP
- [ ] Taille totale < 500 KiB (avant: 805 KiB)
- [ ] Les images se chargent progressivement
- [ ] Aucune image oversized

### 2. JavaScript Optimisé
- [ ] Total JS < 200 KiB (avant: 325 KiB)
- [ ] Aucun JS inutilisé
- [ ] Les produits après 12 se chargent au clic

### 3. Performance Metrics
- [ ] **FCP < 0.8s** (avant: 0.4s) ✓
- [ ] **LCP < 2.5s** (avant: 4.4s) ↓↓
- [ ] **TBT < 300ms** (avant: 460ms) ↓↓
- [ ] **CLS ≈ 0** (avant: 0) ✓
- [ ] **Speed Index < 4s** (avant: 4.7s) ↓

### 4. Pagination
- [ ] Page collection charge 12 produits
- [ ] Bouton "Charger plus" visible
- [ ] Clic charge 12 produits supplémentaires
- [ ] Pas de lag lors du chargement

### 5. Réactivité
- [ ] Tri change instantanément les produits
- [ ] Pas de freeze lors du tri
- [ ] Carousel fonctionne smoothly au hover
- [ ] Pas de jank sur mobile

---

## 📊 Rapports à Comparer

### Rapport Précédent (49/100)
```
Performance: 49
FCP: 0.4s
LCP: 4.4s
TBT: 460ms
CLS: 0
Speed Index: 4.7s
```

### Rapport Attendu (65-75/100)
```
Performance: 65-75
FCP: 0.3-0.4s
LCP: 2.5-3.0s
TBT: 200-250ms
CLS: 0
Speed Index: 3.5-4.0s
```

---

## 🎯 Objectifs de Performance

### Mobile
- [ ] Performance ≥ 65
- [ ] LCP ≤ 3.0s
- [ ] TBT ≤ 300ms

### Desktop
- [ ] Performance ≥ 70
- [ ] LCP ≤ 2.5s
- [ ] TBT ≤ 200ms

---

## 🔧 Troubleshooting

### Si LCP est encore élevé (> 3.0s)
1. Vérifier que `priority={idx === 0}` est en place
2. Vérifier que les images ont des dimensions correctes
3. Vérifier le cache du navigateur (Ctrl+Shift+Delete)
4. Réduire quality de 80 à 75 si nécessaire

### Si TBT est encore élevé (> 300ms)
1. Vérifier que React.memo est appliqué
2. Vérifier que useCallback est utilisé
3. Réduire le nombre initial de produits de 12 à 8
4. Vérifier les event listeners

### Si JS est volumineux (> 200 KiB)
1. Vérifier que dynamic imports fonctionne
2. Vérifier que console.log est supprimé en prod
3. Utiliser `npm run analyze` pour voir le bundle

---

## 📋 Checklist Finale

Avant de valider comme "PRÊT":

- [ ] Build réussi sans erreurs
- [ ] Dev server démarre sans problème
- [ ] Pages collection/category chargent
- [ ] Pagination fonctionne
- [ ] Tri fonctionne
- [ ] Carousel hover fonctionne
- [ ] Responsive design OK (mobile/tablet/desktop)
- [ ] Lighthouse Score ≥ 65
- [ ] LCP ≤ 3.0s
- [ ] TBT ≤ 300ms
- [ ] Performance metrics améliorées
- [ ] Pas de console errors
- [ ] Images optimisées
- [ ] Bundle size réduit

---

## 📞 Contact Support

Si vous trouvez des bugs après optimisations:
1. Vérifier la console (F12 → Console)
2. Vérifier Network tab pour les images
3. Vérifier Performance tab pour les bottlenecks
4. Comparer avec un build sans optimisations

