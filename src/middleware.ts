// middleware.ts - PROTECTION SERVEUR UNIQUEMENT
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  
  // Log des cookies pour debug
  const cookies = req.cookies.getAll();
  console.log("[Middleware] Path:", pathname);
  console.log("[Middleware] Cookies:", cookies.map(c => c.name).join(", ") || "aucun");
  
  // Récupérer le token JWT
  const token = await getToken({ 
    req, 
    secret: process.env.NEXTAUTH_SECRET,
  });
  
  console.log("[Middleware] Token:", token ? `${token.email} (${token.role})` : "null");
  
  // ========== ROUTES /admin/* ==========
  if (pathname.startsWith("/admin")) {
    
    // Pas connecté → page login (SANS callbackUrl)
    if (!token) {
      console.log("[Middleware] ❌ Pas de token → /singup");
      return NextResponse.redirect(new URL("/singup", req.url));
    }
    
    // Pas SUPER_ADMIN → accès refusé
    if (token.role !== "SUPER_ADMIN") {
      console.log("[Middleware] ❌ Role:", token.role, "→ /unauthorized");
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
    
    // Vérifier expiration (15 min)
    if (token.iat) {
      const elapsed = Math.floor(Date.now() / 1000) - (token.iat as number);
      if (elapsed > 15 * 60) {
        console.log("[Middleware] ❌ Session expirée");
        return NextResponse.redirect(new URL("/api/auth/signout?callbackUrl=/singup", req.url));
      }
    }
    
    console.log("[Middleware] ✅ SUPER_ADMIN autorisé");
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};