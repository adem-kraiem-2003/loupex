// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse, NextRequest } from "next/server";

// ============================================================================
// CORS - Configuration stricte
// ============================================================================
const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://127.0.0.1:3000',
  'http://192.168.1.14:3000',
  'http://192.168.1.13:3000', // iPhone et autres appareils sur le même réseau
  // Production - À configurer par variable d'environnement
  process.env.NEXT_PUBLIC_APP_URL,
];

const CORS_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'];
const CORS_HEADERS = [
  'Content-Type',
  'Authorization',
  'X-CSRF-Token',
  'X-Requested-With',
];

/**
 * Valide et configure la réponse CORS
 */
function handleCORS(req: NextRequest, res: NextResponse): NextResponse {
  const origin = req.headers.get('origin') || req.headers.get('referer')?.split('/').slice(0, 3).join('/');
  
  // Vérifier si l'origin est autorisée
  const isAllowedOrigin = ALLOWED_ORIGINS.some(allowed => 
    allowed && origin?.includes(allowed)
  );
  
  if (isAllowedOrigin) {
    res.headers.set('Access-Control-Allow-Origin', origin || 'null');
  } else {
    // Pour les API publiques, retourner une origine restrictive
    res.headers.set('Access-Control-Allow-Origin', 'null');
  }
  
  // Headers CORS standard
  res.headers.set('Access-Control-Allow-Methods', CORS_METHODS.join(', '));
  res.headers.set('Access-Control-Allow-Headers', CORS_HEADERS.join(', '));
  res.headers.set('Access-Control-Max-Age', '3600');
  res.headers.set('Access-Control-Allow-Credentials', 'true');
  
  // Empêcher le caching des requêtes CORS complexes
  res.headers.set('Vary', 'Origin');
  
  return res;
}

/**
 * Réponse OPTIONS pour les requêtes preflight
 */
function handlePreflight(req: NextRequest): NextResponse {
  const res = new NextResponse(null, { status: 204 });
  return handleCORS(req, res);
}

export default withAuth(
  function middleware(req) {
    const pathname = req.nextUrl.pathname;
    const token = req.nextauth.token;
    
    // ========== GESTION PREFLIGHT (OPTIONS) ==========
    if (req.method === 'OPTIONS') {
      return handlePreflight(req);
    }
    
    // ========== VALIDATION DE L'EXPIRATION DU TOKEN ==========
    if (token?.exp) {
      const now = Math.floor(Date.now() / 1000);
      
      if (token.exp < now) {
        console.log("=================================");
        console.log("❌ [Middleware] Token expiré!");
        console.log(`⏱️ Token exp: ${token.exp} (${new Date(token.exp * 1000).toISOString()})`);
        console.log(`📍 Maintenant: ${now} (${new Date(now * 1000).toISOString()})`);
        console.log("=================================");
        
        // Redirection vers logout avec message
        return NextResponse.redirect(new URL("/api/auth/signout?callbackUrl=/home&reason=token_expired", req.url));
      }
    }
    
    // Routes admin: verification stricte
    if (pathname.startsWith("/admin")) {
      console.log("=================================");
      console.log("🔐 [Middleware] Accès /admin");
      console.log(`📧 Email: ${token?.email}`);
      console.log(`👤 Rôle: ${token?.role}`);
      
      if (token?.role !== "SUPER_ADMIN") {
        console.log("❌ Rôle insuffisant - Redirection");
        console.log("=================================");
        return NextResponse.redirect(new URL("/home", req.url));
      }
      
      console.log("✅ Accès autorisé");
      console.log("=================================");
      return NextResponse.next();
    }

    // IMPORTANT: Déconnexion automatique si SUPER_ADMIN sort de /admin
    // MAIS UNIQUEMENT si ce n'est pas une page d'auth
    if (
      token?.role === "SUPER_ADMIN" && 
      !pathname.startsWith("/admin") &&
      !pathname.startsWith("/api/auth") &&
      pathname !== "/home"
    ) {
      console.log("=================================");
      console.log("⚠️ [Middleware] SUPER_ADMIN hors zone admin");
      console.log("🚪 Déconnexion automatique");
      console.log("=================================");
      
      // Déconnexion automatique
      return NextResponse.redirect(new URL("/api/auth/signout?callbackUrl=/home", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        
        // ========== VALIDATION EXP DANS AUTHORIZED ==========
        if (token?.exp) {
          const now = Math.floor(Date.now() / 1000);
          
          if (token.exp < now) {
            console.log("❌ [Authorized] Token expiré - Accès refusé");
            return false;
          }
        }
        
        // Routes admin: seul SUPER_ADMIN
        if (pathname.startsWith("/admin")) {
          const isAuthorized = !!token && token.role === "SUPER_ADMIN";
          
          if (!isAuthorized) {
            console.log(`❌ [Authorized] Accès /admin refusé pour ${token?.role || 'GUEST'}`);
          }
          
          return isAuthorized;
        }

        // Pour toutes les autres routes: autoriser si token valide
        return true;
      },
    },
    pages: {
      signIn: "/home",
    },
  }
);

export const config = {
  // Proteger uniquement /admin
  matcher: [
    "/admin/:path*",
  ],
};