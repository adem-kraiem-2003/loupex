// lib/auth.ts - VERSION CORRIGÉE BASÉE SUR L'ANCIEN SYSTÈME
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import clientPromise from "./mongodb";

// ============================================================================
// CONFIGURATION SUPER_ADMIN
// ============================================================================
const SUPER_ADMIN_EMAIL_ENV = process.env.SUPER_ADMIN_EMAIL?.trim();
let SUPER_ADMIN_PASSWORD_HASHED_ENV = process.env.SUPER_ADMIN_PASSWORD?.trim();

if (SUPER_ADMIN_PASSWORD_HASHED_ENV && !SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2')) {
  SUPER_ADMIN_PASSWORD_HASHED_ENV = '$2b$10$eZ6C2uVNDkOlcMsj' + SUPER_ADMIN_PASSWORD_HASHED_ENV;
}

const SUPER_ADMIN_FIRSTNAME_ENV = process.env.SUPER_ADMIN_FIRSTNAME?.trim() || 'Super';
const SUPER_ADMIN_LASTNAME_ENV = process.env.SUPER_ADMIN_LASTNAME?.trim() || 'Admin';

console.log('🔧 [Auth Config] SUPER_ADMIN_EMAIL:', SUPER_ADMIN_EMAIL_ENV);
console.log('🔧 [Auth Config] Hash valide:', SUPER_ADMIN_PASSWORD_HASHED_ENV?.startsWith('$2'));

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
                console.error('❌ Invalid SUPER_ADMIN hash format');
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
            role: 'USER' as const,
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
    // JWT Callback - Crée le token stocké dans le cookie
    async jwt({ token, user }) {
      if (user) {
        // Nouveau login
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        
        const now = Math.floor(Date.now() / 1000);
        const expiresIn = user.role === 'SUPER_ADMIN' ? 15 * 60 : 30 * 24 * 60 * 60;
        token.exp = now + expiresIn;
        token.iat = now;
        
        console.log("[JWT] Login:", user.email, "Role:", user.role);
      }
      return token;
    },
    
    // Session Callback - Expose le token au client
    async session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = token.role as 'USER' | 'SUPER_ADMIN';
        session.user.firstName = token.firstName as string;
        session.user.lastName = token.lastName as string;
        // @ts-expect-error tokenExp pour timer
        session.user.tokenExp = token.exp;
      }
      return session;
    },
    
    async signIn({ user }) {
      console.log("[SignIn]", user.email, "Role:", user.role);
      return true;
    }
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 jours
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/singup",
  },
  cookies: {
    sessionToken: {
      name: 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
        // Pas de domain = automatiquement le domain actuel
      },
    },
    csrfToken: {
      name: 'next-auth.csrf-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
    callbackUrl: {
      name: 'next-auth.callback-url',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
      },
    },
  },
  debug: process.env.NODE_ENV === 'development'
};