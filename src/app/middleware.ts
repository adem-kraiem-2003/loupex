import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    // Vérifier si l'utilisateur est un super admin
    const role = req.nextauth.token?.role;
    const isAdmin = role === 'SUPER_ADMIN';

    // Si l'utilisateur n'est pas un admin, rediriger vers la page de connexion
    if (!isAdmin) {
      return NextResponse.redirect(new URL('/singup', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Configuration des chemins protégés
export const config = {
  matcher: ['/admin/:path*']
};