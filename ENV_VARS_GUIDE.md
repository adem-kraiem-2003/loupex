# 🌍 **GUIDE DES ENV VARS**

## 📝 **Configuration pour Localhost**

### **.env.local** (Créer ce fichier à la racine du projet)
```bash
# ==========================================
# 🌐 API Configuration (Development)
# ==========================================

# URL de base de l'API (optionnel - détecte automatiquement localhost:3000)
NEXT_PUBLIC_API_URL=http://localhost:3000

# ==========================================
# 🔐 NextAuth Configuration
# ==========================================
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=votre-clé-secrète-très-long-string-minimum-32-caractères

# ==========================================
# 🗄️ Base de Données MongoDB
# ==========================================
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/loupex

# ==========================================
# 🖼️ Supabase (Image Storage)
# ==========================================
NEXT_PUBLIC_SUPABASE_URL=https://aetpndnekpnoijcatsvi.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-anon-key-supabase

# ==========================================
# 🔐 Clés Secrètes (Ne jamais commit!)
# ==========================================
NEXTAUTH_SECRET=dev-secret-key-super-long-pour-dev

# ==========================================
# 📊 Logging & Monitoring
# ==========================================
NODE_ENV=development
LOG_LEVEL=debug
```

---

## 🚀 **Configuration pour Production**

### **.env.production** (Sur votre serveur de prod)
```bash
# ==========================================
# 🌐 API Configuration (Production)
# ==========================================

# URL réelle de votre domaine
NEXT_PUBLIC_API_URL=https://www.loupex.com

# ==========================================
# 🔐 NextAuth Configuration
# ==========================================
NEXTAUTH_URL=https://www.loupex.com
NEXTAUTH_SECRET=prod-secret-key-super-long-et-aléatoire-généré

# ==========================================
# 🗄️ Base de Données MongoDB (Production)
# ==========================================
MONGODB_URI=mongodb+srv://prod-user:prod-password@prod-cluster.mongodb.net/loupex-prod

# ==========================================
# 🖼️ Supabase (Image Storage Production)
# ==========================================
NEXT_PUBLIC_SUPABASE_URL=https://prod-supabase.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=prod-anon-key-supabase

# ==========================================
# 🔐 Clés Secrètes (Générer avec: openssl rand -base64 32)
# ==========================================
NEXTAUTH_SECRET=<généré-aléatoirement-avec-openssl>

# ==========================================
# 📊 Logging & Monitoring
# ==========================================
NODE_ENV=production
LOG_LEVEL=info
```

---

## ✅ **Générer NEXTAUTH_SECRET**

### Sur MacOS/Linux:
```bash
openssl rand -base64 32
# Résultat: ex2kF9lmJpK8nQrT5vW3xY2zAbC7dE9fGhIjKlMnOpQrStUvWxYzAbCdEfGh+I=
```

### Sur Windows (PowerShell):
```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
# Résultat: similar base64 string
```

---

## 🔗 **Comment ça fonctionne**

### **Priorité de détection URL:**

1. **Env var explicite** (si définie dans `.env`)
   ```
   NEXT_PUBLIC_API_URL=https://www.loupex.com
   ```

2. **Client-side**: `window.location.origin` (si navigateur)
   ```typescript
   // Exemple: https://www.loupex.com
   ```

3. **Fallback**: `http://localhost:3000` (défaut)

---

## 📋 **Checklist pour chaque environnement**

### **✅ Avant de déployer en production**

- [ ] Créer `.env.production` sur serveur
- [ ] Générer `NEXTAUTH_SECRET` avec openssl
- [ ] Vérifier `NEXT_PUBLIC_API_URL` = votre domaine réel
- [ ] Vérifier `MONGODB_URI` = DB de prod
- [ ] Vérifier `NEXTAUTH_URL` = votre domaine réel
- [ ] **NE PAS** commit `.env.local` ou `.env.production` (ajouter à `.gitignore`)
- [ ] Tester routes API sur prod avant de lancer

### **✅ Checklist .gitignore**

```bash
# Ne JAMAIS commit les env vars!
.env
.env.local
.env.production
.env.*.local
```

---

## 🧪 **Tester les routes API**

### **En développement (localhost):**
```bash
# 1. Vérifier les routes dans la console:
cd src/app/lib
node -e "require('./api-routes.ts').debugApiRoutes()"

# 2. Tester une route:
curl http://localhost:3000/api/products

# 3. Vérifier NEXT_PUBLIC_API_URL:
echo $NEXT_PUBLIC_API_URL
```

### **En production:**
```bash
# 1. Tester l'accès API:
curl https://www.loupex.com/api/products

# 2. Vérifier logs NextAuth:
# (Voir logs du serveur)
```

---

## 🔐 **Bonnes pratiques**

### ✅ **À faire:**
- Toutes les `NEXT_PUBLIC_*` vars peuvent être côté client
- Garder les secrets dans des fichiers `.env` non-commités
- Utiliser des valeurs différentes par environnement
- Générer secrets aléatoires avec `openssl`

### ❌ **À éviter:**
- Hardcoder les URLs/secrets
- Commiter les env vars
- Utiliser les mêmes secrets partout
- Stocker `NEXTAUTH_SECRET` en public

---

## 📞 **Dépannage**

### **Problème: Routes API retournent 404 en production**
```
✅ Solution: Vérifier NEXT_PUBLIC_API_URL est correct
```

### **Problème: Impossible de se connecter (NextAuth Error)**
```
✅ Solution: Vérifier NEXTAUTH_SECRET et NEXTAUTH_URL
```

### **Problème: Images Supabase ne chargent pas**
```
✅ Solution: Vérifier NEXT_PUBLIC_SUPABASE_URL et ANON_KEY
```

---

## 🎯 **Résumé rapide**

| Environnement | NEXT_PUBLIC_API_URL | NEXTAUTH_URL | NODE_ENV |
|---------------|-------------------|--------------|----------|
| **Localhost** | http://localhost:3000 | http://localhost:3000 | development |
| **Production** | https://www.loupex.com | https://www.loupex.com | production |

✅ Une fois configuré correctement, tout fonctionne partout !
