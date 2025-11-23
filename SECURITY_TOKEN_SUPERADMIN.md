# 🔐 SÉCURITÉ TOKEN SUPERADMIN - DOCUMENTATION

## 📋 Résumé des corrections

Ce document décrit le système de sécurité du token SuperAdmin implémenté pour garantir une session de **15 minutes maximum** avec révocation immédiate.

---

## 🎯 Objectifs de sécurité

- ✅ Token SuperAdmin expire après **exactement 15 minutes**
- ✅ Impossible de prolonger indéfiniment via refresh
- ✅ Déconnexion immédiate si token expiré
- ✅ Validation du token sur CHAQUE requête
- ✅ Synchronisation côté client ↔ serveur
- ✅ Protection contre les tokens compromis

---

## 🏗️ Architecture

### 1️⃣ **JWT Token Structure**

```typescript
{
  email: "admin@loupex.com",
  role: "SUPER_ADMIN",
  exp: 1700000000,        // Timestamp d'expiration (Unix seconds)
  iat: 1699999100,        // Timestamp de création
  // ... autres fields
}
```

**Durée de vie:**
- `SUPER_ADMIN`: 15 minutes (900 secondes)
- `USER`: 30 jours (par défaut)

---

## 🔒 Points de Validation

### 2️⃣ **Validation JWT Callback** (`/src/app/lib/auth.ts`)

```typescript
async jwt({ token, user }) {
  // À L'AUTHENTIFICATION (user présent):
  // - Définir token.exp = now + 900s
  // - Définir token.iat = now
  
  // AU REFRESH (user absent):
  // - Vérifier si token.exp < now → Rejeter
  // - Vérifier si SUPER_ADMIN et iat > 15min → Rejeter
  // - Garder expiration existante (PAS de prolongation)
}
```

**Logique:**
1. Si `token.exp` expiré → Rejeter le token
2. Si SUPER_ADMIN qui essaie de refresh après 15min → Rejeter
3. Les USER peuvent refresh et prolonger leur session

---

### 3️⃣ **Validation Middleware** (`/src/middleware.ts`)

```typescript
// AVANT le JWT callback
if (token?.exp < now) {
  // Token expiré → Redirection vers /auth-error?reason=token_expired
}

// Dans authorized callback
if (pathname.startsWith("/admin")) {
  return !!token && token.role === "SUPER_ADMIN" && token.exp > now;
}
```

---

### 4️⃣ **Validation AdminLayout** (`/src/app/admin/layout.tsx`)

```typescript
// Récupérer tokenExp depuis session.user.tokenExp
const now = Math.floor(Date.now() / 1000);
const timeLeft = tokenExp - now;

// Si timeLeft <= 0:
// → Afficher message expiré
// → Redirection automatique

// Chaque seconde: vérifier timeLeft réel (pas compteur fixe)
```

---

## 🔄 Flux de Session Complète

```
LOGIN
  ↓
jwt() callback
  → Génère token avec exp = now + 900s
  → Retourne token
  ↓
session() callback
  → Ajoute tokenExp à session.user
  → Retourne session
  ↓
Middleware vérifie token.exp
  → Si expiré: redirect /auth-error
  → Si valide: continue
  ↓
AdminLayout reçoit session
  → Calcule timeLeft réel
  → Affiche compteur dynamique
  → Alerte à < 2 min
  → Auto-logout à 0
  ↓
LOGOUT automatique après 15 min
  ou
LOGOUT manuel via bouton
```

---

## 🔐 Prévention des attaques

### Attaque 1: Token volé
```
❌ Avant: Attaquant peut utiliser token 30 jours
✅ Après: Token expire après 15 minutes
```

### Attaque 2: Refresh infini
```
❌ Avant: JWT callback crée toujours new exp
✅ Après: Rejet du refresh après 15 min (iat check)
```

### Attaque 3: Session prolongée via reload
```
❌ Avant: Compteur démarre à 900s chaque fois
✅ Après: Compteur basé sur exp réel du token
```

### Attaque 4: Ignorer middleware
```
✅ Validation dans 3 endroits:
  1. JWT callback (reject token)
  2. Middleware authorized (reject request)
  3. AdminLayout (reject display)
```

---

