'use client';

import { useCallback } from 'react';
import { useSession, signOut } from 'next-auth/react';

// ============================================================================
// useAuth - VERSION ULTRA SIMPLIFIÉE
// ⚠️ AUCUNE VÉRIFICATION, AUCUNE REDIRECTION
// Le middleware protège les routes, ce hook sert UNIQUEMENT pour l'UI
// ============================================================================

export function useAuth() {
  const { data: session, status } = useSession();

  // Données utilisateur pour affichage UI
  const user = session?.user ? {
    email: session.user.email || '',
    name: session.user.name,
    firstName: session.user.firstName,
    lastName: session.user.lastName,
    role: session.user.role,
  } : null;

  // Nom à afficher
  const displayName = user?.firstName && user?.lastName
    ? `${user.firstName} ${user.lastName}`
    : user?.name || user?.email?.split('@')[0] || 'Connexion';

  // Déconnexion
  const logout = useCallback(async () => {
    await signOut({ redirect: true, callbackUrl: '/home' });
  }, []);

  return {
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    user,
    displayName,
    logout,
    // Helpers pour affichage conditionnel UI
    isAdmin: user?.role === 'SUPER_ADMIN',
    isUser: user?.role === 'USER',
  };
}

// Hook simple pour juste le nom
export function useDisplayName(): string {
  const { data: session, status } = useSession();
  
  if (status === 'loading' || !session?.user) return 'Connexion';
  
  const { firstName, lastName, name, email } = session.user;
  return firstName && lastName 
    ? `${firstName} ${lastName}` 
    : name || email?.split('@')[0] || 'Connexion';
}

export default useAuth;