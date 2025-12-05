import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

/**
 * API pour nettoyer complètement les cookies de session NextAuth
 * Utilisé avant un nouveau login pour garantir un token frais
 */
export async function POST() {
  try {
    const cookieStore = await cookies();
    
    // Liste des cookies NextAuth à supprimer
    const nextAuthCookies = [
      'next-auth.session-token',
      'next-auth.csrf-token',
      'next-auth.callback-url',
      '__Secure-next-auth.session-token',
      '__Secure-next-auth.csrf-token',
      '__Host-next-auth.csrf-token',
    ];
    
    // Supprimer chaque cookie
    for (const cookieName of nextAuthCookies) {
      try {
        cookieStore.delete(cookieName);
        console.log(`[ClearSession] Cookie supprimé: ${cookieName}`);
      } catch {
        // Cookie n'existe pas, c'est OK
      }
    }
    
    console.log('[ClearSession] Session nettoyée avec succès');
    
    return NextResponse.json({ success: true, message: 'Session cleared' });
  } catch (error) {
    console.error('[ClearSession] Erreur:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to clear session' },
      { status: 500 }
    );
  }
}
