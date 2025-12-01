// src/app/api/auth/refresh/route.ts
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../lib/auth';
import { NextResponse } from 'next/server';
import { logger } from '../../../lib/logger';

/**
 * Route pour rafraîchir la session SUPER_ADMIN
 * Permet de prolonger la session si nécessaire
 * ⚠️ SÉCURITÉ: Ne peut pas prolonger indéfiniment!
 */
export async function POST() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'SUPER_ADMIN') {
      logger.middleware('denied', { reason: 'No SUPER_ADMIN session' });
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    logger.auth('Refresh token requested', { email: session.user?.email });

    // ⚠️ IMPORTANT: On ne crée PAS un nouveau token ici!
    // NextAuth va automatiquement refresh le token via le JWT callback
    // Mais puisque nous avons une logique stricte (max 15 min),
    // ce refresh sera rejeté si 15 min sont dépassées
    
    // Nous renvoyons juste la session actuelle
    const tokenExp = (session.user as { tokenExp?: number })?.tokenExp;
    const now = Math.floor(Date.now() / 1000);
    const timeLeft = tokenExp ? tokenExp - now : 0;

    if (timeLeft <= 0) {
      logger.middleware('expired');
      return NextResponse.json(
        { error: 'Token expired', timeLeft: 0 },
        { status: 401 }
      );
    }

    logger.auth('Session valid', { timeLeft: `${Math.floor(timeLeft / 60)}m${timeLeft % 60}s` });

    return NextResponse.json({
      success: true,
      timeLeft,
      expiresAt: tokenExp ? new Date((tokenExp as number) * 1000).toISOString() : null,
      message: `Session prolongée - ${Math.floor(timeLeft / 60)}m${timeLeft % 60}s restantes`
    });
  } catch (error) {
    logger.error('Refresh token error', error, '[Auth]');
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
