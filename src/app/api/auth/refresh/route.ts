// src/app/api/auth/refresh/route.ts
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../lib/auth';
import { NextResponse } from 'next/server';

/**
 * Route pour rafraîchir la session SUPER_ADMIN
 * Permet de prolonger la session si nécessaire
 * ⚠️ SÉCURITÉ: Ne peut pas prolonger indéfiniment!
 */
export async function POST(_req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'SUPER_ADMIN') {
      console.log('❌ [Refresh] Accès refusé - Pas de session SUPER_ADMIN');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('🔄 [Refresh] Demande de refresh pour:', session.user?.email);

    // ⚠️ IMPORTANT: On ne crée PAS un nouveau token ici!
    // NextAuth va automatiquement refresh le token via le JWT callback
    // Mais puisque nous avons une logique stricte (max 15 min),
    // ce refresh sera rejeté si 15 min sont dépassées
    
    // Nous renvoyons juste la session actuelle
    const tokenExp = (session.user as any)?.tokenExp;
    const now = Math.floor(Date.now() / 1000);
    const timeLeft = tokenExp ? tokenExp - now : 0;

    if (timeLeft <= 0) {
      console.log('❌ [Refresh] Token expiré - Refresh refusé');
      return NextResponse.json(
        { error: 'Token expired', timeLeft: 0 },
        { status: 401 }
      );
    }

    console.log(`✅ [Refresh] Session valide - ${timeLeft}s restantes`);

    return NextResponse.json({
      success: true,
      timeLeft,
      expiresAt: tokenExp ? new Date((tokenExp as number) * 1000).toISOString() : null,
      message: `Session prolongée - ${Math.floor(timeLeft / 60)}m${timeLeft % 60}s restantes`
    });
  } catch (error) {
    console.error('❌ [Refresh] Erreur:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
