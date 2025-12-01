'use client';

import { useState, useCallback, useEffect } from 'react';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';

export function useImageUpload() {
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  // Récupérer le token CSRF au montage
  useEffect(() => {
    const fetchCSRF = async () => {
      try {
        interface CSRFResponse {
          csrfToken?: string;
          token?: string;
        }
        const data = await apiGet<CSRFResponse>(API_ROUTES.SECURITY.CSRF_TOKEN());
        setCsrfToken(data.csrfToken || data.token || null);
      } catch (error) {
        console.error('Erreur CSRF:', error);
      }
    };
    fetchCSRF();
  }, []);

  const uploadImages = useCallback(async (files: File[]) => {
    if (files.length === 0) return [];

    // Si pas de token, en récupérer un nouveau
    let token = csrfToken;
    if (!token) {
      console.log('Token CSRF non disponible, récupération...');
      try {
        interface CSRFResponse {
          csrfToken?: string;
          token?: string;
        }
        const data = await apiGet<CSRFResponse>(API_ROUTES.SECURITY.CSRF_TOKEN());
        token = data.csrfToken || data.token || null;
        if (token) {
          setCsrfToken(token);
        }
      } catch (error) {
        console.error('Erreur récupération CSRF:', error);
      }
    }

    if (!token) {
      throw new Error('Token CSRF non disponible');
    }

    console.log('Upload avec token CSRF:', token.substring(0, 10) + '...');

    setUploading(true);
    setProgress({ current: 0, total: files.length });

    try {
      const urls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);

        setProgress({ current: i + 1, total: files.length });

        const response = await fetch(API_ROUTES.UPLOAD.FILE(), {
          method: 'POST',
          headers: {
            'x-csrf-token': token,
          },
          body: formData,
        });

        const result = await response.json();
        if (result.success) {
          urls.push(result.data.url);
        } else {
          throw new Error(result.error);
        }
      }

      setImages(prev => [...prev, ...urls]);
      return urls;
    } catch (error) {
      throw error;
    } finally {
      setUploading(false);
      setProgress({ current: 0, total: 0 });
    }
  }, [csrfToken]);

  const removeImage = useCallback((index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  }, []);

  const resetImages = useCallback(() => {
    setImages([]);
    setProgress({ current: 0, total: 0 });
  }, []);

  const setInitialImages = useCallback((imageUrls: string[]) => {
    setImages(imageUrls);
  }, []);

  return {
    images,
    uploading,
    progress,
    uploadImages,
    removeImage,
    resetImages,
    setInitialImages
  };
}
