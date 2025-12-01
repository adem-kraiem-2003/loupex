// lib/auth.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import clientPromise from "./mongodb";
import { logger } from "./logger";

const SUPER_ADMIN_EMAIL_ENV = process.env.SUPER_ADMIN_EMAIL?.trim();
let SUPER_ADMIN_PASSWORD_HASHED_ENV = process.env.SUPER_ADMIN_PASSWORD?.trim();

if (SUPER_ADMIN_PASSWORD_HASHED_ENV && !SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2')) {
  SUPER_ADMIN_PASSWORD_HASHED_ENV = '$2b$10$eZ6C2uVNDkOlcMsj' + SUPER_ADMIN_PASSWORD_HASHED_ENV;
}

const SUPER_ADMIN_FIRSTNAME_ENV = process.env.SUPER_ADMIN_FIRSTNAME?.trim() || 'Super';
const SUPER_ADMIN_LASTNAME_ENV = process.env.SUPER_ADMIN_LASTNAME?.trim() || 'Admin';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // --- SUPER ADMIN ---
        if (
            SUPER_ADMIN_EMAIL_ENV && 
            SUPER_ADMIN_PASSWORD_HASHED_ENV &&
            credentials.email.trim() === SUPER_ADMIN_EMAIL_ENV
        ) {
            const isValidBcryptFormat = SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2a$') || 
                                       SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2b$');
            
            if (!isValidBcryptFormat || SUPER_ADMIN_PASSWORD_HASHED_ENV.length < 59) {
                logger.error('Invalid SUPER_ADMIN hash format', new Error('Hash format error'), '[Auth]');
                return null;
            }

            try {
                const isSuperAdminPasswordMatch = await bcrypt.compare(
                    credentials.password, 
                    SUPER_ADMIN_PASSWORD_HASHED_ENV
                );

                if (isSuperAdminPasswordMatch) {
                    console.log("✅ SUPER_ADMIN authentifié");
                    return {
                        id: "super_admin_env_id",
                        email: SUPER_ADMIN_EMAIL_ENV,
                        name: `${SUPER_ADMIN_FIRSTNAME_ENV} ${SUPER_ADMIN_LASTNAME_ENV}`,
                        role: 'SUPER_ADMIN' as const,
                        firstName: SUPER_ADMIN_FIRSTNAME_ENV,
                        lastName: SUPER_ADMIN_LASTNAME_ENV
                    };
                } else {
                    console.log("❌ Mot de passe incorrect pour SUPER_ADMIN");
                    return null;
                }
            } catch (error) {
                console.error("❌ Erreur bcrypt:", error);
                return null;
            }
        }

        // --- UTILISATEURS DB ---
        try {
          const client = await clientPromise;
          const db = client.db("loupex");
          
          const user = await db.collection("users").findOne({ 
            email: credentials.email 
          });

          if (!user || !user.password) {
            console.log("❌ Utilisateur non trouvé ou sans mot de passe");
            return null;
          }

          const passwordMatch = await bcrypt.compare(credentials.password, user.password);

          if (!passwordMatch) {
            console.log("❌ Mot de passe incorrect");
            return null;
          }

          console.log("✅ Utilisateur DB authentifié - Rôle attribué: USER");
          return {
            id: user._id.toString(),
            email: user.email,
            name: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
            role: 'USER' as const, // ⚠️ TOUS les utilisateurs DB sont USER
            firstName: user.firstName,
            lastName: user.lastName
          };
        } catch (error) {
          console.error("❌ Erreur d'authentification DB:", error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      // ========== VALIDATION DE L'EXPIRATION EXISTANTE ==========
      // Si le token a déjà un exp et qu'il est expiré, rejeter
      if (token.exp && token.exp * 1000 < Date.now()) {
        console.log("❌ [JWT] Token expiré - Rejet");
        console.log(`⏱️ Token exp: ${new Date(token.exp * 1000).toISOString()}, Maintenant: ${new Date().toISOString()}`);
        throw new Error("Token expired"); // Force sign-out
      }

      // ========== LORS DU LOGIN (user object présent) ==========
      if (user) {
        console.log("🎫 [JWT] Ajout du rôle au token:", user.role);
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;

        // ⏱️ SÉCURITÉ: Expiration par rôle
        const now = Math.floor(Date.now() / 1000);
        const expiresIn = user.role === 'SUPER_ADMIN' 
          ? 15 * 60        // 15 minutes pour SUPER_ADMIN
          : 30 * 24 * 60 * 60; // 30 jours pour USER
        
        token.exp = now + expiresIn;
        token.iat = now;
        
        const expiryDate = new Date((now + expiresIn) * 1000);
        console.log(`⏱️ [JWT] Session ${user.role} expire à: ${expiryDate.toISOString()}`);
      }
      // ========== LORS DU REFRESH (user absent) ==========
      else {
        // Vérifier si c'est un SUPER_ADMIN qui essaie de refresh après 15 min
        if (token.role === 'SUPER_ADMIN') {
          const now = Math.floor(Date.now() / 1000);
          
          // Interdire le refresh si plus de 15 min se sont écoulées
          if (token.iat && now - token.iat > 15 * 60) {
            console.log("❌ [JWT] SUPER_ADMIN refresh refusé - Session dépassée 15 min");
            console.log(`📊 Créé à: ${new Date(token.iat * 1000).toISOString()}, Maintenant: ${new Date().toISOString()}`);
            throw new Error("SUPER_ADMIN session expired"); // Force sign-out
          }
          
          // Sinon, garder l'expiration existante (pas de prolognation)
          console.log(`✅ [JWT] SUPER_ADMIN refresh autorisé (${now - (token.iat || 0)}s écoulées)`);
        }
      }
      
      console.log("📋 [JWT] Token final:", {
        email: token.email,
        role: token.role,
        exp: token.exp ? new Date(token.exp * 1000).toISOString() : undefined,
        iat: token.iat ? new Date(token.iat * 1000).toISOString() : undefined
      });
      
      return token;
    },
    async session({ session, token }) {
      // ========== VALIDATION DE L'EXPIRATION AVANT SESSION ==========
      if (token.exp && token.exp * 1000 < Date.now()) {
        console.log("❌ [Session] Token expiré - Session rejetée");
        throw new Error("Session expired"); // Force sign-out
      }

      if (token && session.user) {
        console.log("📋 [Session] Ajout du rôle à la session:", token.role);
        session.user.role = token.role;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        // @ts-expect-error - Ajouter exp à la session pour AdminLayout
        session.user.tokenExp = token.exp;
      }
      
      console.log("📋 [Session] Session finale:", {
        email: session.user?.email,
        role: session.user?.role,
        tokenExp: ((session.user as Record<string, unknown>)?.tokenExp) ? new Date(((session.user as Record<string, unknown>)?.tokenExp as number) * 1000).toISOString() : undefined
      });
      
      return session;
    }
  },
  session: {
    strategy: "jwt",
    // ⚠️ CRITIQUE: maxAge NE S'APPLIQUE QUE SI NO CALLBACK SESSION
    // Puisque nous avons un session callback, maxAge est ignoré et c'est l'exp du token qui compte!
    // On le met haut pour les USER (30 jours), SUPER_ADMIN aura 15 min via JWT callback
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/signup",
    error: "/signup"
  },
  debug: true
};