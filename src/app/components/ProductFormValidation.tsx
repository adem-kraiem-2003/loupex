'use client';

import React, { useState, useCallback } from 'react';

interface ProductFormValidationState {
  name: { valid: boolean; errors: string[] };
  description: { valid: boolean; errors: string[] };
  price: { valid: boolean; errors: string[] };
  category: { valid: boolean; errors: string[] };
}

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  category: string;
}

interface ProductFormSecurityProps {
  onSubmit?: (data: ProductFormData) => Promise<void>;
  isLoading?: boolean;
}

/**
 * Hook pour la validation et sanitization de formulaire de produit
 * Fournit une validation côté client avant d'envoyer au backend
 */
export function useProductFormValidation() {
  const [validation, setValidation] = useState<ProductFormValidationState>({
    name: { valid: true, errors: [] },
    description: { valid: true, errors: [] },
    price: { valid: true, errors: [] },
    category: { valid: true, errors: [] },
  });

  const validateName = useCallback((name: string) => {
    const errors: string[] = [];

    if (!name || !name.trim()) {
      errors.push('Le nom est requis');
    } else if (name.trim().length < 3) {
      errors.push('Le nom doit avoir au moins 3 caractères');
    } else if (name.length > 200) {
      errors.push('Le nom ne doit pas dépasser 200 caractères');
    }

    // Vérifier les caractères dangereux
    if (/<|>|script|javascript:/i.test(name)) {
      errors.push('Le nom contient des caractères non autorisés');
    }

    setValidation(prev => ({
      ...prev,
      name: { valid: errors.length === 0, errors }
    }));

    return errors.length === 0;
  }, []);

  const validateDescription = useCallback((description: string) => {
    const errors: string[] = [];

    if (description && description.length > 5000) {
      errors.push('La description ne doit pas dépasser 5000 caractères');
    }

    // Vérifier les scripts
    if (description && /<script|on\w+\s*=/i.test(description)) {
      errors.push('La description contient du contenu suspect');
    }

    setValidation(prev => ({
      ...prev,
      description: { valid: errors.length === 0, errors }
    }));

    return errors.length === 0;
  }, []);

  const validatePrice = useCallback((price: number) => {
    const errors: string[] = [];

    if (!price || isNaN(price)) {
      errors.push('Le prix doit être un nombre valide');
    } else if (price <= 0) {
      errors.push('Le prix doit être supérieur à 0');
    }

    setValidation(prev => ({
      ...prev,
      price: { valid: errors.length === 0, errors }
    }));

    return errors.length === 0;
  }, []);

  const validateCategory = useCallback((category: string) => {
    const errors: string[] = [];

    if (!category || !category.trim()) {
      errors.push('La catégorie est requise');
    }

    setValidation(prev => ({
      ...prev,
      category: { valid: errors.length === 0, errors }
    }));

    return errors.length === 0;
  }, []);

  const validateAll = useCallback((data: {
    name: string;
    description: string;
    price: number;
    category: string;
  }) => {
    const validName = validateName(data.name);
    const validDesc = validateDescription(data.description);
    const validPrice = validatePrice(data.price);
    const validCat = validateCategory(data.category);

    return validName && validDesc && validPrice && validCat;
  }, [validateName, validateDescription, validatePrice, validateCategory]);

  return {
    validation,
    validateName,
    validateDescription,
    validatePrice,
    validateCategory,
    validateAll,
  };
}

/**
 * Composant de validation et affichage des erreurs
 */
export const ValidationErrorDisplay: React.FC<{
  errors: string[];
  field: string;
}> = ({ errors, field }) => {
  if (!errors || errors.length === 0) return null;

  return (
    <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
      <p className="font-semibold mb-1">Erreurs - {field}:</p>
      <ul className="list-disc list-inside space-y-1">
        {errors.map((error, idx) => (
          <li key={idx}>{error}</li>
        ))}
      </ul>
    </div>
  );
};

/**
 * Composant SecureProductForm avec validation
 */
export const SecureProductForm: React.FC<ProductFormSecurityProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const { validation, validateAll } = useProductFormValidation();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const isValid = validateAll({
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      category: formData.category,
    });

    if (!isValid || !onSubmit) return;

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Champ Nom */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Nom du produit *
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          onBlur={(e) => {
            validateAll({
              name: e.target.value,
              description: formData.description,
              price: Number(formData.price),
              category: formData.category,
            });
          }}
          placeholder="Entrez le nom du produit"
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
            validation.name.valid
              ? 'border-gray-300 focus:ring-blue-500'
              : 'border-red-300 focus:ring-red-500'
          }`}
        />
        {validation.name.errors.length > 0 && (
          <ValidationErrorDisplay errors={validation.name.errors} field="Nom" />
        )}
      </div>

      {/* Champ Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          onBlur={(e) => {
            validateAll({
              name: formData.name,
              description: e.target.value,
              price: Number(formData.price),
              category: formData.category,
            });
          }}
          placeholder="Entrez la description du produit"
          rows={5}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
            validation.description.valid
              ? 'border-gray-300 focus:ring-blue-500'
              : 'border-red-300 focus:ring-red-500'
          }`}
        />
        {validation.description.errors.length > 0 && (
          <ValidationErrorDisplay errors={validation.description.errors} field="Description" />
        )}
      </div>

      {/* Champ Prix */}
      <div>
        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
          Prix *
        </label>
        <input
          id="price"
          type="number"
          step="0.01"
          min="0"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          onBlur={(e) => {
            validateAll({
              name: formData.name,
              description: formData.description,
              price: Number(e.target.value),
              category: formData.category,
            });
          }}
          placeholder="0.00"
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
            validation.price.valid
              ? 'border-gray-300 focus:ring-blue-500'
              : 'border-red-300 focus:ring-red-500'
          }`}
        />
        {validation.price.errors.length > 0 && (
          <ValidationErrorDisplay errors={validation.price.errors} field="Prix" />
        )}
      </div>

      {/* Champ Catégorie */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
          Catégorie *
        </label>
        <input
          id="category"
          type="text"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          onBlur={(e) => {
            validateAll({
              name: formData.name,
              description: formData.description,
              price: Number(formData.price),
              category: e.target.value,
            });
          }}
          placeholder="Entrez la catégorie"
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
            validation.category.valid
              ? 'border-gray-300 focus:ring-blue-500'
              : 'border-red-300 focus:ring-red-500'
          }`}
        />
        {validation.category.errors.length > 0 && (
          <ValidationErrorDisplay errors={validation.category.errors} field="Catégorie" />
        )}
      </div>

      {/* Bouton Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors duration-200"
      >
        {isLoading ? 'Chargement...' : 'Créer le produit'}
      </button>
    </form>
  );
};

export default SecureProductForm;
