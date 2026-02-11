'use client';

import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Package } from 'lucide-react';
import { useFav } from '@/app/hooks/useFav';
import { useCart } from '@/app/hooks/useCart';
import { API_ROUTES, apiGet } from '@/app/lib/api-routes';
import ProductSkeleton from '../components/ProductSkeleton';
import { logger } from '../lib/logger';
import dynamic from 'next/dynamic';

// ✅ P1: Composants critiques LCP - chargés immédiatement
import {
  ProductImageGallery,
  ProductThumbnails,
  ProductColorSelector,
  ProductSizeSelector,
  AddToCartButton,
} from '../components/product';
import ProductDetails from '../components/productinfo';
import QuantitySelector from '../components/QuantitySelector';

// ✅ P3: Code splitting - Composants non-critiques en lazy load
const Footer = dynamic(() => import('../components/Footer'), {
  loading: () => <div className="h-40 bg-gray-100" />,
  ssr: false // Footer non critique pour SEO
});

const AnimatedPage = dynamic(() => import('../components/AnimatedPage'), {
  loading: () => null,
  ssr: true
});

const PromoBanner = dynamic(() => import('../components/baner'), {
  loading: () => <div className="h-10 bg-black" />,
  ssr: false
});

const SimilarProducts = dynamic(() => import('../components/product/SimilarProducts'), {
  loading: () => <div className="h-64 bg-gray-50 animate-pulse" />,
  ssr: false // Chargé après le viewport initial
});

const ProductActions = dynamic(() => import('../components/product/ProductActions'), {
  loading: () => <div className="h-12" />,
  ssr: true
});

interface ProductImage {
  color: string;
  image: string;
}

interface ProductColor {
  name: string;
  hex: string | null;
  images: string[];
}

interface StockVariant {
  size: string;
  colorHex: string;
  colorName: string;
  stock: number;
}

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  category: string;
  brand?: string;
  sizes?: string[];
  colors?: string[];
  images: ProductImage[];
  quantity?: number;
  inStock?: boolean;
  tags?: string[];
  createdAt?: string;
  stockVariants?: StockVariant[];
  similarProducts?: string[]; // ✅ Nouveau: IDs des produits similaires choisis par l'admin
}

function SingleProductContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('id');

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isColorChanging, setIsColorChanging] = useState(false);
  const [isAddingToCart] = useState(false);

  // ✅ Callback stable pour éviter re-render du QuantitySelector
  const handleQuantityChange = useCallback((newQuantity: number) => {
    console.log('[page.tsx] handleQuantityChange reçu:', newQuantity);
    setQuantity(newQuantity);
  }, []);

  const { addToFavorites, removeFromFavorites, isFavorite } = useFav();
  const { addToCart } = useCart();

  // Images actuelles
  const currentImages = useMemo((): string[] => {
    if (!product?.images || product.images.length === 0) return [];
    return product.images.map((img) => img.image);
  }, [product?.images]);

  // Couleurs parsées
  const parsedColors: ProductColor[] = useMemo(() => {
    return (
      product?.colors?.map((colorStr) => {
        const parts = colorStr.split(':');
        const colorHex = parts[1] || null;
        const colorImages = product?.images
          ? product.images.filter((img) => img.color === colorHex).map((img) => img.image)
          : [];
        return { name: parts[0], hex: colorHex, images: colorImages };
      }) || []
    );
  }, [product?.colors, product?.images]);

  // Handlers
  const handleImageChange = useCallback(
    (index: number) => {
      if (index < 0 || index >= currentImages.length) return;
      setSelectedImageIndex(index);

      // Sync color with image
      if (product?.images && index < product.images.length) {
        const selectedImageData = product.images[index];
        if (selectedImageData.color) {
          const matchingColor = parsedColors.find((c) => c.hex === selectedImageData.color);
          if (matchingColor) setSelectedColor(matchingColor);
        }
      }
    },
    [currentImages.length, product?.images, parsedColors]
  );

  const handleColorSelect = useCallback(
    (color: ProductColor) => {
      if (selectedColor?.hex === color.hex) {
        setSelectedColor(null);
        setSelectedSize(''); // ✅ RÈGLE 2: Réinitialiser la taille
        return;
      }

      setIsColorChanging(true);
      setSelectedColor(color);
      setSelectedSize(''); // ✅ RÈGLE 2: Réinitialiser la taille au changement de couleur

      if (product?.images) {
        const colorImageIndex = product.images.findIndex((img) => img.color === color.hex);
        if (colorImageIndex >= 0) setSelectedImageIndex(colorImageIndex);
      }

      setTimeout(() => setIsColorChanging(false), 600);
    },
    [selectedColor?.hex, product?.images]
  );

  const nextImage = useCallback(() => {
    const nextIndex = (selectedImageIndex + 1) % currentImages.length;
    handleImageChange(nextIndex);
  }, [selectedImageIndex, currentImages.length, handleImageChange]);

  const prevImage = useCallback(() => {
    const prevIndex = (selectedImageIndex - 1 + currentImages.length) % currentImages.length;
    handleImageChange(prevIndex);
  }, [selectedImageIndex, currentImages.length, handleImageChange]);

  // Fetch data
  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      interface ProductResponse {
        success?: boolean;
        data?: Product;
      }
      const data = await apiGet<ProductResponse>(API_ROUTES.PRODUCTS.GET_BY_ID(productId!));

      if (data.success || data.data) {
        setProduct(data.data || (data as unknown as Product));
        setSelectedColor(null);
        setSelectedImageIndex(0);
      }
    } catch (error) {
      logger.error('Fetch product failed', error, '[Product]');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  // 🔧 FIX: Extraire product?.category et product?.similarProducts dans des refs stables
  const productCategory = product?.category;
  const productSimilarProducts = product?.similarProducts;

  const fetchSimilarProducts = useCallback(async () => {
    try {
      interface SingleProductResponse {
        success?: boolean;
        data?: Product;
      }
      interface ProductsResponse {
        success?: boolean;
        data?: Product[];
      }
      
      // ✅ Si l'admin a choisi des produits similaires, les récupérer
      if (productSimilarProducts && productSimilarProducts.length > 0) {
        const similarProductsData: Product[] = [];
        
        for (const id of productSimilarProducts.slice(0, 4)) {
          try {
            const data = await apiGet<SingleProductResponse>(API_ROUTES.PRODUCTS.GET_BY_ID(id));
            if (data.success && data.data) {
              similarProductsData.push(data.data);
            }
          } catch {
            // Ignorer les produits qui n'existent plus
          }
        }
        
        setSimilarProducts(similarProductsData);
        return;
      }
      
      // ✅ Sinon, fallback: produits de la même catégorie
      if (!productCategory) return; // 🔧 FIX: Sortir si pas de catégorie
      const data = await apiGet<ProductsResponse | Product[]>(`${API_ROUTES.PRODUCTS.LIST()}?category=${productCategory}&limit=4`);
      const isApiResponse = (res: ProductsResponse | Product[]): res is ProductsResponse => 
        !Array.isArray(res) && typeof res === 'object';
      
      if (Array.isArray(data) || (isApiResponse(data) && (data.success || data.data))) {
        const products = Array.isArray(data) ? data : data.data || [];
        const filtered = products.filter((p: Product) => p._id !== productId);
        setSimilarProducts(filtered.slice(0, 4));
      }
    } catch (error) {
      logger.error('Fetch similar products failed', error, '[Product]');
    }
  }, [productCategory, productSimilarProducts, productId]); // 🔧 FIX: Dépendances primitives uniquement

  useEffect(() => {
    if (productId) fetchProduct();
  }, [productId, fetchProduct]);

  useEffect(() => {
    // 🔧 FIX: Ne dépendre QUE de productCategory et productSimilarProducts (primitives)
    // Ne PAS dépendre de product (objet) pour éviter boucle infinie
    if (productCategory || productSimilarProducts) {
      fetchSimilarProducts();
    }
  }, [productCategory, productSimilarProducts, fetchSimilarProducts]); // 🔧 FIX: Dépendances stables

  // ✅ P2: Computed values mémorisés pour éviter recalculs
  const requiresColorSelection = useMemo(() => 
    product?.colors && product.colors.length > 0, [product?.colors]);
  const requiresSizeSelection = useMemo(() => 
    product?.sizes && product.sizes.length > 0, [product?.sizes]);
  const hasMultipleImagesNoColor = useMemo(() => 
    product?.images && product.images.length > 1 && !requiresColorSelection, 
    [product?.images, requiresColorSelection]);
  const selectedImageUrl = useMemo(() => 
    currentImages[selectedImageIndex] || product?.images[0]?.image || '', 
    [currentImages, selectedImageIndex, product?.images]);
  // ✅ Calculer le stock disponible pour la variante sélectionnée
  const selectedVariantStock = useMemo(() => {
    if (!product?.stockVariants || product.stockVariants.length === 0) {
      return product?.quantity ?? 0;
    }
    if (!selectedColor?.hex || !selectedSize) {
      return 0;
    }
    const variant = product.stockVariants.find(
      v => v.colorHex === selectedColor.hex && v.size === selectedSize
    );
    return variant?.stock ?? 0;
  }, [product?.stockVariants, product?.quantity, selectedColor?.hex, selectedSize]);

  const isInStock = useMemo(() => selectedVariantStock > 0, [selectedVariantStock]);
  
  // ✅ P2: Mémoriser isFavorite pour éviter appels multiples dans le render
  const isProductFavorite = useMemo(() => 
    product ? isFavorite(product._id) : false, [product, isFavorite]);

  // ✅ P2: useCallback pour handlers stables (évite re-renders enfants)
  const handleAddToCart = useCallback(() => {
    if (!product) return;
    console.log('[page.tsx] handleAddToCart appelé avec quantity:', quantity);
    addToCart({
      id: product._id,
      title: product.name,
      price: product.price,
      imageUrl: selectedImageUrl,
      image: selectedImageUrl,
      size: selectedSize || 'standard',
      color: selectedColor ? `${selectedColor.name}:${selectedColor.hex}` : 'standard',
      quantity, // ✅ Passer la quantité
    });
  }, [product, selectedImageUrl, selectedSize, selectedColor, addToCart, quantity]);

  if (loading) return <ProductSkeleton />;

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto">
            <Package className="text-white" size={40} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-black mb-2">Produit non trouvé</h1>
            <p className="text-black/60">Le produit demandé n&apos;existe pas ou a été supprimé.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <PromoBanner />

      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Section Images */}
            <div className="space-y-4">
              <ProductImageGallery
                images={currentImages}
                selectedIndex={selectedImageIndex}
                productName={product.name}
                colorName={selectedColor?.name}
                isColorChanging={isColorChanging}
                isLCP={true} // ✅ P1: Activer priority + eager pour LCP
                onImageChange={handleImageChange}
                onPrevImage={prevImage}
                onNextImage={nextImage}
              />
              <ProductThumbnails
                images={currentImages}
                selectedIndex={selectedImageIndex}
                onSelect={handleImageChange}
              />
            </div>

            {/* Section Informations */}
            <div className="space-y-6">
              <ProductDetails product={product} />

              <ProductColorSelector
                colors={parsedColors}
                selectedColor={selectedColor}
                stockVariants={product.stockVariants}
                onSelect={handleColorSelect}
              />

              <ProductSizeSelector
                sizes={product.sizes || []}
                selectedSize={selectedSize}
                selectedColorHex={selectedColor?.hex}
                stockVariants={product.stockVariants}
                onSelect={setSelectedSize}
              />

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-black">Quantité</h3>
                <QuantitySelector 
                  initialQuantity={quantity}
                  onQuantityChange={handleQuantityChange} 
                />
              </div>

              <div className="space-y-3 pt-6">
                <AddToCartButton
                  isInStock={isInStock}
                  isLoading={isAddingToCart}
                  needsColor={!!requiresColorSelection}
                  needsSize={!!requiresSizeSelection}
                  needsModel={!!hasMultipleImagesNoColor}
                  hasColor={!!selectedColor}
                  hasSize={!!selectedSize}
                  hasModel={!!selectedImageUrl}
                  onClick={handleAddToCart}
                />

                <ProductActions
                  productId={product._id}
                  productName={product.name}
                  productPrice={product.price}
                  productImageUrl={currentImages[0] || ''}
                />
              </div>
            </div>
          </div>
        </div>

        <SimilarProducts products={similarProducts} />
        <Footer />
      </div>
    </AnimatedPage>
  );
}

export default function SingleProduct() {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <SingleProductContent />
    </Suspense>
  );
}
