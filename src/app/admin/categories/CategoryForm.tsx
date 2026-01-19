'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface Category {
  _id?: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentCategory: string | null;
  subcategories: string[];
  productCount: number;
  featured: boolean;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface CategoryFormProps {
  initialData?: Category;
  categories: Category[];
  onSave: (data: Omit<Category, '_id'>) => Promise<void>;
  onCancel: () => void;
}

export default function CategoryForm({
  initialData,
  categories,
  onSave,
  onCancel,
}: CategoryFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    description: initialData?.description || '',
    image: initialData?.image || '',
    parentCategory: initialData?.parentCategory || null as string | null,
    featured: initialData?.featured || false,
    order: initialData?.order || 0,
    isActive: initialData?.isActive !== false,
  });

  const [loading, setLoading] = useState(false);
  const [slugAuto, setSlugAuto] = useState(!initialData);

  // Auto-générer le slug à partir du nom
  useEffect(() => {
    if (slugAuto && formData.name) {
      const generated = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .trim();
      setFormData(prev => ({ ...prev, slug: generated }));
    }
  }, [formData.name, slugAuto]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, type, value } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (name === 'order') {
      setFormData(prev => ({
        ...prev,
        [name]: parseInt(value) || 0,
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' && name === 'parentCategory' ? null : value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      alert('Le nom de la catégorie est obligatoire');
      return;
    }

    if (!formData.slug.trim()) {
      alert('Le slug est obligatoire');
      return;
    }

    try {
      setLoading(true);
      await onSave({
        ...formData,
        subcategories: initialData?.subcategories || [],
        productCount: initialData?.productCount || 0,
      });
    } finally {
      setLoading(false);
    }
  };

  // Catégories parentes disponibles (exclure la catégorie actuelle et les sous-catégories)
  const parentOptions = categories.filter(
    cat => cat.parentCategory === null && cat._id !== initialData?._id
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nom */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nom de la catégorie *
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Ex: Vêtements Homme"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
      </div>

      {/* Slug */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Slug (URL) *
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            name="slug"
            value={formData.slug}
            onChange={(e) => {
              handleChange(e);
              setSlugAuto(false);
            }}
            placeholder="Ex: vetements-homme"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <button
            type="button"
            onClick={() => setSlugAuto(true)}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition text-sm"
          >
            Auto
          </button>
        </div>
        {slugAuto && (
          <p className="text-xs text-gray-500 mt-1">Génération automatique activée</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Décrivez cette catégorie..."
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Image */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Image URL
        </label>
        <input
          type="text"
          name="image"
          value={formData.image}
          onChange={handleChange}
          placeholder="/images/categories/example.jpg"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {formData.image && (
          <div className="mt-2 flex items-center gap-2">
            <img
              src={formData.image}
              alt="Aperçu"
              className="h-20 w-20 object-cover rounded border border-gray-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder.jpg';
              }}
            />
            <span className="text-xs text-gray-500">Aperçu</span>
          </div>
        )}
      </div>

      {/* Catégorie parent */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Catégorie parent (optionnel)
        </label>
        <select
          name="parentCategory"
          value={formData.parentCategory || ''}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Aucune (catégorie principale)</option>
          {parentOptions.map(cat => (
            <option key={cat._id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid Ordre et Featured */}
      <div className="grid grid-cols-2 gap-4">
        {/* Ordre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ordre d'affichage
          </label>
          <input
            type="number"
            name="order"
            value={formData.order}
            onChange={handleChange}
            min="0"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Featured */}
        <div className="flex items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300"
            />
            <span className="text-sm font-medium text-gray-700">En vedette</span>
          </label>
        </div>
      </div>

      {/* Actif */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="isActive"
            checked={formData.isActive}
            onChange={handleChange}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span className="text-sm font-medium text-gray-700">Catégorie active</span>
        </label>
      </div>

      {/* Boutons */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition font-medium"
        >
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition font-medium"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
