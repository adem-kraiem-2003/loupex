'use client';

// Cette page utilise useSearchParams qui nécessite un rendu côté client dynamique
export const dynamic = 'force-dynamic';

import { useState, useEffect, useMemo, memo, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { Package, ShoppingCart, Heart, Share2, ChevronLeft, ChevronRight } from "lucide-react";
import Footer from "../components/Footer";
import ProductCard from "../components/shared/ProductCard";
import { useFav } from '@/app/hooks/useFav';
import { useCart } from '@/app/hooks/useCart';
import AnimatedPage from "../components/AnimatedPage";
import ProductDetails from "../components/productinfo";
import QuantitySelector from "../components/QuantitySelector";
import { generateProductTags } from "../utils/productUtils";
import PromoBanner from "../components/baner";
import ImageShimmer from "../components/ImageShimmer";
import ProductSkeleton from "../components/ProductSkeleton";
interface ProductImage {
  color: string;
  image: string;
}

interface ProductColor {
  name: string;
  hex: string | null;
  images: string[];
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
}

function SingleProductContent() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("id");
  const MemoizedProductCard = memo(ProductCard);
  const [isThumbnailLoading, setIsThumbnailLoading] = useState(true); // <--- NOUVEAU STATE POUR CHAQUE MINIATURE
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [, setQuantity] = useState(1);
  const [, setSelectedColorIndex] = useState(-1);
  const [isAddingToCart] = useState(false);
  const [isMainImageLoading, setIsMainImageLoading] = useState(true);
  const [isColorChanging, setIsColorChanging] = useState(false);
  
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);
  const mainImageRef = useRef<HTMLDivElement>(null);

  const { addToFavorites, removeFromFavorites, isFavorite } = useFav();
  const { addToCart } = useCart();

  // Fonction pour scroller vers l'image principale
  const scrollToMainImage = useCallback(() => {
    if (mainImageRef.current) {
      const isMobile = window.innerWidth < 1024;
      const element = mainImageRef.current;
      const rect = element.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      
      if (isMobile) {
        // Sur mobile : scroll avec offset pour le header
        const headerHeight = 80; // Hauteur du header fixe
        const targetY = rect.top + scrollTop - headerHeight;
        
        window.scrollTo({
          top: targetY,
          behavior: 'smooth'
        });
      } else {
        // Sur desktop : centrer l'image dans le viewport ou positionner en haut
        
        // Si l'image est déjà visible et proche du haut, ne pas scroller
        if (rect.top >= 0 && rect.top < 200) {
          return;
        }
        
        // Calculer la position pour centrer l'image ou la mettre en haut avec un padding
        const padding = 100; // Espace en haut de l'image
        const targetY = rect.top + scrollTop - padding;
        
        window.scrollTo({
          top: targetY,
          behavior: 'smooth'
        });
      }
    }
  }, []);

  // Fonction pour obtenir les images actuelles - TOUTES les images toujours visibles
  const currentImages = useMemo((): string[] => {
    if (!product?.images || product.images.length === 0) {
      return [];
    }
    // Afficher TOUTES les images, la couleur sélectionnée change juste l'image principale
    return product.images.map((img) => img.image);
  }, [product?.images]);

  // Couleurs parsées
  const parsedColors: ProductColor[] = useMemo(() => {
    return product?.colors?.map((colorStr) => {
      const parts = colorStr.split(":");
      const colorHex = parts[1] || null;
      const colorImages = product?.images
        ? product.images.filter((img) => img.color === colorHex).map((img) => img.image)
        : [];
      return {
        name: parts[0],
        hex: colorHex,
        images: colorImages,
      };
    }) || [];
  }, [product?.colors, product?.images]);

  // Fonction pour centrer la miniature sélectionnée
  const scrollToSelectedThumbnail = useCallback((imageIndex: number) => {
    if (thumbnailContainerRef.current) {
      setTimeout(() => {
        const selectedThumbnail = thumbnailContainerRef.current?.querySelector(
          `button[data-index="${imageIndex}"]`
        );
        if (selectedThumbnail) {
          selectedThumbnail.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center',
          });
        }
      }, 50);
    }
  }, []);

  // Fonction centralisée pour changer d'image avec synchronisation de la couleur
  const changeImage = useCallback((newIndex: number, triggerLoading = true) => {
    if (newIndex < 0 || newIndex >= currentImages.length) return;
    
    if (triggerLoading) {
      setIsMainImageLoading(true);
    }
    setSelectedImageIndex(newIndex);
    scrollToSelectedThumbnail(newIndex);
    
    // Synchroniser la couleur avec l'image sélectionnée
    if (product?.images && newIndex < product.images.length) {
      const selectedImageData = product.images[newIndex];
      if (selectedImageData.color) {
        // Trouver la couleur correspondante
        const matchingColor = parsedColors.find(c => c.hex === selectedImageData.color);
        if (matchingColor) {
          setSelectedColor(matchingColor);
          const colorIndex = parsedColors.findIndex(c => c.hex === selectedImageData.color);
          setSelectedColorIndex(colorIndex);
        }
      } else {
        // Pas de couleur associée à cette image
        setSelectedColor(null);
        setSelectedColorIndex(-1);
      }
    }
  }, [currentImages.length, scrollToSelectedThumbnail, product?.images, parsedColors]);

  // Gestion du changement de couleur
  const handleColorSelect = useCallback((color: ProductColor, index: number) => {
    // Si on clique sur la même couleur, la déselectionner
    if (selectedColor?.hex === color.hex) {
      setSelectedColor(null);
      setSelectedColorIndex(-1);
      setIsMainImageLoading(true);
      return;
    }

    // Sinon, sélectionner la nouvelle couleur
    setIsColorChanging(true);
    setSelectedColor(color);
    setSelectedColorIndex(index);
    setIsMainImageLoading(true);
    
    // Trouver la première image de cette couleur
    if (product?.images) {
      const colorImageIndex = product.images.findIndex(img => img.color === color.hex);
      if (colorImageIndex >= 0) {
        setSelectedImageIndex(colorImageIndex);
        // Scroll vers l'image principale
        setTimeout(() => {
          scrollToMainImage();
          scrollToSelectedThumbnail(colorImageIndex);
        }, 100);
      }
    }
    
    // Désactiver l'indicateur après l'animation
    setTimeout(() => setIsColorChanging(false), 600);
  }, [selectedColor?.hex, product?.images, scrollToMainImage, scrollToSelectedThumbnail]);

  // Navigation des images
  const nextImage = useCallback(() => {
    const nextIndex = (selectedImageIndex + 1) % currentImages.length;
    changeImage(nextIndex, true);
  }, [selectedImageIndex, currentImages.length, changeImage]);

  const prevImage = useCallback(() => {
    const prevIndex = (selectedImageIndex - 1 + currentImages.length) % currentImages.length;
    changeImage(prevIndex, true);
  }, [selectedImageIndex, currentImages.length, changeImage]);

  // Clic sur miniature
  const handleThumbnailClick = useCallback((index: number) => {
    changeImage(index, true);
  }, [changeImage]);

  // Effect pour la validation de l'index d'image
  useEffect(() => {
    if (currentImages.length > 0 && selectedImageIndex >= currentImages.length) {
      setSelectedImageIndex(0);
      setIsMainImageLoading(true);
      scrollToSelectedThumbnail(0);
    }
  }, [currentImages.length, selectedImageIndex, scrollToSelectedThumbnail]);

  // Chargement du produit
  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  // Chargement des produits similaires
  useEffect(() => {
    if (product?.category) {
      fetchSimilarProducts();
    }
  }, [product?.category]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/products/${productId}`);
      const data = await response.json();

      if (data.success) {
        const productData: Product = data.data;
        setProduct(productData);

        // Réinitialiser tous les états d'affichage
        setSelectedColor(null);
        setSelectedColorIndex(-1);
        setSelectedImageIndex(0);
        setIsMainImageLoading(true);
      }
    } catch (error) {
      console.error("Erreur lors du chargement du produit:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarProducts = async () => {
    try {
      const response = await fetch(`/api/products?category=${product?.category}&limit=4`);
      const data = await response.json();
      if (data.success) {
        const filtered = data.data.filter((p: Product) => p._id !== productId);
        setSimilarProducts(filtered.slice(0, 4));
      }
    } catch (error) {
      console.error("Erreur lors du chargement des produits similaires:", error);
    }
  };

  const requiresColorSelection = product?.colors && product.colors.length > 0;
  const requiresSizeSelection = product?.sizes && product.sizes.length > 0;
  const hasMultipleImagesNoColor = (product?.images && product.images.length > 1 && !requiresColorSelection);
  
  // Déterminer si le produit a une vraie sélection d'image
  const selectedImageUrl = currentImages[selectedImageIndex] || product?.images[0]?.image || '';
  
  const isReadyToAddToCart = () => {
    // Si produit a plusieurs images mais pas de couleurs, l'image est obligatoire
    if (hasMultipleImagesNoColor && !selectedImageUrl) {
      return false;
    }
    // Si le produit a besoin de taille, elle doit être sélectionnée
    if (requiresSizeSelection && !selectedSize) {
      return false;
    }
    return isProductInStock(product);
  };
  
  const handleAddToFavorites = () => {
    if (!product) return;
    
    if (isFavorite(product._id)) {
      removeFromFavorites(product._id);
    } else {
      addToFavorites({
        id: product._id,
        title: product.name,
        imageUrl: product.images[0]?.image || '',
        price: product.price
      });
    }
  };

  const handleShare = async () => {
    if (!product) return;
    
    const shareUrl = window.location.href;
    const shareTitle = product.name;
    const shareText = `Découvrez ce produit: ${product.name}`;

    try {
      // Vérifier si navigator.share est disponible ET que c'est bien un iPhone/mobile
      if (navigator.share && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            url: shareUrl,
          });
          console.log('Partage natif réussi');
        } catch (err: any) {
          if (err.name !== 'AbortError') {
            console.error('Erreur partage natif:', err);
            // Fallback si erreur
            copyToClipboard(shareUrl);
          }
        }
      } else {
        // Pas de navigator.share disponible
        console.log('navigator.share non disponible');
        copyToClipboard(shareUrl);
      }
    } catch (error) {
      console.error('Erreur:', error);
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      // Vérifier que nous sommes en HTTPS et que clipboard est disponible
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        alert('✓ Lien copié dans le presse-papiers !');
        return;
      }
    } catch {
      console.log('Clipboard API échouée');
    }

    try {
      // Méthode de secours pour iOS (très compatible)
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      
      // Pour iOS, il faut vraiment focus et select
      textArea.focus();
      textArea.select();
      
      // Essayer la copie
      let successful = false;
      try {
        successful = document.execCommand('copy');
      } catch {
        console.log('execCommand non supporté');
      }
      
      document.body.removeChild(textArea);
      
      if (successful) {
        alert('✓ Lien copié dans le presse-papiers !');
      } else {
        throw new Error('Copie échouée');
      }
    } catch (_) {
      console.error('Erreur copie:', _);
      // Dernière tentative : afficher le lien
      alert(`Impossible de copier. Voici le lien :\n\n${text}`);
    }
  };

  const isProductInStock = (product: Product | null): boolean => {
    if (!product) return false;
    return (product.quantity ?? 0) > 0;
  };

  if (loading) {
    return <ProductSkeleton/>;
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto">
            <Package className="text-white" size={40} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-black mb-2">Produit non trouvé</h1>
            <p className="text-black/60">Le produit demandé n'existe pas ou a été supprimé.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <PromoBanner/>
      
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Section Images */}
            <div className="space-y-4" ref={mainImageRef}>
              
              {/* Image principale */}
              <div className={`relative aspect-square bg-white border overflow-hidden group transition-all duration-300 ${
                isColorChanging ? 'border-blue-500 border-2 shadow-lg' : 'border-black'
              }`}>
                {/* Effet de "verre dépoli" pendant le chargement */}
                {isMainImageLoading && (
                  <ImageShimmer />
                )}

                <Image
                  key={`main-${currentImages[selectedImageIndex]}`}
                  src={currentImages.length > 0 ? currentImages[selectedImageIndex] : "https://via.placeholder.com/500x500/ffffff/000000?text=Aucune+Image"}
                  alt={`${product.name} - ${selectedColor?.name || "Image"}`}
                  width={500}
                  height={500}
                  quality={80}
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 500px"
                  loading="lazy"
                  className={`w-full h-full object-contain p-6 transition-all duration-300 group-hover:scale-105 ${isMainImageLoading ? 'opacity-0' : 'opacity-100'}`}
                  onLoad={() => setIsMainImageLoading(false)}
                />
                
                {/* Icône de zoom */}
                
                
                {/* Navigation images */}
                {currentImages.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white border border-black hover:bg-black hover:text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white border border-black hover:bg-black hover:text-white w-10 h-10 rounded-lg flex items-center justify-center transition-all"
                    >
                      <ChevronRight size={18} />
                    </button>
                    
                    {/* Indicateurs */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                      {currentImages.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => handleThumbnailClick(index)}
                          className={`w-2 h-2 rounded-lg border border-black transition-all ${
                            index === selectedImageIndex ? "bg-black" : "bg-white"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
              
              {/* Miniatures */}
              {currentImages.length > 1 && (
                <div className="w-full">
                  <div className="flex justify-center">
                    <div 
                      ref={thumbnailContainerRef}
                      className={`flex gap-3 overflow-x-auto pb-2 px-4 ${
                        currentImages.length <= 4 
                          ? 'justify-center max-w-fit' 
                          : 'justify-start max-w-full'
                      }`}
                      style={{
                        scrollSnapType: 'x mandatory',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        WebkitOverflowScrolling: 'touch' 
                      }}
                    >
                      {currentImages.map((image, index) => {
                        if (!image) {
                          console.warn(`Image manquante à l'index ${index}`);
                          return null;
                        }
                        
                        return (
                          <button
                            key={`thumbnail-${index}-${image}`}
                            data-index={index}
                            onClick={() => handleThumbnailClick(index)}
                            className={`
                              flex-shrink-0 w-20 h-20 
                              sm:w-24 sm:h-24 
                              aspect-square border-2 rounded-lg 
                              overflow-hidden relative
                              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black
                              transition-all duration-200
                              ${index === selectedImageIndex
                                ? "border-black scale-105" 
                                : "border-gray-300 hover:border-gray-500 hover:scale-102"
                              }
                            `}
                            style={{ 
                              scrollSnapAlign: 'center',
                              minWidth: '5rem' 
                            }}
                            aria-label={`Voir l&apos;image ${index + 1}`}
                          >
                            <div className="relative w-full h-full p-1">
                              {isThumbnailLoading && <ImageShimmer className="rounded-md" />} {/* <--- UTILISATION DU SHIMMER */}
                              <Image
                                src={image}
                                alt={`Miniature ${index + 1}`}
                                width={96}
                                height={96}
                                sizes="96px"
                                quality={70}
                                className={`w-full h-full object-contain p-2 transition-opacity duration-200 ${isThumbnailLoading ? 'opacity-0' : 'opacity-100'}`} // <--- GESTION OPACITY
                                loading="lazy"
                                onLoad={() => setIsThumbnailLoading(false)} // <--- MISE À JOUR DE L'ÉTAT
                                onError={(e) => {
                                  console.warn(`Erreur de chargement pour la miniature ${index + 1}:`, image);
                                  (e.target as HTMLImageElement).src = '/api/placeholder/96/96';
                                  setIsThumbnailLoading(false); // <--- DÉSACTIVER MÊME EN CAS D'ERREUR
                                }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Indicateur de scroll pour desktop */}
                  {currentImages.length > 4 && (
                    <div className="hidden md:flex justify-center mt-2 opacity-50">
                      <span className="text-xs text-black/60">
                        Utilisez la molette ou le glisser pour faire défiler les images →
                      </span>
                    </div>
                  )}

                  {/* Styles pour masquer la scrollbar */}
                  <style jsx>{`
                    div::-webkit-scrollbar {
                      display: none;
                      width: 0;
                      height: 0;
                    }
                    div::-webkit-scrollbar-track {
                      display: none;
                    }
                    div::-webkit-scrollbar-thumb {
                      display: none;
                    }
                    
                    @supports not (scrollbar-width: none) {
                      div {
                        scrollbar-width: thin;
                        scrollbar-color: transparent transparent;
                      }
                    }
                  `}</style>
                </div>
              )}
            </div>

            {/* Section Informations */}
            <div className="space-y-6">
              
              {/* En-tête */}
              <ProductDetails product={product} />
              
              {/* Couleurs */}
              {parsedColors.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-black">Couleur</h3>
                  <div className="flex flex-wrap gap-3">
                    {parsedColors.map((color, index) => (
                      <button
                        key={`${color.hex}-${index}`}
                        onClick={() => handleColorSelect(color, index)}
                        className={`relative w-12 h-12 rounded-lg border-2 transition-all ${
                          selectedColor?.hex === color.hex
                            ? "border-black scale-110"
                            : "border-black/30 hover:border-black hover:scale-105"
                        }`}
                        style={{ backgroundColor: color.hex || '#f5f5f5' }}
                        aria-label={`Sélectionner la couleur ${color.name}`}
                      >
                        {selectedColor?.hex === color.hex && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-4 h-4 bg-white rounded-full border border-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sélection du modèle (Image) - Si pas de couleurs et plusieurs images */}
              {hasMultipleImagesNoColor && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-black">Choisir un modèle</h3>
                  <div className="grid grid-cols-4 gap-3">
                    {currentImages.map((image, index) => (
                      <button
                        key={`model-${index}`}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`relative aspect-square rounded-lg border-2 overflow-hidden transition-all ${
                          selectedImageIndex === index
                            ? "border-black scale-105 shadow-lg"
                            : "border-black/20 hover:border-black/50"
                        }`}
                        aria-label={`Sélectionner le modèle ${index + 1}`}
                      >
                        <Image
                          src={image}
                          alt={`Modèle ${index + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 20vw, 15vw"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/api/placeholder/100/100';
                          }}
                        />
                        {selectedImageIndex === index && (
                          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <div className="w-6 h-6 bg-white rounded-full border-2 border-black flex items-center justify-center">
                              <div className="w-3 h-3 bg-black rounded-full" />
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Tailles */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-black">Taille</h3>
                  <div className="grid grid-cols-4 gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`py-3 px-4 border rounded-lg font-medium text-sm transition-all ${
                          selectedSize === size
                            ? "border-black bg-black text-white"
                            : "border-black/30 text-black hover:border-black"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Quantité */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-black">Quantité</h3>
                <QuantitySelector onQuantityChange={setQuantity} />
              </div>
              
              {/* Boutons */}
              <div className="space-y-3 pt-6">
                
                {/* Bouton principal */}
                <button
                  onClick={() => {
                    addToCart({
                      id: product._id,
                      title: product.name,
                      price: product.price,
                      imageUrl: selectedImageUrl,
                      image: selectedImageUrl,
                      size: selectedSize,
                      color: selectedColor ? `${selectedColor.name}:${selectedColor.hex}` : undefined,
                    });
                  }}
                  disabled={
                    !isReadyToAddToCart() ||
                    isAddingToCart ||
                    (requiresColorSelection && !selectedColor)
                  }
                  className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 group/btn relative overflow-hidden transition-all duration-300 ${
                    !isReadyToAddToCart()
                      ? "bg-gray-200 text-gray-500 border border-gray-400 shadow-sm cursor-not-allowed opacity-80"
                      : "bg-black text-white hover:bg-gray-800 active:bg-gray-900 border border-black shadow-md hover:shadow-lg active:scale-95"
                  }`}
                >
                  {isAddingToCart ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      <span>Ajout en cours...</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={18} className="md:hidden mr-2 flex-shrink-0" />
                      <ShoppingCart 
                        size={18} 
                        className="hidden md:block absolute right-4 opacity-0 translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all duration-300 ease-out" 
                      />
                      <span className="md:group-hover/btn:mr-6 transition-all duration-300 ease-out">
                        {!isProductInStock(product)
                          ? "Produit indisponible"
                          : hasMultipleImagesNoColor && !selectedImageUrl
                            ? "Choisissez un modèle"
                            : requiresSizeSelection && !selectedSize
                              ? "Choisissez une taille"
                              : requiresColorSelection && !selectedColor
                                ? "Choisissez une couleur"
                                : "Ajouter au panier"}
                      </span>
                    </>
                  )}
                </button>
                
                {/* Boutons secondaires */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleAddToFavorites}
                    className={`w-full py-3 px-4 rounded-lg font-medium border-2 transition-all duration-300 flex items-center justify-center gap-2 active:scale-95
                      ${
                        isFavorite(product._id)
                          ? 'bg-red-500 border-red-500 text-white'
                          : 'bg-white border-black text-black hover:bg-black hover:text-white'
                      }`}
                  >
                    <Heart
                      size={18}
                      className={
                        isFavorite(product._id)
                          ? 'fill-white stroke-white'
                          : 'stroke-black'
                      }
                    />
                    {isFavorite(product._id) ? 'Retirer ' : 'Favoris'}
                  </button>

                  <button 
                    onClick={handleShare}
                    className="bg-white border-2 border-black text-black py-3 px-4 rounded-lg font-medium hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center gap-2 w-full active:scale-95 touch-manipulation"
                    type="button"
                    aria-label="Partager ce produit"
                  >
                    <Share2 size={20} className="flex-shrink-0" />
                    <span className="hidden sm:inline">Partager</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Produits similaires */}
        {similarProducts.length > 0 && (
          <div className="border-t border-black bg-black/2">
            <div className="max-w-6xl mx-auto px-4 py-12">
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-black">
                    Produits similaires
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {similarProducts.map((similarProduct) => {
                    const productTags = generateProductTags({
                      createdAt: similarProduct.createdAt,
                      isPromotion: Boolean(similarProduct.originalPrice)
                    });
                    
                    const availableColors = similarProduct.colors?.map(color => {
                        const [, hex] = color.split(':');
                        return hex || '';
                    }) || [];

                    return (
                      <MemoizedProductCard
                        key={similarProduct._id}
                        id={similarProduct._id}
                        title={similarProduct.name}
                        price={similarProduct.price}
                        originalPrice={similarProduct.originalPrice}
                        images={similarProduct.images}
                        stockStatus={(similarProduct.quantity || 0) > 0 ? 'in-stock' : 'out-of-stock'}
                        availableSizes={similarProduct.sizes || []}
                        availableColors={availableColors}
                        context="product"
                        tags={productTags}
                        onCardClick={() => {
                          window.location.href = `/product?id=${similarProduct._id}`;
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
        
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