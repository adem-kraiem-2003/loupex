'use client';

import React from 'react';
import { Trash2, Edit2, ChevronRight, Badge } from 'lucide-react';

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
}

interface CategoriesTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (categoryId: string) => void;
  deleteConfirm: string | null;
  onConfirmDelete: (categoryId: string) => void;
  onCancelDelete: () => void;
}

export default function CategoriesTable({
  categories,
  onEdit,
  onDelete,
  deleteConfirm,
  onConfirmDelete,
  onCancelDelete,
}: CategoriesTableProps) {
  // Séparer les catégories principales et sous-catégories
  const mainCategories = categories.filter(cat => cat.parentCategory === null);
  const subCategories = categories.filter(cat => cat.parentCategory !== null);

  const getCategorySubcategories = (categoryName: string) => {
    return categories.filter(cat => cat.parentCategory === categoryName);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Nom
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Slug
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Produits
            </th>
            <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
              Status
            </th>
            <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {mainCategories.map((category) => {
            const subs = getCategorySubcategories(category.name);
            return (
              <React.Fragment key={category._id}>
                {/* Catégorie principale */}
                <tr className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {category.image && (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-10 w-10 rounded object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      )}
                      <div>
                        <div className="font-medium text-gray-900">{category.name}</div>
                        {category.featured && (
                          <div className="flex items-center gap-1 mt-1">
                            <Badge size={12} className="text-yellow-600" />
                            <span className="text-xs text-yellow-600">Vedette</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-700">
                      {category.slug}
                    </code>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">
                      {category.productCount} produit{category.productCount !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        category.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {category.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(category)}
                        className="p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded transition"
                        title="Modifier"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => onDelete(category._id || '')}
                        className="p-2 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded transition"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>

                {/* Confirmation suppression */}
                {deleteConfirm === category._id && (
                  <tr className="bg-red-50 border-b-2 border-red-300">
                    <td colSpan={5} className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <span className="text-red-800 font-medium">
                          ⚠️ Confirmer la suppression de "{category.name}"?
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onConfirmDelete(category._id || '')}
                            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition text-sm"
                          >
                            Supprimer
                          </button>
                          <button
                            onClick={onCancelDelete}
                            className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded transition text-sm"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}

                {/* Sous-catégories */}
                {subs.length > 0 &&
                  subs.map((sub) => (
                    <tr key={sub._id} className="bg-gray-50 hover:bg-gray-100 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 ml-6">
                          <ChevronRight size={16} className="text-gray-400" />
                          <div>
                            <div className="font-medium text-gray-700">{sub.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-sm bg-white px-2 py-1 rounded text-gray-700">
                          {sub.slug}
                        </code>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-600">
                          {sub.productCount} produit{sub.productCount !== 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            sub.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {sub.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onEdit(sub)}
                            className="p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded transition"
                            title="Modifier"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => onDelete(sub._id || '')}
                            className="p-2 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded transition"
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {/* Confirmation suppression sous-catégorie */}
                {subs.length > 0 &&
                  subs.map((sub) =>
                    deleteConfirm === sub._id ? (
                      <tr key={`confirm-${sub._id}`} className="bg-red-50 border-b-2 border-red-300">
                        <td colSpan={5} className="px-6 py-4">
                          <div className="flex items-center justify-between ml-6">
                            <span className="text-red-800 font-medium">
                              ⚠️ Confirmer la suppression de "{sub.name}"?
                            </span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => onConfirmDelete(sub._id || '')}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition text-sm"
                              >
                                Supprimer
                              </button>
                              <button
                                onClick={onCancelDelete}
                                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded transition text-sm"
                              >
                                Annuler
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null
                  )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
