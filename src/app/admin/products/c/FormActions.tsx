'use client';

import React from 'react';
import { Loader, Upload } from 'lucide-react';

interface FormActionsProps {
  loading: boolean;
  uploading: boolean;
  isEditing: boolean;
  onCancel: () => void;
}

export const FormActions = React.memo(({ 
  loading, 
  uploading, 
  isEditing, 
  onCancel 
}: FormActionsProps) => {
  return (
    <>
      <div className="md:col-span-2 flex space-x-4">
        <button
          type="submit"
          disabled={loading || uploading}
          className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
        >
          {uploading ? (
            <>
              <Loader className="animate-spin" size={16} />
              <span>Upload en cours...</span>
            </>
          ) : loading ? (
            <>
              <Loader className="animate-spin" size={16} />
              <span>{isEditing ? 'Modification...' : 'Ajout...'}</span>
            </>
          ) : (
            <span>{isEditing ? 'Modifier Produit' : 'Ajouter Produit'}</span>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading || uploading}
          className="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Annuler
        </button>
      </div>

      {uploading && (
        <div className="md:col-span-2 bg-blue-50 border border-blue-200 rounded-md p-3">
          <div className="flex items-center space-x-2 text-blue-700">
            <Upload size={16} />
            <span className="text-sm font-medium">
              Veuillez patienter pendant l&apos;upload des images avant de soumettre le formulaire.
            </span>
          </div>
        </div>
      )}
    </>
  );
});

FormActions.displayName = 'FormActions';