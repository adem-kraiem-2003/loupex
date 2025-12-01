// src/app/api/auth/test-token/route.ts
/**
 * Route de test pour vérifier la logique de token SUPER_ADMIN
 * ⚠️ À UTILISER QUE EN DÉVELOPPEMENT - À SUPPRIMER EN PRODUCTION
 */

import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { error: 'Not available in production' },
      { status: 403 }
    );
  }

  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({
        authenticated: false,
        message: 'No session found'
      });
    }

    const now = Math.floor(Date.now() / 1000);
    const tokenExp = (session.user as { tokenExp?: number })?.tokenExp;
    const timeLeft = tokenExp ? tokenExp - now : 0;

    return NextResponse.json({
      authenticated: true,
      user: {
        email: session.user?.email,
        role: session.user?.role
      },
      token: {
        exp: tokenExp,
        now: now,
        timeLeftSeconds: timeLeft,
        timeLeftMinutes: Math.floor(timeLeft / 60),
        expiresAt: tokenExp ? new Date(tokenExp * 1000).toISOString() : null,
        isExpired: timeLeft <= 0
      },
      debug: {
        message: timeLeft <= 0 
          ? '❌ Token expiré - Devrait être rejeté'
          : `✅ Token valide - ${timeLeft}s restantes`,
        expectedBehavior: session.user?.role === 'SUPER_ADMIN'
          ? 'Devrait expirer exactement à ' + (tokenExp ? new Date(tokenExp * 1000).toISOString() : 'N/A')
          : 'Role USER - Pas de restriction 15 min'
      }
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get session', details: (error as Error).message },
      { status: 500 }
    );
  }
}

/**
 * Test cases à vérifier manuellement:
 * 
 * 1. Immédiatement après login:
 *    GET /api/auth/test-token
 *    → timeLeftSeconds devrait être ~900 (15 min)
 *    → isExpired devrait être false
 * 
 * 2. Après 5 minutes:
 *    GET /api/auth/test-token
 *    → timeLeftSeconds devrait être ~300 (5 min)
 *    → isExpired devrait être false
 * 
 * 3. Après 14:59 minutes:
 *    GET /api/auth/test-token
 *    → timeLeftSeconds devrait être ~1 (1 sec)
 *    → isExpired devrait être false
 * 
 * 4. Après 15:01 minutes:
 *    GET /api/auth/test-token
 *    → timeLeftSeconds devrait être négatif
 *    → isExpired devrait être true
 *    → Middleware aurait déjà redirigé
 * 
 * 5. Refresh après 10 min (USER):
 *    F5 page
 *    → Token devrait être refreshé et prolongé
 *    → Devrait rester connecté
 * 
 * 6. Refresh après 10 min (SUPER_ADMIN):
 *    F5 page
 *    → Token devrait être accepté (iat + 10min < 15min)
 *    → exp devrait rester identique (pas de prolongation)
 */
