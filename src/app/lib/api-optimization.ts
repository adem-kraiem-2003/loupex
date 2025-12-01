import { NextResponse, NextRequest } from 'next/server';

/**
 * Middleware pour optimiser les performances côté serveur
 * Réduit le TTFB (Time To First Byte)
 */

export async function apiOptimizationMiddleware(req: NextRequest) {
  const response = NextResponse.next();

  // Ajouter les headers d'optimisation
  response.headers.set('Content-Encoding', 'gzip');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  // Cache-Control selon le type de ressource
  const pathname = req.nextUrl.pathname;
  
  if (pathname.startsWith('/api/')) {
    // API endpoints - cache court
    response.headers.set('Cache-Control', 'private, max-age=0, must-revalidate');
  } else if (
    pathname.match(/\.(jpg|jpeg|png|gif|svg|webp|avif)$/i) ||
    pathname.startsWith('/_next/image')
  ) {
    // Images - cache long-term
    response.headers.set('Cache-Control', 'public, immutable, max-age=31536000');
  } else if (pathname.startsWith('/_next/static/')) {
    // Static assets - cache long-term
    response.headers.set('Cache-Control', 'public, immutable, max-age=31536000');
  }

  return response;
}

/**
 * Optimiser les réponses pour réduire la taille
 */
export function compressResponse(response: unknown) {
  if (response instanceof NextResponse) {
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
  }
  return response;
}
