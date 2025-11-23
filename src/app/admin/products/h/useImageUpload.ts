'use client';

import { useState, useCallback } from 'react';

export function useImageUpload() {
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const uploadImages = useCallback(async (files: File[]) => {
    if (files.length === 0) return [];

    setUploading(true);
    setProgress({ current: 0, total: files.length });

    try {
      const urls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('file', files[i]);

        setProgress({ current: i + 1, total: files.length });

        const response = await fetch('/api/upload', {
          method: 'POST',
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
  }, []);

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
