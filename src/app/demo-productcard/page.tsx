'use client';

import React from 'react';
import ProductCard from '../components/shared/ProductCard';

export default function ProductCardDemo() {
  // Exemples de produits avec différents états
  const products = [
    {
      title: "Sneakers Premium Classic",
      price: 129.99,
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400",
      stockStatus: 'in-stock' as const,
      availableColors: ['#000000', '#FFFFFF', '#FF0000', '#0000FF'],
      context: 'category' as const,
      tags: ['new'] // Sera automatiquement ajouté si createdAt < 2 jours
    },
    {
      title: "T-shirt Vintage Collection",
      price: 49.99,
      promotionPrice: 29.99,
      imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
      stockStatus: 'in-stock' as const,
      availableColors: ['#8B4513', '#2F4F4F', '#000000', '#FFFFFF', '#FF6B6B'],
      context: 'home' as const,
      tags: [] // Promotion sera auto-détectée
    },
    {
      title: "Veste d'hiver Premium",
      price: 199.99,
      imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400",
      stockStatus: 'out-of-stock' as const,
      availableColors: ['#2C3E50', '#34495E', '#7F8C8D'],
      context: 'category' as const,
      tags: ['new']
    },
    {
      title: "Chaussures de Sport Pro",
      price: 159.99,
      promotionPrice: 119.99,
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
      stockStatus: 'in-stock' as const,
      availableColors: ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12', '#9B59B6', '#1ABC9C', '#34495E'],
      context: 'product' as const,
      tags: ['new']
    }
  ];

  const handleAddToCart = (productTitle: string) => {
    alert(`Ajouté au panier: ${productTitle}`);
  };

  const handleBuyNow = (productTitle: string) => {
    alert(`Achat immédiat: ${productTitle}`);
  };

  const handleViewMore = (productTitle: string) => {
    alert(`Voir plus: ${productTitle}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Démonstration ProductCard
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Découvrez notre nouveau composant ProductCard avec gestion automatique des tags "nouveau", 
            promotions, chips de statut, et boutons contextuels selon la page.
          </p>
        </div>

        {/* Contexte: Page d'accueil */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            🏠 Contexte "Page d'accueil" - Bouton "Voir plus"
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <ProductCard
              {...products[1]}
              onViewMore={() => handleViewMore(products[1].title)}
              onAddToCart={() => handleAddToCart(products[1].title)}
            />
          </div>
        </div>

        {/* Contexte: Page catégorie */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            📂 Contexte "Page catégorie" - Bouton "Ajouter au panier"
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.slice(0, 3).map((product, index) => (
              <ProductCard
                key={index}
                {...product}
                context="category"
                onAddToCart={() => handleAddToCart(product.title)}
                onViewMore={() => handleViewMore(product.title)}
              />
            ))}
          </div>
        </div>

        {/* Contexte: Page produit */}
        <div className="mb-16">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            🛍️ Contexte "Page produit" - Boutons "Acheter maintenant" + "Ajouter au panier"
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProductCard
              {...products[3]}
              onBuyNow={() => handleBuyNow(products[3].title)}
              onAddToCart={() => handleAddToCart(products[3].title)}
              onViewMore={() => handleViewMore(products[3].title)}
            />
          </div>
        </div>

        {/* Caractéristiques */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">
            ✨ Caractéristiques du composant
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">🎯 Boutons contextuels</h3>
              <p className="text-sm text-gray-600">
                Boutons qui s'adaptent selon le contexte : "Voir plus" pour l'accueil, 
                "Ajouter au panier" pour les catégories, et les deux boutons pour la page produit.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">🏷️ Tags automatiques</h3>
              <p className="text-sm text-gray-600">
                Détection automatique des produits nouveaux (&lt; 2 jours) et des promotions. 
                Affichage des chips avec pourcentage de réduction calculé automatiquement.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">🎨 Couleurs visuelles</h3>
              <p className="text-sm text-gray-600">
                Affichage des couleurs disponibles sous forme de cercles interactifs, 
                avec gestion automatique du débordement (+X couleurs).
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">💰 Gestion des prix</h3>
              <p className="text-sm text-gray-600">
                Affichage intelligent des prix avec support des promotions : 
                prix barré + nouveau prix en évidence.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">📦 États de stock</h3>
              <p className="text-sm text-gray-600">
                Gestion visuelle des ruptures de stock avec boutons désactivés 
                et chips d'information appropriés.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-medium text-gray-900">🖼️ Images optimisées</h3>
              <p className="text-sm text-gray-600">
                Images affichées en object-contain pour respecter les proportions, 
                avec gestion d'erreur et placeholder automatique.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
