#!/usr/bin/env node

/**
 * Script pour ajouter les sous-catégories Homme/Femme
 * Utilisation: node setup-subcategories.js
 */

const BASE_URL = 'http://localhost:3000';

const subcategories = [
  {
    name: 'Vêtements Homme',
    slug: 'vetements-homme',
    description: 'Collection complète de vêtements pour hommes',
    parentCategory: 'Vetements',
    image: '/images/categories/vetements-homme.jpg',
    featured: false,
    order: 1,
  },
  {
    name: 'Vêtements Femme',
    slug: 'vetements-femme',
    description: 'Collection complète de vêtements pour femmes',
    parentCategory: 'Vetements',
    image: '/images/categories/vetements-femme.jpg',
    featured: false,
    order: 2,
  },
  {
    name: 'Chaussures Homme',
    slug: 'chaussures-homme',
    description: 'Chaussures de qualité pour hommes',
    parentCategory: 'Chaussures',
    image: '/images/categories/chaussures-homme.jpg',
    featured: false,
    order: 1,
  },
  {
    name: 'Chaussures Femme',
    slug: 'chaussures-femme',
    description: 'Chaussures de qualité pour femmes',
    parentCategory: 'Chaussures',
    image: '/images/categories/chaussures-femme.jpg',
    featured: false,
    order: 2,
  },
];

async function createSubcategories() {
  console.log('🚀 Création des sous-catégories...\n');

  for (const subcat of subcategories) {
    try {
      const response = await fetch(`${BASE_URL}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subcat),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(`✅ ${subcat.name} créée avec succès`);
        console.log(`   Slug: ${subcat.slug}`);
        console.log(`   Parent: ${subcat.parentCategory}\n`);
      } else {
        console.log(`❌ Erreur création ${subcat.name}`);
        console.log(`   ${data.error || data.message}\n`);
      }
    } catch (error) {
      console.error(`❌ Erreur réseau: ${subcat.name}`);
      console.error(`   ${error.message}\n`);
    }
  }

  console.log('✨ Terminé!\n');
}

createSubcategories();
