'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, ChevronDown } from 'lucide-react';
import CategoriesTable from './CategoriesTable';
import CategoryForm from './CategoryForm';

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

export default function CategoriesManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Récupérer les catégories
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/categories');
      const data = await response.json();
      
      if (data.success) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des catégories:', error);
      alert('Erreur: Impossible de charger les catégories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Ajouter/Modifier une catégorie
  const handleSaveCategory = async (categoryData: Omit<Category, '_id'>) => {
    try {
      if (editingCategory) {
        // Modification
        const response = await fetch(`/api/categories/${editingCategory._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(categoryData),
        });

        if (!response.ok) {
          const error = await response.json();
          alert(`Erreur: ${error.error || 'Impossible de modifier la catégorie'}`);
          return;
        }

        alert('✅ Catégorie modifiée avec succès!');
        setEditingCategory(null);
      } else {
        // Création
        const response = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(categoryData),
        });

        if (!response.ok) {
          const error = await response.json();
          alert(`Erreur: ${error.error || 'Impossible de créer la catégorie'}`);
          return;
        }

        alert('✅ Catégorie créée avec succès!');
      }

      setShowForm(false);
      await fetchCategories();
    } catch (error) {
      console.error('❌ Erreur:', error);
      alert('Erreur lors de la sauvegarde');
    }
  };

  // Supprimer une catégorie
  const handleDeleteCategory = async (categoryId: string) => {
    try {
      const response = await fetch(`/api/categories/${categoryId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Erreur: ${error.error || 'Impossible de supprimer la catégorie'}`);
        return;
      }

      alert('✅ Catégorie supprimée avec succès!');
      setDeleteConfirm(null);
      await fetchCategories();
    } catch (error) {
      console.error('❌ Erreur:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCategory(null);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des Catégories</h1>
          <p className="text-gray-600 mt-1">Gérez vos catégories et sous-catégories</p>
        </div>
        <button
          onClick={() => {
            setEditingCategory(null);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus size={20} />
          Ajouter une catégorie
        </button>
      </div>

      {/* Formulaire */}
      {showForm && (
        <div className="mb-6 p-6 bg-white border border-gray-200 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">
            {editingCategory ? 'Modifier une catégorie' : 'Ajouter une nouvelle catégorie'}
          </h2>
          <CategoryForm
            initialData={editingCategory || undefined}
            categories={categories}
            onSave={handleSaveCategory}
            onCancel={handleCancel}
          />
        </div>
      )}

      {/* Table des catégories */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <p>Aucune catégorie trouvée</p>
          </div>
        ) : (
          <CategoriesTable
            categories={categories}
            onEdit={handleEdit}
            onDelete={(categoryId: string) => setDeleteConfirm(categoryId)}
            deleteConfirm={deleteConfirm}
            onConfirmDelete={handleDeleteCategory}
            onCancelDelete={() => setDeleteConfirm(null)}
          />
        )}
      </div>
    </div>
  );
}
