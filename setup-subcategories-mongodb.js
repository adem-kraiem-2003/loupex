#!/usr/bin/env node

/**
 * Script MongoDB direct pour ajouter les sous-catégories
 * Utilisation: node setup-subcategories-mongodb.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGODB_URI = process.env.DATABASE_URL;

const subcategories = [
  {
    name: 'Vêtements Homme',
    slug: 'vetements-homme',
    description: 'Collection complète de vêtements pour hommes',
    parentCategory: 'Vetements',
    image: '/images/categories/vetements-homme.jpg',
    subcategories: [],
    productCount: 0,
    featured: false,
    order: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: 'Vêtements Femme',
    slug: 'vetements-femme',
    description: 'Collection complète de vêtements pour femmes',
    parentCategory: 'Vetements',
    image: '/images/categories/vetements-femme.jpg',
    subcategories: [],
    productCount: 0,
    featured: false,
    order: 2,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: 'Chaussures Homme',
    slug: 'chaussures-homme',
    description: 'Chaussures de qualité pour hommes',
    parentCategory: 'Chaussures',
    image: '/images/categories/chaussures-homme.jpg',
    subcategories: [],
    productCount: 0,
    featured: false,
    order: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: 'Chaussures Femme',
    slug: 'chaussures-femme',
    description: 'Chaussures de qualité pour femmes',
    parentCategory: 'Chaussures',
    image: '/images/categories/chaussures-femme.jpg',
    subcategories: [],
    productCount: 0,
    featured: false,
    order: 2,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

async function setupSubcategories() {
  const client = new MongoClient(MONGODB_URI);

  try {
    console.log('📱 Connexion à MongoDB...');
    await client.connect();
    const db = client.db('loupex');
    const categoriesCollection = db.collection('categories');

    console.log('🚀 Création des sous-catégories...\n');

    for (const subcat of subcategories) {
      try {
        // Vérifier si la sous-catégorie existe déjà
        const existing = await categoriesCollection.findOne({
          slug: subcat.slug,
        });

        if (existing) {
          console.log(`⏭️  ${subcat.name} existe déjà, passage`);
          continue;
        }

        // Créer la sous-catégorie
        const result = await categoriesCollection.insertOne(subcat);

        // Mettre à jour la catégorie parent
        if (subcat.parentCategory) {
          await categoriesCollection.updateOne(
            { name: subcat.parentCategory },
            {
              $addToSet: { subcategories: subcat.name },
              $set: { updatedAt: new Date() },
            }
          );
        }

        console.log(`✅ ${subcat.name} créée`);
        console.log(`   ID: ${result.insertedId}`);
        console.log(`   Parent: ${subcat.parentCategory}\n`);
      } catch (error) {
        console.error(`❌ Erreur création ${subcat.name}`);
        console.error(`   ${error.message}\n`);
      }
    }

    console.log('✨ Terminé!\n');
  } catch (error) {
    console.error('❌ Erreur MongoDB:', error.message);
    process.exit(1);
  } finally {
    await client.close();
  }
}

setupSubcategories();
