# 🚀 GUIDE COMPLET DE DÉPLOIEMENT EN PRODUCTION - LOUPEX

## 📊 ÉTAT ACTUEL DU PROJET

**Stack Technique :**
- Frontend : Next.js 15.5.7 (App Router)
- Backend : API Routes Next.js
- Base de données : MongoDB Atlas + Supabase
- Authentification : NextAuth.js
- Hébergement images : Supabase Storage
- Domaine : loupex-lrtk.vercel.app

---

## 🎯 PHASE 1 : PRÉPARATION DU PROJET

### ✅ 1.1 Variables d'Environnement

**Variables à configurer sur Vercel :**

```env
# NextAuth
NEXTAUTH_URL=https://loupex-lrtk.vercel.app
NEXTAUTH_SECRET=ad77c71f65755f92e70560c2e1bd44e9

# MongoDB Atlas (PRODUCTION)
MONGODB_URI=mongodb+srv://ademkraiem_db_user:adem2003@loupex.hjtrfdz.mongodb.net/loupex?retryWrites=true&w=majority&appName=loupex

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://aetpndnekpnoijcatsvi.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFldHBuZG5la3Bub2lqY2F0c3ZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc2OTAzOTAsImV4cCI6MjA3MzI2NjM5MH0.VVb6SKBbQxdrsFhV8kG_oqDa7JR1vmxqDrjqemCcV1U

# Super Admin
SUPER_ADMIN_EMAIL=admin@loupex.com
SUPER_ADMIN_PASSWORD=$2b$10$eZ6C2uVNDkOlcMsj.G5HuudtgN4LnaRrFxT2o5jZc1nnRzOtoOdE6
SUPER_ADMIN_FIRSTNAME=Super
SUPER_ADMIN_LASTNAME=Admin

# API URL (optionnel si vous l'utilisez)
NEXT_PUBLIC_API_URL=https://loupex-lrtk.vercel.app
```

---

### ✅ 1.2 Configuration MongoDB Atlas

**Étapes critiques :**

1. **Network Access (OBLIGATOIRE)**
   - Aller sur MongoDB Atlas → Network Access
   - Cliquer "Add IP Address"
   - Sélectionner "Allow Access from Anywhere" → `0.0.0.0/0`
   - ⚠️ Sans ça, Vercel ne peut pas se connecter !

2. **Database Access**
   - Vérifier que l'utilisateur `ademkraiem_db_user` existe
   - Mot de passe : `adem2003`
   - Rôle : `readWrite` sur la DB `loupex`

3. **Vérifier la connexion**
   ```bash
   # Tester l'URI depuis PowerShell
   mongosh "mongodb+srv://ademkraiem_db_user:adem2003@loupex.hjtrfdz.mongodb.net/loupex"
   ```

---

### ✅ 1.3 Optimisations du Build

**Actions réalisées :**
- ✅ Next.js 15.5.7 (compatible avec next-auth)
- ✅ React 18.3.1 (peer dependency résolue)
- ✅ Tailwind CSS optimisé (plugin line-clamp retiré)
- ✅ Build testé localement avec succès

**Vérifications restantes :**

```bash
# Build local
npm run build

# Tester le build en production
npm start

# Vérifier les warnings
npm run lint
```

**Warnings non-bloquants détectés :**
- Variables non utilisées (Eye, AnimatedPage, etc.)
- Images `<img>` au lieu de `<Image>` dans SimilarProductsSelector
- Caractères non échappés (`'`, `"`)

---

### ✅ 1.4 Sécurité Backend

**Points à vérifier :**

1. **Middleware de sécurité** (`src/app/lib/security-middleware.js`)
   - ✅ CSRF Protection
   - ✅ Rate Limiting
   - ✅ XSS Prevention
   - ✅ SQL Injection Protection

2. **Variables sensibles**
   - ✅ Jamais commitées dans Git (`.env` dans `.gitignore`)
   - ✅ Stockées dans Vercel Environment Variables

