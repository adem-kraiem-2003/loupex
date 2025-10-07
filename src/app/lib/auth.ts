// lib/auth.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import clientPromise from "./mongodb";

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
                console.error("❌ Hash invalide pour SUPER_ADMIN");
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
      if (user) {
        console.log("🎫 JWT callback - Ajout du rôle:", user.role);
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        
        // ⚠️ SECURITE: Session courte pour SUPER_ADMIN
        if (user.role === 'SUPER_ADMIN') {
          // Expiration dans 15 minutes (en secondes)
          const expiresIn = 15 * 60;
          token.exp = Math.floor(Date.now() / 1000) + expiresIn;
          console.log("⏱️ Session SUPER_ADMIN limitee a 15 minutes");
        }
      }
      
      console.log("🎫 Token JWT:", {
        email: token.email,
        role: token.role
      });
      
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        console.log("📋 Session callback - Rôle:", token.role);
        session.user.role = token.role;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
      }
      
      console.log("📋 Session:", {
        email: session.user?.email,
        role: session.user?.role
      });
      
      return session;
    }
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/signup",
    error: "/signup"
  },
  debug: true
};