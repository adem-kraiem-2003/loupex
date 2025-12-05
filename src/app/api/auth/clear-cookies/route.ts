import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/**
 * Route pour forcer la suppression des cookies NextAuth
 * Utiliser en cas de token corrompu/ancien
 */
export async function POST() {
  try {
    const cookieStore = await cookies();
    
    // Supprimer tous les cookies NextAuth
    const cookieNames = [
      'next-auth.session-token',
      'next-auth.callback-url',
      'next-auth.csrf-token',
      '__Secure-next-auth.session-token',
      '__Secure-next-auth.callback-url',
      '__Host-next-auth.csrf-token'
    ];
    
    cookieNames.forEach(name => {
      cookieStore.delete(name);
    });
    
    console.log("✅ Tous les cookies NextAuth supprimés");
    
    return NextResponse.json({ 
      success: true, 
      message: 'Cookies supprimés' 
    });
  } catch (error) {
    console.error("❌ Erreur suppression cookies:", error);
    return NextResponse.json({ 
      success: false, 
      error: 'Erreur' 
    }, { status: 500 });
  }
}
