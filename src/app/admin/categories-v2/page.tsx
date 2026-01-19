'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  ChevronDown, 
  ChevronRight,
  Folder,
  FolderOpen,
  Package,
  GripVertical
} from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId: string | null;
  order: number;
  featured: boolean;
  isActive: boolean;
  productCount?: number;
  children?: Category[];
}

interface CategoryFormData {
  name: string;
  slug: string;
  description: string;
  image: string;
  parentId: string | null;
  order: number;
  featured: boolean;
  isActive: boolean;
}

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function CategoriesV2Page() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    slug: '',
    description: '',
    image: '',
    parentId: null,
    order: 0,
    featured: false,
    isActive: true
  });

  // =========================================================================
  // FETCH CATEGORIES
  // =========================================================================

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/categories-v2?tree=true&all=true');
      const data = await response.json();
      
      if (data.success) {
        setCategories(data.data);
        // Expand all parent categories by default
        const parentIds = new Set<string>();
        data.data.forEach((cat: Category) => {
          if (cat.children && cat.children.length > 0) {
            parentIds.add(cat._id);
          }
        });
        setExpandedCategories(parentIds);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des catégories:', error);
      alert('Impossible de charger les catégories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // =========================================================================
  // HANDLERS
  // =========================================================================

  const toggleExpand = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      image: category.image || '',
      parentId: category.parentId,
      order: category.order,
      featured: category.featured,
      isActive: category.isActive
    });
    setShowForm(true);
  };

  const handleAddChild = (parentCategory: Category) => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image: '',
      parentId: parentCategory._id,
      order: (parentCategory.children?.length || 0),
      featured: false,
      isActive: true
    });
    setShowForm(true);
  };

  const handleAddRoot = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      image: '',
      parentId: null,
      order: categories.length,
      featured: false,
      isActive: true
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingCategory 
        ? `/api/categories-v2/${editingCategory._id}`
        : '/api/categories-v2';
      
      const method = editingCategory ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (data.success) {
        alert(editingCategory ? 'Catégorie modifiée!' : 'Catégorie créée!');
        setShowForm(false);
        setEditingCategory(null);
        fetchCategories();
      } else {
        alert(`Erreur: ${data.error || 'Erreur inconnue'}`);
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (categoryId: string) => {
    try {
      const response = await fetch(`/api/categories-v2/${categoryId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        alert('Catégorie supprimée!');
        setDeleteConfirm(null);
        fetchCategories();
      } else {
        alert(`Erreur: ${data.error || 'Impossible de supprimer'}`);
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la suppression');
    }
  };

  // =========================================================================
  // RENDER CATEGORY ROW
  // =========================================================================

  const renderCategory = (category: Category, level: number = 0) => {
    const hasChildren = category.children && category.children.length > 0;
    const isExpanded = expandedCategories.has(category._id);
    const isDeleting = deleteConfirm === category._id;

    return (
      <React.Fragment key={category._id}>
        <tr className={`
          border-b border-gray-100 hover:bg-gray-50 transition
          ${!category.isActive ? 'opacity-50' : ''}
        `}>
          {/* Nom avec indentation */}
          <td className="py-3 px-4">
            <div 
              className="flex items-center gap-2"
              style={{ paddingLeft: `${level * 24}px` }}
            >
              {hasChildren ? (
                <button
                  onClick={() => toggleExpand(category._id)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  {isExpanded ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </button>
              ) : (
                <span className="w-6" />
              )}
              
              {level === 0 ? (
                <FolderOpen size={18} className="text-blue-600" />
              ) : (
                <Folder size={16} className="text-gray-400" />
              )}
              
              <span className="font-medium text-gray-900">
                {category.name}
              </span>
              
              {category.featured && (
                <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded">
                  Vedette
                </span>
              )}
            </div>
          </td>

          {/* Slug */}
          <td className="py-3 px-4 text-gray-500 text-sm">
            {category.slug}
          </td>

          {/* Produits */}
          <td className="py-3 px-4">
            <div className="flex items-center gap-1 text-gray-600">
              <Package size={14} />
              <span className="text-sm">{category.productCount || 0}</span>
            </div>
          </td>

          {/* Statut */}
          <td className="py-3 px-4">
            <span className={`text-xs px-2 py-1 rounded ${
              category.isActive 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {category.isActive ? 'Actif' : 'Inactif'}
            </span>
          </td>

          {/* Actions */}
          <td className="py-3 px-4">
            {isDeleting ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-red-600">Confirmer?</span>
                <button
                  onClick={() => handleDelete(category._id)}
                  className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                >
                  Oui
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                >
                  Non
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEdit(category)}
                  className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                  title="Modifier"
                >
                  <Edit2 size={16} />
                </button>
                
                {level === 0 && (
                  <button
                    onClick={() => handleAddChild(category)}
                    className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded transition"
                    title="Ajouter sous-catégorie"
                  >
                    <Plus size={16} />
                  </button>
                )}
                
                <button
                  onClick={() => setDeleteConfirm(category._id)}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition"
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </td>
        </tr>

        {/* Render children */}
        {hasChildren && isExpanded && category.children!.map(child => 
          renderCategory(child, level + 1)
        )}
      </React.Fragment>
    );
  };

  // =========================================================================
  // RENDER
  // =========================================================================

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Catégories & Sous-catégories
          </h1>
          <p className="text-gray-600 mt-1">
            Gérez votre arborescence de catégories
          </p>
        </div>
        <button
          onClick={handleAddRoot}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus size={20} />
          Nouvelle catégorie
        </button>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="mb-6 p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
          <h2 className="text-lg font-semibold mb-4">
            {editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
            {formData.parentId && (
              <span className="text-gray-500 font-normal ml-2">
                (sous-catégorie)
              </span>
            )}
          </h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Ex: Chaussures Homme"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Slug (auto-généré si vide)
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="chaussures-homme"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Description de la catégorie..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                URL de l&apos;image
              </label>
              <input
                type="text"
                value={formData.image}
                onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ordre d&apos;affichage
              </label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700">Mise en avant</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 rounded"
                />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>

            <div className="md:col-span-2 flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingCategory(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
              >
                {editingCategory ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table des catégories */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Folder size={48} className="mb-4 text-gray-300" />
            <p>Aucune catégorie</p>
            <button
              onClick={handleAddRoot}
              className="mt-4 text-blue-600 hover:underline"
            >
              Créer votre première catégorie
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">
                  Catégorie
                </th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">
                  Slug
                </th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">
                  Produits
                </th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">
                  Statut
                </th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map(category => renderCategory(category))}
            </tbody>
          </table>
        )}
      </div>

      {/* Légende */}
      <div className="mt-4 flex items-center gap-6 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <FolderOpen size={16} className="text-blue-600" />
          <span>Catégorie principale</span>
        </div>
        <div className="flex items-center gap-2">
          <Folder size={16} className="text-gray-400" />
          <span>Sous-catégorie</span>
        </div>
      </div>
    </div>
  );
}
