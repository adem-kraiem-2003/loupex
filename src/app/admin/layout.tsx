'use client';

import React, { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { LogOut, AlertCircle, Shield } from 'lucide-react';
import dynamic from 'next/dynamic';

// ============================================================================
// IMPORTS DYNAMIQUES POUR OPTIMISATION
// ============================================================================

// Sidebar chargé uniquement sur desktop (hidden md:flex)
const AdminSidebar = dynamic(() => import('../components/admin/sidebar'), {
  loading: () => <div className="w-64 bg-white border-r border-gray-200 animate-pulse" />,
  ssr: false // Pas besoin de SSR pour le sidebar admin
});

// Mobile Header chargé uniquement sur mobile (md:hidden)
const AdminMobileHeader = dynamic(() => import('../components/admin/AdminMobileHeader'), {
  loading: () => (
    <div className="md:hidden bg-white border-b border-gray-200 h-16 animate-pulse" />
  ),
  ssr: false // Pas besoin de SSR pour le header mobile admin
});

const SESSION_DURATION = 15 * 60; // 15 minutes

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const [timeLeft, setTimeLeft] = useState<number>(SESSION_DURATION);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    console.log('[AdminLayout] UI - Status:', status, '| Role:', session?.user?.role || 'N/A');
  }, [session, status]);

  // ⏱️ Timer de session
  useEffect(() => {
    if (status === 'loading') return;
    
    const tokenExp = (session?.user as { tokenExp?: number })?.tokenExp;
    if (tokenExp) {
      const remaining = tokenExp - Math.floor(Date.now() / 1000);
      if (remaining > 0) setTimeLeft(remaining);
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          signOut({ callbackUrl: '/singup' });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status, session]);

  useEffect(() => {
    setShowWarning(timeLeft <= 120 && timeLeft > 0);
  }, [timeLeft]);

  const handleLogout = () => {
    if (confirm('Quitter le mode administrateur ?')) {
      signOut({ callbackUrl: '/home' });
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const userEmail = session?.user?.email || 'Admin';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <AdminMobileHeader userEmail={userEmail} timeLeft={timeLeft} />

      {/* Desktop Layout */}
      <div className="hidden md:flex">
        {/* Sidebar Desktop */}
        <AdminSidebar />

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          {/* Desktop Header Bar */}
          {showWarning && (
            <div className="fixed top-0 left-0 right-0 bg-red-600 text-white px-4 py-3 flex items-center gap-2 z-50 md:left-64">
              <AlertCircle size={20} />
              <span>Session expire dans {minutes}:{String(seconds).padStart(2, '0')}</span>
            </div>
          )}

          <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                <h1 className="text-lg font-semibold text-gray-900">Administration</h1>
              </div>
              <p className="text-sm text-gray-500">{userEmail}</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className={`text-sm font-mono px-3 py-1 rounded ${timeLeft <= 120 ? 'bg-red-100 text-red-700' : 'bg-gray-100'}`}>
                {minutes}:{String(seconds).padStart(2, '0')}
              </div>
              <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm">
                <LogOut size={18} />
                Quitter
              </button>
            </div>
          </div>

          <div className={showWarning ? 'mt-14' : ''}>
            {children}
          </div>
        </div>
      </div>

      {/* Mobile Content */}
      <div className="md:hidden">
        {children}
      </div>
    </div>
  );
}