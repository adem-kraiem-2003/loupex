import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { initSuperAdmin } from './src/app/lib/init-superadmin';

let isInitialized = false;

export async function middleware(request: NextRequest) {
    // Initialiser le super admin une seule fois au démarrage
    if (!isInitialized) {
        await initSuperAdmin();
        isInitialized = true;
    }
    
    return NextResponse.next();
}

// Configurer le middleware pour s'exécuter sur toutes les routes
export const config = {
    matcher: '/:path*'
};