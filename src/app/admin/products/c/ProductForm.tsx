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

    // ✅ VALIDATION ROBUSTE
    if (!formData.name.trim()) {
      alert('Le nom du produit est requis');
      return;
    }

    if (!formData.category) {
      alert('Veuillez sélectionner une catégorie');
      return;
    }

    if (parseFloat(formData.price) <= 0) {
      alert('Le prix doit être supérieur à 0');
      return;
    }

    if (selectedSizes.length === 0) {
      if (!confirm('Aucune taille sélectionnée. Continuer ?')) {
        return;
      }
    }

    if (selectedColors.length === 0) {
      if (!confirm('Aucune couleur sélectionnée. Continuer ?')) {
        return;
      }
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
      } else if (editingProduct && editingProduct.images.length > 0) {
        // ✅ PRÉSERVER les images existantes si aucune nouvelle image
        editingProduct.images.forEach((img) => {
          imageColorPairs.push({
            color: img.color,
            image: img.image
          });
        });
      }

      const sortedSizes = sortSizes(selectedSizes, formData.category);

      // ✅ LOGIQUE DE STOCK:
      // - Si des variantes existent → calculer depuis les variantes
      // - Sinon → utiliser la quantité manuelle
      const hasVariants = stockVariants.length > 0;
      const totalStock = hasVariants
        ? stockVariants.reduce((sum, v) => sum + v.stock, 0)
        : parseInt(formData.quantity) || 0;

      console.log('📦 [ProductForm] Calcul stock:', {
        hasVariants,
        variantsCount: stockVariants.length,
        formQuantity: formData.quantity,
        totalStock
      });

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category,
        brand: formData.brand.trim(),
        stock: totalStock,
        quantity: totalStock,
        inStock: formData.inStock, // ✅ Respecter le choix explicite de l'utilisateur
        discount: parseFloat(formData.discount) || 0,
        featured: formData.featured,
        sizes: sortedSizes,
        colors: selectedColors.map(c => `${c.name}:${c.hex}`),
        images: imageColorPairs,
        stockVariants: stockVariants,
        unavailableColors: [],
        unavailableSizes: [],
        similarProducts: similarProducts
      };

      console.log('📤 [ProductForm] Envoi des données:', {
        ...productData,
        isEditing: !!editingProduct,
        productId: editingProduct?._id
      });

      const url = editingProduct ? `/api/products/${editingProduct._id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });

      const data = await response.json();
      
      if (data.success) {
        console.log('✅ [ProductForm] Succès:', data);
        alert(editingProduct ? 'Produit modifié avec succès !' : 'Produit ajouté avec succès !');
        onSave();
      } else {
        console.error('❌ [ProductForm] Erreur API:', data);
        alert('Erreur: ' + (data.error || 'Erreur inconnue'));
        setLoading(false); // ✅ Rester sur le formulaire en cas d'erreur
      }
    } catch (error) {
      console.error('❌ [ProductForm] Exception:', error);
      alert(`Erreur lors de ${editingProduct ? 'la modification' : 'l\'ajout'} du produit`);
      setLoading(false); // ✅ Rester sur le formulaire en cas d'erreur
    }
    // ✅ NE PAS setLoading(false) ici car on ferme le formulaire
  };

  const handleCancel = () => {
    resetForm();
    resetImages();
    onClose();
  };

  // Calculer le stock total pour l'affichage
  const currentTotalStock = React.useMemo(() => {
    if (stockVariants.length > 0) {
      return stockVariants.reduce((sum, v) => sum + v.stock, 0);
    }
    return parseInt(formData.quantity) || 0;
  }, [stockVariants, formData.quantity]);

  const stockSource = stockVariants.length > 0 ? 'variantes' : 'manuel';

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-gray-900">
            {editingProduct ? `Modifier "${editingProduct.name}"` : 'Nouveau Produit'}
          </h2>
          {/* Indicateur de stock total */}
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            currentTotalStock > 0 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-600'
          }`} title={`Stock calculé depuis ${stockSource === 'variantes' ? 'les variantes' : 'le champ quantité'}`}>
            📦 {currentTotalStock} unités ({stockSource})
          </div>
        </div>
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

        <div className="md:col-span-2">
          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">État du produit</h3>
            
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={formData.inStock}
                    onChange={(e) => handleChange('inStock', e.target.checked)}
                    className="h-5 w-5 text-green-600 focus:ring-2 focus:ring-green-500 border-gray-300 rounded cursor-pointer"
                  />
                  {formData.inStock && (
                    <svg className="absolute top-0.5 left-0.5 h-4 w-4 text-white pointer-events-none" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  🟢 En stock
                </span>
              </label>

              <label className="flex items-center cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => handleChange('featured', e.target.checked)}
                    className="h-5 w-5 text-yellow-600 focus:ring-2 focus:ring-yellow-500 border-gray-300 rounded cursor-pointer"
                  />
                  {formData.featured && (
                    <svg className="absolute top-0.5 left-0.5 h-4 w-4 text-white pointer-events-none" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-gray-900">
                  ⭐ Mis en avant
                </span>
              </label>
            </div>

            <div className="text-xs text-gray-500 mt-2 pl-1">
              {formData.inStock ? (
                <span className="text-green-600">✓ Le produit sera visible et disponible à l&apos;achat</span>
              ) : (
                <span className="text-orange-600">⚠ Le produit sera marqué comme &quot;Hors stock&quot;</span>
              )}
            </div>
          </div>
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