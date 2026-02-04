/**
 * Script de Migration - Catégories Chaussures
 * 
 * But : Migrer tous les produits "Chaussures" (générique) 
 *       vers "Chaussures Homme" ou "Chaussures Femme"
 * 
 * IMPORTANT : Exécuter AVANT le déploiement du fix frontend
 * 
 * Usage :
 *   1. Backup DB : mongodump --uri="..." --out=./backup
 *   2. node scripts/migrate-chaussures-categories.js
 *   3. Vérifier résultats
 */

require('dotenv').config({ path: '.env.local' });
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI;
const DRY_RUN = process.env.DRY_RUN === 'true'; // Pour tester sans modifier

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI non trouvé dans .env.local');
  process.exit(1);
}

async function migrateChaussuresCategories() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    console.log('🔌 Connexion à MongoDB...');
    await client.connect();
    console.log('✅ Connecté\n');
    
    const db = client.db();
    const products = db.collection('products');
    
    // 1. Statistiques pré-migration
    console.log('📊 STATISTIQUES PRÉ-MIGRATION\n');
    const totalProducts = await products.countDocuments();
    const genericChaussures = await products.countDocuments({ 
      category: 'Chaussures' 
    });
    const chausHomme = await products.countDocuments({ 
      category: 'Chaussures Homme' 
    });
    const chausFemme = await products.countDocuments({ 
      category: 'Chaussures Femme' 
    });
    
    console.log(`Total produits: ${totalProducts}`);
    console.log(`Chaussures (générique): ${genericChaussures} ⚠️`);
    console.log(`Chaussures Homme: ${chausHomme}`);
    console.log(`Chaussures Femme: ${chausFemme}\n`);
    
    if (genericChaussures === 0) {
      console.log('✅ Aucune migration nécessaire - Déjà à jour');
      return;
    }
    
    // 2. Récupérer les produits à migrer
    console.log('🔍 Analyse des produits à migrer...\n');
    const productsToMigrate = await products.find({ 
      category: 'Chaussures' 
    }).toArray();
    
    let movedToHomme = 0;
    let movedToFemme = 0;
    let errors = 0;
    
    // 3. Migrer chaque produit
    for (const product of productsToMigrate) {
      try {
        const productGender = product.gender?.toLowerCase() || '';
        const productName = product.name?.toLowerCase() || '';
        const productDesc = product.description?.toLowerCase() || '';
        
        let newCategory = '';
        let detectedGender = '';
        let detectionMethod = '';
        
        // Stratégie de détection du genre (par ordre de priorité)
        
        // 1. Utiliser le champ gender s'il existe
        if (productGender === 'femme') {
          newCategory = 'Chaussures Femme';
          detectedGender = 'femme';
          detectionMethod = 'champ gender';
        } else if (productGender === 'homme') {
          newCategory = 'Chaussures Homme';
          detectedGender = 'homme';
          detectionMethod = 'champ gender';
        } 
        // 2. Analyser le nom du produit
        else if (productName.includes('femme') || productName.includes('elle') || 
                 productName.includes('lady') || productName.includes('women')) {
          newCategory = 'Chaussures Femme';
          detectedGender = 'femme';
          detectionMethod = 'nom produit';
        } else if (productName.includes('homme') || productName.includes('men') || 
                   productName.includes('man') || productName.includes('boy')) {
          newCategory = 'Chaussures Homme';
          detectedGender = 'homme';
          detectionMethod = 'nom produit';
        }
        // 3. Analyser la description
        else if (productDesc.includes('femme') || productDesc.includes('elle') || 
                 productDesc.includes('pour elle')) {
          newCategory = 'Chaussures Femme';
          detectedGender = 'femme';
          detectionMethod = 'description';
        } else if (productDesc.includes('homme') || productDesc.includes('pour lui')) {
          newCategory = 'Chaussures Homme';
          detectedGender = 'homme';
          detectionMethod = 'description';
        }
        // 4. Default : Homme (ou demander review manuelle)
        else {
          newCategory = 'Chaussures Homme';
          detectedGender = 'homme';
          detectionMethod = '⚠️  DEFAULT (à vérifier manuellement)';
        }
        
        // Afficher le changement
        console.log(`📦 ${product.name}`);
        console.log(`   ID: ${product._id}`);
        console.log(`   Détection: ${detectionMethod}`);
        console.log(`   ${product.category} → ${newCategory}`);
        
        // Exécuter la mise à jour (sauf si DRY_RUN)
        if (!DRY_RUN) {
          await products.updateOne(
            { _id: product._id },
            { 
              $set: { 
                category: newCategory,
                gender: detectedGender // Normaliser le champ gender
              } 
            }
          );
          console.log(`   ✅ Migré\n`);
        } else {
          console.log(`   🔍 DRY RUN - Non modifié\n`);
        }
        
        // Compteurs
        if (detectedGender === 'homme') movedToHomme++;
        else if (detectedGender === 'femme') movedToFemme++;
        
      } catch (error) {
        console.error(`   ❌ Erreur: ${error.message}\n`);
        errors++;
      }
    }
    
    // 4. Statistiques post-migration
    console.log('\n📊 RÉSULTATS MIGRATION\n');
    console.log(`Migrés vers Homme: ${movedToHomme}`);
    console.log(`Migrés vers Femme: ${movedToFemme}`);
    console.log(`Erreurs: ${errors}`);
    
    if (!DRY_RUN) {
      // Vérifier qu'il ne reste plus de "Chaussures" générique
      const remainingGeneric = await products.countDocuments({ 
        category: 'Chaussures' 
      });
      
      if (remainingGeneric === 0) {
        console.log('\n✅ MIGRATION RÉUSSIE - Aucun produit générique restant');
      } else {
        console.log(`\n⚠️  ATTENTION - ${remainingGeneric} produits génériques restants`);
      }
      
      // Stats finales
      const finalHomme = await products.countDocuments({ 
        category: 'Chaussures Homme' 
      });
      const finalFemme = await products.countDocuments({ 
        category: 'Chaussures Femme' 
      });
      
      console.log('\n📊 STATISTIQUES POST-MIGRATION\n');
      console.log(`Chaussures Homme: ${finalHomme} (+${finalHomme - chausHomme})`);
      console.log(`Chaussures Femme: ${finalFemme} (+${finalFemme - chausFemme})`);
    } else {
      console.log('\n🔍 MODE DRY RUN - Aucune modification effectuée');
      console.log('Pour exécuter réellement: Retirer DRY_RUN=true du .env');
    }
    
  } catch (error) {
    console.error('\n❌ ERREUR FATALE:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n🔌 Déconnecté de MongoDB');
  }
}

// Point d'entrée
console.log('🚀 MIGRATION CATÉGORIES CHAUSSURES\n');
console.log(`Mode: ${DRY_RUN ? '🔍 DRY RUN (test)' : '⚡ PRODUCTION (modifie DB)'}\n`);

if (!DRY_RUN) {
  console.log('⚠️  ATTENTION: Cette opération modifie la base de données!');
  console.log('⚠️  Assurez-vous d\'avoir un backup avant de continuer.\n');
}

migrateChaussuresCategories()
  .then(() => {
    console.log('\n✅ Script terminé');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script échoué:', error);
    process.exit(1);
  });
