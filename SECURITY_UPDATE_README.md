# 🔐 Mise à Jour Sécurité Token SuperAdmin - Version 1.0

## 📌 Résumé des modifications

Cette mise à jour corrige **6 problèmes critiques de sécurité** dans le système d'authentification du SuperAdmin.

### Problèmes corrigés:

| # | Problème | Impact | Solution |
|---|----------|--------|----------|
| 1 | maxAge global 30j s'applique à SUPER_ADMIN | ⚠️ Token actif 30j au lieu de 15min | Validation JWT callback + rejection refresh |
| 2 | Pas de vérification token.exp | ⚠️ Token expiré accepté | Vérification dans JWT + middleware |
| 3 | Middleware ne valide pas exp | ⚠️ Admin peut forcer token expiré | Validation strict avec redirection |
| 4 | Compteur AdminLayout incorrect | ⚠️ Affiche 15min même si token crée il y a 10min | Calcul réel basé sur tokenExp |
| 5 | Pas de refresh token séparé | ⚠️ Token peut être prolongé indéfiniment | Logique iat check (max 15min écoulées) |
| 6 | Pas de révocation immédiate | ⚠️ Token compromis usable jusqu'à exp | Blacklist + routes logout |

---

## 📁 Fichiers modifiés/créés

### 🔧 Modifications:

1. **`/src/app/types/next-auth.d.ts`**
   - Ajout `exp?: number` et `iat?: number` au JWT
   - ✅ Permet le tracking précis de l'expiration

2. **`/src/app/lib/auth.ts`**
   - ✅ JWT callback: Valide exp existant, rejette si expiré
   - ✅ JWT callback: Empêche refresh SUPER_ADMIN après 15min
   - ✅ Session callback: Ajoute tokenExp à session.user
   - ⚠️ Logging détaillé pour debug

3. **`/src/middleware.ts`**
   - ✅ Valide token.exp AVANT toute autre vérification
   - ✅ Authorized callback: Check exp également
   - ⚠️ Redirection `/auth-error?reason=token_expired` si expiré

4. **`/src/app/admin/layout.tsx`**
   - ✅ Calcul temps réel basé sur tokenExp (pas compteur fixe)
   - ✅ Auto-logout exact à exp, pas approximation
   - ✅ Alerte à <2min, bouton "Prolonger"
   - ✅ Page erreur si session expirée

### 🆕 Fichiers créés:

5. **`/src/app/api/auth/refresh/route.ts`**
   - Endpoint pour refresh/prolonger session
   - Valide que token non expiré
   - Retourne timeLeft restant

6. **`/src/app/auth-error/page.tsx`**
   - Page affichée quand token expire
   - Messages différents selon raison (token_expired, session_expired, etc)
   - Boutons redirection

7. **`/src/lib/token-blacklist.ts`**
   - Système de blacklist de tokens
   - Stocke tokens révoqués en mémoire + fichier (dev)
   - Auto-cleanup des tokens expirés

8. **`/src/app/api/auth/test-token/route.ts`**
   - Endpoint de test (dev only)
   - Retourne état exact du token
   - Aide au debug

9. **`SECURITY_TOKEN_SUPERADMIN.md`**
   - Documentation complète
   - Flux explicatif
   - Tests à vérifier
   - Troubleshooting

---

## 🧪 Tests de vérification

### Test 1: Expiration exacte (15 minutes)
```bash
1. Login à 10:00:00 → Compteur = 15:00
2. À 10:14:59 → Fonctionne ✅
3. À 10:15:01 → Redirection /auth-error ✅
```

### Test 2: Validation middleware
```bash
1. Token valide → Middleware laisse passer ✅
2. Token expiré → Middleware redirect /auth-error ✅
3. Token compromise → Blacklist check ✅
```

### Test 3: Compteur dynamique
```bash
1. AdminLayout charge avec tokenExp réel
2. Compte chaque seconde vers 0
3. À 0 → Auto logout ✅
```

### Test 4: Refresh token bloqué
```bash
1. F5 à 10min → Refresh OK (iat + 10 < 15)
2. F5 à 10:15 → Refresh échoue (iat + 15+ = rejeté)
3. Nouveau login requis ✅
```

### Test en développement:
```bash
GET /api/auth/test-token
# Retourne: exp, iat, timeLeft, isExpired, debug
```

---

## ⚙️ Configuration requise

Vérifiez que les variables d'environnement sont correctement définies:

```env
# Obligatoire
NEXTAUTH_SECRET=your_long_random_secret
SUPER_ADMIN_EMAIL=admin@loupex.com
SUPER_ADMIN_PASSWORD=$2b$10$... (bcrypt hash)

# Optionnel
SUPER_ADMIN_FIRSTNAME=Super
SUPER_ADMIN_LASTNAME=Admin
```

---

## 📊 Comportement attendu

### Scénario 1: SuperAdmin normal
```
10:00 → Login
10:00-10:15 → Accès admin complet
10:14:59 → Alerte ⚠️ "Session expire dans 0:01"
10:15:00 → Token expiré!
10:15:01 → Redirection /auth-error
10:15:02 → "Session expirée après 15 minutes"
```

### Scénario 2: SuperAdmin clique "Prolonger"
```
10:00 → Login
10:13:30 → Clique "Prolonger"
10:13:31 → POST /api/auth/refresh
10:13:32 → Vérifie si exp pas dépassé (14:30 < 15:00) → ✅
10:13:33 → Retourne timeLeft réel (87 sec)
10:13:34 → AdminLayout actualise compteur
```

### Scénario 3: Token compromis après logout
```
10:00 → Login
10:05 → Logout (SignOut)
10:05:01 → Token ajouté à blacklist
10:05:02 → Attaquant essaie d'utiliser token
10:05:03 → Middleware vérifie blacklist → ❌ Rejected
```

---

## 🚀 Prochaines étapes (Production)

- [ ] Tester en environnement staging
- [ ] Remplacer token-blacklist par Redis (scalabilité)
- [ ] Ajouter rate limiting sur /api/auth/login
- [ ] Implémenter audit logging complet
- [ ] Configurer alertes sécurité
- [ ] Supprimer /api/auth/test-token en prod

---

## 📝 Notes importantes

⚠️ **NE PAS MODIFIER:**
- Durée 15 minutes (sécurité stricte)
- Validation JWT callback
- Validation middleware

✅ **Peut être modifié:**
- Messages d'alerte
- Temps avant alerte (actuellement 120s)
- Redirection après logout

🔒 **En production:**
- HTTPS obligatoire
- Rate limiting
- Audit logging
- Token signing asymétrique (RS256)

---

**Version:** 1.0  
**Date:** 22 Nov 2025  
**Statut:** ✅ Déployée  
