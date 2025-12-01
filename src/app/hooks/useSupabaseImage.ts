/**
 * Hook optimisé pour charger les images Supabase avec timeout
 * Évite les erreurs 500 qui bloquent le rendering
 */

import { useEffect, useState, useCallback } from 'react';

const IMAGE_TIMEOUT = 8000; // 8 secondes max
const IMAGE_RETRY_LIMIT = 2;

interface SupabaseImageOptions {
  url: string;
  timeout?: number;
  retryLimit?: number;
  onError?: (error: Error) => void;
  onSuccess?: () => void;
}

export function useSupabaseImage({
  url,
  timeout = IMAGE_TIMEOUT,
  retryLimit = IMAGE_RETRY_LIMIT,
  onError,
  onSuccess,
}: SupabaseImageOptions) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [retries, setRetries] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const loadImage = useCallback(async () => {
    if (!url) return;

    try {
      setIsLoading(true);

      // Créer une image test avec timeout
      const img = new Image();
      let timeoutId: NodeJS.Timeout;

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error(`Image load timeout after ${timeout}ms`)),
          timeout
        );
      });

      const loadPromise = new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = url;
      });

      await Promise.race([loadPromise, timeoutPromise]);
      clearTimeout(timeoutId!);

      setLoadedUrl(url);
      setError(null);
      setIsLoading(false);
      onSuccess?.();
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');

      if (retries < retryLimit) {
        // Retry après délai exponentiel
        const delay = Math.pow(2, retries) * 1000;
        setTimeout(() => {
          setRetries((prev) => prev + 1);
          loadImage();
        }, delay);
      } else {
        setError(error);
        setIsLoading(false);
        onError?.(error);
      }
    }
  }, [url, timeout, retryLimit, onError, onSuccess, retries]);

  useEffect(() => {
    loadImage();
  }, [url, loadImage]); // Re-run si l'URL change

  return {
    loadedUrl,
    error,
    isLoading,
    retries,
  };
}

/**
 * Fallback URL pour les images défaillantes
 */
export const FALLBACK_IMAGE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext x="50%" y="50%" font-size="24" fill="%23999" text-anchor="middle" dy=".3em"%3EImage non disponible%3C/text%3E%3C/svg%3E';
