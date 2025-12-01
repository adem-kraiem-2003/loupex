// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse, NextRequest } from "next/server";
import { logger } from "./app/lib/logger";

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
        logger.middleware('expired', {
          tokenExp: token.exp,
          now,
          expDate: new Date(token.exp * 1000).toISOString(),
          currentDate: new Date(now * 1000).toISOString()
        });
        
        // Redirection vers logout avec message
        return NextResponse.redirect(new URL("/api/auth/signout?callbackUrl=/home&reason=token_expired", req.url));
      }
    }
    
    // Routes admin: verification stricte
    if (pathname.startsWith("/admin")) {
      logger.middleware('denied', {
        email: token?.email,
        role: token?.role,
        reason: 'Admin access attempt'
      });
      
      if (token?.role !== "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/home", req.url));
      }
      
      logger.middleware('allowed');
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
      logger.middleware('denied', {
        reason: 'SUPER_ADMIN outside admin zone - auto logout'
      });
      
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
            logger.middleware('expired');
            return false;
          }
        }
        
        // Routes admin: seul SUPER_ADMIN
        if (pathname.startsWith("/admin")) {
          const isAuthorized = !!token && token.role === "SUPER_ADMIN";
          
          if (!isAuthorized) {
            logger.middleware('denied', { role: token?.role || 'GUEST' });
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