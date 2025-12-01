// src/app/auth-error/page.tsx
'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AlertCircle, Home, LogIn } from 'lucide-react';
import Link from 'next/link';

// Cette page utilise useSearchParams qui nécessite un rendu côté client
export const dynamic = 'force-dynamic';

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reason = searchParams?.get('reason') || 'unknown';

  const getErrorMessage = (reason: string) => {
    switch (reason) {
      case 'token_expired':
        return {
          title: 'Session expirée',
          message: 'Votre session administrateur a expiré après 15 minutes.',
          description: 'Pour des raisons de sécurité, les sessions administrateur sont limitées à 15 minutes.'
        };
      case 'session_expired':
        return {
          title: 'Session expirée',
          message: 'Votre accès administrateur a expiré.',
          description: 'Veuillez vous reconnecter pour continuer.'
        };
      case 'unauthorized':
        return {
          title: 'Accès refusé',
          message: 'Vous n\'avez pas les permissions nécessaires.',
          description: 'Seuls les administrateurs peuvent accéder à cette zone.'
        };
      default:
        return {
          title: 'Erreur d\'authentification',
          message: 'Une erreur s\'est produite lors de votre authentification.',
          description: 'Veuillez réessayer.'
        };
    }
  };

  const error = getErrorMessage(reason);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8 text-center">
        <AlertCircle className="mx-auto mb-4 text-red-600" size={48} />
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {error.title}
        </h1>
        
        <p className="text-gray-600 mb-4">
          {error.message}
        </p>
        
        <p className="text-sm text-gray-500 mb-8">
          {error.description}
        </p>

        <div className="space-y-3">
          <button
            onClick={() => router.push('/home')}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Home size={18} />
            Retour à l&apos;accueil
          </button>
          
          <Link
            href="/signup"
            className="block w-full px-4 py-3 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            <span className="flex items-center justify-center gap-2">
              <LogIn size={18} />
              Se connecter
            </span>
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            🔒 Pour votre sécurité, les sessions administrateur expirent après 15 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <AuthErrorContent />
    </Suspense>
  );
}
