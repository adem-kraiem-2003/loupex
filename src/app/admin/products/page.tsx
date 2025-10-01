'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Package, Edit, Trash2, ShoppingCart, Eye, X } from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  sizes: string[];
  colors: string[];
  images: Array<{ color: string; image: string }>;
  quantity: number;
  inStock: boolean;
  sku?: string;
  discount?: number;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface Category {
  _id: string;
  name: string;
}

interface FormData {
  name: string;
  description: string;
  price: string;
  category: string;
  brand: string;
  sizes: string;
  colors: string;
  images: string;
  quantity: string;
  inStock: boolean;
  discount: string;
  featured: boolean;
}

interface ColorObject {
  hex: string;
  name: string;
  images: string[];
}

export default function AdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    price: '',
    category: '',
    brand: '',
    sizes: '',
    colors: '',
    images: '',
    quantity: '',
    inStock: true,
    discount: '0',
    featured: false
  });

  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState<boolean>(false);
  const [selectedColors, setSelectedColors] = useState<ColorObject[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [useColorImageAssociation, setUseColorImageAssociation] = useState<boolean>(false);

  // Configuration des tailles par catégorie
  const sizesByCategory: { [key: string]: string[] } = {
    'Vetements': ['32', '34', '36', '38', '40', '42', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
    'Chaussures': ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
    'Chaussures Homme': ['38', '39', '40', '41', '42', '43', '44', '45', '46'],
    'Chaussures Femme': ['34', '35', '36', '37', '38', '39', '40', '41', '42'],
    'default': ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async (): Promise<void> => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
    }
  };

  const fetchCategories = async (): Promise<void> => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      if (data.success) {
        const flatCategories: Category[] = [];
        
        data.data.forEach((category: any) => {
          flatCategories.push({
            _id: category._id,
            name: category.name
          });
          
          if (category.subcategories && category.subcategories.length > 0) {
            category.subcategories.forEach((subcat: string) => {
              flatCategories.push({
                _id: `${category._id}-${subcat}`,
                name: subcat
              });
            });
          }
        });
        
        setCategories(flatCategories);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      brand: '',
      sizes: '',
      colors: '',
      images: '',
      quantity: '',
      inStock: true,
      discount: '0',
      featured: false
    });
    setUploadedImages([]);
    setSelectedColors([]);
    setSelectedSizes([]);
    setUseColorImageAssociation(false);
    setEditingProduct(null);
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    
    // Remplir le formulaire avec les données du produit
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.originalPrice?.toString() || product.price.toString(),
      category: product.category,
      brand: product.brand || '',
      sizes: product.sizes.join(','),
      colors: product.colors.join(','),
      images: product.images.map(img => img.image).join(','),
      quantity: product.quantity.toString(),
      inStock: product.inStock,
      discount: product.discount?.toString() || '0',
      featured: product.featured || false
    });

    // Restaurer les images uploadées
    setUploadedImages(product.images.map(img => img.image));

    // Restaurer les tailles sélectionnées
    setSelectedSizes(product.sizes);

    // Restaurer les couleurs sélectionnées
    const restoredColors = product.colors.map((colorStr, index) => {
      const parts = colorStr.split(':');
      return {
        hex: parts[1] || '#000000',
        name: parts[0] || `Couleur ${index + 1}`,
        images: []
      };
    });
    setSelectedColors(restoredColors);

    setShowForm(true);
  };

  const cancelEdit = () => {
    resetForm();
    setShowForm(false);
  };

  const viewProduct = (productId: string): void => {
    router.push(`/product?id=${productId}`);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);

    try {
      // Créer le tableau d'images avec leurs couleurs associées
      const imageColorPairs: Array<{ color: string; image: string }> = [];
      
      if (uploadedImages.length > 0) {
        if (useColorImageAssociation && selectedColors.length > 0) {
          if (uploadedImages.length > selectedColors.length) {
            alert(`Mode association activé : Vous avez ${uploadedImages.length} images mais seulement ${selectedColors.length} couleur(s). Veuillez ajouter ${uploadedImages.length - selectedColors.length} couleur(s) supplémentaire(s) ou désactiver le mode association.`);
            setLoading(false);
            return;
          }
          
          uploadedImages.forEach((imageUrl, index) => {
            const colorIndex = index % selectedColors.length;
            imageColorPairs.push({
              color: selectedColors[colorIndex].hex,
              image: imageUrl
            });
          });
        } else {
          const defaultColor = selectedColors.length > 0 ? selectedColors[0].hex : '#000000';
          
          uploadedImages.forEach((imageUrl) => {
            imageColorPairs.push({
              color: defaultColor,
              image: imageUrl
            });
          });
        }
      }

      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
        discount: parseFloat(formData.discount),
        sizes: selectedSizes,
        colors: selectedColors.map(c => `${c.name}:${c.hex}`),
        images: imageColorPairs
      };

      const url = editingProduct ? `/api/products/${editingProduct._id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      const data = await response.json();
      if (data.success) {
        alert(editingProduct ? 'Produit modifié avec succès !' : 'Produit ajouté avec succès !');
        resetForm();
        setShowForm(false);
        fetchProducts();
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    if (name === 'category') {
      setSelectedSizes([]);
      setFormData(prev => ({
        ...prev,
        [name]: value,
        sizes: ''
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    
    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();
        if (result.success) {
          return result.data.url;
        } else {
          throw new Error(result.error);
        }
      });

      const imageUrls = await Promise.all(uploadPromises);
      setUploadedImages(prev => [...prev, ...imageUrls]);
      
      setFormData(prev => ({
        ...prev,
        images: [...uploadedImages, ...imageUrls].join(',')
      }));

      alert('Images uploadées avec succès !');
    } catch (error) {
      alert('Erreur lors de l\'upload: ' + (error as Error).message);
      console.error('Erreur upload:', error);
    } finally {
      setUploading(false);
    }
  };

  const toggleSize = (size: string): void => {
    let newSizes: string[];
    if (selectedSizes.includes(size)) {
      newSizes = selectedSizes.filter(s => s !== size);
    } else {
      newSizes = [...selectedSizes, size];
    }
    setSelectedSizes(newSizes);
    setFormData(prev => ({
      ...prev,
      sizes: newSizes.join(',')
    }));
  };

  const getAvailableSizes = (): string[] => {
    const category = formData.category;
    return sizesByCategory[category] || sizesByCategory['default'];
  };

  const removeImage = (indexToRemove: number): void => {
    const newImages = uploadedImages.filter((_, index) => index !== indexToRemove);
    setUploadedImages(newImages);
    setFormData(prev => ({
      ...prev,
      images: newImages.join(',')
    }));
  };

  const addColor = (colorHex: string, colorName: string = ''): void => {
    const colorObj: ColorObject = {
      hex: colorHex,
      name: colorName || `Couleur ${selectedColors.length + 1}`,
      images: []
    };
    
    const exists = selectedColors.some(color => color.hex === colorHex);
    if (!exists) {
      const newColors = [...selectedColors, colorObj];
      setSelectedColors(newColors);
      updateFormDataColors(newColors);
    }
  };

  const updateFormDataColors = (colors: ColorObject[]): void => {
    setFormData(prev => ({
      ...prev,
      colors: colors.map(c => `${c.name}:${c.hex}`).join(',')
    }));
  };

  const removeColor = (indexToRemove: number): void => {
    const newColors = selectedColors.filter((_, index) => index !== indexToRemove);
    setSelectedColors(newColors);
    updateFormDataColors(newColors);
  };

  const updateColorName = (index: number, newName: string): void => {
    const newColors = [...selectedColors];
    newColors[index].name = newName;
    setSelectedColors(newColors);
    updateFormDataColors(newColors);
  };

  const deleteProduct = async (productId: string): Promise<void> => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      try {
        const response = await fetch(`/api/products/${productId}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          alert('Produit supprimé avec succès !');
          fetchProducts();
        } else {
          alert('Erreur: ' + data.error);
        }
      } catch (error) {
        alert('Erreur lors de la suppression');
        console.error(error);
      }
    }
  };

  // Fonction pour obtenir l'image principale d'un produit
  const getMainImage = (product: Product): string => {
    if (product.images && product.images.length > 0) {
      return product.images[0].image;
    }
    return 'https://via.placeholder.com/300x300?text=Image+Non+Disponible';
  };

  // Fonction pour obtenir le prix d'affichage
  const getDisplayPrice = (product: Product): { current: number; original?: number; hasDiscount: boolean } => {
    const hasDiscount = product.discount && product.discount > 0;
    return {
      current: product.price,
      original: hasDiscount ? product.originalPrice : undefined,
      hasDiscount: hasDiscount || false
    };
  };

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Package className="text-gray-900" size={28} />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Administration Produits</h1>
                <p className="text-gray-600">Gérez votre catalogue de produits</p>
              </div>
            </div>
            <button
              onClick={() => {
                if (showForm && editingProduct) {
                  cancelEdit();
                } else {
                  resetForm();
                  setShowForm(!showForm);
                }
              }}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              {showForm ? <X size={20} /> : <Plus size={20} />}
              <span>{showForm ? 'Fermer' : 'Ajouter Produit'}</span>
            </button>
          </div>
        </div>

        {/* Formulaire d'ajout/modification */}
        {showForm && (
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du produit *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="T-shirt classique"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix (TND) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  step="0.01"
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="25.99"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Réduction (%)</label>
                <input
                  type="number"
                  name="discount"
                  value={formData.discount}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  max="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marque</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Loupex"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantité en stock</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="100"
                />
              </div>

              {/* Tailles disponibles */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tailles disponibles</label>
                {formData.category ? (
                  <div className="space-y-3">
                    <p className="text-xs text-gray-500">
                      Sélectionnez les tailles disponibles pour {formData.category}:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {getAvailableSizes().map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSize(size)}
                          className={`px-3 py-2 rounded-md border transition-colors ${
                            selectedSizes.includes(size)
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    {selectedSizes.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-green-600">
                          Tailles sélectionnées: {selectedSizes.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 p-3 bg-gray-50 rounded-md">
                    Veuillez d'abord sélectionner une catégorie pour voir les tailles disponibles.
                  </div>
                )}
              </div>

              {/* Couleurs */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Couleurs</label>
                
                <div className="flex items-center space-x-3 mb-3">
                  <input
                    type="color"
                    id="colorPicker"
                    className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
                    title="Choisir une couleur"
                  />
                  <input
                    type="text"
                    id="colorName"
                    placeholder="Nom de la couleur"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
                      const colorName = document.getElementById('colorName') as HTMLInputElement;
                      if (colorPicker?.value) {
                        addColor(colorPicker.value, colorName?.value || '');
                        if (colorName) colorName.value = '';
                        if (colorPicker) colorPicker.value = '#000000';
                      }
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Ajouter
                  </button>
                </div>

                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-2">Couleurs courantes :</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { hex: '#000000', name: 'Noir' },
                      { hex: '#FFFFFF', name: 'Blanc' },
                      { hex: '#FF0000', name: 'Rouge' },
                      { hex: '#0000FF', name: 'Bleu' },
                      { hex: '#008000', name: 'Vert' },
                      { hex: '#FFFF00', name: 'Jaune' },
                      { hex: '#FFA500', name: 'Orange' },
                      { hex: '#800080', name: 'Violet' },
                      { hex: '#FFC0CB', name: 'Rose' },
                      { hex: '#808080', name: 'Gris' }
                    ].map((color, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => addColor(color.hex, color.name)}
                        className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                        title={`Ajouter ${color.name}`}
                      >
                        <div 
                          className="w-4 h-4 rounded border border-gray-300"
                          style={{ backgroundColor: color.hex }}
                        ></div>
                        <span className="text-xs">{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedColors.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-700">
                      Couleurs sélectionnées ({selectedColors.length}) :
                    </p>
                    
                    <div className="space-y-2">
                      {selectedColors.map((color, index) => (
                        <div key={index} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-md border">
                          <span className="text-sm text-gray-500 font-mono w-8">
                            #{index + 1}
                          </span>
                          <div 
                            className="w-6 h-6 rounded border-2 border-gray-300 flex-shrink-0"
                            style={{ backgroundColor: color.hex }}
                            title={color.hex}
                          ></div>
                          <input
                            type="text"
                            value={color.name}
                            onChange={(e) => updateColorName(index, e.target.value)}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            placeholder="Nom de la couleur"
                          />
                          <span className="text-xs text-gray-500 font-mono">{color.hex}</span>
                          <button
                            type="button"
                            onClick={() => removeColor(index)}
                            className="text-red-500 hover:text-red-700 transition-colors text-lg"
                            title="Supprimer cette couleur"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Images */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
                
                <div className="mb-4">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Formats acceptés: JPG, PNG, WebP. Taille max: 5MB par image.
                  </p>
                </div>

                {uploadedImages.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-medium text-gray-700">
                        Images uploadées ({uploadedImages.length})
                      </h4>
                      
                      <div className="flex items-center space-x-3">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={useColorImageAssociation}
                            onChange={(e) => setUseColorImageAssociation(e.target.checked)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <span className="text-xs text-gray-600">Mode association couleur-image</span>
                        </label>
                        
                        {useColorImageAssociation && uploadedImages.length !== selectedColors.length && (
                          <div className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                            ⚠️ {uploadedImages.length} image(s) ≠ {selectedColors.length} couleur(s)
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {uploadedImages.map((imageUrl, index) => (
                        <div key={index} className="relative border-2 border-blue-300 bg-blue-50 rounded-lg p-2">
                          <img
                            src={imageUrl}
                            alt={`Produit ${index + 1}`}
                            className="w-full h-20 object-cover rounded-md"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x300?text=Image+Erreur';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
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

                    {uploading && (
                      <div className="text-center py-4">
                        <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <p className="text-sm text-gray-600 mt-2">Upload en cours...</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Description détaillée du produit..."
                />
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center gap-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="inStock"
                    checked={formData.inStock}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Produit en stock</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Produit mis en avant</span>
                </label>
              </div>

              <div className="md:col-span-2 flex space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {loading ? 
                    (editingProduct ? 'Modification...' : 'Ajout...') : 
                    (editingProduct ? 'Modifier Produit' : 'Ajouter Produit')
                  }
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600 transition-colors"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Liste des produits */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Produits ({products.length})</h2>
          
          {products.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500">Aucun produit trouvé. Ajoutez votre premier produit !</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => {
                const priceInfo = getDisplayPrice(product);
                const mainImage = getMainImage(product);

                return (
                  <div key={product._id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300 group">
                    {/* Section cliquable - Image + Info */}
                    <div 
                      onClick={() => viewProduct(product._id)}
                      className="cursor-pointer relative"
                    >
                      <div className="aspect-w-1 aspect-h-1 bg-gray-200 h-48 relative overflow-hidden">
                        <img
                          src={mainImage}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x300?text=Image+Non+Disponible';
                          }}
                        />
                        
                        {/* Badge de réduction */}
                        {priceInfo.hasDiscount && (
                          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-bold">
                            -{product.discount}%
                          </div>
                        )}

                        {/* Badge produit en avant */}
                        {product.featured && (
                          <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded-md text-xs font-bold">
                            ⭐ Vedette
                          </div>
                        )}
                        
                        {/* Overlay au hover */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                          <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" size={32} />
                        </div>
                      </div>
                      
                      <div className="p-4 group-hover:bg-gray-50 transition-colors duration-300">
                        <h3 className="font-semibold text-gray-900 mb-1 truncate group-hover:text-blue-600 transition-colors">{product.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                        
                        {/* Affichage des prix */}
                        <div className="mb-2">
                          {priceInfo.hasDiscount && priceInfo.original ? (
                            <div className="flex items-center space-x-2">
                              <span className="text-lg font-bold text-red-600">{priceInfo.current.toFixed(2)} TND</span>
                              <span className="text-sm text-gray-500 line-through">{priceInfo.original.toFixed(2)} TND</span>
                            </div>
                          ) : (
                            <span className="text-lg font-bold text-blue-600">{priceInfo.current.toFixed(2)} TND</span>
                          )}
                        </div>
                        
                        {product.brand && (
                          <p className="text-xs text-gray-500 mb-1">Marque: {product.brand}</p>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                          <span>Stock: {product.quantity || 0}</span>
                          <span className={`px-2 py-1 rounded ${product.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {product.inStock ? 'En stock' : 'Rupture'}
                          </span>
                        </div>

                        {product.sizes && product.sizes.length > 0 && (
                          <div className="mb-2">
                            <span className="text-xs text-gray-500">Tailles: </span>
                            <span className="text-xs">{product.sizes.join(', ')}</span>
                          </div>
                        )}

                        {product.colors && product.colors.length > 0 && (
                          <div className="mb-3">
                            <span className="text-xs text-gray-500">Couleurs: </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {product.colors.slice(0, 5).map((colorStr, colorIndex) => {
                                const parts = colorStr.split(':');
                                const colorName = parts[0];
                                const colorHex = parts[1] || '#000000';
                                
                                const colorImages = product.images.filter(img => img.color === colorHex);
                                
                                return (
                                  <div key={colorIndex} className="flex items-center space-x-1">
                                    <div 
                                      className="w-3 h-3 rounded-full border border-gray-300 relative"
                                      style={{ backgroundColor: colorHex }}
                                      title={`${colorName} - ${colorImages.length} image(s)`}
                                    >
                                      {colorImages.length > 0 && (
                                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                              {product.colors.length > 5 && (
                                <span className="text-xs text-gray-500">+{product.colors.length - 5}</span>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Informations supplémentaires */}
                        <div className="text-xs text-gray-500 space-y-1">
                          {product.sku && <div>SKU: {product.sku}</div>}
                          {product.createdAt && (
                            <div>Créé: {new Date(product.createdAt).toLocaleDateString('fr-FR')}</div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Section actions - non cliquable */}
                    <div className="px-4 pb-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startEdit(product);
                          }}
                          className="flex-1 bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200 transition-colors flex items-center justify-center space-x-1"
                        >
                          <Edit size={14} />
                          <span>Éditer</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteProduct(product._id);
                          }}
                          className="flex-1 bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200 transition-colors flex items-center justify-center space-x-1"
                        >
                          <Trash2 size={14} />
                          <span>Supprimer</span>
                        </button>
                      </div>
                    </div>zz
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}