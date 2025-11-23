'use client';

import { useState, useCallback } from 'react';
import { FormData, ColorObject } from '../u/types';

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

  const handleChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSizeToggle = useCallback((size: string) => {
    setSelectedSizes(prev =>
      prev.includes(size)
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  }, []);

  const handleAddColor = useCallback((hex: string, name: string) => {
    const exists = selectedColors.some(color => color.hex === hex);
    if (!exists) {
      setSelectedColors(prev => [...prev, { hex, name: name || `Couleur ${prev.length + 1}` }]);
    }
  }, [selectedColors]);

  const handleRemoveColor = useCallback((index: number) => {
    setSelectedColors(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdateColorName = useCallback((index: number, name: string) => {
    setSelectedColors(prev => {
      const newColors = [...prev];
      newColors[index].name = name;
      return newColors;
    });
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
    setSelectedSizes([]);
    setSelectedColors([]);
  }, []);

  const loadProduct = useCallback((product: any) => {
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.originalPrice?.toString() || product.price.toString(),
      category: product.category,
      brand: product.brand || '',
      quantity: product.quantity.toString(),
      inStock: product.inStock,
      discount: product.discount?.toString() || '0',
      featured: product.featured || false
    });

    setSelectedSizes(product.sizes);

    const restoredColors = product.colors.map((colorStr: string, index: number) => {
      const parts = colorStr.split(':');
      return {
        hex: parts[1] || '#000000',
        name: parts[0] || `Couleur ${index + 1}`
      };
    });
    setSelectedColors(restoredColors);
  }, []);

  return {
    formData,
    selectedSizes,
    selectedColors,
    handleChange,
    handleSizeToggle,
    handleAddColor,
    handleRemoveColor,
    handleUpdateColorName,
    resetForm,
    loadProduct
  };
}
