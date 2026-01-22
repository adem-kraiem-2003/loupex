#!/usr/bin/env node

/**
 * Script pour vérifier la structure des catégories
 * Utilisation: node verify-categories.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

async function verifyCategories() {
  let client;

  try {
    console.log('🔄 Connexion à MongoDB...');
    client = await MongoClient.connect(MONGODB_URI);
    const db = client.db('loupex');
    const categoriesCollection = db.collection('categories');

    console.log('\n📋 Liste des catégories:\n');
    
    const categories = await categoriesCollection.find({}).sort({ order: 1 }).toArray();
    
    categories.forEach(cat => {
      console.log(`📁 ${cat.name} (${cat.slug})`);
      console.log(`   - Featured: ${cat.featured ? '✅' : '❌'}`);
      console.log(`   - Active: ${cat.isActive ? '✅' : '❌'}`);
      console.log(`   - Order: ${cat.order}`);
      
      if (cat.subcategories && cat.subcategories.length > 0) {
        console.log(`   - Sous-catégories:`);
        cat.subcategories.forEach(sub => {
          console.log(`      • ${sub}`);
        });
      }
      console.log('');
    });

    console.log(`\n✅ Total: ${categories.length} catégories trouvées`);

  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
    throw error;
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Connexion MongoDB fermée');
    }
  }
}

verifyCategories()
  .then(() => {
    console.log('\n🎉 Vérification terminée!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Erreur fatale:', error);
    process.exit(1);
  });
