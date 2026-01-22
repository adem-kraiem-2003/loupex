'use client';

import React, { useRef, useCallback } from 'react';
import OptimizedImage from '../../../components/OptimizedImage';
import { Loader } from 'lucide-react';

interface ImageUploaderProps {
  images: string[];
  uploading: boolean;
  progress: { current: number; total: number };
  useColorAssociation: boolean;
  selectedColorsCount: number;
  onUpload: (files: File[]) => Promise<string[]>;
  onRemove: (index: number) => void;
  onToggleColorAssociation: (value: boolean) => void;
}

export const ImageUploader = React.memo(({
  images,
  uploading,
  progress,
  useColorAssociation,
  selectedColorsCount,
  onUpload,
  onRemove,
  onToggleColorAssociation
}: ImageUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      await onUpload(files);
      alert(`${files.length} image(s) uploadée(s) avec succès !`);
    } catch (error) {
      alert('Erreur lors de l\'upload: ' + (error as Error).message);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [onUpload]);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>

      <div className="mb-4">
        <div className="relative">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            disabled={uploading}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          {uploading && (
            <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center rounded-md">
              <div className="flex items-center space-x-2">
                <Loader className="animate-spin text-blue-600" size={20} />
                <span className="text-sm font-medium text-blue-600">
                  Upload en cours...
                </span>
              </div>
            </div>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Formats acceptés: JPG, PNG, WebP. Taille max: 5MB par image.
        </p>

        {uploading && progress.total > 0 && (
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                Image {progress.current} sur {progress.total}
              </span>
              <span className="text-blue-600 font-medium">
                {Math.round((progress.current / progress.total) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mode association couleur-image - toujours visible si des couleurs sont sélectionnées */}
      {selectedColorsCount > 0 && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useColorAssociation}
              onChange={(e) => onToggleColorAssociation(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">Mode association couleur-image</span>
          </label>
          <p className="text-xs text-gray-600 mt-1 ml-6">
            {useColorAssociation 
              ? `Activé: Chaque image sera associée à une couleur dans l'ordre (${selectedColorsCount} couleur${selectedColorsCount > 1 ? 's' : ''} sélectionnée${selectedColorsCount > 1 ? 's' : ''})`
              : `Désactivé: Toutes les images seront associées à la première couleur`
            }
          </p>
          {useColorAssociation && images.length > 0 && images.length !== selectedColorsCount && (
            <div className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded mt-2">
              ⚠️ Attention: {images.length} image(s) uploadée(s) ≠ {selectedColorsCount} couleur(s) sélectionnée(s)
            </div>
          )}
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-700">
              Images uploadées ({images.length})
            </h4>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {images.map((imageUrl, index) => (
              <div
                key={index}
                className="relative border-2 border-blue-300 bg-blue-50 rounded-lg p-2"
              >
                <OptimizedImage
                  src={imageUrl}
                  alt={`Produit ${index + 1}`}
                  width={80}
                  height={80}
                  className="w-full h-20 object-cover rounded-md"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    img.src = 'https://via.placeholder.com/300x300?text=Image+Erreur';
                  }}
                />
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                >
                  ×
                </button>
                <div className="mt-1 text-center">
                  <span className="text-xs text-gray-600">Image {index + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

ImageUploader.displayName = 'ImageUploader';