'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { LogOut, AlertCircle } from 'lucide-react';
import AdminSidebar from '../components/admin/sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState<number | null>(null); // null = calcul en cours
  const [showWarning, setShowWarning] = useState(false);
  const [isSessionExpired, setIsSessionExpired] = useState(false);

  // Protection: Verification du role SUPER_ADMIN
  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'unauthenticated') {
      console.log('❌ [AdminLayout] Non authentifié - Redirection');
      router.push('/home');
      return;
    }

    if (session?.user?.role !== 'SUPER_ADMIN') {
      console.log('❌ [AdminLayout] Rôle insuffisant - Redirection');
      router.push('/home');
    }
  }, [session, status, router]);

  // ========== CALCUL DYNAMIQUE DU TEMPS RESTANT ==========
  useEffect(() => {
    if (status !== 'authenticated' || session?.user?.role !== 'SUPER_ADMIN') {
      return;
    }

    // Récupérer tokenExp depuis la session
    const tokenExp = (session.user as any)?.tokenExp;
    
    if (!tokenExp) {
      console.warn('⚠️ [AdminLayout] tokenExp manquant dans session');
      setTimeLeft(null);
      return;
    }

    // Calculer le temps restant RÉEL
    const calculateTimeLeft = () => {
      const now = Math.floor(Date.now() / 1000);
      const remaining = tokenExp - now;
      
      console.log(`⏱️ [AdminLayout] Token exp: ${new Date(tokenExp * 1000).toISOString()}, Maintenant: ${new Date(now * 1000).toISOString()}, Restant: ${remaining}s`);
      
      if (remaining <= 0) {
        console.log('❌ [AdminLayout] Session expirée!');
        setIsSessionExpired(true);
        setTimeLeft(0);
        return 0;
      }
      
      setTimeLeft(remaining);
      return remaining;
    };

    // Premier calcul immédiat
    calculateTimeLeft();

    // Ensuite, mettre à jour chaque seconde
    const interval = setInterval(() => {
      const remaining = calculateTimeLeft();
      
      if (remaining <= 0) {
        clearInterval(interval);
        // Déconnexion automatique après 15 min
        console.log('⏰ [AdminLayout] Déconnexion automatique');
        signOut({ callbackUrl: '/home?reason=session_expired' });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [status, session]);

  // Afficher l'avertissement quand il reste moins de 2 minutes
  useEffect(() => {
    if (timeLeft !== null && timeLeft <= 120 && timeLeft > 0) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  }, [timeLeft]);

  // Fonction de déconnexion manuelle
  const handleLogout = () => {
    const confirmed = window.confirm(
      'Voulez-vous quitter le mode administrateur ?\n\nVous serez déconnecté.'
    );

    if (confirmed) {
      console.log('🚪 [AdminLayout] Déconnexion manuelle');
      signOut({ callbackUrl: '/home' });
    }
  };

  // Fonction pour prolonger la session (réinitialise le compteur)
  const handleExtendSession = async () => {
    console.log('🔄 [AdminLayout] Tentative d\'extension de session');
    
    try {
      // Appeler une API pour demander un nouveau token
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: session?.user?.role }),
      });

      if (response.ok) {
        console.log('✅ [AdminLayout] Session prolongée - Actualisation...');
        // Actualiser la session
        const event = new Event('visibilitychange');
        document.dispatchEvent(event);
      } else {
        console.error('❌ [AdminLayout] Erreur lors de l\'extension');
        alert('Impossible de prolonger la session.');
      }
    } catch (error) {
      console.error('❌ [AdminLayout] Erreur réseau:', error);
      alert('Erreur lors de la prolongation.');
    }
  };

  // Afficher un loader pendant la verification
  if (status === 'loading' || timeLeft === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Vérification...</p>
        </div>
      </div>
    );
  }

  // Ne rien afficher si pas SUPER_ADMIN (redirection en cours)
  if (session?.user?.role !== 'SUPER_ADMIN') {
    return null;
  }

  // Afficher un message si session expirée
  if (isSessionExpired) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow">
          <AlertCircle className="mx-auto mb-4 text-red-600" size={48} />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Session expirée</h2>
          <p className="text-gray-600 mb-6">Votre session administrateur a expiré après 15 minutes.</p>
          <button
            onClick={() => router.push('/home')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  // Formater le temps restant
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Bandeau d'avertissement session */}
      {showWarning && (
        <div className="fixed top-0 left-0 right-0 bg-red-600 text-white px-4 py-3 flex items-center justify-between z-50 shadow-lg">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <span className="font-medium">
              ⚠️ Session admin expire dans {minutes}:{String(seconds).padStart(2, '0')}
            </span>
          </div>
          <button
            onClick={handleExtendSession}
            className="px-3 py-1 bg-white text-red-600 rounded hover:bg-gray-100 text-sm font-medium transition-colors"
          >
            Prolonger
          </button>
        </div>
      )}

      {/* Sidebar */}
      <AdminSidebar />

      {/* Contenu principal */}
      <div className="flex-1 overflow-auto">
        {/* Header avec bouton de deconnexion */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Mode Administrateur
            </h1>
            <p className="text-sm text-gray-500">
              Connecté en tant que {session?.user?.email}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Compteur de session */}
            <div className={`text-sm font-mono font-medium ${
              timeLeft <= 120 ? 'text-red-600' : 'text-gray-600'
            }`}>
              Temps: <span>{minutes}:{String(seconds).padStart(2, '0')}</span>
            </div>

            {/* Bouton de deconnexion */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
            >
              <LogOut size={18} />
              <span>Quitter</span>
            </button>
          </div>
        </div>

        {/* Contenu de la page */}
        <div className={showWarning ? 'mt-14' : ''}>
          {children}
        </div>
      </div>
    </div>
  );
}