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
  const [timeLeft, setTimeLeft] = useState<number>(900); // 15 minutes en secondes
  const [showWarning, setShowWarning] = useState(false);

  // Protection: Verification du role SUPER_ADMIN
  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'unauthenticated') {
      console.log('Non authentifie - Redirection');
      router.push('/home');
      return;
    }

    if (session?.user?.role !== 'SUPER_ADMIN') {
      console.log('Role insuffisant - Redirection');
      router.push('/home');
    }
  }, [session, status, router]);

  // Compteur de session (15 minutes)
  useEffect(() => {
    if (status !== 'authenticated' || session?.user?.role !== 'SUPER_ADMIN') {
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Session expiree
          console.log('Session expiree - Deconnexion automatique');
          signOut({ callbackUrl: '/home' });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, session]);

  // Afficher l'avertissement quand il reste moins de 2 minutes
  useEffect(() => {
    if (timeLeft <= 120 && timeLeft > 0) {
      setShowWarning(true);
    } else {
      setShowWarning(false);
    }
  }, [timeLeft]);

  // Fonction de deconnexion manuelle
  const handleLogout = () => {
    const confirmed = window.confirm(
      'Voulez-vous quitter le mode administrateur ?\n\nVous serez déconnecté.'
    );

    if (confirmed) {
      console.log('Deconnexion manuelle du mode admin');
      signOut({ callbackUrl: '/home' });
    }
  };

  // Afficher un loader pendant la verification
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verification...</p>
        </div>
      </div>
    );
  }

  // Ne rien afficher si pas SUPER_ADMIN (redirection en cours)
  if (session?.user?.role !== 'SUPER_ADMIN') {
    return null;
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
            onClick={() => setTimeLeft(900)}
            className="px-3 py-1 bg-white text-red-600 rounded hover:bg-gray-100 text-sm font-medium"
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
            <div className="text-sm text-gray-600">
              Session: <span className="font-mono font-medium">
                {minutes}:{String(seconds).padStart(2, '0')}
              </span>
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