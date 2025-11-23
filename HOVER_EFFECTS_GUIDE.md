2. Sécurité - Headers & CORS
 Configurer security headers dans next.config.js
 Configurer CORS strict dans middleware.ts
 Tester: npm run build sans erreurs
3. Sécurité - Backend Validation
 Installer Zod: npm install zod
 Créer lib/validations.ts avec schemas
 Refactoriser les API routes pour valider l'input
 Ajouter permission checks partout
4. Nettoyage - Debug Logs
 Supprimer/remplacer tous les console.log (50+ occurrences)
 Créer lib/logger.ts professionnel
 Garder les logs que pour dev/erreurs
5. Variables d'Environnement
 Créer .env.example complet et documenté
 Vérifier tous les secrets (Supabase, NextAuth, etc.)
 Valider les env vars au démarrage avec Zod
6. Gestion d'Erreurs
 Créer lib/api-client.ts avec wrapper fetch unifié
 Ajouter timeout (10s) sur toutes les requêtes
 Créer app/error.tsx et app/not-found.tsx
 Ajouter Error Boundary
7. Performance Images
 Ajouter sizes attribute à chaque <Image>
 Retirer priority sauf sur images hero
 Ajouter loading="lazy" partout
 Tester Lighthouse > 80
8. Fix TypeScript any
 Remplacer tous les any par types stricts
 Activez règle ESLint: @typescript-eslint/no-explicit-any
 Tester: npm run type-check
 9. Authentication & Tokens
 Vérifier que 15min token expiration fonctionne ✅ (déjà fait)
 Tester refresh token automatique
 Tester logout et session cleanup
10. Database & Migrations
 Vérifier Prisma migrations en version contrôle
 Ajouter indexes sur colonnes requêtées
 Tester backup/restore de MongoDB
 11. Monitoring & Analytics
 Configurer Sentry pour error tracking
 Ajouter Google Analytics 4
 Setup alertes pour erreurs critiques
12. Tests
 Tester tous les flows critiques (auth, checkout, admin)
 Tester sur mobile/tablette (pas juste desktop)
 Tester les cas d'erreur (réseau, serveur)
13. SEO & Metadata
 Ajouter metadata dynamique à chaque page
 Créer /sitemap.xml
 Ajouter structured data (JSON-LD)
 Vérifier robots.txt
 14. Build & Performance
 Vérifier le build: npm run build
 Vérifier bundle size: npm run build-stats
 Tester les 3 Core Web Vitals:
LCP < 2.5s ✅
FID < 100ms ✅
CLS < 0.1 ✅
