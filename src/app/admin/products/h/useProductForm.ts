'use client';

import { useState, useCallback } from 'react';
import { FormData, ColorObject, StockVariant, calculateTotalStock } from '../u/types';

const initialFormData: FormData = {
  name: '',
  description: '',
  price: '',
  category: '',
  brand: '',
  quantity: '',
  inStock: true,
  discount: '0',
  featured: false
};

export function useProductForm() {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<ColorObject[]>([]);
  const [stockVariants, setStockVariants] = useState<StockVariant[]>([]);
  // ✅ Nouveau: État pour les produits similaires
  const [similarProducts, setSimilarProducts] = useState<string[]>([]);

  const handleChange = useCallback((field: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSizeToggle = useCallback((size: string) => {
    setSelectedSizes(prev => {
      const newSizes = prev.includes(size)
        ? prev.filter(s => s !== size)
        : [...prev, size];
      
      // Nettoyer les variantes de stock pour les tailles supprimées
      if (!newSizes.includes(size)) {
        setStockVariants(variants => variants.filter(v => v.size !== size));
      }
      
      return newSizes;
    });
  }, []);

  const handleAddColor = useCallback((hex: string, name: string) => {
    const exists = selectedColors.some(color => color.hex === hex);
    if (!exists) {
      setSelectedColors(prev => [...prev, { hex, name: name || `Couleur ${prev.length + 1}` }]);
    }
  }, [selectedColors]);

  const handleRemoveColor = useCallback((index: number) => {
    setSelectedColors(prev => {
      const colorToRemove = prev[index];
      // Nettoyer les variantes de stock pour la couleur supprimée
      if (colorToRemove) {
        setStockVariants(variants => 
          variants.filter(v => v.colorHex !== colorToRemove.hex)
        );
      }
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const handleUpdateColorName = useCallback((index: number, name: string) => {
    setSelectedColors(prev => {
      const newColors = [...prev];
      const oldColor = newColors[index];
      newColors[index] = { ...oldColor, name };
      
      // Mettre à jour aussi le nom dans les variantes
      if (oldColor) {
        setStockVariants(variants => 
          variants.map(v => 
            v.colorHex === oldColor.hex ? { ...v, colorName: name } : v
          )
        );
      }
      
      return newColors;
    });
  }, []);

  const handleUpdateStockVariants = useCallback((variants: StockVariant[]) => {
    setStockVariants(variants);
    
    // Mettre à jour automatiquement la quantité totale et le statut en stock
    const totalStock = calculateTotalStock(variants);
    setFormData(prev => ({
      ...prev,
      quantity: totalStock.toString(),
      inStock: totalStock > 0
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
    setSelectedSizes([]);
    setSelectedColors([]);
    setStockVariants([]);
    setSimilarProducts([]); // ✅ Reset similarProducts
  }, []);

  const loadProduct = useCallback((product: { 
    _id?: string;
    name: string;
    description?: string;
    price: number;
    originalPrice?: number;
    category: string;
    brand?: string;
    sizes: string[];
    colors: string[];
    quantity?: number;
    stock?: number;
    inStock: boolean;
    discount?: number;
    featured?: boolean;
    stockVariants?: StockVariant[];
    similarProducts?: string[];
  }) => {
    console.log('📋 [useProductForm] Chargement produit:', product);
    
    // ✅ PRÉSERVER les valeurs existantes du produit
    // Calculer la quantité depuis les variantes de stock SI elles existent
    let quantity = product.quantity ?? product.stock ?? 0;
    
    if (product.stockVariants && product.stockVariants.length > 0) {
      // Si des variantes existent, calculer le total
      const calculatedStock = calculateTotalStock(product.stockVariants);
      // Utiliser le calcul seulement s'il est cohérent
      if (calculatedStock > 0 || product.stockVariants.some(v => v.stock > 0)) {
        quantity = calculatedStock;
      }
    }
    
    // ✅ PRÉSERVER le statut inStock du produit
    // Ne pas écraser automatiquement - laisser l'utilisateur décider
    const preservedInStock = product.inStock;
    
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.originalPrice?.toString() || product.price.toString(),
      category: product.category,
      brand: product.brand || '',
      quantity: quantity.toString(),
      inStock: preservedInStock, // ✅ Préservé du produit original
      discount: product.discount?.toString() || '0',
      featured: product.featured || false
    });

    setSelectedSizes(product.sizes || []);

    const restoredColors = (product.colors || []).map((colorStr: string, index: number) => {
      if (!colorStr || typeof colorStr !== 'string') {
        return { hex: '#000000', name: `Couleur ${index + 1}` };
      }
      const parts = colorStr.split(':');
      return {
        hex: parts[1] || '#000000',
        name: parts[0] || `Couleur ${index + 1}`
      };
    });
    setSelectedColors(restoredColors);
    
    // ✅ Charger les variantes de stock si elles existent
    setStockVariants(product.stockVariants || []);
    
    // ✅ Charger les produits similaires
    setSimilarProducts(product.similarProducts || []);
    
    console.log('✅ [useProductForm] Produit chargé - VALEURS PRÉSERVÉES:', {
      quantity,
      inStock: preservedInStock,
      stockVariants: product.stockVariants?.length || 0,
      sizes: product.sizes?.length || 0,
      colors: restoredColors.length,
      price: product.originalPrice || product.price
    });
  }, []);

  return {
    formData,
    selectedSizes,
    selectedColors,
    stockVariants,
    similarProducts, // ✅ Nouveau
    handleChange,
    handleSizeToggle,
    handleAddColor,
    handleRemoveColor,
    handleUpdateColorName,
    handleUpdateStockVariants,
    setSimilarProducts, // ✅ Nouveau
    resetForm,
    loadProduct
  };
}

