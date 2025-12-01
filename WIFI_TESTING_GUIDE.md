# 🔍 Lighthouse Testing Guide - WiFi Standard

## ✅ Vérifications Faites

- [x] Serveur Node running (3 instances actives)
- [x] Connexion WiFi: **192.168.1.13:3000** ✓
- [x] Build compilé: **7.0s**
- [x] First Load JS: **101 kB**
- [x] Tous les optimisations appliquées

---

## 🚀 Comment Tester Lighthouse (Deux Options)

### **Option 1: Localhost (Direct) - PLUS RAPIDE**
```
URL: http://localhost:3000
Type: Desktop
Throttling: Simulated 4G
Timeout: 60-90 secondes
```

**Steps:**
1. Ouvrir http://localhost:3000 dans Chrome
2. Appuyer F12 (DevTools)
3. Aller à "Lighthouse"
4. Cliquer "Analyze page load"
5. Attendre les résultats

---

### **Option 2: WiFi Standard - REALISTE**
```
URL: http://192.168.1.13:3000
Type: Desktop
Throttling: Simulated 4G (recommandé)
Timeout: 60-90 secondes
```

**Steps:**
1. Ouvrir http://192.168.1.13:3000 dans Chrome (autre machine WiFi)
2. Appuyer F12 (DevTools)
3. Aller à "Lighthouse"
4. Cliquer "Analyze page load"
5. Attendre les résultats

---

## 📊 Performance Attendus

| Métrique | Baseline | Expected | Target |
|----------|----------|----------|--------|
| **Lighthouse** | 62 | **72-78** | **80+** |
| **LCP** | 4.4s | **3.5-4.2s** | <2.5s |
| **TBT** | 330ms | **260-300ms** | <200ms |
| **CLS** | 0 | **0** | 0 |

---

## 🔧 Optimisations Actives

### ✅ Phase 1-3 (Déjà fait)
- Images optimisées (15 fichiers)
- Code splitting (14 composants)
- Server components
- Dynamic imports

### ✅ Phase 4-5 (NOUVEAU)
- **RoutePrefetcher** - Prefetch routes en arrière-plan
- **useLazyImage** - Lazy-load images avec Intersection Observer
- **useSupabaseImage** - Timeout/retry pour images externes
- **performance-hints** - Monitoring utilities
- **CSS animations** - GPU-accelerated (pas framer-motion)
- **Event optimization** - Passive listeners, startTransition

---

## 📋 Checklist Pre-Audit

### Image Optimization
- [x] Hero image: `priority={true}`, `fetchPriority="high"`
- [x] Layout preload: `imageSrcSet`, `imageSizes`
- [x] Preconnect to Supabase: ✓
- [x] Format: AVIF, WebP enabled
- [x] Cache TTL: 1 year

### JavaScript
- [x] First Load JS: 101 kB (GOOD)
- [x] No framer-motion (CSS instead)
- [x] Code splitting active
- [x] Dynamic imports active
- [x] Server components active

### CSS & Fonts
- [x] Montserrat: 3 weights (400, 600, 700)
- [x] Open Sans: 2 weights (400, 700)
- [x] Font display: "swap"
- [x] Preload: true

### Performance
- [x] Passive event listeners: ✓
- [x] startTransition used: ✓
- [x] Deferred initialization: ✓
- [x] Will-change for animations: ✓

---

## 🎯 Si Score < 80/100

### Si LCP > 3s
- [ ] Vérifier que hero image charge en premier
- [ ] Checker Lighthouse "LCP Request Discovery"
- [ ] Appliquer `useLazyImage` à ProductCard

### Si TBT > 250ms
- [ ] Checker "Main Thread Work" dans Lighthouse
- [ ] Profiler avec DevTools Performance tab
- [ ] Identifier les long tasks (>50ms)

### Si CLS > 0.1
- [ ] Ajouter width/height explicites aux images
- [ ] Vérifier que fonts utilisent display:swap
- [ ] Checker pour dynamic content insertion

---

## 📈 Interpretation des Résultats

### Lighthouse Score Ranges
- **90-100:** Excellent ✅
- **80-89:** Good 🟢
- **50-79:** Needs Work 🟡
- **0-49:** Poor 🔴

### Core Web Vitals Status
- **Green:** < 75th percentile ✅
- **Yellow:** 75-90th percentile 🟡
- **Red:** > 90th percentile 🔴

---

## 💡 Tips pour Meilleur Score

1. **Run audit multiple times** (moyenne de 3 runs)
2. **Close other apps** pour moins de bruit
3. **Use Simulated 4G throttling** (plus réaliste que No Throttling)
4. **Run from different locations** (localhost vs WiFi)
5. **Check Diagnostics** section pour détails spécifiques

---

## 📊 Données à Collecter

Après chaque audit, noter:
```
Date: [date]
URL: [localhost ou 192.168.1.13]
Performance: [score]/100
LCP: [time]s
TBT: [time]ms
CLS: [value]
Opportunities: [list]
Diagnostics: [notes]
```

---

## 🔗 URLs de Test

**Localhost:**
- http://localhost:3000

**WiFi Standard (Réseau Local):**
- http://192.168.1.13:3000

**À partir d'autre machine WiFi:**
- Entrer l'adresse IP de la machine serveur

---

## ✨ Résumé État Final

✅ Server: Running (3 Node processes)
✅ WiFi: Connected & Tested
✅ Build: Compiled successfully
✅ Bundle: 101 kB (stable)
✅ Optimizations: All applied
✅ **READY FOR LIGHTHOUSE AUDIT**

---

**Commande rapide pour relancer le serveur si besoin:**
```bash
npm run build && npm start
```

**Port:** 3000 (localhost) ou 3000 (192.168.1.13)
**Status:** Ready for testing! 🚀
