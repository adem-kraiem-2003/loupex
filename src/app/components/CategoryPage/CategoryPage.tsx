'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, ChevronDown, ArrowLeft } from 'lucide-react';
import ProductCard from '../shared/ProductCard';
import Footer from '../Footer';
import { generateProductTags, extractColorsFromProduct } from '../../utils/productUtils';
import AnimatedPage from '../AnimatedPage';
import HomeLoading from '@/app/(main)/home/loading';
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
  createdAt?: string;
}

interface Filters {
  sortBy: string;
}

interface CategoryPageProps {
  // Configuration de la page
  title: string;
  categoryFilters: string[];
  maxPrice: number;
  targetedSex?: 'homme' | 'femme' | 'unisexe';
  
  // Options d'affichage des filtres (gardées pour compatibilité mais non utilisées)
  showSizes?: boolean;
  showColors?: boolean;
  showBrands?: boolean;
  
  // Bouton de retour optionnel
  backButton?: {
    text: string;
    href: string;
  };
  
  // Personnalisation des labels
  sizeLabel?: string;
  emptyMessage?: string;
}

export default function CategoryPage({
  title,
  categoryFilters,
  maxPrice,
  targetedSex,
  showSizes = true,
  showColors = true,
  showBrands = true,
  backButton,
  sizeLabel = "Tailles",
  emptyMessage = "Aucun produit ne correspond à vos critères de recherche."
}: CategoryPageProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<Filters>({ sortBy: 'newest' })
  
  // États des filtres simplifiés - juste le tri
 
  const sortProducts = (list: Product[], sortBy: string) => {
  const arr = [...list]
  switch (sortBy) {
    case 'price-asc':
      return arr.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return arr.sort((a, b) => b.price - a.price)
    case 'name':
      return arr.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return arr // newest = keep server order
  }
}
  // Options de tri
  const sortOptions = [
    { value: 'newest', label: 'Plus récents' },
    { value: 'price-asc', label: 'Prix croissant' },
    { value: 'price-desc', label: 'Prix décroissant' },
    { value: 'name', label: 'Nom A-Z' }
  ];

    useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const res = await fetch('/api/products')
        const json = await res.json()

        if (json.success) {
          const allProducts = json.data;
          const filtered = categoryFilters.length === 0 
            ? allProducts
            : allProducts.filter((p: Product) => categoryFilters.includes(p.category));

          setProducts(filtered)
          setFilteredProducts(sortProducts(filtered, filters.sortBy))
        }
      } catch (e) {
        console.error('Erreur lors du chargement des produits:', e)
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [categoryFilters])

  const updateFilter = (type: keyof Filters, value: string) => {
    setFilters(prev => {
      const next = { ...prev, [type]: value }
      setFilteredProducts(sortProducts(products, next.sortBy))
      return next
    })
  }

  const clearFilters = () => {
    setFilters({ sortBy: 'newest' })
    setFilteredProducts(sortProducts(products, 'newest'))
  }
  const viewProduct = (productId: string): void => {
    router.push(`/product?id=${productId}`);
  };


  if (loading) {
    return (
      <HomeLoading />
    );
  }

  return (
    <AnimatedPage>
    <div className="min-h-screen bg-gray-50">
      {/* Header de la page */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              {/* Bouton de retour optionnel */}
              {backButton && (
                <button
                  onClick={() => router.push(backButton.href)}
                  className="flex items-center text-blue-600 hover:text-blue-800 mb-4 transition-colors"
                >
                  <ArrowLeft className="mr-2" size={20} />
                  {backButton.text}
                </button>
              )}
              
              
            </div>
            
            {/* Contrôles simplifiés - Juste le tri */}
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              {/* Tri */}
              <div className="relative">
                <select
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Grille des produits */}
        <div className="flex-1">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <Package className="mx-auto text-gray-300 mb-6" size={80} />
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Aucun produit trouvé</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {emptyMessage}
              </p>
              <button
                onClick={clearFilters}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Réinitialiser le tri
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const productTags = generateProductTags({ 
                  createdAt: product.createdAt,
                  isPromotion: Boolean(product.originalPrice)
                });
                const availableColors = extractColorsFromProduct(product.colors);
                
                // Image principale
                const allProductImages = product.images || [];

                return (
                  <ProductCard
                    id={product._id} 
                    key={product._id}
                    title={product.name}
                    price={product.price}
                    originalPrice={product.originalPrice}
                    
                    images={allProductImages}
                    stockStatus={product.quantity > 0 ? 'in-stock' : 'out-of-stock'}
                    tags={productTags}
                    availableSizes={product.sizes}
                    availableColors={availableColors}
                    context="category"
                    
                    onViewMore={() => viewProduct(product._id)}
                    onCardClick={() => viewProduct(product._id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
    </AnimatedPage>
  );
}