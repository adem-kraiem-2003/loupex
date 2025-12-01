'use client';

import React, { useState } from 'react';
import { Mail, User } from 'lucide-react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { logger } from '../lib/logger';
import { API_ROUTES, apiPost } from '@/app/lib/api-routes';
import AnimatedPage from '../components/AnimatedPage';
import { FormInput, PasswordInput, AuthButton } from '../components/auth';

// Suppression de l'import de getUserRole

export default function AuthPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const redirectToDashboard = (userSession: { role?: string; email?: string | null; firstName?: string; lastName?: string }) => {
    // La redirection se base directement sur le rôle trouvé dans l'objet user de la session
    const userRole = userSession?.role || 'USER';
    
    // Le localStorage est mis à jour avec les infos de la session
    localStorage.setItem('userSession', JSON.stringify({
        email: userSession.email || '',
        firstName: userSession.firstName,
        lastName: userSession.lastName,
        role: userRole
    }));

    if (userRole === 'SUPER_ADMIN') {
      logger.auth('Redirecting SUPER_ADMIN to /admin/products', { email: userSession.email });
      router.push('/admin/products');
    } else {
      logger.auth('Redirecting USER to /home', { email: userSession.email });
      router.push('/home');
    }
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        if (formData.password !== formData.confirmPassword) {
          setError('Les mots de passe ne correspondent pas');
          return;
        }

        await apiPost(API_ROUTES.AUTH.REGISTER(), {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
        });

        const signInResult = await signIn('credentials', {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (signInResult?.error) {
          throw new Error("Erreur lors de la connexion automatique");
        }

        const session = await getSession();

        logger.debug('Sign up completed', { email: session?.user?.email, role: session?.user?.role }, '[Auth]');
        
        if (session?.user) {
          // Utilise la nouvelle fonction de redirection simplifiée
          redirectToDashboard(session.user);
        } else {
            logger.error('No session after sign up', new Error('Session missing'), '[Auth]');
            setError('Erreur de session. Veuillez vous connecter manuellement.');
        }

      } else {
        // CONNEXION
        const result = await signIn('credentials', {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (result?.error) {
          setError('Email ou mot de passe incorrect');
          return;
        }

        // Attendre un peu pour que la session soit bien créée (bonne pratique)
        await new Promise(resolve => setTimeout(resolve, 500));

        const session = await getSession();
        
        // Suppression de l'appel à getUserRole ici.
        // On se fie uniquement à l'objet session.user
        
        logger.debug('Sign in completed', { email: session?.user?.email, role: session?.user?.role }, '[Auth]');

        if (session?.user) {
          // Utilise la nouvelle fonction de redirection simplifiée
          redirectToDashboard(session.user);
        } else {
          logger.error('No session after sign in', new Error('Session missing'), '[Auth]');
          setError('Erreur de session');
        }
      }
    } catch (error: Error | unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
      logger.error('Auth form error', error, '[Auth]');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setError('');
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: ''
    });
  };

  // ... (le reste du composant de rendu reste inchangé)
  return (
    <AnimatedPage>
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isSignUp ? 'Créer un compte' : 'Connexion'}
          </h1>
          <p className="text-gray-600">
            {isSignUp 
              ? 'Rejoignez-nous dès aujourd\'hui' 
              : 'Connectez-vous à votre compte'
            }
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-6">
          {isSignUp && (
            <div className="grid grid-cols-2 gap-4">
              <FormInput
                label="Prénom"
                name="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="Jean"
                icon={<User size={18} />}
                required
              />
              <FormInput
                label="Nom"
                name="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Dupont"
                icon={<User size={18} />}
                required
              />
            </div>
          )}

          <FormInput
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="votre@email.com"
            icon={<Mail size={18} />}
            required
          />

          <PasswordInput
            label="Mot de passe"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            required
          />

          {isSignUp && (
            <PasswordInput
              label="Confirmer le mot de passe"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              required
            />
          )}

          {!isSignUp && (
            <div className="text-right">
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
              >
                Mot de passe oublié ?
              </button>
            </div>
          )}

          <AuthButton loading={loading} isSignUp={isSignUp} onClick={handleSubmit} />
        </div>

        <div className="text-center mt-6">
          <p className="text-gray-600">
            {isSignUp ? 'Déjà un compte ?' : 'Pas encore de compte ?'}
            <button
              onClick={toggleMode}
              className="ml-2 text-[#FFD700] hover:text-[#DAA520] font-medium transition-colors duration-200"
            >
              {isSignUp ? 'Se connecter' : 'S\'inscrire'}
            </button>
          </p>
        </div>
      </div>
    </div>
    </AnimatedPage>
  );
}