3. **API Routes**
   - ✅ Validation Zod sur toutes les entrées
   - ✅ Authentification NextAuth sur routes admin

---

### ✅ 1.5 Optimisation des Images

**Configuration actuelle :**
```javascript
// next.config.js
images: {
  domains: ['aetpndnekpnoijcatsvi.supabase.co'],
  // ⚠️ Deprecated, à remplacer par remotePatterns
}
```

**À améliorer :**
```javascript
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'aetpndnekpnoijcatsvi.supabase.co',
      pathname: '/storage/v1/object/public/**',
    },
  ],
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
}
```

---

## 🚀 PHASE 2 : DÉPLOIEMENT

### ✅ 2.1 Déploiement Frontend sur Vercel

**Étapes :**

1. **Connecter le repo GitHub**
   ```bash
   # Si pas déjà fait
   git add .
   git commit -m "chore: prepare production deployment"
   git push origin main
   ```

2. **Configurer Vercel**
   - Aller sur [vercel.com](https://vercel.com)
   - Import Git Repository → Sélectionner `adem-kraiem-2003/loupex`
   - Framework Preset : **Next.js**
   - Root Directory : `.` (racine)

3. **Environment Variables (CRITIQUE)**
   - Settings → Environment Variables
   - Ajouter TOUTES les variables listées en 1.1
   - Environnement : **Production**, **Preview**, **Development**

4. **Deploy Settings**
   ```
   Build Command: npm run build
   Output Directory: .next
   Install Command: npm install
   Node Version: 20.x
   ```

5. **Déployer**
   - Cliquer "Deploy"
   - Attendre ~2-3 minutes

---

### ✅ 2.2 Configuration du Domaine (Optionnel)

**Si vous avez un domaine personnalisé :**

1. **Ajouter le domaine sur Vercel**
   - Settings → Domains
   - Add : `www.loupex.com` et `loupex.com`

2. **Configurer DNS chez votre registrar**
   ```
   Type    Name    Value
   A       @       76.76.21.21
   CNAME   www     cname.vercel-dns.com
   ```

3. **Mettre à jour NEXTAUTH_URL**
   ```env
   NEXTAUTH_URL=https://www.loupex.com
   NEXT_PUBLIC_API_URL=https://www.loupex.com
   ```

4. **Redéployer sur Vercel**

---

### ✅ 2.3 HTTPS et Sécurité

**Vercel gère automatiquement :**
- ✅ Certificat SSL (Let's Encrypt)
- ✅ HTTPS forcé
- ✅ HTTP/2
- ✅ Brotli compression
- ✅ CDN global

**Pas de configuration NGINX nécessaire !**

---

## ✅ PHASE 3 : VÉRIFICATION POST-DÉPLOIEMENT

### 3.1 Tests Essentiels

**1. Test de la page d'accueil**
```
URL: https://loupex-lrtk.vercel.app
Vérifier: Chargement, images, animations
```

**2. Test des API Routes**
```bash
# PowerShell
Invoke-WebRequest -Uri "https://loupex-lrtk.vercel.app/api/products" -Method GET

# Résultat attendu: 200 OK avec données JSON
```

**3. Test de l'authentification**
```
1. Aller sur /singup
2. Créer un compte
3. Se connecter sur /home
4. Vérifier session persistante
```

**4. Test admin**
```
1. Se connecter avec admin@loupex.com
2. Aller sur /admin/products
3. Vérifier affichage des produits
4. Tester ajout/modification
```

**5. Test des pages dynamiques**
```
/product → Doit afficher les produits
/Vetements → Catégorie vêtements
/Chaussures → Catégorie chaussures
/search?q=test → Recherche
```

**6. Test des images Supabase**
```
Vérifier que toutes les images de produits se chargent
URL type: https://aetpndnekpnoijcatsvi.supabase.co/storage/v1/object/public/...
```

---

### 3.2 Monitoring et Logs

**Vercel Dashboard :**
1. **Deployments** → Voir les logs de build
2. **Functions** → Voir les logs API
3. **Analytics** → Trafic et performances
4. **Speed Insights** → Core Web Vitals

**MongoDB Atlas :**
1. **Metrics** → Connexions actives
2. **Performance Advisor** → Requêtes lentes
3. **Real-time** → Opérations en cours

---

## 🔧 PHASE 4 : ERREURS FRÉQUENTES ET SOLUTIONS

### ❌ Erreur : "Failed to fetch"

**Cause :** API Routes ne répondent pas

**Solutions :**
1. Vérifier `MONGODB_URI` sur Vercel
2. Vérifier Network Access sur Atlas (0.0.0.0/0)
3. Checker les logs Vercel Functions

```bash
# Test manuel
curl https://loupex-lrtk.vercel.app/api/products
```

---

### ❌ Erreur : "Invalid credentials" (NextAuth)

**Cause :** Session/cookies mal configurés

**Solutions :**
1. Vérifier `NEXTAUTH_URL` = domaine exact
2. Vérifier `NEXTAUTH_SECRET` défini
3. Vider cache navigateur
4. Tester en navigation privée

---

### ❌ Erreur : Images 404

**Cause :** Supabase Storage mal configuré

**Solutions :**
1. Vérifier bucket `public` sur Supabase
2. Vérifier `NEXT_PUBLIC_SUPABASE_URL`
3. Tester URL image directement dans navigateur

---

### ❌ Erreur : Build failed (peer dependencies)

**Cause :** Versions incompatibles

**Solutions :**
```bash
# Déjà corrigé dans package.json
next@15.5.7
react@18.3.1
react-dom@18.3.1
```

---

### ❌ Erreur : 500 Internal Server Error

**Cause :** Erreur côté serveur

**Solutions :**
1. Vercel → Functions → Voir les logs
2. Vérifier les variables d'environnement
3. Tester localement avec `npm start`

---

## 📝 CHECKLIST FINALE DE DÉPLOIEMENT

### Avant le déploiement

- [ ] `npm run build` fonctionne localement
- [ ] Toutes les variables `.env.production.example` remplies
- [ ] MongoDB Atlas Network Access configuré (0.0.0.0/0)
- [ ] Images Supabase accessibles publiquement
- [ ] Code poussé sur GitHub main

### Configuration Vercel

- [ ] Environment Variables ajoutées (11 variables)
- [ ] `NEXTAUTH_URL` = URL exacte du site
- [ ] `MONGODB_URI` = URI Atlas avec mot de passe encodé
- [ ] Build settings : Next.js, Node 20.x

### Tests post-déploiement

- [ ] Page d'accueil charge (/)
- [ ] API `/api/products` retourne des données
- [ ] Connexion admin fonctionne
- [ ] Images produits s'affichent
- [ ] Navigation dynamique fonctionne
- [ ] Mobile menu responsive
- [ ] Formulaires de commande fonctionnent

---

## 🎯 COMMANDES RAPIDES

```bash
# Build local
npm run build

# Test production local
npm start

# Lint
npm run lint

# Push vers production
git add .
git commit -m "deploy: production ready"
git push origin main

# Vercel CLI (optionnel)
npm i -g vercel
vercel login
vercel --prod
```

---

## 📞 SUPPORT

**En cas de problème :**

1. **Logs Vercel**
   - Dashboard → Deployments → View Function Logs

2. **Logs MongoDB**
   - Atlas → Metrics → Real-time

3. **Test local**
   ```bash
   npm run dev
   # Comparer avec production
   ```

4. **Rollback**
   - Vercel → Deployments → Promote Previous Deployment

---

## ✅ DÉPLOIEMENT RÉUSSI !

Votre site est maintenant en production sur :
**https://loupex-lrtk.vercel.app**

**Prochaines étapes :**
- [ ] Ajouter un domaine personnalisé
- [ ] Configurer les paiements Stripe (si nécessaire)
- [ ] Optimiser les images avec Next.js Image
- [ ] Activer Analytics Vercel
- [ ] Configurer les emails transactionnels (SendGrid)

---

*Guide créé le 7 décembre 2025*