## 📊 Schéma temporel

```
10:00:00 → Login
           exp = 10:15:00, iat = 10:00:00

10:05:00 → Session valide
           timeLeft = 10min
           
10:13:00 → Alerte (< 2min)
           timeLeft = 2min
           Affichage: ⚠️ 1:59 restantes
           
10:14:59 → Dernier refresh autorisé
           
10:15:00 → Token expiré!
           Middleware rejecte
           Redirection /auth-error
           
10:15:01 → Session terminée
           Affichage page erreur
```

---

## 🛠️ Configuration requise

### Variables d'environnement

```env
# NextAuth
NEXTAUTH_SECRET=your_long_random_secret_here

# SuperAdmin (environment variables)
SUPER_ADMIN_EMAIL=admin@loupex.com
SUPER_ADMIN_PASSWORD=$2b$10$... (hash bcrypt)
SUPER_ADMIN_FIRSTNAME=Super
SUPER_ADMIN_LASTNAME=Admin

# Optionnel: Configuration de timeout (extensible)
SUPER_ADMIN_SESSION_TIMEOUT=900  # secondes (15 min)
```

---

## 📝 Logging

Tous les événements de sécurité sont loggés:

```typescript
// ✅ Login réussi
"✅ [JWT] Session SUPER_ADMIN limitée à 15 minutes"

// ⚠️ Token expiré
"❌ [JWT] Token expiré - Rejet"

// 🔄 Refresh autorisé
"✅ [JWT] SUPER_ADMIN refresh autorisé (245s écoulées)"

// ❌ Refresh rejeté
"❌ [JWT] SUPER_ADMIN refresh refusé - Session dépassée 15 min"

// 🚪 Middleware reject
"❌ [Middleware] Token expiré! Accès refusé"

// ⏰ AdminLayout countdown
"⏱️ [AdminLayout] Restant: 245s"
```

---

## 🧪 Tests à effectuer

### Test 1: Expiration exacte
- [ ] Login à 10:00:00
- [ ] À 10:14:59 → Fonctionne ✅
- [ ] À 10:15:01 → Redirection /auth-error ✅

### Test 2: Refresh bloqué
- [ ] F5 à 10:10:00 → Refresh OK
- [ ] F5 à 10:15:01 → Refresh échoue ✅

### Test 3: Compteur dynamique
- [ ] Login → Compteur = 15:00
- [ ] Attendre 5s → Compteur = 14:55
- [ ] Pas de sauts temporels ✅

### Test 4: Auto-logout
- [ ] Rester inactif 15 min → Auto-logout ✅

### Test 5: Bouton prolonger
- [ ] À 14:30 → Cliquer "Prolonger"
- [ ] Vérifie que ça fonctionne (optionnel - actuellement appelle /api/auth/refresh)

---

## 🚀 Déploiement

1. **Environnement de développement**: Fonctionne avec fichier `.token-blacklist.json`
2. **Production**: Remplacer token-blacklist par Redis ou DB
3. **Cluster**: Synchroniser la blacklist entre instances

---

## 📌 Notes importantes

⚠️ **Ne pas modifier:**
- La durée de 15 minutes (sécurité stricte)
- La validation dans JWT callback
- La validation dans middleware

✅ **Peut être personnalisé:**
- Message d'alerte
- Durée avant alerte (actuellement 2 min)
- Point de redirection après logout

🔒 **En production:**
- Ajouter HTTPS obligatoire
- Ajouter rate limiting sur login
- Ajouter 2FA optionnel
- Implémenter JWT signing asymétrique (RS256)

---

## 🐛 Dépannage

### Problème: Admin déconnecté avant 15 min
**Solution**: Vérifier l'horloge serveur (clock skew)

### Problème: Admin reste connecté > 15 min
**Solution**: Vérifier que middleware est en place et respecte token.exp

### Problème: Compteur désynchronisé
**Solution**: Vérifier que AdminLayout reçoit tokenExp de session.user

### Problème: Refresh ne fonctionne pas
**Solution**: Vérifier que JWT callback a la logique iat > 900s

---

**Dernière mise à jour:** 2025-11-22  
**Version:** 1.0 - Sécurité stricte  
**Mainteneur:** Admin Loupex  
