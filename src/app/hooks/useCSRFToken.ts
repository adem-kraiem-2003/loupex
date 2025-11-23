/**
 * Hook React pour gérer les tokens CSRF
 * À utiliser dans les formulaires POST/PUT/DELETE
 */
'use client';

import { useState, useEffect } from 'react';

export function useCSRFToken() {
  const [csrfToken, setCSRFToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCSRFToken = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/security/csrf-token');
        
        if (!response.ok) {
          throw new Error('Impossible de récupérer le token CSRF');
        }

        const data = await response.json();
        setCSRFToken(data.csrfToken);
        setError(null);
      } catch (err) {
        console.error('Erreur CSRF:', err);
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchCSRFToken();
  }, []);

  /**
   * Ajouter le token CSRF aux headers
   */
  const addCSRFHeader = (headers: Record<string, string> = {}) => {
    return {
      ...headers,
      'x-csrf-token': csrfToken || '',
      'Content-Type': 'application/json',
    };
  };

  /**
   * Helper pour faire une requête POST sécurisée
   */
  const post = async (url: string, body: any) => {
    if (!csrfToken) {
      throw new Error('Token CSRF non disponible');
    }

    return fetch(url, {
      method: 'POST',
      headers: addCSRFHeader(),
      body: JSON.stringify(body),
    });
  };

  /**
   * Helper pour faire une requête PUT sécurisée
   */
  const put = async (url: string, body: any) => {
    if (!csrfToken) {
      throw new Error('Token CSRF non disponible');
    }

    return fetch(url, {
      method: 'PUT',
      headers: addCSRFHeader(),
      body: JSON.stringify(body),
    });
  };

  /**
   * Helper pour faire une requête DELETE sécurisée
   */
  const delete_ = async (url: string) => {
    if (!csrfToken) {
      throw new Error('Token CSRF non disponible');
    }

    return fetch(url, {
      method: 'DELETE',
      headers: addCSRFHeader(),
    });
  };

  return {
    csrfToken,
    loading,
    error,
    addCSRFHeader,
    post,
    put,
    delete: delete_,
  };
}
