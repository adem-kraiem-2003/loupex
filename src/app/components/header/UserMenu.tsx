'use client';

import { memo, useCallback, useState } from 'react';
import { User, LogOut, Settings, AlertCircle } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/app/hooks/useAuth';

interface UserMenuProps {
  /**
   * Classe supplémentaire pour le bouton
   */
  buttonClassName?: string;
  /**
   * Afficher l'icône avec le texte
   */
  showIcon?: boolean;
  /**
   * Variant de style ('desktop' | 'mobile')
   */
  variant?: 'desktop' | 'mobile';
  /**
   * Callback optionnel après logout
   */
  onLogoutComplete?: () => void;
}

/**
 * Composant UserMenu - Gestion de l'authentification utilisateur
 * Affiche le nom ou "Connexion"
 * Permet de se déconnecter avec confirmation
 * Responsive et optimisé pour desktop/mobile
 */
const UserMenu = memo(function UserMenu({
  buttonClassName = '',
  showIcon = true,
  variant = 'desktop',
  onLogoutComplete,
}: UserMenuProps) {
  const router = useRouter();
  const { isAuthenticated, displayName, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Gérer le clic sur le bouton utilisateur
  const handleUserClick = useCallback(() => {
    if (isAuthenticated) {
      setShowLogoutConfirm(true);
    } else {
      router.push('/singup');
    }
  }, [isAuthenticated, router]);

  // Gérer la déconnexion
  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      // Nettoyer côté client
      await logout();

      // Déconnecter NextAuth
      await signOut({ redirect: false });

      // Callback optionnel
      if (onLogoutComplete) {
        onLogoutComplete();
      }

      // Rediriger vers l'accueil
      router.push('/home');
    } catch (error) {
      console.error('[UserMenu] Erreur logout:', error);
    } finally {
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  }, [logout, onLogoutComplete, router]);

  // Classe pour le bouton selon le variant
  const defaultButtonClass = variant === 'desktop'
    ? 'ml-auto mr-0 flex items-center gap-2 text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-50 transition-all duration-200 group'
    : 'w-full flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200';

  return (
    <div className="relative">
      {/* Bouton principal */}
      <button
        onClick={handleUserClick}
        className={buttonClassName || defaultButtonClass}
        aria-expanded={showLogoutConfirm}
        aria-haspopup="menu"
        aria-label={isAuthenticated ? `Menu utilisateur - ${displayName}` : 'Se connecter'}
      >
        {showIcon && (
          <User
            size={18}
            className={variant === 'desktop'
              ? 'text-gray-500 group-hover:text-gray-900 transition-colors duration-200'
              : 'text-gray-600'
            }
          />
        )}
        <span className={variant === 'desktop' ? 'font-medium' : 'font-medium text-sm'}>
          {displayName}
        </span>
      </button>

      {/* Modal de confirmation de déconnexion */}
      {showLogoutConfirm && isAuthenticated && (
        <>
          {/* Backdrop pour fermer */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowLogoutConfirm(false)}
            role="presentation"
          />

          {/* Modal */}
          <div
            className={`absolute z-50 w-72 p-4 bg-white rounded-xl border border-gray-200 shadow-lg ${
              variant === 'desktop'
                ? 'right-0 top-full mt-2'
                : 'left-0 right-0 mx-auto top-full mt-2'
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
          >
            {/* Contenu du modal */}
            <div className="flex items-start gap-3 mb-4">
              <AlertCircle className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
              <div>
                <h3 id="logout-dialog-title" className="text-sm font-semibold text-gray-900">
                  Déconnexion
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {displayName}, êtes-vous sûr de vouloir vous déconnecter ?
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white text-sm font-medium rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <LogOut size={16} />
                {isLoggingOut ? 'Déconnexion...' : 'Déconnexion'}
              </button>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                disabled={isLoggingOut}
                className="flex-1 px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-100 text-gray-700 text-sm font-medium rounded-lg transition-colors duration-200"
              >
                Annuler
              </button>
            </div>

            {/* Lien vers les paramètres (optionnel) */}
            {isAuthenticated && (
              <button
                onClick={() => {
                  setShowLogoutConfirm(false);
                  router.push('/account/settings');
                }}
                className="w-full mt-3 px-4 py-2 flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors duration-200"
              >
                <Settings size={16} />
                Paramètres du compte
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
});

UserMenu.displayName = 'UserMenu';

export default UserMenu;
