'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';

interface UserData {
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: string;
  avatar?: string;
}

interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: UserData | null;
  displayName: string;
}

// ============================================================================
// Hook useAuth - Gestion centralisée de l'authentification
// ============================================================================

/**
 * Hook personnalisé pour la gestion de l'authentification
 * - Synchronise avec NextAuth (pas de token dans localStorage)
 * - Cache le displayName dans localStorage pour éviter recalculs
 * - Fournit des méthodes pour mettre à jour le profil
 */
export function useAuth(): AuthState & {
  updateUserProfile: (updates: Partial<UserData>) => Promise<void>;
  logout: () => Promise<void>;
} {
  const { data: session, status } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [displayName, setDisplayName] = useState('Connexion');
  const initializationDone = useRef(false);

  // Initialisation depuis localStorage et session
  useEffect(() => {
    if (initializationDone.current) return;
    initializationDone.current = true;

    // Charger le displayName depuis localStorage pour instant display
    const storedDisplayName = localStorage.getItem('userDisplayName');
    const storedSession = localStorage.getItem('userSession');

    if (storedSession) {
      try {
        const parsed = JSON.parse(storedSession);
        setUserData(parsed);
        if (storedDisplayName) {
          setDisplayName(storedDisplayName);
        } else {
          // Recalculer et sauvegarder
          const name = calculateDisplayName(parsed);
          setDisplayName(name);
          localStorage.setItem('userDisplayName', name);
        }
      } catch (error) {
        console.error('[useAuth] Erreur parsing localStorage:', error);
      }
    }
  }, []);

  // Synchronisation avec NextAuth session
  // ⚠️ NextAuth gère le token de manière sécurisée (httpOnly cookies)
  useEffect(() => {
    if (session?.user) {
      interface ExtendedUser {
        email?: string | null;
        name?: string | null;
        image?: string | null;
        firstName?: string;
        lastName?: string;
        role?: string;
      }
      const user = session.user as ExtendedUser;
      const sessionUser: UserData = {
        email: user.email || '',
        name: user.name || undefined,
        firstName: user.firstName || undefined,
        lastName: user.lastName || undefined,
        role: user.role || undefined,
        avatar: user.image || undefined,
      };

      setUserData(sessionUser);

      // Sauvegarder les données utilisateur dans localStorage (PAS le token)
      localStorage.setItem('userSession', JSON.stringify(sessionUser));

      // Calculer et sauvegarder displayName
      const name = calculateDisplayName(sessionUser);
      setDisplayName(name);
      localStorage.setItem('userDisplayName', name);
    } else if (status === 'unauthenticated') {
      setUserData(null);
      setDisplayName('Connexion');
      // Nettoyer localStorage
      localStorage.removeItem('userSession');
      localStorage.removeItem('userDisplayName');
    }
  }, [session, status]);

  // Mettre à jour le profil utilisateur
  const updateUserProfile = useCallback(async (updates: Partial<UserData>) => {
    try {
      const updated: UserData = { 
        email: userData?.email || '',
        ...userData, 
        ...updates 
      };
      setUserData(updated);
      localStorage.setItem('userSession', JSON.stringify(updated));

      // Recalculer displayName si firstName/lastName a changé
      if (updates.firstName !== undefined || updates.lastName !== undefined) {
        const name = calculateDisplayName(updated);
        setDisplayName(name);
        localStorage.setItem('userDisplayName', name);
      }

      // Optionnel: sync avec backend (NextAuth gère l'authentification)
    } catch (error) {
      console.error('[useAuth] Erreur updateUserProfile:', error);
      throw error;
    }
  }, [userData]);

  // Déconnexion
  const logout = useCallback(async () => {
    try {
      // Nettoyer localStorage
      localStorage.removeItem('userSession');
      localStorage.removeItem('userDisplayName');

      setUserData(null);
      setDisplayName('Connexion');
      // NextAuth gère la session et le token via cookies httpOnly
    } catch (error) {
      console.error('[useAuth] Erreur logout:', error);
    }
  }, []);

  return {
    isLoading: status === 'loading',
    isAuthenticated: !!userData && status === 'authenticated',
    user: userData,
    displayName,
    updateUserProfile,
    logout,
  };
}

// ============================================================================
// Helpers
// ============================================================================

/**
 * Calcule le nom d'affichage à partir des données utilisateur
 */
function calculateDisplayName(user: UserData | null): string {
  if (!user) return 'Connexion';

  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }

  if (user.firstName) {
    return user.firstName;
  }

  if (user.name) {
    return user.name;
  }

  if (user.email) {
    return user.email.split('@')[0]; // Partie avant @
  }

  return 'Connexion';
}

/**
 * Hook simple pour obtenir juste le displayName (pour optimisation)
 */
export function useDisplayName(): string {
  const [displayName, setDisplayName] = useState('Connexion');

  useEffect(() => {
    // Charger depuis localStorage d'abord (très rapide)
    const stored = localStorage.getItem('userDisplayName');
    if (stored) {
      setDisplayName(stored);
    }
  }, []);

  return displayName;
}
