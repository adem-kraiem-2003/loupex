// pages/api/auth/[...nextauth].ts
import NextAuth, { User as NextAuthUser, DefaultSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import clientPromise from "../../../lib/mongodb";

// DEBUG: Afficher les variables au démarrage


// IMPORTANT: Utiliser trim() pour supprimer les espaces
const SUPER_ADMIN_EMAIL_ENV = process.env.SUPER_ADMIN_EMAIL?.trim();
let SUPER_ADMIN_PASSWORD_HASHED_ENV = process.env.SUPER_ADMIN_PASSWORD?.trim();

// FIX: Si le hash ne commence pas par $2, reconstruire le début
// Cela arrive sur Windows où les $ sont mal interprétés
if (SUPER_ADMIN_PASSWORD_HASHED_ENV && !SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2')) {
  
  // Le hash devrait être: $2b$10$eZ6C2uVNDkOlcMsj + ce qui a été lu
  SUPER_ADMIN_PASSWORD_HASHED_ENV = '$2b$10$eZ6C2uVNDkOlcMsj' + SUPER_ADMIN_PASSWORD_HASHED_ENV;
  
}

const SUPER_ADMIN_FIRSTNAME_ENV = process.env.SUPER_ADMIN_FIRSTNAME?.trim() || 'Super';
const SUPER_ADMIN_LASTNAME_ENV = process.env.SUPER_ADMIN_LASTNAME?.trim() || 'Admin';

const handler = NextAuth({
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

        // --- LOGIQUE POUR LE SUPER ADMIN LOCAL (NON-DB) ---
        if (
            SUPER_ADMIN_EMAIL_ENV && 
            SUPER_ADMIN_PASSWORD_HASHED_ENV &&
            credentials.email.trim() === SUPER_ADMIN_EMAIL_ENV
        ) {
            
            
            // Vérification supplémentaire du format du hash
            const isValidBcryptFormat = SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2a$') || 
                                       SUPER_ADMIN_PASSWORD_HASHED_ENV.startsWith('$2b$');
            
            if (!isValidBcryptFormat) {
                
                return null;
            }
            
            if (SUPER_ADMIN_PASSWORD_HASHED_ENV.length < 59) {
                console.log("ERREUR: Le hash est trop court! Il devrait faire ~60 caractères");
                console.log("ERREUR: Longueur actuelle:", SUPER_ADMIN_PASSWORD_HASHED_ENV.length);
                return null;
            }

            try {
                const isSuperAdminPasswordMatch = await bcrypt.compare(
                    credentials.password, 
                    SUPER_ADMIN_PASSWORD_HASHED_ENV
                );

                if (isSuperAdminPasswordMatch) {
                    console.log("DEBUG: ✅ Comparaison bcrypt RÉUSSIE pour SUPER_ADMIN.");
                    return {
                        id: "super_admin_env_id",
                        email: SUPER_ADMIN_EMAIL_ENV,
                        name: `${SUPER_ADMIN_FIRSTNAME_ENV} ${SUPER_ADMIN_LASTNAME_ENV}`,
                        role: 'SUPER_ADMIN',
                        firstName: SUPER_ADMIN_FIRSTNAME_ENV,
                        lastName: SUPER_ADMIN_LASTNAME_ENV
                    };
                } else {
                    console.log("DEBUG: ❌ Comparaison bcrypt ÉCHOUÉE pour SUPER_ADMIN.");
                    return null;
                }
            } catch (error) {
                console.error("ERREUR lors de la comparaison bcrypt:", error);
                return null;
            }
        }

        // --- LOGIQUE EXISTANTE POUR LES UTILISATEURS EN BASE DE DONNÉES ---
        try {
          const client = await clientPromise;
          const db = client.db("loupex");
          
          console.log("Recherche de l'utilisateur dans la base de données");
          const user = await db.collection("users").findOne({ 
            email: credentials.email 
          });

          console.log("Utilisateur trouvé en DB:", user);

          if (!user) {
            console.log("Aucun utilisateur trouvé avec cet email en DB");
            return null;
          }

          if (!user.password) {
            console.log("Champ password manquant dans l'utilisateur DB:", Object.keys(user));
            return null;
          }

          console.log("Comparaison des mots de passe avec l'utilisateur DB...");
          const passwordMatch = await bcrypt.compare(credentials.password, user.password);

          if (!passwordMatch) {
            console.log("Mot de passe incorrect pour l'utilisateur DB");
            return null;
          }

          console.log("Authentification réussie pour un utilisateur DB");
          return {
            id: user._id.toString(),
            email: user.email,
            name: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
            role: user.role,
            firstName: user.firstName,
            lastName: user.lastName
          };
        } catch (error) {
          console.error("Erreur d'authentification pour un utilisateur DB:", error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
      }
      return session;
    }
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/signup",
    error: "/signup"
  },
  debug: true
});

export { handler as GET, handler as POST };