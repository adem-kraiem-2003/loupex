'use client';

import React, { useEffect, useState } from 'react';
import { BasicInfoFields } from './BasicInfoFields';
import { SizeSelector } from './SizeSelector';
import { ColorSelector } from './ColorSelector';
import { SimilarProductsSelector } from './SimilarProductsSelector';
import { StockVariantManager } from './StockVariantManager';

import { ImageUploader } from './ImageUploader';
import { FormActions } from './FormActions';
import { useProductForm } from '../h/useProductForm';
import { useImageUpload } from '../h/useImageUpload';
import { sortSizes } from '../u/sizeConfig';
import { Product, Category } from '../u/types';

interface ProductFormProps {
  categories: Category[];
  editingProduct: Product | null;
  allProducts: Product[]; // ✅ Nouveau: Pour le sélecteur de produits similaires
  onClose: () => void;
  onSave: () => void;
}

export function ProductForm({ categories, editingProduct, allProducts, onClose, onSave }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [useColorImageAssociation, setUseColorImageAssociation] = useState(false);

  const {
    formData,
    selectedSizes,
    selectedColors,
    stockVariants,
    similarProducts,
    handleChange,
    handleSizeToggle,
    handleAddColor,
    handleRemoveColor,
    handleUpdateColorName,
    handleUpdateStockVariants,
    setSimilarProducts,
    resetForm,
    loadProduct
  } = useProductForm();

  const {
    images,
    uploading,
    progress,
    uploadImages,
    removeImage,
    resetImages,
    setInitialImages
  } = useImageUpload();

  useEffect(() => {
    if (editingProduct) {
      loadProduct(editingProduct);
      setInitialImages(editingProduct.images.map(img => img.image));
    } else {
      resetForm();
      resetImages();
    }
  }, [editingProduct, loadProduct, resetForm, resetImages, setInitialImages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploading) {
      alert('Veuillez attendre la fin de l\'upload des images.');
      return;
    }

    setLoading(true);

    try {
      const imageColorPairs: Array<{ color: string; image: string }> = [];

      if (images.length > 0) {
        if (useColorImageAssociation && selectedColors.length > 0) {
          if (images.length > selectedColors.length) {
            alert(`Mode association activé : Vous avez ${images.length} images mais seulement ${selectedColors.length} couleur(s).`);
            setLoading(false);
            return;
          }

          images.forEach((imageUrl, index) => {
            const colorIndex = index % selectedColors.length;
            imageColorPairs.push({
              color: selectedColors[colorIndex].hex,
              image: imageUrl
            });
          });
        } else {
          const defaultColor = selectedColors.length > 0 ? selectedColors[0].hex : '#000000';
          images.forEach((imageUrl) => {
            imageColorPairs.push({
              color: defaultColor,
              image: imageUrl
            });
          });
        }
      }

      const sortedSizes = sortSizes(selectedSizes, formData.category);

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.quantity),
        discount: parseFloat(formData.discount),
        sizes: sortedSizes,
        colors: selectedColors.map(c => `${c.name}:${c.hex}`),
        images: imageColorPairs,
        // ✅ NOUVEAU: Stock par variante (couleur × taille)
        stockVariants: stockVariants,
        // ✅ Ajouter les couleurs/tailles non disponibles
        unavailableColors: [],
        unavailableSizes: [],
        // ✅ Ajouter les produits similaires
        similarProducts: similarProducts
      };

      const url = editingProduct ? `/api/products/${editingProduct._id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });

      const data = await response.json();
      if (data.success) {
        alert(editingProduct ? 'Produit modifié avec succès !' : 'Produit ajouté avec succès !');
        onSave();
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      alert(`Erreur lors de ${editingProduct ? 'la modification' : 'l\'ajout'} du produit`);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    resetForm();
    resetImages();
    onClose();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {editingProduct ? `Modifier "${editingProduct.name}"` : 'Nouveau Produit'}
        </h2>
        {editingProduct && (
          <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm">
            Mode Édition
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BasicInfoFields
          formData={formData}
          categories={categories}
          onChange={handleChange}
        />

        <SizeSelector
          category={formData.category}
          selectedSizes={selectedSizes}
          onToggle={handleSizeToggle}
        />

        <ColorSelector
          selectedColors={selectedColors}
          onAdd={handleAddColor}
          onRemove={handleRemoveColor}
          onUpdateName={handleUpdateColorName}
        />

        {/* ✅ Gestion du stock par variante (Taille × Couleur) */}
        <StockVariantManager
          selectedColors={selectedColors}
          selectedSizes={selectedSizes}
          stockVariants={stockVariants}
          onChange={handleUpdateStockVariants}
        />

        <ImageUploader
          images={images}
          uploading={uploading}
          progress={progress}
          useColorAssociation={useColorImageAssociation}
          selectedColorsCount={selectedColors.length}
          onUpload={uploadImages}
          onRemove={removeImage}
          onToggleColorAssociation={setUseColorImageAssociation}
        />

        {/* ✅ Nouveau: Sélecteur de produits similaires */}
        <SimilarProductsSelector
          allProducts={allProducts}
          selectedIds={similarProducts}
          currentProductId={editingProduct?._id}
          onChange={setSimilarProducts}
        />

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Description détaillée du produit..."
          />
        </div>

        <div className="md:col-span-2 flex flex-wrap items-center gap-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.inStock}
              onChange={(e) => handleChange('inStock', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Produit en stock</span>
          </label>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => handleChange('featured', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Produit mis en avant</span>
          </label>
        </div>

        <FormActions
          loading={loading}
          uploading={uploading}
          isEditing={!!editingProduct}
          onCancel={handleCancel}
        />
      </form>
    </div>
  );
}