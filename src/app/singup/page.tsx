'use client';

import React, { useState } from 'react';
import { Mail, User } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { API_ROUTES, apiPost } from '@/app/lib/api-routes';
import AnimatedPage from '../components/AnimatedPage';
import { FormInput, PasswordInput, AuthButton } from '../components/auth';

export default function AuthPage() {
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

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        // INSCRIPTION
        if (formData.password !== formData.confirmPassword) {
          setError('Les mots de passe ne correspondent pas');
          setLoading(false);
          return;
        }

        await apiPost(API_ROUTES.AUTH.REGISTER(), {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
        });

        // Connexion automatique après inscription
        const result = await signIn('credentials', {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (result?.error) {
          throw new Error("Erreur lors de la connexion automatique");
        }
        
        // La redirection sera gérée par le useEffect ci-dessus
        // quand la session sera mise à jour

      } else {
        // ========== CONNEXION ==========
        const isAdmin = formData.email.toLowerCase() === 'admin@loupex.com';
        const destination = isAdmin ? '/admin/products' : '/home';
        
        // Utiliser redirect: true pour que NextAuth gère tout
        // Cela garantit que les cookies sont correctement écrits
        const result = await signIn('credentials', {
          email: formData.email,
          password: formData.password,
          redirect: true,
          callbackUrl: destination,
        });
        
        // Ce code ne sera exécuté que si le login échoue
        // car redirect: true fait une redirection complète si succès
      }
    } catch (error: Error | unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
      console.error('❌ Erreur:', errorMessage);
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

          <AuthButton 
            loading={loading} 
            isSignUp={isSignUp} 
            onClick={handleSubmit} 
          />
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
