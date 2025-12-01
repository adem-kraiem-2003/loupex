/**
 * Hook React pour gérer les tokens CSRF
 * À utiliser dans les formulaires POST/PUT/DELETE
 */
'use client';

import { useState, useEffect } from 'react';
import { logger } from '../lib/logger';
import { API_ROUTES, apiGet } from '../lib/api-routes';

export function useCSRFToken() {
  const [csrfToken, setCSRFToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCSRFToken = async () => {
      try {
        setLoading(true);
        interface CSRFResponse {
          csrfToken?: string;
          token?: string;
        }
        const data = await apiGet<CSRFResponse>(API_ROUTES.SECURITY.CSRF_TOKEN());
        setCSRFToken(data.csrfToken || data.token || null);
        setError(null);
      } catch (err) {
        logger.error('CSRF token fetch failed', err, '[useCSRFToken]');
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
  const post = async (url: string, body: Record<string, unknown>) => {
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
  const put = async (url: string, body: Record<string, unknown>) => {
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
