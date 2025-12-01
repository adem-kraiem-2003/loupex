'use client';

import { useState, useEffect, useCallback } from 'react';
import { Check, Save, Star, AlertCircle, Loader2, Search } from 'lucide-react';
import { API_ROUTES, apiGet, apiPut } from '@/app/lib/api-routes';
import Image from 'next/image';

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  images: { color: string; image: string }[];
  category?: string;
}

const MAX_SELECTION = 8;

export default function VRVenteAdminPage() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [initialSelectedIds, setInitialSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch tous les produits et la sélection actuelle
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      interface ProductsResponse {
        data?: Product[];
      }
      interface VRVenteResponse {
        data?: Product[];
      }
      const [productsRes, vrVenteRes] = await Promise.all([
        apiGet<ProductsResponse | Product[]>(API_ROUTES.PRODUCTS.LIST() + '?limit=100'),
        apiGet<VRVenteResponse>(API_ROUTES.VRVENTE.GET()).catch(() => ({ data: [] as Product[] })),
      ]);

      const isProductsResponse = (res: ProductsResponse | Product[]): res is ProductsResponse => 
        !Array.isArray(res) && typeof res === 'object';
      
      const products = Array.isArray(productsRes) 
        ? productsRes 
        : (isProductsResponse(productsRes) ? productsRes.data || [] : []);
      const vrVenteProducts = vrVenteRes.data || [];
      const currentSelectedIds = vrVenteProducts.map((p: Product) => p._id);

      setAllProducts(products);
      setSelectedIds(currentSelectedIds);
      setInitialSelectedIds(currentSelectedIds);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Toggle sélection d'un produit
  const toggleProduct = (productId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= MAX_SELECTION) {
        setError(`Maximum ${MAX_SELECTION} produits autorisés`);
        setTimeout(() => setError(null), 3000);
        return prev;
      }
      return [...prev, productId];
    });
  };

  // Sauvegarder la sélection
  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await apiPut(API_ROUTES.VRVENTE.UPDATE(), { productIds: selectedIds });
      setSuccess(`${selectedIds.length} produits VRVente sauvegardés avec succès!`);
      setInitialSelectedIds(selectedIds);
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      setError('Erreur lors de la sauvegarde. Vérifiez vos permissions.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Vérifier s'il y a des changements
  const hasChanges = JSON.stringify(selectedIds.sort()) !== JSON.stringify(initialSelectedIds.sort());

  // Filtrer les produits par recherche
  const filteredProducts = allProducts.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Séparer produits sélectionnés et non-sélectionnés
  const selectedProducts = filteredProducts.filter((p) => selectedIds.includes(p._id));
  const unselectedProducts = filteredProducts.filter((p) => !selectedIds.includes(p._id));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-500" />
        <span className="ml-3 text-gray-600">Chargement des produits...</span>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Star className="w-8 h-8 text-yellow-500" />
          <h1 className="text-3xl font-bold text-gray-900">Gestion VRVente</h1>
        </div>
        <p className="text-gray-600">
          Sélectionnez jusqu&apos;à {MAX_SELECTION} produits à afficher dans la section &quot;Top Ventes&quot; de la page d&apos;accueil.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <Check className="w-5 h-5 text-green-500" />
          <span className="text-green-700">{success}</span>
        </div>
      )}

      {/* Barre d'outils */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-600">Sélectionnés:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-bold ${
              selectedIds.length === MAX_SELECTION 
                ? 'bg-green-100 text-green-700' 
                : 'bg-blue-100 text-blue-700'
            }`}>
              {selectedIds.length} / {MAX_SELECTION}
            </span>
          </div>
          {hasChanges && (
            <span className="text-sm text-amber-600 font-medium">
              • Modifications non sauvegardées
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          {/* Recherche */}
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un produit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Bouton sauvegarder */}
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              hasChanges
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Sauvegarder
          </button>
        </div>
      </div>

      {/* Produits sélectionnés */}
      {selectedProducts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Produits sélectionnés ({selectedProducts.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {selectedProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isSelected={true}
                order={selectedIds.indexOf(product._id) + 1}
                onToggle={() => toggleProduct(product._id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tous les produits */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Tous les produits ({unselectedProducts.length})
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {unselectedProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              isSelected={false}
              onToggle={() => toggleProduct(product._id)}
              disabled={selectedIds.length >= MAX_SELECTION}
            />
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          Aucun produit trouvé pour &quot;{searchQuery}&quot;
        </div>
      )}
    </div>
  );
}

// Composant carte produit
function ProductCard({
  product,
  isSelected,
  order,
  onToggle,
  disabled = false,
}: {
  product: Product;
  isSelected: boolean;
  order?: number;
  onToggle: () => void;
  disabled?: boolean;
}) {
  const imageUrl = product.images?.[0]?.image || '/placeholder.png';

  return (
    <div
      onClick={disabled && !isSelected ? undefined : onToggle}
      className={`relative group rounded-xl border-2 overflow-hidden transition-all cursor-pointer ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-200 bg-blue-50'
          : disabled
          ? 'border-gray-200 opacity-50 cursor-not-allowed'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
      }`}
    >
      {/* Badge de position */}
      {isSelected && order && (
        <div className="absolute top-2 left-2 z-10 w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
          {order}
        </div>
      )}

      {/* Checkbox */}
      <div className={`absolute top-2 right-2 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
        isSelected
          ? 'bg-blue-600'
          : 'bg-white border-2 border-gray-300 group-hover:border-blue-400'
      }`}>
        {isSelected ? (
          <Check className="w-4 h-4 text-white" />
        ) : (
          <div className="w-2 h-2 rounded-full group-hover:bg-blue-400 transition-colors" />
        )}
      </div>

      {/* Image */}
      <div className="aspect-square bg-gray-100 relative">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
          className="object-cover"
        />
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900">
            {product.price.toFixed(2)} €
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-gray-500 line-through">
              {product.originalPrice.toFixed(2)} €
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
