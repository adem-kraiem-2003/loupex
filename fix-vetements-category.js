#!/usr/bin/env node

/**
 * Script pour supprimer et recréer la catégorie Vetements avec sous-catégories
 * Utilisation: node fix-vetements-category.js
 */

const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

async function fixVetementsCategory() {
  let client;

  try {
    console.log('🔄 Connexion à MongoDB...');
    client = await MongoClient.connect(MONGODB_URI);
    const db = client.db('loupex');
    const categoriesCollection = db.collection('categories');

    // Étape 1: Supprimer l'ancienne catégorie Vetements
    console.log('\n🗑️  Suppression de la catégorie "Vetements" existante...');
    const deleteResult = await categoriesCollection.deleteOne({ 
      slug: 'vetements' 
    });
    
    if (deleteResult.deletedCount > 0) {
      console.log('✅ Catégorie "Vetements" supprimée avec succès');
    } else {
      console.log('⚠️  Aucune catégorie "Vetements" trouvée');
    }

    // Étape 2: Créer la nouvelle catégorie Vetements avec sous-catégories
    console.log('\n➕ Création de la nouvelle catégorie "Vetements"...');
    
    const newCategory = {
      name: 'Vetements',
      slug: 'vetements',
      description: 'Catégorie pour tous les vêtements',
      image: '',
      parentCategory: null,
      subcategories: [
        'Vetements Homme',
        'Vetements Femme'
      ],
      productCount: 0,
      featured: true,
      order: 1,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const insertResult = await categoriesCollection.insertOne(newCategory);
    
    if (insertResult.acknowledged) {
      console.log('✅ Nouvelle catégorie "Vetements" créée avec succès');
      console.log('📋 Sous-catégories ajoutées:');
      console.log('   - Vetements Homme');
      console.log('   - Vetements Femme');
    }

    // Étape 3: Vérifier la catégorie créée
    console.log('\n🔍 Vérification de la catégorie...');
    const verifyCategory = await categoriesCollection.findOne({ slug: 'vetements' });
    
    if (verifyCategory) {
      console.log('\n✅ Catégorie vérifiée:');
      console.log(JSON.stringify(verifyCategory, null, 2));
    }

    console.log('\n✨ Opération terminée avec succès!');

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

// Exécution du script
fixVetementsCategory()
  .then(() => {
    console.log('\n🎉 Script terminé!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Erreur fatale:', error);
    process.exit(1);
  });
