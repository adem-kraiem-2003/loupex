// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const pathname = req.nextUrl.pathname;
    const token = req.nextauth.token;
    
    // Routes admin: verification stricte
    if (pathname.startsWith("/admin")) {
      console.log("=================================");
      console.log("ACCES /admin - Email:", token?.email);
      console.log("Role:", token?.role);
      
      if (token?.role !== "SUPER_ADMIN") {
        console.log("ACCES REFUSE - Redirection");
        console.log("=================================");
        return NextResponse.redirect(new URL("/home", req.url));
      }
      
      console.log("ACCES AUTORISE");
      console.log("=================================");
      return NextResponse.next();
    }

    // IMPORTANT: Deconnexion automatique si SUPER_ADMIN sort de /admin
    // MAIS UNIQUEMENT si ce n'est pas une page d'auth
    if (
      token?.role === "SUPER_ADMIN" && 
      !pathname.startsWith("/admin") &&
      !pathname.startsWith("/api/auth") &&
      pathname !== "/home" // Eviter boucle sur la page de destination
    ) {
      console.log("=================================");
      console.log("SUPER_ADMIN hors zone admin");
      console.log("DECONNEXION AUTOMATIQUE");
      console.log("=================================");
      
      // Deconnexion automatique
      return NextResponse.redirect(new URL("/api/auth/signout?callbackUrl=/home", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        
        // Routes admin: seul SUPER_ADMIN
        if (pathname.startsWith("/admin")) {
          return !!token && token.role === "SUPER_ADMIN";
        }

        // Pour toutes les autres routes: autoriser
        // (la deconnexion se fera dans la fonction middleware si necessaire)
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